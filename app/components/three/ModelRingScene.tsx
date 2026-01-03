// app/components/three/ModelRingScene.tsx
"use client";

import { useEffect, useMemo, useRef } from "react";
import { SpinnableModel } from "./SpinnableModel";
import { SelectedSpotlight } from "./SelectedSpotlight";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";

type ModelConfig = {
  src: string;
  scale?: ThreeElements["group"]["scale"];
};

export const RINGS: ModelConfig[][] = [
  [
    { src: "/models/nike_shoe_box.glb", scale: [4, 4, 4] },
    { src: "/models/skateboard.glb", scale: [0.6, 0.6, 0.6] },
    { src: "/models/xbox_console.glb", scale: [0.5, 0.5, 0.5] },
  ],
  [
    { src: "/models/skateboard.glb", scale: [0.6, 0.6, 0.6] },
    { src: "/models/skateboard.glb", scale: [0.6, 0.6, 0.6] },
    { src: "/models/skateboard.glb", scale: [0.6, 0.6, 0.6] },
  ],
];

export const RING_COUNT = RINGS.length;
export const RING_MODEL_COUNTS = RINGS.map((ring) => ring.length);

const RADIUS = 10;
const RING_SPACING = 25;

type ModelRingSceneProps = {
  selectedRingIndex: number;
  selectedIndices: number[];
};

export function ModelRingScene({
  selectedRingIndex,
  selectedIndices,
}: ModelRingSceneProps) {
  const ringRefs = useRef<Array<THREE.Group | null>>([]);
  const spotlightTargetRef = useRef<THREE.Object3D | null>(null);

  const ringStepAngles = useMemo(
    () => RINGS.map((ring) => (2 * Math.PI) / ring.length),
    []
  );

  const ringPositions = useMemo(
    () =>
      RINGS.map((ring, ringIdx) =>
        ring.map((_, itemIdx) => {
          const angle = itemIdx * ringStepAngles[ringIdx];
          const x = Math.sin(angle) * RADIUS;
          const z = Math.cos(angle) * RADIUS;
          return [x, 0, z] as [number, number, number];
        })
      ),
    [ringStepAngles]
  );

  const ringInitialTilts = useMemo(
    () =>
      RINGS.map((ring) =>
        ring.map(() =>
          THREE.MathUtils.degToRad(THREE.MathUtils.randFloat(-15, 15))
        )
      ),
    []
  );

  // set initial rotations/positions
  useEffect(() => {
    ringRefs.current.forEach((ring, ringIdx) => {
      if (!ring) return;
      const selected = selectedIndices[ringIdx] ?? 0;
      ring.rotation.y = -selected * ringStepAngles[ringIdx];
      ring.position.y = (ringIdx - selectedRingIndex) * RING_SPACING;
    });
    // We only need the initial placement; animation handles updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-parent spotlight target to the active ring and slot
  useEffect(() => {
    const target = spotlightTargetRef.current;
    const ring = ringRefs.current[selectedRingIndex];
    if (!target || !ring) return;

    ring.add(target);
    const slotPos =
      ringPositions[selectedRingIndex][selectedIndices[selectedRingIndex] ?? 0];
    if (slotPos) {
      target.position.set(...slotPos);
    }
  }, [ringPositions, selectedIndices, selectedRingIndex]);

  useFrame((_, delta) => {
    ringRefs.current.forEach((ring, ringIdx) => {
      if (!ring) return;

      const step = ringStepAngles[ringIdx];
      const targetAngle = -(selectedIndices[ringIdx] ?? 0) * step;
      const angleDiff = targetAngle - ring.rotation.y;
      if (Math.abs(angleDiff) > 0.0001) {
        const lerp = 1 - Math.exp(-8 * delta);
        ring.rotation.y += angleDiff * lerp;
      } else {
        ring.rotation.y = targetAngle;
      }

      const desiredY = (ringIdx - selectedRingIndex) * RING_SPACING;
      const yDiff = desiredY - ring.position.y;
      if (Math.abs(yDiff) > 0.0001) {
        const lerp = 1 - Math.exp(-6 * delta);
        ring.position.y += yDiff * lerp;
      } else {
        ring.position.y = desiredY;
      }
    });

    // keep spotlight target at the selected slot
    const target = spotlightTargetRef.current;
    const ring = ringRefs.current[selectedRingIndex];
    if (target && ring) {
      const slotPos =
        ringPositions[selectedRingIndex][selectedIndices[selectedRingIndex] ?? 0];
      if (slotPos) {
        target.position.set(...slotPos);
      }
    }
  });

  return (
    <>
      <SelectedSpotlight targetObject={spotlightTargetRef.current} />

      {RINGS.map((ringModels, ringIdx) => (
        <group
          key={`ring-${ringIdx}`}
          ref={(node) => {
            ringRefs.current[ringIdx] = node;
          }}
        >
          {ringIdx === selectedRingIndex && (
            <object3D
              ref={spotlightTargetRef}
              position={
                ringPositions[ringIdx][selectedIndices[ringIdx] ?? 0] ?? [0, 0, 0]
              }
            />
          )}

          {ringModels.map((model, itemIdx) => (
            <SpinnableModel
              key={`${ringIdx}-${itemIdx}-${model.src}`}
              src={model.src}
              position={ringPositions[ringIdx][itemIdx]}
              scale={model.scale}
              isSelected={
                ringIdx === selectedRingIndex &&
                itemIdx === (selectedIndices[ringIdx] ?? 0)
              }
              initialTiltRad={ringInitialTilts[ringIdx][itemIdx]}
            />
          ))}
        </group>
      ))}
    </>
  );
}
