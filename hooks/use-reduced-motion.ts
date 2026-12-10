import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia(query).matches;
}

// Sur le serveur, on suppose que l'animation est permise : la 3D n'y est pas rendue de toute façon.
function getServerSnapshot() {
  return false;
}

// Renvoie true si la personne a demandé moins d'animations dans les réglages de son système.
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
