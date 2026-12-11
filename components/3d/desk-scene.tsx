"use client";

import { Suspense, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { Box3, BoxHelper, PerspectiveCamera, Vector3 } from "three";

// Nom du groupe des écrans, relevé dans le modèle.
const SCREEN_NAME = "Dual_Monitors_on_sit-stand_arm";
// Inverser si la caméra arrive sur le dos des écrans.
const FLIP_SCREEN_FACING = false;
// Marge autour du bureau au départ : 1 = bord à bord, 1.15 = 15 % d'air.
const START_MARGIN = 1.15;
// Distance finale, en multiple de la taille des écrans.
const ZOOM_FACTOR = 1.4;
// Mode diagnostic : cadres colorés et valeurs affichées. Mettre à false ensuite.
const DEBUG = false;

type Plan = {
  start: Vector3;
  end: Vector3;
  sceneCenter: Vector3;
  screenCenter: Vector3;
};

const fmt = (v: Vector3) =>
  `${v.x.toFixed(2)}, ${v.y.toFixed(2)}, ${v.z.toFixed(2)}`;

function Desk() {
  const { scene } = useGLTF("/models/bureau-debout.glb");
  return <primitive object={scene} />;
}

function CameraRig({
  progress,
  onInfo,
}: {
  progress: MutableRefObject<number>;
  onInfo: (text: string) => void;
}) {
  const { camera, scene } = useThree();
  const plan = useRef<Plan | null>(null);
  const pos = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(), []);

  useFrame(() => {
    // Calcul unique, dès que le modèle est disponible.
    if (!plan.current) {
      const screen = scene.getObjectByName(SCREEN_NAME);
      if (!screen) return;

      const sceneBox = new Box3().setFromObject(scene);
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

      // Distance nécessaire pour que tout le bureau tienne dans le cadre.
      const fovRad = ((camera as PerspectiveCamera).fov * Math.PI) / 180;
      const fitDistance = ((sceneMax / 2) / Math.tan(fovRad / 2)) * START_MARGIN;

      const start = sceneCenter.clone().addScaledVector(facing, fitDistance);
      start.y = screenCenter.y;
      const end = screenCenter
        .clone()
        .addScaledVector(facing, screenMax * ZOOM_FACTOR);

      plan.current = { start, end, sceneCenter, screenCenter };

      if (DEBUG) {
        scene.add(new BoxHelper(screen, 0xffff00)); // jaune : les écrans
        scene.add(new BoxHelper(scene, 0xff0000)); // rouge : tout le modèle
        onInfo(
          [
            `modèle     centre ${fmt(sceneCenter)} | taille ${fmt(sceneSize)}`,
            `écrans     centre ${fmt(screenCenter)} | taille ${fmt(screenSize)}`,
            `direction  ${fmt(facing)}`,
            `départ     ${fmt(start)} (recul ${fitDistance.toFixed(2)})`,
            `fin        ${fmt(end)}`,
          ].join("\n")
        );
      }
    }

    const p = plan.current;
    const t = progress.current;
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
  const [info, setInfo] = useState("");

  return (
    <>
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
          <CameraRig progress={progress} onInfo={setInfo} />
          <Environment preset="city" />
        </Suspense>
      </Canvas>

      {DEBUG && info && (
        <pre className="pointer-events-none absolute bottom-20 left-2 z-20 whitespace-pre bg-black/75 p-2 font-mono text-[11px] leading-tight text-white">
          {info}
        </pre>
      )}
    </>
  );
}
