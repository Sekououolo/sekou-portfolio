"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import { PostProcessing } from "@/components/3d/post-processing";
import { FloatingIcons } from "@/components/3d/floating-icons";
import VisibleFrameLoop from "@/components/3d/visible-frame-loop";
import { about } from "@/data/profile";
import { useDeviceQuality } from "@/hooks/use-device-quality";
import { useDesktopViewport } from "@/hooks/use-desktop-viewport";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const isDesktop = useDesktopViewport();
  const quality = useDeviceQuality();
  const progressRef = useRef(0);

  useGSAP(
    () => {
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: "#a-propos",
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
    <section id="a-propos" className="relative isolate min-h-screen px-6 py-24" aria-labelledby="a-propos-titre">
      {/* Canvas 3D avec icônes flottantes */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-40" aria-hidden="true">
        {isDesktop && <Canvas
          frameloop="demand"
          camera={{ position: [0, 1.5, 6], fov: 40 }}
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
            <ambientLight intensity={0.5} />
            <directionalLight
              position={[5, 10, 5]}
              intensity={1.5}
              castShadow={quality.enableShadows}
            />
            <ContactShadows position={[0, 0, 0]} opacity={0.1} scale={20} blur={2} />
            <FloatingIcons progress={progressRef} />
            <PostProcessing enabled={quality.enablePostProcessing} />
          </Suspense>
        </Canvas>}
      </div>

      {/* Contenu principal */}
      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="text-sm uppercase tracking-[0.3em] text-foreground/70">01 — À propos</p>
        <h2 id="a-propos-titre" className="font-display mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Qui je suis
        </h2>

        <div className="mt-12 grid gap-12 md:grid-cols-[2fr_1fr]">
          <div className="space-y-6 text-lg leading-relaxed text-foreground/80">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <aside aria-label="Informations complémentaires" className="space-y-10">
            <div>
              <h3 className="font-display text-sm uppercase tracking-[0.2em] text-foreground/70">
                Domaines d&apos;intérêt
              </h3>
              <ul className="mt-4 space-y-3 text-foreground/80">
                {about.interests.map((interest) => (
                  <li key={interest} className="flex items-center gap-3">
                    <span className="relative h-2 w-2 rounded-full bg-accent/50" aria-hidden="true" />
                    {interest}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm uppercase tracking-[0.2em] text-foreground/70">
                Langues
              </h3>
              <ul className="mt-4 space-y-3 text-foreground/80">
                {about.languages.map((language) => (
                  <li key={language.name} className="flex items-center gap-3">
                    <span className="text-foreground font-medium">{language.name}</span>
                    <span className="text-foreground/60">—</span>
                    <span className="text-foreground/80">{language.level}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}