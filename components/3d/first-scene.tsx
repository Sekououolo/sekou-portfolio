"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

// Un cube qui tourne lentement sur lui-même.
function RotatingCube() {
  const meshRef = useRef<Mesh>(null);
  const reducedMotion = useReducedMotion();

  useFrame((_, delta) => {
    // Si la personne a demandé moins d'animations, le cube reste immobile.
    if (!reducedMotion && meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
    }
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1.5, 1.5, 1.5]} />
      <meshStandardMaterial color="#E64B36" />
    </mesh>
  );
}

export default function FirstScene() {
  return (
    <Canvas
      camera={{ position: [0, 1, 4], fov: 45 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 2]} intensity={1.2} />
      <RotatingCube />
    </Canvas>
  );
}
