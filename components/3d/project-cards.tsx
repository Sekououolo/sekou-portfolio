"use client";

import { useMemo, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Group,
  Mesh,
  PlaneGeometry,
  MeshPhysicalMaterial,
  Vector3,
  Color,
  Points,
  BufferGeometry,
  Float32BufferAttribute,
  PointsMaterial,
  AdditiveBlending,
} from "three";
import { projects } from "@/data/projects";
import { useDeviceQuality } from "@/hooks/use-device-quality";
import { useDesktopViewport } from "@/hooks/use-desktop-viewport";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ProjectCard3DProps {
  project: (typeof projects)[0];
  index: number;
  quality: ReturnType<typeof useDeviceQuality>;
  progress: MutableRefObject<number>;
  onNavigate: (url: string) => void;
}

function ProjectCard3D({ project, index, quality, progress, onNavigate }: ProjectCard3DProps) {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const glowRef = useRef<Mesh>(null);
  const particlesRef = useRef<Points>(null);
  const elapsedRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const initialPos = useMemo(
    () => new Vector3((index % 2) * 6 - 3, Math.floor(index / 2) * 4 - 2, 0),
    [index]
  );

  const particles = useMemo(() => {
    if (!quality.enableParticles || quality.tier === "low") return null;

    const count = 60;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const distribution = (i * 0.61803398875) % 1;
      positions[i * 3] = (distribution - 0.5) * 2.5;
      positions[i * 3 + 1] = (Math.sin(i * 2.399963229728653) - 0.5) * 1.5;
      positions[i * 3 + 2] = (Math.cos(i * 2.399963229728653) - 0.5) * 0.5 + 0.1;

      sizes[i] = 0.015 + distribution * 0.02;
      velocities[i * 3] = Math.sin(i * 12.9898) * 0.005;
      velocities[i * 3 + 1] = Math.sin(i * 78.233) * 0.005;
      velocities[i * 3 + 2] = Math.sin(i * 37.719) * 0.005;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute("aVelocity", new Float32BufferAttribute(velocities, 3));
    return { geometry };
  }, [quality.enableParticles, quality.tier]);

  useFrame((_, delta) => {
    if (!groupRef.current || quality.reduceMotion) return;

    const t = (elapsedRef.current += delta);
    const p = progress.current;

    // Animation d'entrée décalée
    const entranceDelay = index * 0.15;
    const entranceProgress = Math.min(Math.max((t - entranceDelay) * 0.6, 0), 1);
    const easedEntrance = entranceProgress * entranceProgress * (3 - 2 * entranceProgress);

    // Position avec flottement
    const floatY = Math.sin(t * 0.8 + index) * 0.08;
    const floatX = Math.cos(t * 0.6 + index) * 0.05;

    groupRef.current.position.x = initialPos.x * (1 - easedEntrance * 0.5) + floatX;
    groupRef.current.position.y = initialPos.y * (1 - easedEntrance * 0.5) + floatY;
    groupRef.current.position.z = initialPos.z + easedEntrance * 2;

    // Rotation subtile au hover
    const targetRotX = hovered ? -0.1 : 0;
    const targetRotY = hovered ? 0.1 : 0;
    groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.05;
    groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * 0.05;

    // Scale hover
    const targetScale = hovered ? 1.05 : 1;
    groupRef.current.scale.setScalar(
      groupRef.current.scale.x + (targetScale - groupRef.current.scale.x) * 0.1
    );

    // Opacité basada sur scroll
    const scrollOpacity = 0.02 - p * 0.01;
    const material = meshRef.current?.material;
    if (material instanceof MeshPhysicalMaterial) {
      material.opacity = scrollOpacity;
    }

    // Particules
    const particleGeometry = particlesRef.current?.geometry;
    if (particleGeometry && quality.enableParticles && quality.tier !== "low") {
      const positions = particleGeometry.attributes.position.array as Float32Array;
      const velocities = particleGeometry.attributes.aVelocity.array as Float32Array;
      const count = positions.length / 3;

      for (let i = 0; i < count; i++) {
        positions[i * 3] += velocities[i * 3] * delta * 60;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * delta * 60;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * delta * 60;

        // Rebond sur les bords
        if (Math.abs(positions[i * 3]) > 1.3) velocities[i * 3] *= -1;
        if (Math.abs(positions[i * 3 + 1]) > 0.8) velocities[i * 3 + 1] *= -1;
        if (positions[i * 3 + 2] > 0.5 || positions[i * 3 + 2] < -0.1) velocities[i * 3 + 2] *= -1;
      }
      particleGeometry.attributes.position.needsUpdate = true;
    }
  });

  // Matériau carte avec effet verre
  const cardMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(0x1a1b1f),
        metalness: 0,
        roughness: 0.1,
        transmission: 0.1,
        thickness: 0.05,
        ior: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        side: 2,
        transparent: true,
        opacity: 0.02,
      }),
    []
  );

  // Matériau glow au hover
  const glowMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(0xe64b36),
        metalness: 0,
        roughness: 0,
        transparent: true,
        opacity: 0,
        side: 2,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    []
  );

  const particlesMaterial = useMemo(
    () =>
      new PointsMaterial({
        color: new Color(0xe64b36),
        size: 0.03,
        transparent: true,
        opacity: 0.4,
        sizeAttenuation: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    []
  );

  return (
    <group
      ref={groupRef}
      onPointerOver={() => {
        setHovered(true);
        gsap.to(glowMaterial, { opacity: 0.3, duration: 0.3 });
      }}
      onPointerOut={() => {
        setHovered(false);
        gsap.to(glowMaterial, { opacity: 0, duration: 0.5 });
      }}
      onClick={() => onNavigate(project.liveUrl)}
    >
      {/* Carte principale */}
      <mesh
        ref={meshRef}
        geometry={new PlaneGeometry(2.8, 1.8, 10, 10)}
        material={cardMaterial}
        position={[0, 0, 0.01]}
        castShadow={quality.enableShadows}
        receiveShadow={quality.enableShadows}
      />

      {/* Glow hover */}
      <mesh
        ref={glowRef}
        geometry={new PlaneGeometry(3, 2, 1, 1)}
        material={glowMaterial}
        position={[0, 0, 0.005]}
      />

      {/* Particules */}
      {particles && (
        <points
          ref={particlesRef}
          geometry={particles.geometry}
          material={particlesMaterial}
          position={[0, 0, 0.1]}
        />
      )}

    </group>
  );
}

interface ProjectsSceneProps {
  progress: MutableRefObject<number>;
  onNavigate: (url: string) => void;
}

export function ProjectsScene({ progress, onNavigate }: ProjectsSceneProps) {
  const quality = useDeviceQuality();
  const reducedMotion = useReducedMotion();
  const { camera } = useThree();
  const groupRef = useRef<Group>(null);

  // Parallaxe caméra
  useFrame(() => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.y = -camera.position.x * 0.008;
    groupRef.current.rotation.x = (camera.position.y - 1) * 0.005;
  });

  return (
    <group ref={groupRef} position={[0, 1, -2]}>
      {projects.map((project, i) => (
        <ProjectCard3D
          key={project.slug}
          project={project}
          index={i}
          quality={quality}
          progress={progress}
          onNavigate={onNavigate}
        />
      ))}

      <ambientLight intensity={0.5} />
      <pointLight position={[0, 5, 5]} intensity={2} color="#ffffff" distance={20} decay={2} />
    </group>
  );
}

// ============================================
// SECTION PROJETS COMPLÈTE
// ============================================

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import { PostProcessing } from "./post-processing";
import VisibleFrameLoop from "./visible-frame-loop";

export function ProjectsSection() {
  const isDesktop = useDesktopViewport();
  const quality = useDeviceQuality();
  const progressRef = useRef(0);

  useGSAP(
    () => {
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: "#projets",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
          onUpdate: (self) => {
            progressRef.current = self.progress;
          },
        });
      });
      return () => ctx.revert();
    },
    { dependencies: [] }
  );

  return (
    <section id="projets" className="relative isolate min-h-screen px-6 py-24">
      {/* Canvas 3D */}
      <div className="absolute inset-0 z-0 overflow-hidden opacity-40" aria-hidden="true">
        {isDesktop && <Canvas
          frameloop="demand"
          camera={{ position: [0, 1, 8], fov: 35 }}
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
            <ContactShadows position={[0, -1, 0]} opacity={0.15} scale={30} blur={2} />
            <ProjectsScene progress={progressRef} onNavigate={(url) => window.open(url, "_blank")} />
            <PostProcessing enabled={quality.enablePostProcessing} />
          </Suspense>
        </Canvas>}
      </div>

      {/* Contenu HTML fallback / overlay pour SEO et accessibilité */}
      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">02 — Projets</p>
        <h2 className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Ce que j&apos;ai construit
        </h2>

        <ul className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3" role="list">
          {projects.map((project) => (
            <li
              key={project.slug}
              className="relative rounded-2xl border border-muted/30 overflow-hidden transition-all duration-300 hover:border-accent/50 hover:shadow-[0_20px_60px_rgba(230,75,54,0.15)]"
            >
              <div className="aspect-video relative overflow-hidden">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={`Aperçu de ${project.name}`}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted/20 to-background">
                    <span className="text-foreground/50 text-sm">Aperçu à venir</span>
                  </div>
                )}
              </div>

              <div className="p-6 space-y-4">
                <p className="text-sm uppercase tracking-[0.15em] text-foreground/70">{project.category}</p>
                <h3 className="font-display text-xl font-bold text-foreground">{project.name}</h3>
                <p className="text-foreground/80 text-sm leading-relaxed">{project.summary}</p>

                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-muted/50 px-2.5 py-0.5 text-xs text-foreground/80"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85"
                  >
                    Voir le site
                    <span className="sr-only"> (nouvel onglet)</span>
                  </a>
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-foreground/40 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
                    >
                      Code source
                      <span className="sr-only"> (nouvel onglet)</span>
                    </a>
                  )}
                  {project.contactUrl && (
                    <a
                      href={project.contactUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-foreground/40 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
                    >
                      Contact WhatsApp
                      <span className="sr-only"> (nouvel onglet)</span>
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default ProjectsSection;