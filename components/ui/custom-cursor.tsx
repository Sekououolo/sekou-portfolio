"use client";

import { useEffect, useRef } from "react";

// Curseur personnalisé, uniquement sur ordinateur avec souris ou pavé tactile précis.
// Il est purement décoratif (aria-hidden). Sur téléphone, rien n'est rendu visuellement.
export default function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)");
    if (!fine.matches) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    root.classList.add("has-cursor");

    let x = -100;
    let y = -100;
    let rx = -100;
    let ry = -100;
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (dot.current) {
        dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    };

    // L'anneau s'agrandit au survol d'un élément cliquable.
    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const interactive = target?.closest(
        "a, button, [role='button'], [data-cursor]"
      );
      if (ring.current) {
        ring.current.dataset.active = interactive ? "true" : "false";
      }
    };

    const setVisible = (visible: boolean) => {
      const value = visible ? "1" : "0";
      if (dot.current) dot.current.style.opacity = value;
      if (ring.current) ring.current.style.opacity = value;
    };

    // L'anneau suit la souris avec un léger retard. Avec « réduire les animations », il n'y a aucun retard.
    const tick = () => {
      const ease = reduce.matches ? 1 : 0.18;
      rx += (x - rx) * ease;
      ry += (y - ry) * ease;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      }
      frame = requestAnimationFrame(tick);
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerenter", onEnter);
    frame = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerenter", onEnter);
      cancelAnimationFrame(frame);
      root.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[80] -ml-4 -mt-4 h-8 w-8 rounded-full border border-accent transition-[width,height,margin,background-color] duration-300 data-[active=true]:-ml-7 data-[active=true]:-mt-7 data-[active=true]:h-14 data-[active=true]:w-14 data-[active=true]:bg-accent/10"
      />
      <div
        ref={dot}
        aria-hidden="true"
        className="cursor-dot pointer-events-none fixed left-0 top-0 z-[81] -ml-[3px] -mt-[3px] h-[6px] w-[6px] rounded-full bg-accent"
      />
    </>
  );
}
