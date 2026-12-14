"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  ContactShadows,
} from "@react-three/drei";
import {
  SphereGeometry,
  IcosahedronGeometry,
  Mesh,
  Color,
  Group,
  Float32BufferAttribute,
  BufferGeometry,
  Points,
  PointsMaterial,
  AdditiveBlending,
  ShaderMaterial,
} from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PostProcessing } from "./post-processing";
import { useDeviceQuality } from "@/hooks/use-device-quality";
import {
  gradientBackgroundVertex,
  gradientBackgroundFragment,
  fresnelVertex,
  fresnelFragment,
} from "@/lib/shaders";

gsap.registerPlugin(ScrollTrigger);

// ============================================
// OBJET PRINCIPAL : Sphère morphing avec fresnel
// ============================================

function HeroObject({
  progress,
  quality,
}: {
  progress: React.MutableRefObject<number>;
  quality: ReturnType<typeof useDeviceQuality>;
}) {
  const meshRef = useRef<Mesh>(null);
  const elapsedRef = useRef(0);
  const morphRef = useRef(0);

  // Matériau fresnel custom
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: fresnelVertex,
        fragmentShader: fresnelFragment,
        uniforms: {
          uColorInner: { value: new Color(0x101114) },
          uColorOuter: { value: new Color(0xe64b36) },
          uPower: { value: 3.5 },
          uIntensity: { value: 1.8 },
          uTime: { value: 0 },
        },
        transparent: true,
        side: 2, // DoubleSide
        depthWrite: false,
      }),
    []
  );

  // Géométrie icosaèdre subdivisé pour morphing
  const geometry = useMemo(() => {
    const geo = new IcosahedronGeometry(1.2, 8);
    // Ajouter attribut pour morphing
    const positions = geo.attributes.position;
    const morphTargets = new Float32Array(positions.count * 3);
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      const len = Math.sqrt(x * x + y * y + z * z);
      // Cible : sphère légèrement déformée
      morphTargets[i * 3] = (x / len) * 1.5 * (1 + Math.sin(i * 0.1) * 0.2);
      morphTargets[i * 3 + 1] = (y / len) * 1.5 * (1 + Math.cos(i * 0.1) * 0.2);
      morphTargets[i * 3 + 2] = (z / len) * 1.5 * (1 + Math.sin(i * 0.05) * 0.2);
    }
    geo.setAttribute("morphTarget0", new Float32BufferAttribute(morphTargets, 3));
    geo.morphAttributes.position = [geo.getAttribute("morphTarget0")];
    return geo;
  }, []);

  useFrame((_, delta) => {
    const t = (elapsedRef.current += delta);
    const p = progress.current;

    const objectMaterial = meshRef.current?.material;
    if (objectMaterial instanceof ShaderMaterial) {
      objectMaterial.uniforms.uTime.value = t;
    }

    // Rotation lente continue
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.05;
      meshRef.current.rotation.x = Math.sin(t * 0.1) * 0.1;
    }

    // Morphing basé sur scroll
    const targetMorph = p * 0.7; // Morph vers 70% à la fin du hero
    morphRef.current += (targetMorph - morphRef.current) * 0.02;

    if (meshRef.current) {
      if (meshRef.current.morphTargetInfluences) {
        meshRef.current.morphTargetInfluences[0] = morphRef.current;
      }
    }

    // Scale basé sur scroll
    const scale = 1 + p * 0.3;
    if (meshRef.current) {
      meshRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        position={[0, 0.5, 0]}
        castShadow={quality.enableShadows}
        receiveShadow={quality.enableShadows}
      />
      {/* Anneaux orbitaux */}
      <OrbitRings quality={quality} />
    </group>
  );
}

function OrbitRings({ quality }: { quality: ReturnType<typeof useDeviceQuality> }) {
  const ringsRef = useRef<Group>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (!ringsRef.current || quality.reduceMotion) return;
    const t = (elapsedRef.current += delta);

    ringsRef.current.rotation.y = t * 0.02;
    ringsRef.current.rotation.x = Math.sin(t * 0.05) * 0.1;

  });

  const rings = useMemo(() => {
    if (!quality.enableParticles || quality.tier === "low") return [];

    const ringGeometries = [];
    for (let i = 0; i < 3; i++) {
      const radius = 2.5 + i * 0.8;
      const geo = new BufferGeometry();
      const segments = 128;
      const positions = new Float32Array(segments * 3);
      for (let j = 0; j < segments; j++) {
        const theta = (j / segments) * Math.PI * 2;
        const tilt = (i % 2 === 0 ? 1 : -1) * 0.3;
        positions[j * 3] = Math.cos(theta) * radius;
        positions[j * 3 + 1] = Math.sin(theta) * radius * 0.1 + tilt;
        positions[j * 3 + 2] = Math.sin(theta) * radius;
      }
      geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
      ringGeometries.push(geo);
    }
    return ringGeometries;
  }, [quality.enableParticles, quality.tier]);

  return (
    <group ref={ringsRef}>
      {rings.map((geo, i) => (
        <mesh
          key={i}
          geometry={geo}
          material={
            new PointsMaterial({
              color: 0xe64b36,
              size: 0.03,
              transparent: true,
              opacity: 0.15 * (1 - i * 0.2),
              depthWrite: false,
              blending: AdditiveBlending,
            })
          }
        />
      ))}
    </group>
  );
}

// ============================================
// ARRIÈRE-PLAN DYNAMIQUE : Sphère géante avec shader gradient
// ============================================

function DynamicBackground({ quality }: { quality: ReturnType<typeof useDeviceQuality> }) {
  const meshRef = useRef<Mesh>(null);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: gradientBackgroundVertex,
        fragmentShader: gradientBackgroundFragment,
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new Color(0x0a0a0c) },
          uColorB: { value: new Color(0x1a0f0c) },
          uColorC: { value: new Color(0x101114) },
          uResolution: { value: [1, 1] },
        },
        side: 1, // BackSide pour être à l'intérieur
        depthWrite: false,
      }),
    []
  );
  const geometry = useMemo(
    () => new SphereGeometry(100, quality.tier === "high" ? 32 : 16, quality.tier === "high" ? 32 : 16),
    [quality.tier]
  );

  useFrame((state, delta) => {
    const currentMaterial = meshRef.current?.material;
    if (!(currentMaterial instanceof ShaderMaterial)) return;
    currentMaterial.uniforms.uTime.value += delta;
    currentMaterial.uniforms.uResolution.value = [state.size.width, state.size.height];
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      scale={[-1, 1, 1]}
    />
  );
}

// ============================================
// PARTICULES AMBIANTES
// ============================================

function AmbientParticles({
  quality,
}: {
  quality: ReturnType<typeof useDeviceQuality>;
}) {
  const count = quality.tier === "high" ? 3000 : quality.tier === "medium" ? 1500 : 500;
  const pointsRef = useRef<Points>(null);
  const elapsedRef = useRef(0);
  const geometry = useMemo(() => {
    if (!quality.enableParticles) return null;

    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Distribution dans un volume hémisphérique
      const distribution = (i * 0.61803398875) % 1;
      const r = 10 + distribution * 20;
      const theta = i * 2.399963229728653;
      const phi = Math.acos(1 - 2 * ((i + 0.5) / count)) * 0.5;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) + 2;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      sizes[i] = 0.02 + distribution * 0.04;
    }

    const pointsGeometry = new BufferGeometry();
    pointsGeometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    pointsGeometry.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
    return pointsGeometry;
  }, [count, quality.enableParticles]);

  useFrame((_, delta) => {
    const pointsGeometry = pointsRef.current?.geometry;
    if (!pointsGeometry || quality.reduceMotion) return;

    const t = (elapsedRef.current += delta);
    const positions = pointsGeometry.attributes.position.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Flottement lent
      positions[i3] += Math.sin(t * 0.2 + i) * 0.0005;
      positions[i3 + 1] += Math.cos(t * 0.15 + i) * 0.0005;
      positions[i3 + 2] += Math.sin(t * 0.1 + i) * 0.0005;

      // Drift vers le bas très lent
      positions[i3 + 1] -= 0.0001;

      // Reset si trop bas
      if (positions[i3 + 1] < -5) {
        positions[i3 + 1] = 25;
      }
    }

    pointsGeometry.attributes.position.needsUpdate = true;
  });

  if (!geometry) return null;

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
          color={0xe64b36}
          transparent
          opacity={0.4}
          sizeAttenuation
          depthWrite={false}
          blending={AdditiveBlending}
        />
    </points>
  );
}

// ============================================
// OMbre de contact au sol
// ============================================

function GroundShadow() {
  return (
    <ContactShadows
      position={[0, 0.01, 0]}
      opacity={0.3}
      scale={8}
      blur={2}
      far={10}
      resolution={256}
    />
  );
}

// ============================================
// SCÈNE HERO PRINCIPALE
// ============================================

interface HeroSceneProps {
  progress: React.MutableRefObject<number>;
}

export function HeroScene({ progress }: HeroSceneProps) {
  const quality = useDeviceQuality();

  // Caméra animée au scroll
  useGSAP(
    () => {
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: "#hero-scroll",
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          onUpdate: (self) => {
            progress.current = self.progress;
          },
        });
      });
      return () => ctx.revert();
    },
    { dependencies: [] }
  );

  return (
    <Canvas
      camera={{ position: [0, 1.5, 6], fov: 45 }}
      dpr={[1, quality.dpr]}
      gl={{
        alpha: true,
        antialias: quality.tier !== "low",
        preserveDrawingBuffer: false,
        powerPreference: "high-performance",
      }}
      style={{ background: "transparent" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.outputColorSpace = "srgb-linear";
        gl.toneMapping = 1; // ACESFilmicToneMapping
        gl.toneMappingExposure = 1.0;
      }}
    >
      <Suspense fallback={null}>
        {/* Arrière-plan dynamique */}
        <DynamicBackground quality={quality} />

        {/* Éclairage */}
        <Environment
          preset="city"
          background={false}
          ground={false}
          resolution={quality.tier === "high" ? 256 : 128}
        />

        <ambientLight intensity={0.4} color="#ffffff" />
        <directionalLight
          position={[5, 10, 5]}
          intensity={2}
          color="#fff5eb"
          castShadow={quality.enableShadows}
          shadow-mapSize={quality.tier === "high" ? 2048 : 1024}
          shadow-camera-far={20}
          shadow-camera-near={0.1}
          shadow-bias={-0.001}
        />
        <directionalLight
          position={[-3, 5, -3]}
          intensity={0.8}
          color="#ff6b4a"
        />
        <pointLight position={[0, 3, 0]} intensity={1} color="#e64b36" distance={10} decay={2} />

        {/* Objet principal hero */}
        <HeroObject progress={progress} quality={quality} />

        {/* Particules ambiantes */}
        <AmbientParticles quality={quality} />

        {/* Ombre au sol */}
        <GroundShadow />

        {/* Post-processing */}
        <PostProcessing
          enabled={quality.enablePostProcessing}
          bloomIntensity={0.4}
          bloomThreshold={0.7}
          vignetteIntensity={0.4}
          dofEnabled={quality.tier === "high"}
        />
      </Suspense>
    </Canvas>
  );
}

// ============================================
// CONTENU HERO (TITRE, TEXTE, CTA) - Rendu HTML par-dessus le canvas
// ============================================

export function HeroContent() {
  useGSAP(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-title",
        { opacity: 0, y: 60, filter: "blur(20px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.2,
          ease: "power3.out",
          delay: 0.3,
        }
      );

      gsap.fromTo(
        ".hero-tagline",
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.6 }
      );

      gsap.fromTo(
        ".hero-cta",
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "back.out(1.7)", delay: 0.9 }
      );

      gsap.fromTo(
        ".hero-scroll-indicator",
        { opacity: 0 },
        { opacity: 1, duration: 1, ease: "none", delay: 1.5 }
      );
    });
    return () => ctx.revert();
  });

  return (
    <div className="relative z-10 flex flex-col items-center gap-6 text-center">
      <p className="text-sm uppercase tracking-[0.3em] text-foreground/80 hero-tagline">
        Développeur Web & Creative Coder
      </p>

      <h1 className="font-display text-5xl font-bold tracking-tight text-foreground hero-title sm:text-7xl lg:text-8xl [text-shadow:0_4px_32px_rgba(230,75,54,0.3)]">
        SEKOU MOUSSA
        <br />
        <span className="text-accent">OUOLOGUEM</span>
      </h1>

      <p className="max-w-xl text-lg text-foreground/90 hero-tagline [text-shadow:0_1px_12px_rgba(16,17,20,0.9)]">
        Je conçois et développe des expériences numériques immersives,
        performantes et mémorables.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 hero-cta">
        <a
          href="#a-propos"
          className="relative group rounded-full bg-foreground px-8 py-3 text-sm font-medium text-background transition-all hover:scale-105 hover:shadow-[0_8px_32px_rgba(230,75,54,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Découvrir mon travail
          <span className="absolute inset-0 rounded-full bg-accent opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
        </a>
        <a
          href="#contact"
          className="rounded-full border border-foreground/40 px-8 py-3 text-sm font-medium text-foreground transition-all hover:border-accent hover:text-accent hover:bg-foreground/5"
        >
          Me contacter
        </a>
      </div>

      <div className="hero-scroll-indicator flex flex-col items-center gap-2 text-foreground/60 animate-bounce">
        <span className="text-xs uppercase tracking-[0.2em]">Descendre</span>
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

// ============================================
// WRAPPER HERO COMPLET
// ============================================

export function HeroSection() {
  const progress = useRef(0);

  return (
    <section id="hero-scroll" className="relative h-[220vh] min-h-[900px]">
      {/* Canvas 3D immersif */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <HeroScene progress={progress} />
      </div>

      {/* Voile dégradé pour contraste texte */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,rgba(16,17,20,0.95)_0%,rgba(16,17,20,0.6)_40%,rgba(16,17,20,0)_80%)]"
      />

      {/* Contenu HTML par-dessus */}
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center gap-6 overflow-hidden px-6 pt-16">
        <HeroContent />
      </div>
    </section>
  );
}

export default HeroSection;