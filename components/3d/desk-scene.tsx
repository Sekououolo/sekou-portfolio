"use client";

import { Suspense, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, useGLTF } from "@react-three/drei";
import { Box3, Object3D, PerspectiveCamera, Vector3 } from "three";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useDeviceQuality } from "@/hooks/use-device-quality";
import VisibleFrameLoop from "./visible-frame-loop";

// Nom du groupe des écrans, relevé dans le modèle.
const SCREEN_NAME = "dual monitors on sit stand arm";
// Inverser si la caméra arrive sur le dos des écrans.
const FLIP_SCREEN_FACING = true;
// Distance finale, en multiple de la taille des écrans.
const ZOOM_FACTOR = 1.4;

type Plan = {
  start: Vector3;
  end: Vector3;
  sceneCenter: Vector3;
  screenCenter: Vector3;
};

function findMonitorGroup(model: Object3D) {
  const monitors: Object3D[] = [];
  model.traverse((object) => {
    const name = object.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (name === SCREEN_NAME) monitors.push(object);
  });
  return monitors[0] ?? null;
}

function Desk() {
  const { scene } = useGLTF("/models/bureau-debout.glb");
  return <primitive object={scene} />;
}

function DeskHotspots() {
  const { scene: model } = useGLTF("/models/bureau-debout.glb");
  const position = useMemo(() => {
    const screen = findMonitorGroup(model);
    if (!screen) return null;

    screen.updateWorldMatrix(true, false);
    const screenBox = new Box3().setFromObject(screen);
    const screenCenter = screenBox.getCenter(new Vector3());
    const screenSize = screenBox.getSize(new Vector3());
    const facing = screen.getWorldDirection(new Vector3());

    facing.y = 0;
    if (facing.lengthSq() < 1e-6) facing.set(0, 0, 1);
    facing.normalize();
    if (FLIP_SCREEN_FACING) facing.negate();

    screenCenter
      .addScaledVector(facing, Math.max(screenSize.x, screenSize.y, screenSize.z) * 0.45)
      .setY(screenCenter.y + screenSize.y * 0.25);

    return screenCenter;
  }, [model]);

  if (!position) return null;

  return (
    <Html center position={position} pointerEvents="auto" zIndexRange={[60, 0]}>
      <nav
        aria-label="Accès rapides depuis le bureau"
        className="flex gap-1.5 rounded-full border border-white/15 bg-[#101114]/85 p-1.5 shadow-xl shadow-black/30 backdrop-blur-md"
      >
        {[
          ["Projets", "#projets"],
          ["Compétences", "#competences"],
          ["Contact", "#contact"],
        ].map(([label, href]) => (
          <a
            key={href}
            href={href}
            className="whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium text-white/80 transition-colors hover:bg-[#e64b36] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e64b36]"
          >
            {label}
          </a>
        ))}
      </nav>
    </Html>
  );
}

function CameraRig({ progress }: { progress: MutableRefObject<number> }) {
  const { camera } = useThree();
  const { scene: model } = useGLTF("/models/bureau-debout.glb");
  const reducedMotion = useReducedMotion();
  const plan = useRef<Plan | null>(null);
  const pos = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(), []);

  useFrame(() => {
    // Calcul unique, dès que le modèle est disponible.
    if (!plan.current) {
      model.updateMatrixWorld(true);
      const screen = findMonitorGroup(model);
      if (!screen) return;

      const sceneBox = new Box3().setFromObject(model);
      const sceneCenter = sceneBox.getCenter(new Vector3());
      const sceneSize = sceneBox.getSize(new Vector3());
      const screenBox = new Box3().setFromObject(screen);
      const screenCenter = screenBox.getCenter(new Vector3());
      const screenSize = screenBox.getSize(new Vector3());

      // Direction horizontale dans laquelle regardent les écrans.
      const facing = new Vector3();
      screen.getWorldDirection(facing);
      facing.y = 0;
      if (facing.lengthSq() < 1e-6) facing.set(0, 0, 1);
      facing.normalize();
      if (FLIP_SCREEN_FACING) facing.negate();

      const sceneMax = Math.max(sceneSize.x, sceneSize.y, sceneSize.z);
      const screenMax = Math.max(screenSize.x, screenSize.y, screenSize.z);

      const fovRad = ((camera as PerspectiveCamera).fov * Math.PI) / 180;
      const fitDistance = ((sceneMax / 2) / Math.tan(fovRad / 2)) * 1.15;
      const start = sceneCenter.clone().addScaledVector(facing, fitDistance);
      start.y = screenCenter.y;
      const end = screenCenter
        .clone()
        .addScaledVector(facing, screenMax * ZOOM_FACTOR);

      plan.current = { start, end, sceneCenter, screenCenter };
    }

    const p = plan.current;
    // Préférence « réduire les animations » : la caméra reste sur le cadrage de départ.
    const t = reducedMotion ? 0 : progress.current;
    const eased = t * t * (3 - 2 * t);

    pos.lerpVectors(p.start, p.end, eased);
    look.lerpVectors(p.sceneCenter, p.screenCenter, eased);
    camera.position.copy(pos);
    camera.lookAt(look);
  });

  return null;
}

export default function DeskScene({
  progress,
}: {
  progress: MutableRefObject<number>;
}) {
  const quality = useDeviceQuality();

  return (
    <Canvas
      frameloop="demand"
      camera={{ position: [0, 1.6, 4.5], fov: 40 }}
      dpr={[1, quality.dpr]}
      gl={{ alpha: true, antialias: quality.tier !== "low" }}
      style={{ background: "transparent" }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <VisibleFrameLoop />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 3]} intensity={1.4} />
      <Suspense fallback={null}>
        <Desk />
        <DeskHotspots />
        <CameraRig progress={progress} />
        <Environment preset="city" />
      </Suspense>
    </Canvas>
  );
}
