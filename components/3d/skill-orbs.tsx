"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, RoundedBox } from "@react-three/drei";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshPhysicalMaterial,
  Points,
  PointsMaterial,
  TextureLoader,
  Vector3,
} from "three";
import { skillCategories } from "@/data/skills";
import { useDeviceQuality } from "@/hooks/use-device-quality";
import { useDesktopViewport } from "@/hooks/use-desktop-viewport";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { PostProcessing } from "./post-processing";
import VisibleFrameLoop from "./visible-frame-loop";

const CATEGORY_COLORS: Record<string, string> = {
  Frontend: "#61dafb",
  Backend: "#e64b36",
  Mobile: "#339933",
  "Base de données": "#38bdf8",
  "Outils et infrastructure": "#f59e0b",
};

const CATEGORY_POSITIONS: Record<string, [number, number, number]> = {
  Frontend: [-4, 1.5, -1],
  Backend: [0, 1.5, -3],
  Mobile: [4, 1.5, -1],
  "Base de données": [-2, 1.5, 2],
  "Outils et infrastructure": [2, 1.5, 2],
};

const TECH_LOGOS = [
  { name: "React", src: "/tech-logos/react.svg", color: "#61dafb" },
  { name: "Next.js", src: "/tech-logos/nextjs.svg", color: "#ffffff" },
  { name: "HTML", src: "/tech-logos/html5.svg", color: "#e34f26" },
  { name: "CSS", src: "/tech-logos/css.svg", color: "#1572b6" },
  { name: "JavaScript", src: "/tech-logos/javascript.svg", color: "#f7df1e" },
  { name: "Laravel", src: "/tech-logos/laravel.svg", color: "#ff2d20" },
  { name: "Spring", src: "/tech-logos/spring.svg", color: "#6db33f" },
  { name: "PHP", src: "/tech-logos/php.svg", color: "#777bb4" },
  { name: "Java", src: "/tech-logos/java.svg", color: "#ffffff" },
  { name: "Python", src: "/tech-logos/python.svg", color: "#3776ab" },
  { name: "Flutter", src: "/tech-logos/flutter.svg", color: "#02569b" },
  { name: "Dart", src: "/tech-logos/dart.svg", color: "#0175c2" },
] as const;

interface TechLogoCardProps {
  logo: (typeof TECH_LOGOS)[number];
  index: number;
  reducedMotion: boolean;
}

function TechLogoCard({ logo, index, reducedMotion }: TechLogoCardProps) {
  const groupRef = useRef<Group>(null);
  const texture = useLoader(TextureLoader, logo.src);
  const baseAngle = (index / TECH_LOGOS.length) * Math.PI * 2;
  const initialPosition = useMemo(
    () =>
      [
        Math.cos(baseAngle) * 3.9,
        1.5 + Math.sin(baseAngle) * 1.7,
        0.65,
      ] as [number, number, number],
    [baseAngle]
  );

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group || reducedMotion) return;

    const angle = baseAngle + clock.elapsedTime * 0.035;
    group.position.set(
      Math.cos(angle) * 3.9,
      1.5 + Math.sin(angle) * 1.7,
      0.65 + Math.sin(angle * 2) * 0.12
    );
    group.rotation.set(
      Math.sin(angle * 0.7) * 0.14,
      Math.cos(angle * 0.5) * 0.2,
      Math.sin(angle * 0.4) * 0.08
    );
  });

  return (
    <group ref={groupRef} position={initialPosition}>
      <RoundedBox args={[0.68, 0.68, 0.1]} radius={0.09} smoothness={3}>
        <meshPhysicalMaterial
          color="#11151d"
          metalness={0.5}
          roughness={0.28}
          clearcoat={0.8}
          emissive={logo.color}
          emissiveIntensity={0.12}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[0.38, 0.38]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

function TechLogoField({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      {TECH_LOGOS.map((logo, index) => (
        <TechLogoCard
          key={logo.name}
          logo={logo}
          index={index}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

interface SkillOrbProps {
  category: (typeof skillCategories)[number];
  index: number;
  quality: ReturnType<typeof useDeviceQuality>;
  onSelect: (category: (typeof skillCategories)[number]) => void;
}

function SkillOrb({ category, index, quality, onSelect }: SkillOrbProps) {
  const meshRef = useRef<Mesh>(null);
  const particlesRef = useRef<Points>(null);
  const elapsedRef = useRef(0);
  const [hovered, setHovered] = useState(false);
  const [selected, setSelected] = useState(false);

  const color = CATEGORY_COLORS[category.title] || "#ffffff";
  const initialPos = useMemo(() => new Vector3(...CATEGORY_POSITIONS[category.title]), [category.title]);

  const particles = useMemo(() => {
    if (!quality.enableParticles || quality.tier === "low") return null;

    const count = quality.tier === "high" ? 80 : 40;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const angles = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const distribution = (i * 0.61803398875) % 1;
      const radius = 1.8 + distribution * 0.5;
      const theta = i * 2.399963229728653;
      const phi = Math.acos(1 - 2 * ((i + 0.5) / count));

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      sizes[i] = 0.02 + distribution * 0.02;
      angles[i] = theta;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute("aAngle", new Float32BufferAttribute(angles, 1));
    return { geometry };
  }, [quality.enableParticles, quality.tier]);

  useFrame((_, delta) => {
    if (!meshRef.current || quality.reduceMotion) return;

    const t = (elapsedRef.current += delta);
    // Animation d'entrée
    const entranceProgress = Math.min(t * 0.8, 1);
    const scale = entranceProgress * (0.8 + (hovered ? 0.3 : 0) + (selected ? 0.4 : 0));
    meshRef.current.scale.setScalar(scale);

    // Flottement
    meshRef.current.position.x = initialPos.x + Math.sin(t * 0.5 + index) * 0.1;
    meshRef.current.position.y = initialPos.y + Math.cos(t * 0.3 + index) * 0.15;
    meshRef.current.position.z = initialPos.z + Math.sin(t * 0.4 + index) * 0.1;

    // Rotation
    meshRef.current.rotation.y = t * 0.1;
    meshRef.current.rotation.x = Math.sin(t * 0.2) * 0.1;

    // Matériau : intensité fresnel basée sur hover
    // Particules orbitales
    const particleGeometry = particlesRef.current?.geometry;
    if (particleGeometry && quality.enableParticles && quality.tier !== "low") {
      const positions = particleGeometry.attributes.position.array as Float32Array;
      const angles = particleGeometry.attributes.aAngle.array as Float32Array;
      const count = positions.length / 3;

      for (let i = 0; i < count; i++) {
        angles[i] += delta * (0.3 + (i % 3) * 0.1) * (hovered ? 2 : 1);
        const radius = 1.8 + (i % 5) * 0.1;
        const phi = (i / count) * Math.PI;
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(angles[i]);
        positions[i * 3 + 1] = radius * Math.cos(phi);
        positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(angles[i]);
      }
      particleGeometry.attributes.position.needsUpdate = true;
    }
  });

  const handleClick = () => {
    setSelected((s) => !s);
    onSelect(category);
  };

  // Matériau fresnel custom pour l'orbe
  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(color),
        metalness: 0.1,
        roughness: 0.1,
        transmission: 0.3,
        thickness: 0.5,
        ior: 1.33,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.9,
        side: 2,
      }),
    [color]
  );

  const particlesMaterial = useMemo(
    () =>
      new PointsMaterial({
        color: new Color(color),
        size: 0.04,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [color]
  );

  return (
    <group
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={handleClick}
    >
      <mesh
        ref={meshRef}
        geometry={new IcosahedronGeometry(1, 6)}
        material={material}
        position={initialPos.toArray()}
        castShadow={quality.enableShadows}
        receiveShadow={quality.enableShadows}
      />
      {particles && (
        <points
          ref={particlesRef}
          geometry={particles.geometry}
          material={particlesMaterial}
          position={initialPos.toArray()}
        />
      )}

    </group>
  );
}

interface SkillOrbsSceneProps {
  onCategorySelect: (category: (typeof skillCategories)[number]) => void;
}

export function SkillOrbsScene({ onCategorySelect }: SkillOrbsSceneProps) {
  const quality = useDeviceQuality();
  const reducedMotion = useReducedMotion();
  const { camera } = useThree();
  const groupRef = useRef<Group>(null);

  // Parallaxe souris
  useFrame(() => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.y = -camera.position.x * 0.015;
    groupRef.current.rotation.x = (camera.position.y - 1.5) * 0.01;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <Suspense fallback={null}>
        <TechLogoField reducedMotion={reducedMotion} />
      </Suspense>
      {skillCategories.map((category, i) => (
        <SkillOrb
          key={category.title}
          category={category}
          index={i}
          quality={quality}
          onSelect={onCategorySelect}
        />
      ))}

      {/* Lumière d'ambiance pour les orbes */}
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 5, 0]} intensity={2} color="#ffffff" distance={15} decay={2} />
    </group>
  );
}

// ============================================
// COMPOSANT SECTION COMPÉTENCES COMPLET
// ============================================

export function SkillsSection() {
  const isDesktop = useDesktopViewport();
  const quality = useDeviceQuality();
  const [selectedCategory, setSelectedCategory] = useState<(typeof skillCategories)[number] | null>(null);

  return (
    <section id="competences" className="relative isolate min-h-screen px-6 py-24">
      {/* Canvas 3D */}
      <div className="absolute inset-0 z-0 overflow-hidden opacity-40" aria-hidden="true">
        {isDesktop && <Canvas
          frameloop="demand"
          camera={{ position: [0, 1.5, 8], fov: 40 }}
          dpr={[1, quality.dpr]}
          gl={{ alpha: true, antialias: quality.tier !== "low", preserveDrawingBuffer: false }}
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
            <ContactShadows position={[0, -0.5, 0]} opacity={0.2} scale={20} blur={2} />
            <SkillOrbsScene onCategorySelect={setSelectedCategory} />
            <PostProcessing enabled={quality.enablePostProcessing} />
          </Suspense>
        </Canvas>}
      </div>

      {/* Contenu HTML */}
      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">03 — Compétences</p>
        <h2 className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Ce que je maîtrise
        </h2>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((category) => {
            const isSelected = selectedCategory?.title === category.title;
            return (
              <article
                key={category.title}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                className={`relative rounded-2xl border p-6 backdrop-blur-sm transition-all duration-500 ${
                  isSelected
                    ? "border-accent/50 bg-accent/10 shadow-[0_0_40px_rgba(230,75,54,0.15)]"
                    : "border-muted/30 bg-background/40 hover:border-accent/50"
                }`}
                onClick={() => setSelectedCategory(isSelected ? null : category)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedCategory(isSelected ? null : category);
                  }
                }}
              >
                <h3 className="font-display text-lg font-bold text-foreground">
                  {category.title}
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <li
                      key={skill}
                      className={`rounded-full border px-3 py-1 text-sm transition-all ${
                        isSelected
                          ? "border-accent/50 bg-accent/10 text-accent"
                          : "border-muted/50 text-foreground/80 hover:border-accent/50"
                      }`}
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {selectedCategory && (
          <div className="mt-10 rounded-2xl border border-accent/30 bg-accent/5 p-6 animate-in fade-in slide-in-from-bottom-4">
            <h4 className="font-display text-lg font-bold text-accent">
              Détails : {selectedCategory.title}
            </h4>
            <ul className="mt-4 flex flex-wrap gap-2">
              {selectedCategory.skills.map((skill) => (
                <li key={skill} className="rounded-full bg-accent/10 px-3 py-1 text-sm text-accent">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

export default SkillsSection;