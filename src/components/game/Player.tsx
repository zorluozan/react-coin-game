import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Mesh } from "three";
import { Vector3 } from "three";
import { MAP_LIMIT } from "../../config/mapConfig";
import { PLAYER_SIZE } from "../../config/playerConfig";
import { obstacles } from "../../data/obstacles";
import { useKeyboard } from "../../hooks/useKeyboard";
import { useGameStore } from "../../store/useGameStore";
import { GameStatus } from "../../types/game";
import { isCollidingWithAnyObstacle } from "../../utils/collision";

type PlayerProps = {
  playerPosition: Vector3;
};

export default function Player({ playerPosition }: PlayerProps) {
  const meshRef = useRef<Mesh>(null);
  const keys = useKeyboard();

  const gameStatus = useGameStore((state) => state.gameStatus);
  const playerSpawn = useGameStore((state) => state.playerSpawn);

  const speed = 5;

  useEffect(() => {
    if (!meshRef.current) return;

    meshRef.current.position.set(playerSpawn[0], playerSpawn[1], playerSpawn[2]);
    playerPosition.copy(meshRef.current.position);
  }, [playerSpawn, playerPosition]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    if (gameStatus === GameStatus.Won) {
      playerPosition.copy(meshRef.current.position);
      return;
    }

    let moveX = 0;
    let moveZ = 0;

    if (keys.forward) moveZ -= 1;
    if (keys.backward) moveZ += 1;
    if (keys.left) moveX -= 1;
    if (keys.right) moveX += 1;

    const isMoving = moveX !== 0 || moveZ !== 0;

    if (isMoving) {
      const length = Math.sqrt(moveX * moveX + moveZ * moveZ);
      moveX /= length;
      moveZ /= length;
    }

    const currentX = meshRef.current.position.x;
    const currentY = meshRef.current.position.y;
    const currentZ = meshRef.current.position.z;

    const nextX = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, currentX + moveX * speed * delta));
    const nextZ = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, currentZ + moveZ * speed * delta));

    const nextPositionX: [number, number, number] = [nextX, currentY, currentZ];
    const collideX = isCollidingWithAnyObstacle(nextPositionX, PLAYER_SIZE, obstacles);

    if (!collideX) {
      meshRef.current.position.x = nextX;
    }

    const nextPositionZ: [number, number, number] = [meshRef.current.position.x, currentY, nextZ];
    const collideZ = isCollidingWithAnyObstacle(nextPositionZ, PLAYER_SIZE, obstacles);

    if (!collideZ) {
      meshRef.current.position.z = nextZ;
    }

    if (isMoving) {
      const targetAngle = Math.atan2(moveX, moveZ);
      meshRef.current.rotation.y += (targetAngle - meshRef.current.rotation.y) * 0.15;
    }

    playerPosition.copy(meshRef.current.position);
  });

  return (
    <mesh ref={meshRef} position={playerSpawn} castShadow>
      <boxGeometry args={PLAYER_SIZE} />
      <meshStandardMaterial color="#ff7a00" />
    </mesh>
  );
}
