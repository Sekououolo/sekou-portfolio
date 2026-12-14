"use client";

import { useMemo, useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Points, BufferGeometry, Vector3, Float32BufferAttribute } from "three";
import { useDeviceQuality } from "@/hooks/use-device-quality";

interface ParticleSystemProps {
  count?: number;
  radius?: number;
  color?: string;
  size?: number;
  speed?: number;
  interactive?: boolean;
}

/**
 * Système de particules GPU optimisé.
 * Utilise BufferGeometry + Points pour un rendu performant.
 * Les positions sont mises à jour dans le vertex shader via useFrame.
 */
export function ParticleSystem({
  count = 2000,
  radius = 15,
  color = "#e64b36",
  size = 0.04,
  speed = 0.15,
  interactive = true,
}: ParticleSystemProps) {
  const quality = useDeviceQuality();
  const { camera } = useThree();
  const particleCount = useMemo(
    () => Math.min(count, quality.maxParticles),
    [count, quality.maxParticles]
  );

  const pointsRef = useRef<Points>(null);
  const geometry = useMemo(() => {
    if (!quality.enableParticles || particleCount === 0) return null;

    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const originalPositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / particleCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
      const distribution = (i * 0.61803398875) % 1;
      const r = radius * Math.cbrt(distribution);
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      positions[i * 3] = originalPositions[i * 3] = x;
      positions[i * 3 + 1] = originalPositions[i * 3 + 1] = y;
      positions[i * 3 + 2] = originalPositions[i * 3 + 2] = z;
      velocities[i * 3] = Math.sin(i * 12.9898) * 0.0005;
      velocities[i * 3 + 1] = Math.sin(i * 78.233) * 0.0005;
      velocities[i * 3 + 2] = Math.sin(i * 37.719) * 0.0005;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("originalPosition", new Float32BufferAttribute(originalPositions, 3));
    geometry.setAttribute("velocity", new Float32BufferAttribute(velocities, 3));
    geometry.setAttribute("aSize", new Float32BufferAttribute(new Float32Array(particleCount).fill(size), 1));
    geometry.setAttribute("aAlpha", new Float32BufferAttribute(new Float32Array(particleCount).fill(1), 1));

    return geometry;
  }, [particleCount, radius, size, quality.enableParticles]);
  const mouseRef = useRef<Vector3>(new Vector3());
  const timeRef = useRef(0);

  // Interaction souris
  useEffect(() => {
    if (!interactive || quality.reduceMotion) return;

    function onMouseMove(event: MouseEvent) {
      mouseRef.current.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -(event.clientY / window.innerHeight) * 2 + 1,
        0
      );
      mouseRef.current.unproject(camera);
      mouseRef.current.sub(camera.position).normalize();
    }

    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, [camera, interactive, quality.reduceMotion]);

  // Animation frame
  useFrame((_, delta) => {
    const points = pointsRef.current;
    if (!points || quality.reduceMotion) return;

    timeRef.current += delta * speed;
    const geometry = points.geometry;
    const positions = geometry.attributes.position.array as Float32Array;
    const velocities = geometry.attributes.velocity.array as Float32Array;
    const originalPositions = geometry.attributes.originalPosition.array as Float32Array;
    const mouse = mouseRef.current;
    if (!velocities || !originalPositions) return;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // Position de base (orbite lente)
      const baseX = originalPositions[i3];
      const baseY = originalPositions[i3 + 1];
      const baseZ = originalPositions[i3 + 2];

      // Animation organique : bruit de Perlin simulé via sin/cos
      const t = timeRef.current + i * 0.01;
      positions[i3] = baseX + Math.sin(t * 0.7) * 0.15 + Math.cos(t * 0.3) * 0.1;
      positions[i3 + 1] = baseY + Math.cos(t * 0.5) * 0.15 + Math.sin(t * 0.9) * 0.1;
      positions[i3 + 2] = baseZ + Math.sin(t * 0.4) * 0.15 + Math.cos(t * 0.6) * 0.1;

      // Interaction souris : répulsion/attraction
      if (interactive && mouse.lengthSq() > 0) {
        const dx = positions[i3] - mouse.x * 3;
        const dy = positions[i3 + 1] - mouse.y * 3;
        const dz = positions[i3 + 2] - mouse.z * 3;
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq < 4 && distSq > 0.01) {
          const force = 0.5 / distSq;
          positions[i3] += dx * force * delta * 60;
          positions[i3 + 1] += dy * force * delta * 60;
          positions[i3 + 2] += dz * force * delta * 60;
        }
      }
    }

    geometry.attributes.position.needsUpdate = true;
  });

  if (!geometry || particleCount === 0) return null;

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
        blending={2} // AdditiveBlending
      />
    </points>
  );
}

export default ParticleSystem;