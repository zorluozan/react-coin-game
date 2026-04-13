import { useGLTF } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { Group, Object3D } from "three";
import { Box3, Vector3 } from "three";
import { PLAYER_SIZE } from "../../config/playerConfig";
import { usePlayerController } from "../../hooks/usePlayerController";

type PlayerProps = {
  playerPosition: Vector3;
};

const PLAYER_MODEL_PATH = "/models/player.glb";
const MODEL_FIT_HEIGHT = PLAYER_SIZE[1] * 0.9;
const MODEL_BASE_Y = -(PLAYER_SIZE[1] * 0.5);
const MODEL_SCALE_BOOST = 2.0;

function PlayerModel() {
  const { scene } = useGLTF(PLAYER_MODEL_PATH);
  const playerScene = useMemo(() => scene.clone(), [scene]);

  useLayoutEffect(() => {
    const bounds = new Box3().setFromObject(playerScene);
    const size = bounds.getSize(new Vector3());
    const fitScale = size.y > 0 ? (MODEL_FIT_HEIGHT / size.y) * MODEL_SCALE_BOOST : MODEL_SCALE_BOOST;

    playerScene.scale.setScalar(fitScale);

    const scaledBounds = new Box3().setFromObject(playerScene);
    const scaledCenter = scaledBounds.getCenter(new Vector3());
    const minY = scaledBounds.min.y;

    playerScene.position.set(-scaledCenter.x, MODEL_BASE_Y - minY, -scaledCenter.z);

    playerScene.traverse((child) => {
      child.castShadow = true;
      child.receiveShadow = true;
    });
  }, [playerScene]);

  return <primitive object={playerScene} />;
}

export default function Player({ playerPosition }: PlayerProps) {
  const groupRef = useRef<Group>(null);
  const visualRef = useRef<Object3D>(null);
  const { playerSpawn } = usePlayerController({ groupRef, visualRef, playerPosition });

  return (
    <group ref={groupRef} position={playerSpawn}>
      <group ref={visualRef}>
        <PlayerModel />
      </group>
    </group>
  );
}

useGLTF.preload(PLAYER_MODEL_PATH);
