"use client";

import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  VignetteEffect,
  NoiseEffect,
  DepthOfFieldEffect,
  KernelSize,
  BlendFunction,
  type Effect,
} from "postprocessing";
import { useDeviceQuality } from "@/hooks/use-device-quality";
interface PostProcessingProps {
  enabled?: boolean;
  bloomIntensity?: number;
  bloomThreshold?: number;
  vignetteIntensity?: number;
  dofEnabled?: boolean;
  focalDistance?: number;
  focalLength?: number;
}

export function PostProcessing({
  enabled = true,
  bloomIntensity = 0.3,
  bloomThreshold = 0.8,
  vignetteIntensity = 0.3,
  dofEnabled = false,
  focalDistance = 5,
  focalLength = 0.02,
}: PostProcessingProps) {
  const { gl, scene, camera, size } = useThree();
  const quality = useDeviceQuality();
  const composerRef = useRef<EffectComposer>(null);
  const { width, height } = size;

  useEffect(() => {
    if (!enabled || !quality.enablePostProcessing) return;

    // Créer le composer
    const composer = new EffectComposer(gl, {
      multisampling: quality.tier === "high" ? 4 : 0,
    });
    // Render pass
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    // Effets
    const effects: Effect[] = [];

    // Bloom effect
    if (quality.tier !== "low") {
      const bloomEffect = new BloomEffect({
        intensity: bloomIntensity,
        kernelSize: KernelSize.MEDIUM,
        luminanceThreshold: bloomThreshold,
        mipmapBlur: true,
        blendFunction: BlendFunction.SCREEN,
      });
      effects.push(bloomEffect);
    }

    // Vignette effect
    const vignetteEffect = new VignetteEffect({
      blendFunction: BlendFunction.MULTIPLY,
      darkness: vignetteIntensity,
      offset: 0.5,
    });
    effects.push(vignetteEffect);

    // Depth of Field
    if (dofEnabled && quality.tier === "high") {
      const dofEffect = new DepthOfFieldEffect(camera, {
        focusDistance: focalDistance,
        focalLength: focalLength,
        bokehScale: 2,
        height: 480,
      });
      effects.push(dofEffect);
    }

    // Noise effect
    const noiseEffect = new NoiseEffect({
      blendFunction: BlendFunction.SCREEN,
      premultiply: true,
    });
    effects.push(noiseEffect);

    // Effect pass avec tous les effets
    const effectPass = new EffectPass(camera, ...effects);
    composer.addPass(effectPass);

    composerRef.current = composer;

    return () => {
      composerRef.current = null;
      composer.dispose();
    };
  }, [gl, scene, camera, quality, bloomIntensity, bloomThreshold, vignetteIntensity, dofEnabled, focalDistance, focalLength, enabled]);

  useEffect(() => {
    composerRef.current?.setSize(width, height);
  }, [width, height]);

  // Rendre via le composer au lieu du renderer standard
  useFrame((_, delta) => {
    if (composerRef.current) {
      composerRef.current.render(delta);
    } else {
      gl.render(scene, camera);
    }
  }, 1);

  return null;
}

export default PostProcessing;