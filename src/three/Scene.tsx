"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import Cards from "./Cards";
import FieldParticles from "./FieldParticles";
import Effects from "./Effects";
import VasantPlane from "./VasantPlane";

export default function Scene({ mobile }: { mobile: boolean }) {
  const [dpr, setDpr] = useState(mobile ? 1.5 : 1.75);
  return (
    <Canvas
      dpr={dpr}
      gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: 35, position: [0, 0, 12], near: 0.1, far: 120 }}
      aria-hidden="true"
      style={{ pointerEvents: "none" }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(mobile ? 1.5 : 1.75)} />
      <Cards n={mobile ? 30 : 72} mobile={mobile} />
      <VasantPlane mobile={mobile} />
      <FieldParticles mobile={mobile} />
      <Effects mobile={mobile} />
    </Canvas>
  );
}
