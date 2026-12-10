"use client";

import dynamic from "next/dynamic";

// La scène 3D n'est chargée que dans le navigateur : le serveur ne la rend pas.
const FirstScene = dynamic(() => import("./first-scene"), { ssr: false });

export default function SceneLoader() {
  return (
    <div aria-hidden="true" className="h-64 w-full max-w-md">
      <FirstScene />
    </div>
  );
}
