// app/components/three/SelectedSpotlight.tsx
"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

type SelectedSpotlightProps = {
  targetPosition?: [number, number, number];
  targetObject?: THREE.Object3D | null;
};

export function SelectedSpotlight({
  targetPosition,
  targetObject,
}: SelectedSpotlightProps) {
  const [tx, ty, tz] = targetPosition ?? [0, 0, 0];
  const lightHeight = 8; // how high above the object the light is

  const { scene } = useThree();
  const lightRef = useRef<THREE.SpotLight | null>(null);
  const ownedTargetObj = useMemo(() => new THREE.Object3D(), []);
  const target = targetObject ?? ownedTargetObj;
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  // Keep the light's target synced with the selected position
  useEffect(() => {
    if (!targetObject) {
      target.position.set(tx, ty, tz);
      scene.add(target);
    }

    if (lightRef.current) {
      lightRef.current.target = target;
      lightRef.current.target.updateMatrixWorld();
      if (!targetObject) {
        lightRef.current.position.set(tx, ty + lightHeight, tz);
      }
    }

    return () => {
      if (!targetObject) {
        scene.remove(target);
      }
    };
  }, [scene, target, targetObject, tx, ty, tz]);

  // If the target is a live object in the scene (e.g., attached to the ring),
  // follow its world position each frame.
  useFrame(() => {
    if (!lightRef.current || !targetObject) return;
    targetObject.getWorldPosition(tempVec);
    lightRef.current.position.set(
      tempVec.x,
      tempVec.y + lightHeight,
      tempVec.z
    );
    lightRef.current.target.updateMatrixWorld();
  });

  return (
    <>
      {/* Actual light */}
    <spotLight
        ref={lightRef}
        intensity={150}       // MUCH brighter
        angle={Math.PI / 5}  // wider cone
        penumbra={0.8}       // softer edges
        distance={10}
        decay={1}            // realistic dropoff
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
    />
    </>
  );
}
