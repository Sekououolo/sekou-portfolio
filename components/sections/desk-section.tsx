"use client";

import { useEffect, useRef, useState } from "react";
import DeskLoader from "@/components/3d/desk-loader";
import ScreenPanel from "@/components/3d/screen-panel";
import { useScrollProgress } from "@/hooks/use-scroll-progress";

export default function DeskSection() {
  const progress = useScrollProgress("bureau-scroll");
  const panel = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(0);

  // Le panneau apparaît quand la caméra approche : de 55 % à 85 % du défilement.
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const p = progress.current;
      const v = Math.min(Math.max((p - 0.55) / 0.3, 0), 1);
      setVisible(v);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [progress]);

  return (
    <section aria-label="Bureau" className="relative">
      <div id="bureau-scroll" className="relative h-[220svh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0">
            <DeskLoader />
          </div>

          {/* Panneau placé sur l'écran : opacité et taille liées au zoom */}
          <div
            ref={panel}
            className="absolute left-1/2 top-[38%] z-10 w-[min(44vw,34rem)] -translate-x-1/2 -translate-y-1/2 border border-line"
            style={{
              opacity: visible,
              transform: `translate(-50%, -50%) scale(${0.92 + visible * 0.08})`,
              pointerEvents: visible > 0.6 ? "auto" : "none",
            }}
            aria-hidden={visible < 0.6}
          >
            <div className="aspect-[16/10]">
              <ScreenPanel />
            </div>
          </div>

          <p className="t-eyebrow absolute bottom-8 left-[var(--gutter)] z-10">
            Défilez pour approcher le bureau
          </p>
        </div>
      </div>
    </section>
  );
}
