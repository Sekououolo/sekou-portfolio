"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";

function Desk() {
  const { scene } = useGLTF("/models/bureau-debout.glb");
  return <primitive object={scene} />;
}

export default function DeskScene() {
  return (
    <Canvas camera={{ position: [0, 1.6, 4.5], fov: 40 }} dpr={[1, 2]}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 3]} intensity={1.4} />
      <Suspense fallback={null}>
        <Desk />
        <Environment preset="city" />
      </Suspense>
    </Canvas>
  );
}
