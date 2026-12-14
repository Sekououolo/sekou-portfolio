"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Group,
  Mesh,
  CylinderGeometry,
  SphereGeometry,
  MeshPhysicalMaterial,
  Vector3,
  Color,
  Points,
  BufferGeometry,
  Float32BufferAttribute,
  PointsMaterial,
  AdditiveBlending,
  Line,
  CatmullRomCurve3,
  TubeGeometry,
} from "three";
import { education } from "@/data/education";
import { useDeviceQuality } from "@/hooks/use-device-quality";
import { useDesktopViewport } from "@/hooks/use-desktop-viewport";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
interface TimelineItem3DProps {
  item: (typeof education)[0];
  index: number;
  total: number;
  quality: ReturnType<typeof useDeviceQuality>;
  isActive: boolean;
  onClick: () => void;
}

function TimelineItem3D({ item, index, total, quality, isActive, onClick }: TimelineItem3DProps) {
  const groupRef = useRef<Group>(null);
  const sphereRef = useRef<Mesh>(null);
  const lineRef = useRef<Line>(null);
  const particlesRef = useRef<Points>(null);
  const elapsedRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  // Position verticale le long de la timeline
  const spacing = 3.5;
  const initialY = (total - 1) * spacing * 0.5 - index * spacing;
  const initialPos = useMemo(() => new Vector3(0, initialY, 0), [initialY]);

  const particles = useMemo(() => {
    if (!quality.enableParticles || quality.tier === "low") return null;

    const count = isActive ? 40 : 20;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const angles = new Float32Array(count);
    const radii = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const distribution = (i * 0.61803398875) % 1;
      const radius = 0.4 + distribution * 0.6;
      const theta = i * 2.399963229728653;
      const phi = Math.acos(1 - 2 * ((i + 0.5) / count));

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      sizes[i] = 0.02 + distribution * 0.02;
      angles[i] = theta;
      radii[i] = radius;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute("aAngle", new Float32BufferAttribute(angles, 1));
    geometry.setAttribute("aRadius", new Float32BufferAttribute(radii, 1));
    return { geometry };
  }, [quality.enableParticles, quality.tier, isActive]);

  useFrame((_, delta) => {
    if (!groupRef.current || quality.reduceMotion) return;

    const t = (elapsedRef.current += delta);
    // Animation d'entrée décalée
    const entranceDelay = index * 0.1;
    const entranceProgress = Math.min(Math.max((t - entranceDelay) * 0.8, 0), 1);
    const easedEntrance = entranceProgress * entranceProgress * (3 - 2 * entranceProgress);

    // Scale d'entrée
    const baseScale = easedEntrance * (isActive ? 1.3 : 1) * (hovered ? 1.2 : 1);
    if (sphereRef.current) {
      sphereRef.current.scale.setScalar(baseScale);
    }

    // Flottement subtil
    if (groupRef.current) {
      groupRef.current.position.x = Math.sin(t * 0.5 + index) * 0.05;
      groupRef.current.position.z = Math.cos(t * 0.4 + index) * 0.05;
    }

    // Rotation sphère
    if (sphereRef.current) {
      sphereRef.current.rotation.y = t * 0.2;
    }

    // Particules orbitales
    const particleGeometry = particlesRef.current?.geometry;
    if (particleGeometry && quality.enableParticles && quality.tier !== "low") {
      const positions = particleGeometry.attributes.position.array as Float32Array;
      const angles = particleGeometry.attributes.aAngle.array as Float32Array;
      const radii = particleGeometry.attributes.aRadius.array as Float32Array;
      const count = positions.length / 3;

      for (let i = 0; i < count; i++) {
        const speed = isActive ? 0.5 : 0.2;
        angles[i] += delta * speed * (1 + (i % 3) * 0.3);
        const phi = (i / count) * Math.PI;
        positions[i * 3] = radii[i] * Math.sin(phi) * Math.cos(angles[i]);
        positions[i * 3 + 1] = radii[i] * Math.cos(phi);
        positions[i * 3 + 2] = radii[i] * Math.sin(phi) * Math.sin(angles[i]);
      }
      particleGeometry.attributes.position.needsUpdate = true;
    }
  });

  // Matériaux
  const sphereMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(0xe64b36),
        metalness: 0.2,
        roughness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0,
        transmission: 0.3,
        thickness: 0.5,
        ior: 1.33,
        transparent: true,
        opacity: 0.9,
      }),
    []
  );

  const lineMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(0x333344),
        metalness: 0,
        roughness: 0.5,
      }),
    []
  );

  const activeLineMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(0xe64b36),
        metalness: 0.2,
        roughness: 0.1,
        emissive: new Color(0xe64b36),
        emissiveIntensity: 0.3,
      }),
    []
  );

  const particlesMaterial = useMemo(
    () =>
      new PointsMaterial({
        color: new Color(0xe64b36),
        size: 0.04,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    []
  );

  return (
    <group
      ref={groupRef}
      position={initialPos.toArray()}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={onClick}
    >
      {/* Ligne verticale (segment) */}
      {index < total - 1 && (
        <mesh
          ref={lineRef}
          geometry={new CylinderGeometry(0.02, 0.02, spacing, 8)}
          material={isActive ? activeLineMaterial : lineMaterial}
          position={[0, -spacing / 2, 0]}
          castShadow={quality.enableShadows}
        />
      )}

      {/* Point sphérique */}
      <mesh
        ref={sphereRef}
        geometry={new SphereGeometry(0.18, 32, 32)}
        material={sphereMaterial}
        castShadow={quality.enableShadows}
        receiveShadow={quality.enableShadows}
      />

      {/* Particules */}
      {particles && (
        <points
          ref={particlesRef}
          geometry={particles.geometry}
          material={particlesMaterial}
        />
      )}

    </group>
  );
}

interface TimelineSceneProps {
  activeIndex: number;
  setActiveIndex: (index: number) => void;
}

export function TimelineScene({ activeIndex, setActiveIndex }: TimelineSceneProps) {
  const quality = useDeviceQuality();
  const reducedMotion = useReducedMotion();
  const { camera } = useThree();
  const groupRef = useRef<Group>(null);
  const tubeGeometry = useMemo(() => {
    if (quality.tier === "low") return null;
    const points = education.map((_, i) => {
      const spacing = 3.5;
      const y = (education.length - 1) * spacing * 0.5 - i * spacing;
      return new Vector3(0, y, 0);
    });
    return new TubeGeometry(new CatmullRomCurve3(points), 64, 0.015, 8, false);
  }, [quality.tier]);
  const tubeMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(0x222233),
        metalness: 0.1,
        roughness: 0.3,
      }),
    []
  );

  useFrame(() => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.y = -camera.position.x * 0.005;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Tube central */}
      {tubeGeometry && <mesh geometry={tubeGeometry} material={tubeMaterial} />}

      {/* Items de la timeline */}
      {education.map((item, i) => (
        <TimelineItem3D
          key={item.title}
          item={item}
          index={i}
          total={education.length}
          quality={quality}
          isActive={activeIndex === i}
          onClick={() => setActiveIndex(i)}
        />
      ))}

      <ambientLight intensity={0.5} />
      <pointLight position={[3, 5, 3]} intensity={2} color="#ffffff" distance={20} decay={2} />
    </group>
  );
}

// ============================================
// SECTION PARCOURS COMPLÈTE
// ============================================

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import { PostProcessing } from "./post-processing";
import VisibleFrameLoop from "./visible-frame-loop";
export function EducationSection() {
  const isDesktop = useDesktopViewport();
  const quality = useDeviceQuality();
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section id="parcours" className="relative isolate min-h-screen px-6 py-24">
      {/* Canvas 3D */}
      <div className="absolute inset-0 z-0 overflow-hidden opacity-40" aria-hidden="true">
        {isDesktop && <Canvas
          frameloop="demand"
          camera={{ position: [4, 2, 6], fov: 35 }}
          dpr={[1, quality.dpr]}
          gl={{ alpha: true, antialias: quality.tier !== "low" }}
          style={{ background: "transparent", width: "100%", height: "100%" }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.outputColorSpace = "srgb-linear";
            gl.toneMapping = 1;
            gl.toneMappingExposure = 1.0;
          }}
        >
          <VisibleFrameLoop />
          <Suspense fallback={null}>
            <Environment preset="city" background={false} ground={false} resolution={128} />
            <ambientLight intensity={0.4} />
            <directionalLight
              position={[5, 10, 5]}
              intensity={1.5}
              castShadow={quality.enableShadows}
            />
            <ContactShadows position={[0, -4, 0]} opacity={0.1} scale={20} blur={2} />
            <TimelineScene
              activeIndex={activeIndex}
              setActiveIndex={setActiveIndex}
            />
            <PostProcessing enabled={quality.enablePostProcessing} />
          </Suspense>
        </Canvas>}
      </div>

      {/* Contenu HTML */}
      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">04 — Parcours</p>
        <h2 className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Formation et certifications
        </h2>

        <div className="mt-12 grid gap-8 md:grid-cols-[1fr_2fr]">
          {/* Navigation verticale */}
          <nav
            className="flex flex-col items-center"
            aria-label="Navigation parcours"
            role="tablist"
          >
            {education.map((item, i) => (
              <button
                key={item.title}
                role="tab"
                aria-selected={activeIndex === i}
                aria-controls={`timeline-panel-${i}`}
                id={`timeline-tab-${i}`}
                tabIndex={activeIndex === i ? 0 : -1}
                onClick={() => setActiveIndex(i)}
                onKeyDown={(event) => {
                  let nextIndex: number | null = null;
                  if (event.key === "ArrowDown" || event.key === "ArrowRight") {
                    nextIndex = (i + 1) % education.length;
                  } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
                    nextIndex = (i - 1 + education.length) % education.length;
                  } else if (event.key === "Home") {
                    nextIndex = 0;
                  } else if (event.key === "End") {
                    nextIndex = education.length - 1;
                  }

                  if (nextIndex !== null) {
                    event.preventDefault();
                    setActiveIndex(nextIndex);
                    document.getElementById(`timeline-tab-${nextIndex}`)?.focus();
                  }
                }}
                className={`relative flex flex-col items-center gap-2 w-full transition-all duration-500 ${
                  activeIndex === i
                    ? "text-accent"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                <span
                  className={`relative h-3 w-3 rounded-full transition-all duration-500 ${
                    activeIndex === i
                      ? "bg-accent scale-150 shadow-[0_0_16px_rgba(230,75,54,0.6)]"
                      : "bg-muted/50 hover:bg-muted"
                  }`}
                  aria-hidden="true"
                />
                <time className="text-xs uppercase tracking-[0.1em] font-mono whitespace-nowrap">
                  {item.period}
                </time>
              </button>
            ))}
          </nav>

          {/* Panneau détails */}
          <div className="space-y-8">
            {education.map((item, i) => (
              <article
                key={item.title}
                id={`timeline-panel-${i}`}
                role="tabpanel"
                aria-labelledby={`timeline-tab-${i}`}
                hidden={activeIndex !== i}
                className={`transition-all duration-500 ${
                  activeIndex === i ? "animate-in fade-in slide-in-from-left-4" : "hidden"
                }`}
              >
                <h3 className="font-display text-2xl font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-foreground/80">{item.place}</p>
                <p className="text-sm uppercase tracking-[0.15em] text-accent font-mono">
                  {item.period}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default EducationSection;