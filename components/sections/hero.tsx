"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeroOrbLoader from "@/components/3d/hero-orb-loader";

const INTRO =
  "Je conçois et développe des expériences numériques modernes, performantes et utiles.";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  // Entrée animée : désactivée si la personne a demandé moins d'animations.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-line", {
          yPercent: 110,
          duration: 1.2,
          ease: "power4.out",
          stagger: 0.12,
          delay: 0.1,
        });
        gsap.from(".hero-fade", {
          opacity: 0,
          y: 24,
          duration: 1,
          ease: "power3.out",
          stagger: 0.08,
          delay: 0.7,
        });
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      aria-labelledby="hero-titre"
      className="relative isolate flex min-h-svh flex-col overflow-hidden"
    >
      {/* Objet 3D abstrait, placé derrière le texte */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute right-[-18%] top-[4%] h-[72%] w-[92%] md:right-[-4%] md:top-[8%] md:h-[84%] md:w-[62%]">
          <HeroOrbLoader />
        </div>
      </div>

      <div className="container-editorial flex min-h-svh flex-1 flex-col justify-between gap-10 pt-28 pb-10">
        <div className="hero-fade t-eyebrow flex items-center justify-between">
          <span>Bamako, Mali</span>
          <span>Portfolio</span>
        </div>

        <h1
          id="hero-titre"
          className="t-display select-none"
          style={{ fontSize: "clamp(3.25rem, 13.2vw, 15rem)" }}
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="hero-line block">SEKOU</span>
          </span>
          <span className="block overflow-hidden pb-[0.06em] md:pl-[4vw]">
            <span className="hero-line block">OUOLOGUEM</span>
          </span>
        </h1>

        <div className="grid-12 items-end gap-y-10">
          <div className="hero-fade col-span-12 md:col-span-4">
            <span aria-hidden="true" className="mb-4 block h-2.5 w-2.5 bg-accent" />
            <p className="font-display text-xl font-bold tracking-[0.12em] md:text-2xl">
              FULL STACK DEVELOPER
            </p>
          </div>

          <p className="hero-fade t-lead col-span-12 max-w-md md:col-span-4 md:col-start-6">
            {INTRO}
          </p>

          <figure className="hero-fade relative col-span-12 ml-auto w-full max-w-xs md:col-span-3 md:col-start-10">
            <div
              aria-hidden="true"
              className="absolute -bottom-3 -left-3 h-full w-full border border-accent"
            />
            <div className="relative flex aspect-[3/4] items-center justify-center border border-line bg-[#101010]">
              {/* Remplacer ce bloc par <Image> avec la vraie photo,
                  et l'alt « Portrait de Sekou Moussa Ouologuem ». */}
              <span className="t-eyebrow">Photo à venir</span>
            </div>
          </figure>
        </div>

        <a
          href="#a-propos"
          className="hero-fade t-eyebrow flex w-fit items-center gap-4 transition-colors hover:text-foreground"
        >
          <span aria-hidden="true" className="relative block h-14 w-px overflow-hidden bg-line">
            <span className="scroll-line absolute inset-x-0 top-0 h-1/2 bg-accent" />
          </span>
          Défiler
        </a>
      </div>
    </section>
  );
}
