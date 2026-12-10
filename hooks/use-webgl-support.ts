import { useSyncExternalStore } from "react";

// Le résultat ne change pas pendant la session : on le calcule une seule fois.
let cachedSupport: boolean | null = null;

function checkWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function getSnapshot() {
  if (cachedSupport === null) {
    cachedSupport = checkWebGL();
  }
  return cachedSupport;
}

function getServerSnapshot() {
  return false;
}

// Le support ne change jamais pendant la visite : on n'écoute aucun événement.
function subscribe() {
  return () => {};
}

// Renvoie true si le navigateur peut afficher la 3D.
export function useWebGLSupport() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
