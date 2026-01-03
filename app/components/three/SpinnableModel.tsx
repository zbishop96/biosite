// app/components/three/SpinnableModel.tsx
"use client";

import { useRef, useEffect } from "react";
import * as THREE from "three";
import {
  useThree,
  useFrame,
  type ThreeElements,
  type ThreeEvent,
} from "@react-three/fiber";
import { GLBModel } from "./GLBModel";

type SpinnableModelProps = {
  src: string;
  position?: ThreeElements["group"]["position"];
  scale?: ThreeElements["group"]["scale"];
  isSelected?: boolean;
  autoSpinSpeed?: number; // radians per second when selected
  initialTiltRad?: number; // static x tilt in radians
};

export function SpinnableModel({
  src,
  position = [0, 0, 0],
  scale = [1, 1, 1],
  isSelected = false,
  autoSpinSpeed = 0.6,
  initialTiltRad = 0,
}: SpinnableModelProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const { gl, camera } = useThree();

  const draggingRef = useRef(false);

  const startXRef = useRef(0);
  const startYRef = useRef(0);

  const startQuatRef = useRef(new THREE.Quaternion());

  // "screen-space" inertial velocities (horizontal + vertical drag)
  const velHRef = useRef(0); // horizontal drag → rotate around camera up
  const velVRef = useRef(0); // vertical drag → rotate around camera right

  const lastXRef = useRef(0);
  const lastYRef = useRef(0);

  const dragSpeed = 0.01; // base sensitivity
  const inertiaFactor = 1; // how much of drag becomes spin
  const dragCoeff = 4; // higher = stronger damping

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    draggingRef.current = true;

    // reset inertia when starting a new drag
    velHRef.current = 0;
    velVRef.current = 0;

    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    lastXRef.current = e.clientX;
    lastYRef.current = e.clientY;

    if (groupRef.current) {
      startQuatRef.current.copy(groupRef.current.quaternion);
    }
  };

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!draggingRef.current || !groupRef.current) return;

      const deltaXFromStart = e.clientX - startXRef.current;
      const deltaYFromStart = e.clientY - startYRef.current;

      // Drag → angles in screen space
      const angleH = deltaXFromStart * dragSpeed; // horizontal drag
      const angleV = deltaYFromStart * dragSpeed; // vertical drag

      // Build camera-aligned axes
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);

      const upAxis = new THREE.Vector3().copy(camera.up).normalize();
      const rightAxis = new THREE.Vector3()
        .crossVectors(forward, camera.up)
        .normalize();

      // Quats for the two rotations
      const quatH = new THREE.Quaternion().setFromAxisAngle(upAxis, angleH);
      const quatV = new THREE.Quaternion().setFromAxisAngle(rightAxis, angleV);

      // Apply relative to the starting orientation
      const finalQuat = new THREE.Quaternion()
        .copy(startQuatRef.current)
        .premultiply(quatH)
        .premultiply(quatV);

      groupRef.current.quaternion.copy(finalQuat);

      // --- Inertia: track per-frame deltas in screen space ---
      const deltaX = e.clientX - lastXRef.current;
      const deltaY = e.clientY - lastYRef.current;

      velHRef.current = deltaX * dragSpeed * inertiaFactor;
      velVRef.current = deltaY * dragSpeed * inertiaFactor;

      lastXRef.current = e.clientX;
      lastYRef.current = e.clientY;
    };

    const handleUp = () => {
      draggingRef.current = false;
      // velocities stay as-is; inertia will take over
    };

    const canvas = gl.domElement;
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerup", handleUp);

    return () => {
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerup", handleUp);
    };
  }, [gl, camera]);

  useFrame((_, delta) => {
    const obj = groupRef.current;
    if (!obj) return;

    if (!draggingRef.current) {
      if (
        Math.abs(velHRef.current) > 0.0001 ||
        Math.abs(velVRef.current) > 0.0001
      ) {
        // Camera-based axes again
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);

        const upAxis = new THREE.Vector3().copy(camera.up).normalize();
        const rightAxis = new THREE.Vector3()
          .crossVectors(forward, camera.up)
          .normalize();

        const quatH = new THREE.Quaternion().setFromAxisAngle(
          upAxis,
          velHRef.current
        );
        const quatV = new THREE.Quaternion().setFromAxisAngle(
          rightAxis,
          velVRef.current
        );

        obj.quaternion.premultiply(quatH).premultiply(quatV);

        // Exponential damping
        const damping = Math.exp(-dragCoeff * delta);
        velHRef.current *= damping;
        velVRef.current *= damping;
      } else {
        velHRef.current = 0;
        velVRef.current = 0;
      }

      if (isSelected && autoSpinSpeed !== 0) {
        const spinQuat = new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 1, 0),
          autoSpinSpeed * delta
        );
        obj.quaternion.premultiply(spinQuat);
      }
    }
  });

  // Apply a one-time initial tilt on mount
  useEffect(() => {
    if (groupRef.current && initialTiltRad !== 0) {
      groupRef.current.rotateX(initialTiltRad);
    }
  }, [initialTiltRad]);

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
      onPointerDown={handlePointerDown}
    >
      <GLBModel src={src} />
    </group>
  );
}
