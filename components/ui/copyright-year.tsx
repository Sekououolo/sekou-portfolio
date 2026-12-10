"use client";

import { useSyncExternalStore } from "react";

// L'année est lue uniquement dans le navigateur : le serveur ne la fige jamais au moment du build.
function subscribe() {
  return () => {};
}

function getYear() {
  return new Date().getFullYear();
}

// Sur le serveur, rien n'est affiché ; l'année apparaît après le chargement de la page.
export default function CopyrightYear() {
  const year = useSyncExternalStore<number | null>(subscribe, getYear, () => null);
  return <>{year}</>;
}
