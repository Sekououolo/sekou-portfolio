"use client";

import { Suspense, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { Object3D, Vector3 } from "three";

// Nom du groupe qui contient les deux écrans (relevé dans le modèle).
const SCREEN_NAME = "Dual_Monitors_on_sit-stand_arm";
// Passer à true si, depuis la caméra, on voit le dos des écrans.
const FLIP_SCREEN_FACING = false;
// Distance entre la caméra et l'écran à la fin du zoom.
const ZOOM_DISTANCE = 1.6;

const START_POS = new Vector3(0, 1.6, 4.5);
const START_LOOK = new Vector3(0, 0.8, 0);

function Desk() {
  const { scene } = useGLTF("/models/bureau-debout.glb");
  return <primitive object={scene} />;
}

function CameraRig({ progress }: { progress: MutableRefObject<number> }) {
  const { camera, scene } = useThree();
  const screen = useRef<Object3D | null>(null);
  const screenPos = useMemo(() => new Vector3(), []);
  const direction = useMemo(() => new Vector3(), []);
  const endPos = useMemo(() => new Vector3(), []);
  const currentLook = useMemo(() => new Vector3(), []);

  useFrame(() => {
    // Le modèle peut arriver après le premier rendu : on réessaie jusqu'à le trouver.
    if (!screen.current) {
      screen.current = scene.getObjectByName(SCREEN_NAME) ?? null;
      if (!screen.current) return;
    }

    const obj = screen.current;
    obj.getWorldPosition(screenPos);
    obj.getWorldDirection(direction);
    if (FLIP_SCREEN_FACING) direction.negate();

    endPos.copy(screenPos).addScaledVector(direction, ZOOM_DISTANCE);

    // Lissage en S : le zoom démarre et s'arrête doucement.
    const t = progress.current;
    const eased = t * t * (3 - 2 * t);

    camera.position.lerpVectors(START_POS, endPos, eased);
    currentLook.lerpVectors(START_LOOK, screenPos, eased);
    camera.lookAt(currentLook);
  });

  return null;
}

export default function DeskScene({
  progress,
}: {
  progress: MutableRefObject<number>;
}) {
  return (
    <Canvas camera={{ position: [0, 1.6, 4.5], fov: 40 }} dpr={[1, 2]}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 3]} intensity={1.4} />
      <Suspense fallback={null}>
        <Desk />
        <CameraRig progress={progress} />
        <Environment preset="city" />
      </Suspense>
    </Canvas>
  );
}
