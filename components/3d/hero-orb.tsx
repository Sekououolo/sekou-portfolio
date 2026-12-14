"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Icosahedron, Sphere } from "@react-three/drei";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

// Forme abstraite : une sphère sombre entourée d'un maillage orange en fil.
function Orb() {
  const group = useRef<Group>(null);
  const reducedMotion = useReducedMotion();

  useFrame((_, delta) => {
    if (!reducedMotion && group.current) {
      group.current.rotation.y += delta * 0.12;
      group.current.rotation.x += delta * 0.04;
    }
  });

  return (
    <group ref={group}>
      <Sphere args={[0.9, 64, 64]}>
        <meshStandardMaterial color="#080808" roughness={0.35} metalness={0.2} />
      </Sphere>
      <Icosahedron args={[1.35, 1]}>
        <meshBasicMaterial color="#FF5A1F" wireframe />
      </Icosahedron>
    </group>
  );
}

export default function HeroOrb() {
  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 40 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent" }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} />
      <Orb />
    </Canvas>
  );
}
