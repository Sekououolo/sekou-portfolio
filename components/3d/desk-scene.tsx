"use client";

import { Suspense, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { Box3, PerspectiveCamera, Vector3 } from "three";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { ScreenAnchor } from "./screen-anchor";

// Nom du groupe des écrans, relevé dans le modèle.
const SCREEN_NAME = "Dual_Monitors_on_sit-stand_arm";
// Les écrans regardent vers l'arrière du modèle : la caméra se place de ce côté.
const FLIP_SCREEN_FACING = true;
// Marge autour du bureau au départ : 1.15 = 15 % d'air.
const START_MARGIN = 1.15;
// Distance finale, en multiple de la taille des écrans.
const ZOOM_FACTOR = 1.4;
// Vitesse de suivi du défilement : plus la valeur est basse, plus le mouvement est doux.
const DAMPING = 4;

type Plan = {
  start: Vector3;
  end: Vector3;
  sceneCenter: Vector3;
  screenCenter: Vector3;
  screenBox: Box3;
};

function Desk() {
  const { scene } = useGLTF("/models/bureau-debout.glb");
  return <primitive object={scene} />;
}

function CameraRig({
  progress,
  anchor,
}: {
  progress: MutableRefObject<number>;
  anchor: MutableRefObject<ScreenAnchor>;
}) {
  const { camera, scene, size } = useThree();
  const reducedMotion = useReducedMotion();
  const plan = useRef<Plan | null>(null);
  const planKey = useRef("");
  const smooth = useRef(0);
  const pos = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(), []);
  const corner = useMemo(() => new Vector3(), []);

  const computePlan = (): Plan | null => {
    const screen = scene.getObjectByName(SCREEN_NAME);
    if (!screen) return null;

    const sceneBox = new Box3().setFromObject(scene);
    const sceneCenter = sceneBox.getCenter(new Vector3());
    const sceneSize = sceneBox.getSize(new Vector3());

    const screenBox = new Box3().setFromObject(screen);
    const screenCenter = screenBox.getCenter(new Vector3());
    const screenSize = screenBox.getSize(new Vector3());

    const facing = new Vector3();
    screen.getWorldDirection(facing);
    facing.y = 0;
    if (facing.lengthSq() < 1e-6) facing.set(0, 0, 1);
    facing.normalize();
    if (FLIP_SCREEN_FACING) facing.negate();

    const sceneMax = Math.max(sceneSize.x, sceneSize.y, sceneSize.z);
    const screenMax = Math.max(screenSize.x, screenSize.y, screenSize.z);

    // Distance pour que tout le bureau tienne en hauteur ET en largeur (utile en portrait).
    const cam = camera as PerspectiveCamera;
    const vfov = (cam.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * cam.aspect);
    const fitV = sceneMax / 2 / Math.tan(vfov / 2);
    const fitH = sceneMax / 2 / Math.tan(hfov / 2);
    const fitDistance = Math.max(fitV, fitH) * START_MARGIN;

    const start = sceneCenter.clone().addScaledVector(facing, fitDistance);
    start.y = screenCenter.y;
    const end = screenCenter.clone().addScaledVector(facing, screenMax * ZOOM_FACTOR);

    return { start, end, sceneCenter, screenCenter, screenBox };
  };

  // Projette la boîte des écrans sur la zone 3D, en pixels.
  const projectAnchor = (box: Box3) => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const x of [box.min.x, box.max.x]) {
      for (const y of [box.min.y, box.max.y]) {
        for (const z of [box.min.z, box.max.z]) {
          corner.set(x, y, z).project(camera);
          minX = Math.min(minX, corner.x);
          maxX = Math.max(maxX, corner.x);
          minY = Math.min(minY, corner.y);
          maxY = Math.max(maxY, corner.y);
        }
      }
    }

    const a = anchor.current;
    a.x = ((minX + maxX) / 2 + 1) / 2 * size.width;
    a.y = (1 - (minY + maxY) / 2) / 2 * size.height;
    a.w = ((maxX - minX) / 2) * size.width;
    a.h = ((maxY - minY) / 2) * size.height;
    a.ready = true;
  };

  useFrame((_, delta) => {
    const key = `${size.width}x${size.height}`;
    if (!plan.current || planKey.current !== key) {
      const next = computePlan();
      if (!next) return;
      plan.current = next;
      planKey.current = key;
    }
    const p = plan.current;

    // Lissage indépendant de la fréquence d'images.
    // Avec « réduire les animations », la caméra reste sur le cadrage de départ.
    const target = reducedMotion ? 0 : progress.current;
    smooth.current += (target - smooth.current) * (1 - Math.exp(-DAMPING * delta));

    const t = Math.min(Math.max(smooth.current, 0), 1);
    const eased = t * t * (3 - 2 * t);

    pos.lerpVectors(p.start, p.end, eased);
    look.lerpVectors(p.sceneCenter, p.screenCenter, eased);

    camera.position.copy(pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    projectAnchor(p.screenBox);
  });

  return null;
}

export default function DeskScene({
  progress,
  anchor,
}: {
  progress: MutableRefObject<number>;
  anchor: MutableRefObject<ScreenAnchor>;
}) {
  return (
    <Canvas
      camera={{ position: [0, 1.6, 4.5], fov: 40 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent" }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 3]} intensity={1.4} />
      <Suspense fallback={null}>
        <Desk />
        <CameraRig progress={progress} anchor={anchor} />
        <Environment preset="city" />
      </Suspense>
    </Canvas>
  );
}
