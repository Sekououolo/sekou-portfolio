"use client";

import dynamic from "next/dynamic";
import { useWebGLSupport } from "@/hooks/use-webgl-support";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { useDesktopViewport } from "@/hooks/use-desktop-viewport";

// La scène n'est chargée que dans le navigateur : le serveur ne la rend pas.
const DeskScene = dynamic(() => import("./desk-scene"), { ssr: false });

export default function SceneLoader() {
  const hasWebGL = useWebGLSupport();
  const isDesktop = useDesktopViewport();
  const progress = useScrollProgress("hero-scroll");

  if (!hasWebGL || !isDesktop) return null;

  // La scène remplit la zone fixe du hero. Elle ne capte pas les clics : le texte reste utilisable.
  return (
    <div className="pointer-events-none absolute inset-0">
      <DeskScene progress={progress} />
    </div>
  );
}
