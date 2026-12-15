"use client";

import dynamic from "next/dynamic";
import type { MutableRefObject } from "react";
import { useWebGLSupport } from "@/hooks/use-webgl-support";
import type { ScreenAnchor } from "./screen-anchor";

// La scène n'est chargée que dans le navigateur.
const DeskScene = dynamic(() => import("./desk-scene"), { ssr: false });

export default function DeskLoader({
  progress,
  anchor,
}: {
  progress: MutableRefObject<number>;
  anchor: MutableRefObject<ScreenAnchor>;
}) {
  const hasWebGL = useWebGLSupport();
  if (!hasWebGL) return null;
  return <DeskScene progress={progress} anchor={anchor} />;
}
