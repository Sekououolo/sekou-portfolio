"use client";

import { useEffect, useRef } from "react";
import DeskLoader from "@/components/3d/desk-loader";
import ScreenPanel from "@/components/3d/screen-panel";
import {
  createScreenAnchor,
  type ScreenAnchor,
} from "@/components/3d/screen-anchor";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { useWebGLSupport } from "@/hooks/use-webgl-support";

export default function DeskSection() {
  const hasWebGL = useWebGLSupport();
  const progress = useScrollProgress("bureau-scroll");
  const anchor = useRef<ScreenAnchor>(createScreenAnchor());
  const panel = useRef<HTMLDivElement>(null);

  // À chaque image, le panneau suit la position réelle de l'écran.
  // Mise à jour directe du DOM : pas de re-rendu React à chaque image.
  useEffect(() => {
    if (!hasWebGL) return;

    let frame = 0;
    const tick = () => {
      const el = panel.current;
      const a = anchor.current;

      if (el && a.ready) {
        // Le panneau apparaît dans la seconde moitié du zoom.
        const visible = Math.min(Math.max((progress.current - 0.5) / 0.3, 0), 1);
        el.style.left = `${a.x}px`;
        el.style.top = `${a.y}px`;
        el.style.width = `${Math.max(a.w * 0.85, 280)}px`;
        el.style.opacity = String(visible);
        el.style.visibility = visible > 0.01 ? "visible" : "hidden";
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [hasWebGL, progress]);

  // Sans WebGL, la scène n'existe pas : le parcours est déjà dans la section Parcours.
  if (!hasWebGL) return null;

  return (
    <section aria-label="Bureau" className="relative">
      <div id="bureau-scroll" className="relative h-[220svh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0">
            <DeskLoader progress={progress} anchor={anchor} />
          </div>

          {/* Panneau placé sur l'écran par la scène 3D. Décoratif : le même contenu est dans la section Parcours. */}
          <div
            ref={panel}
            aria-hidden="true"
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2 border border-line bg-[#0d0d0d] invisible opacity-0"
            style={{ left: "50%", top: "50%", width: 280 }}
          >
            <ScreenPanel />
          </div>

          <p className="t-eyebrow absolute bottom-8 left-[var(--gutter)] z-10">
            Défilez pour approcher le bureau
          </p>
        </div>
      </div>
    </section>
  );
}
