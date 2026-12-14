"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Group,
  Mesh,
  PlaneGeometry,
  MeshBasicMaterial,
  Vector3,
  Euler,
} from "three";
import { Text } from "@react-three/drei";
import { useDeviceQuality } from "@/hooks/use-device-quality";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface TechIcon {
  name: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  color: string;
  href?: string;
}

const TECH_ICONS: TechIcon[] = [
  { name: "React", position: [3, 1, -2], rotation: [0, 0.5, 0], scale: 1, color: "#61dafb", href: "https://react.dev" },
  { name: "Next.js", position: [-3, 1.5, -1], rotation: [-0.3, -0.5, 0], scale: 1, color: "#000000", href: "https://nextjs.org" },
  { name: "TypeScript", position: [2, 2.5, 2], rotation: [0.2, 0, 0.2], scale: 0.9, color: "#3178c6", href: "https://typescriptlang.org" },
  { name: "Three.js", position: [-2, 2, 2.5], rotation: [0, 1, 0], scale: 1, color: "#000000", href: "https://threejs.org" },
  { name: "GSAP", position: [3.5, 0.5, 1], rotation: [-0.2, 0.8, 0], scale: 0.8, color: "#88ce02", href: "https://gsap.com" },
  { name: "Tailwind", position: [-3.5, 1, 1.5], rotation: [0.3, -0.8, 0], scale: 0.9, color: "#38bdf8", href: "https://tailwindcss.com" },
  { name: "Node.js", position: [1, 3, -2], rotation: [0, 0, 0.1], scale: 0.9, color: "#339933", href: "https://nodejs.org" },
  { name: "PostgreSQL", position: [-1.5, 2.5, -2.5], rotation: [0.1, 0.3, 0], scale: 0.8, color: "#336791", href: "https://postgresql.org" },
  { name: "Docker", position: [2.5, 1.5, 2.5], rotation: [-0.1, -0.3, 0], scale: 0.9, color: "#2496ed", href: "https://docker.com" },
  { name: "Git", position: [-2.5, 0.5, -2], rotation: [0.2, 0, -0.2], scale: 0.8, color: "#f05032", href: "https://git-scm.com" },
];

function IconMesh({ icon, index, quality, progress }: { icon: TechIcon; index: number; quality: ReturnType<typeof useDeviceQuality>; progress: MutableRefObject<number> }) {
  const meshRef = useRef<Mesh>(null);
  const clockRef = useRef(0);
  const initialPos = useMemo(() => new Vector3(...icon.position), [icon.position]);
  const initialRot = useMemo(() => new Euler(...icon.rotation), [icon.rotation]);
  useFrame((_, delta) => {
    if (!meshRef.current || quality.reduceMotion) return;

    clockRef.current += delta;
    const t = clockRef.current + index * 0.5;

    // Animation orbitale lente
    const orbitRadius = initialPos.length() * 0.05;
    meshRef.current.position.x = initialPos.x + Math.sin(t * 0.3) * orbitRadius;
    meshRef.current.position.y = initialPos.y + Math.cos(t * 0.2) * orbitRadius + Math.sin(t * 0.1) * 0.1;
    meshRef.current.position.z = initialPos.z + Math.sin(t * 0.25) * orbitRadius;

    // Rotation propre
    meshRef.current.rotation.x = initialRot.x + Math.sin(t * 0.15) * 0.1;
    meshRef.current.rotation.y = initialRot.y + t * 0.05;
    meshRef.current.rotation.z = initialRot.z + Math.cos(t * 0.1) * 0.1;

    // Scale pulse subtil
    const pulse = 1 + Math.sin(t * 0.8) * 0.03;
    meshRef.current.scale.setScalar(icon.scale * pulse);

    // Transition basée sur scroll (progress 0-1)
    const scrollFactor = 1 - progress.current * 0.3;
    meshRef.current.scale.multiplyScalar(scrollFactor);
  });

  const geometry = useMemo(() => new PlaneGeometry(1.2, 0.4), []);

  const material = useMemo(
    () =>
      new MeshBasicMaterial({
        color: icon.color,
        transparent: true,
        opacity: 0.9,
        side: 2,
        depthWrite: false,
      }),
    [icon.color]
  );

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={icon.position}
      rotation={icon.rotation}
      scale={icon.scale}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (meshRef.current) {
          gsap.to(meshRef.current.scale, { x: icon.scale * 1.3, y: icon.scale * 1.3, z: icon.scale * 1.3, duration: 0.3, ease: "back.out(2)" });
          gsap.to(meshRef.current.material, { opacity: 1, duration: 0.2 });
        }
      }}
      onPointerOut={(event) => {
        event.stopPropagation();
        if (meshRef.current) {
          gsap.to(meshRef.current.scale, { x: icon.scale, y: icon.scale, z: icon.scale, duration: 0.5, ease: "elastic.out(1, 0.5)" });
          gsap.to(meshRef.current.material, { opacity: 0.9, duration: 0.3 });
        }
      }}
      onClick={() => icon.href && window.open(icon.href, "_blank", "noopener,noreferrer")}
    >
      <Text
        position={[0, 0, 0.02]}
        fontSize={0.16}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {icon.name}
      </Text>
    </mesh>
  );
}

import { gsap } from "gsap";

export function FloatingIcons({ progress }: { progress: MutableRefObject<number> }) {
  const quality = useDeviceQuality();
  const reducedMotion = useReducedMotion();
  const { camera } = useThree();
  const groupRef = useRef<Group>(null);

  // Parallaxe souris subtile
  useFrame(() => {
    if (!groupRef.current || reducedMotion) return;
    // Légère rotation du groupe entier basée sur la position de la caméra
    groupRef.current.rotation.y = -camera.position.x * 0.02;
    groupRef.current.rotation.x = camera.position.y * 0.01;
  });

  if (!quality.enableParticles || quality.tier === "low") return null;

  return (
    <group ref={groupRef} position={[0, 0.5, 0]}>
      {TECH_ICONS.map((icon, i) => (
        <IconMesh key={icon.name} icon={icon} index={i} quality={quality} progress={progress} />
      ))}
    </group>
  );
}

export default FloatingIcons;