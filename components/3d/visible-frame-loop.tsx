"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useDeviceQuality } from "@/hooks/use-device-quality";

export default function VisibleFrameLoop() {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const { reduceMotion } = useDeviceQuality();
  const isVisible = useRef(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      isVisible.current = true;
      invalidate();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible.current = entry.isIntersecting;
      if (entry.isIntersecting) invalidate();
    });

    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvas, invalidate]);

  useFrame(() => {
    if (isVisible.current && !reduceMotion) invalidate();
  });

  return null;
}
