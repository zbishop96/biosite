// app/components/three/ThreeCanvas.tsx
"use client";

import { Canvas } from "@react-three/fiber";
import type { ReactNode } from "react";

type ThreeCanvasProps = {
  children?: ReactNode;
  className?: string;
};

export function ThreeCanvas({ children, className }: ThreeCanvasProps) {
  return (
    <div className={className ?? "relative h-full w-full"}>
      <Canvas
        className="h-full w-full"
        camera={{ position: [0, 0, 18], fov: 50 }}
        shadows
      >
        <ambientLight intensity={1} />
        {children}
      </Canvas>
    </div>
  );
}
