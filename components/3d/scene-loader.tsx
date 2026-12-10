"use client";

import dynamic from "next/dynamic";
import { useWebGLSupport } from "@/hooks/use-webgl-support";

// La scène 3D n'est chargée que dans le navigateur : le serveur ne la rend pas.
const FirstScene = dynamic(() => import("./first-scene"), { ssr: false });

export default function SceneLoader() {
  const hasWebGL = useWebGLSupport();

  // Sans WebGL, la 3D n'est pas affichée. Le contenu du hero reste lisible seul.
  if (!hasWebGL) return null;

  return (
    <div aria-hidden="true" className="h-64 w-full max-w-md">
      <FirstScene />
    </div>
  );
}
