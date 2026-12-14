"use client";

import { useSyncExternalStore } from "react";

interface DeviceQuality {
  tier: "low" | "medium" | "high";
  dpr: number;
  maxParticles: number;
  enablePostProcessing: boolean;
  enableShadows: boolean;
  enableParticles: boolean;
  reduceMotion: boolean;
}

let browserQuality: DeviceQuality | null = null;
let browserQualitySignature = "";

/**
 * Détecte les capacités du device et renvoie une configuration qualité adaptée.
 * Utilise useSyncExternalStore pour éviter les re-renders inutiles.
 */
function getDeviceQuality(): DeviceQuality {
  if (typeof window === "undefined") {
    return SERVER_DEVICE_QUALITY;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);
  const dpr = Math.min(window.devicePixelRatio, 2);
  const signature = `${reduceMotion}:${memory}:${cores}:${isMobile}:${dpr}:${window.innerWidth}`;

  if (browserQuality && browserQualitySignature === signature) {
    return browserQuality;
  }

  // Détection reduced motion
  // Heuristique de tier
  let tier: DeviceQuality["tier"] = "high";
  if (isMobile || memory < 4 || cores < 4) tier = "low";
  else if (memory < 8 || cores < 8) tier = "medium";

  // Configuration par tier
  const configs: Record<DeviceQuality["tier"], Omit<DeviceQuality, "tier" | "reduceMotion" | "dpr">> = {
    low: {
      maxParticles: 500,
      enablePostProcessing: false,
      enableShadows: false,
      enableParticles: true,
    },
    medium: {
      maxParticles: 2000,
      enablePostProcessing: true,
      enableShadows: true,
      enableParticles: true,
    },
    high: {
      maxParticles: 5000,
      enablePostProcessing: true,
      enableShadows: true,
      enableParticles: true,
    },
  };

  const config = configs[tier];

  browserQuality = {
    tier,
    dpr: reduceMotion ? 1 : dpr,
    maxParticles: reduceMotion ? 0 : config.maxParticles,
    enablePostProcessing: reduceMotion ? false : config.enablePostProcessing,
    enableShadows: reduceMotion ? false : config.enableShadows,
    enableParticles: config.enableParticles && !reduceMotion,
    reduceMotion,
  };
  browserQualitySignature = signature;
  return browserQuality;
}

function subscribe(callback: () => void) {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handleChange = () => {
    browserQuality = null;
    browserQualitySignature = "";
    callback();
  };
  mediaQuery.addEventListener("change", handleChange);
  window.addEventListener("resize", handleChange);
  return () => {
    mediaQuery.removeEventListener("change", handleChange);
    window.removeEventListener("resize", handleChange);
  };
}

const SERVER_DEVICE_QUALITY: DeviceQuality = {
  tier: "high",
  dpr: 2,
  maxParticles: 5000,
  enablePostProcessing: true,
  enableShadows: true,
  enableParticles: true,
  reduceMotion: false,
};

function getServerSnapshot(): DeviceQuality {
  return SERVER_DEVICE_QUALITY;
}

export function useDeviceQuality() {
  return useSyncExternalStore(subscribe, getDeviceQuality, getServerSnapshot);
}