"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

// Un seul composant gère les mouvements de toute la page.
// Tout est créé dans matchMedia : sans préférence de mouvement réduit, rien n'est caché au départ.
export default function ScrollMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Titres de section : montée discrète, une seule fois.
      gsap.utils.toArray<HTMLElement>("main section h2").forEach((el) => {
        gsap.from(el, {
          yPercent: 30,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // Étiquettes au-dessus des titres : apparition en fondu.
      gsap.utils.toArray<HTMLElement>("main section .t-eyebrow").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          duration: 0.9,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });

      // Filets de séparation : ils s'éclaircissent. Pas de tracé : il déformerait le contenu.
      gsap.utils.toArray<HTMLElement>("main .hairline").forEach((el) => {
        gsap.from(el, {
          borderTopColor: "rgba(241, 238, 232, 0)",
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });

      // Captures des projets : révélation par masque qui descend.
      gsap.utils.toArray<HTMLElement>("#projets img").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.4,
            ease: "power4.inOut",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          }
        );
      });

      ScrollTrigger.refresh();
    });

    return () => mm.revert();
  });

  return null;
}
