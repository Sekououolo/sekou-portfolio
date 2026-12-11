"use client";

import dynamic from "next/dynamic";
import { useWebGLSupport } from "@/hooks/use-webgl-support";

// La scène n'est chargée que dans le navigateur : le serveur ne la rend pas.
const DeskScene = dynamic(() => import("./desk-scene"), { ssr: false });

export default function SceneLoader() {
  const hasWebGL = useWebGLSupport();
  if (!hasWebGL) return null;

  return (
    <div aria-hidden="true" className="h-64 w-full max-w-md md:h-96 md:max-w-xl">
      <DeskScene />
    </div>
  );
}
