"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Group,
  SphereGeometry,
  MeshPhysicalMaterial,
  Color,
  Points,
  BufferGeometry,
  Float32BufferAttribute,
  PointsMaterial,
  AdditiveBlending,
  RingGeometry,
} from "three";
import { profile } from "@/data/profile";
import { useDeviceQuality } from "@/hooks/use-device-quality";
import { useDesktopViewport } from "@/hooks/use-desktop-viewport";
export function ContactScene() {
  const quality = useDeviceQuality();
  const { camera } = useThree();
  const groupRef = useRef<Group>(null);
  const particlesRef = useRef<Points>(null);
  const ringsRef = useRef<Group>(null);
  const elapsedRef = useRef(0);

  const particles = useMemo(() => {
    if (!quality.enableParticles || quality.tier === "low") return null;

    const count = quality.tier === "high" ? 1500 : 800;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const velocities = new Float32Array(count * 3);
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Distribution hémisphérique devant la caméra
      const distribution = (i * 0.61803398875) % 1;
      const r = 3 + distribution * 8;
      const theta = i * 2.399963229728653;
      const phi = Math.acos(((i % count) / count) * 0.5);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) - 1;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 2;

      sizes[i] = 0.015 + distribution * 0.025;
      velocities[i * 3] = Math.sin(i * 12.9898) * 0.0025;
      velocities[i * 3 + 1] = Math.sin(i * 78.233) * 0.0025;
      velocities[i * 3 + 2] = Math.sin(i * 37.719) * 0.0025;
      alphas[i] = 0.3 + distribution * 0.4;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute("aVelocity", new Float32BufferAttribute(velocities, 3));
    geometry.setAttribute("aAlpha", new Float32BufferAttribute(alphas, 1));
    return { geometry };
  }, [quality.enableParticles, quality.tier]);

  // Anneaux décoratifs
  const rings = useMemo(() => {
    if (!quality.enableParticles || quality.tier === "low") return [];

    const ringGeoms = [];
    for (let i = 0; i < 3; i++) {
      const radius = 1.5 + i * 0.8;
      const geo = new RingGeometry(radius, radius + 0.02, 64);
      ringGeoms.push(geo);
    }
    return ringGeoms;
  }, [quality.enableParticles, quality.tier]);

  useFrame((_, delta) => {
    if (quality.reduceMotion) return;

    const t = (elapsedRef.current += delta);

    // Parallaxe caméra
    if (groupRef.current) {
      groupRef.current.rotation.y = -camera.position.x * 0.01;
      groupRef.current.rotation.x = (camera.position.y - 1) * 0.005;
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

        // Drift lent vers le bas
        positions[i * 3 + 1] -= delta * 0.05;

        // Reset si trop loin
        if (positions[i * 3 + 1] < -5) {
          positions[i * 3 + 1] = 5;
          positions[i * 3] = (Math.random() - 0.5) * 10;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
        }
      }
      particleGeometry.attributes.position.needsUpdate = true;
    }

    // Anneaux rotation
    if (ringsRef.current) {
      ringsRef.current.rotation.y = t * 0.03;
      ringsRef.current.rotation.x = Math.sin(t * 0.1) * 0.2;
    }
  });

  // Matériaux anneaux
  const ringMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(0xe64b36),
        metalness: 0.3,
        roughness: 0.2,
        transparent: true,
        opacity: 0.15,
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
    <group ref={groupRef} position={[0, 0, -2]}>
      {/* Sphère centrale décorative */}
      <mesh
        geometry={new SphereGeometry(1.2, 64, 64)}
        material={new MeshPhysicalMaterial({
          color: new Color(0x101114),
          metalness: 0.1,
          roughness: 0.1,
          transmission: 0.2,
          thickness: 0.5,
          ior: 1.33,
          clearcoat: 1,
          clearcoatRoughness: 0.1,
          transparent: true,
          opacity: 0.3,
        })}
        position={[0, 0.5, 0]}
        castShadow={quality.enableShadows}
        receiveShadow={quality.enableShadows}
      />

      {/* Anneaux orbitaux */}
      <group ref={ringsRef} position={[0, 0.5, 0]}>
        {rings.map((geo, i) => (
          <mesh key={i} geometry={geo} material={ringMaterial} rotation={[-Math.PI / 2, 0, i * 0.5]} />
        ))}
      </group>

      {/* Particules */}
      {particles && (
        <points
          ref={particlesRef}
          geometry={particles.geometry}
          material={particlesMaterial}
        />
      )}

      <ambientLight intensity={0.5} />
      <pointLight position={[0, 3, 3]} intensity={2} color="#e64b36" distance={10} decay={2} />
      <pointLight position={[3, 5, 0]} intensity={1.5} color="#ffffff" distance={15} decay={2} />
    </group>
  );
}

// ============================================
// FORMULAIRE CONTACT 3D
// ============================================

function ContactForm3D() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    const subject = encodeURIComponent(`Message depuis le portfolio de ${name}`);
    const body = encodeURIComponent(`${message}\n\n---\nDe : ${name} <${email}>`);

    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;

    setStatus("success");
    setTimeout(() => setStatus("idle"), 3000);
    setName("");
    setEmail("");
    setMessage("");
  };

  const fieldClass =
    "w-full rounded-lg border border-muted/50 bg-transparent px-4 py-3 text-foreground placeholder:text-foreground/50 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
      <h3 className="font-display text-xl font-bold text-foreground">Écrivez-moi</h3>
      <p className="text-sm text-foreground/70">Une opportunité, un projet ou une question ?</p>

      <div className="space-y-2">
        <label htmlFor="contact-name-3d" className="text-sm text-foreground/80">
          Nom
        </label>
        <input
          id="contact-name-3d"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={fieldClass}
          disabled={status === "sending"}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="contact-email-3d" className="text-sm text-foreground/80">
          Email
        </label>
        <input
          id="contact-email-3d"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={fieldClass}
          disabled={status === "sending"}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="contact-message-3d" className="text-sm text-foreground/80">
          Message
        </label>
        <textarea
          id="contact-message-3d"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={fieldClass}
          disabled={status === "sending"}
        />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:opacity-85 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === "sending" ? "Envoi..." : status === "success" ? "✓ Message prêt !" : "Préparer mon message"}
      </button>

      <p className="text-xs text-foreground/50 text-center">
        Ouvre votre client mail avec le message pré-rempli.
      </p>
    </form>
  );
}

// ============================================
// SECTION CONTACT COMPLÈTE
// ============================================

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import { PostProcessing } from "./post-processing";
import VisibleFrameLoop from "./visible-frame-loop";

export function ContactSection() {
  const isDesktop = useDesktopViewport();
  const quality = useDeviceQuality();

  return (
    <section id="contact" className="relative isolate min-h-screen px-6 py-24">
      {/* Canvas 3D */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-35" aria-hidden="true">
        {isDesktop && <Canvas
          frameloop="demand"
          camera={{ position: [0, 1, 6], fov: 40 }}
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
            <ContactShadows position={[0, -1, 0]} opacity={0.15} scale={20} blur={2} />
            <ContactScene />
            <PostProcessing enabled={quality.enablePostProcessing} />
          </Suspense>
        </Canvas>}
      </div>

      {/* Contenu HTML fallback */}
      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">05 — Contact</p>
        <h2 className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Parlons-en
        </h2>
        <p className="mt-4 max-w-xl text-lg text-foreground/80">
          Une opportunité, un projet ou une question ? Écrivez-moi.
        </p>

        <div className="mt-12 grid gap-12 md:grid-cols-[1fr_1.5fr]">
          <div className="space-y-6 text-foreground/80">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-foreground/70">Email</p>
              <a
                href={`mailto:${profile.email}`}
                className="mt-1 inline-block break-all text-foreground underline underline-offset-4 hover:text-accent"
              >
                {profile.email}
              </a>
            </div>

            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-foreground/70">GitHub</p>
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-foreground underline underline-offset-4 hover:text-accent"
              >
                github.com/Sekououolo
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </div>

            {profile.linkedin && (
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-foreground/70">LinkedIn</p>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-foreground underline underline-offset-4 hover:text-accent"
                >
                  Mon profil
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </div>
            )}
          </div>

          <ContactForm3D />
        </div>
      </div>
    </section>
  );
}

export default ContactSection;