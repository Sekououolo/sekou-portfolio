"use client";

import dynamic from "next/dynamic";
import { useWebGLSupport } from "@/hooks/use-webgl-support";

// La scène n'est chargée que dans le navigateur.
const HeroOrb = dynamic(() => import("./hero-orb"), { ssr: false });

export default function HeroOrbLoader() {
  const hasWebGL = useWebGLSupport();

  // Repli sans WebGL : une lueur orange, sans 3D.
  if (!hasWebGL) {
    return (
      <div className="h-full w-full bg-[radial-gradient(circle_at_50%_50%,rgb(255_90_31/0.28),transparent_62%)]" />
    );
  }

  return <HeroOrb />;
}
