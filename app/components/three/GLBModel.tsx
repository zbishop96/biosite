// app/components/three/GLBModel.tsx
"use client";

import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

type GLBModelProps = ThreeElements["group"] & {
  src: string;
  /** Center the model's pivot to its bounding-box center */
  centerPivot?: boolean;
};

export function GLBModel({ src, centerPivot = true, ...props }: GLBModelProps) {
  const { scene } = useGLTF(src);

  const centeredScene = useMemo(() => {
    // Clone so we don't mutate the cached scene
    const cloned = scene.clone(true);

    if (centerPivot) {
      const box = new THREE.Box3().setFromObject(cloned);
      const center = box.getCenter(new THREE.Vector3());

      // Move the model so its bounding box center sits at (0,0,0)
      cloned.position.sub(center);
    }

    return cloned;
  }, [scene, centerPivot]);

  return <primitive object={centeredScene} {...props} />;
}

// (optional) preload usage somewhere:
// useGLTF.preload("/models/whatever.glb");
