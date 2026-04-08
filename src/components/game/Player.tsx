import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Group, Mesh } from "three";
import { Vector3 } from "three";
import { MAP_LIMIT } from "../../config/mapConfig";
import { PLAYER_SIZE } from "../../config/playerConfig";
import { useKeyboard } from "../../hooks/useKeyboard";
import { useGameStore } from "../../store/useGameStore";
import { GameStatus } from "../../types/game";
import { isCollidingWithAnyObstacle } from "../../utils/collision";

type PlayerProps = {
  playerPosition: Vector3;
};

export default function Player({ playerPosition }: PlayerProps) {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const moveCycleRef = useRef(0);
  const keys = useKeyboard();

  const gameStatus = useGameStore((state) => state.gameStatus);
  const playerSpawn = useGameStore((state) => state.playerSpawn);
  const obstacles = useGameStore((state) => state.obstacles);

  const speed = 5;

  useEffect(() => {
    if (!groupRef.current || !meshRef.current) return;

    groupRef.current.position.set(playerSpawn[0], playerSpawn[1], playerSpawn[2]);
    meshRef.current.position.set(0, 0, 0);
    meshRef.current.scale.set(1, 1, 1);
    playerPosition.copy(groupRef.current.position);
  }, [playerSpawn, playerPosition]);

  useFrame((state, delta) => {
    if (!groupRef.current || !meshRef.current) return;

    if (gameStatus !== GameStatus.Playing) {
      playerPosition.copy(groupRef.current.position);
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
      moveCycleRef.current += delta * 11;
    } else {
      moveCycleRef.current += delta * 2.8;
    }

    const currentX = groupRef.current.position.x;
    const currentY = groupRef.current.position.y;
    const currentZ = groupRef.current.position.z;

    const nextX = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, currentX + moveX * speed * delta));
    const nextZ = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, currentZ + moveZ * speed * delta));

    const nextPositionX: [number, number, number] = [nextX, currentY, currentZ];
    const collideX = isCollidingWithAnyObstacle(nextPositionX, PLAYER_SIZE, obstacles);

    if (!collideX) {
      groupRef.current.position.x = nextX;
    }

    const nextPositionZ: [number, number, number] = [groupRef.current.position.x, currentY, nextZ];
    const collideZ = isCollidingWithAnyObstacle(nextPositionZ, PLAYER_SIZE, obstacles);

    if (!collideZ) {
      groupRef.current.position.z = nextZ;
    }

    if (isMoving) {
      const targetAngle = Math.atan2(moveX, moveZ);
      groupRef.current.rotation.y += (targetAngle - groupRef.current.rotation.y) * 0.15;
    }

    const elapsedTime = state.clock.getElapsedTime();

    if (isMoving) {
      const bobOffset = Math.sin(moveCycleRef.current) * 0.11;
      const squash = Math.sin(moveCycleRef.current) * 0.08;

      meshRef.current.position.y += ((bobOffset + 0.04) - meshRef.current.position.y) * 0.22;
      meshRef.current.scale.x += ((1.06 + squash * 0.35) - meshRef.current.scale.x) * 0.18;
      meshRef.current.scale.y += ((0.9 - squash) - meshRef.current.scale.y) * 0.18;
      meshRef.current.scale.z += ((1.06 + squash * 0.35) - meshRef.current.scale.z) * 0.18;
    } else {
      const idleFloat = Math.sin(elapsedTime * 2.4) * 0.035;
      const idleSquash = Math.sin(elapsedTime * 2.4) * 0.025;

      meshRef.current.position.y += (idleFloat - meshRef.current.position.y) * 0.16;
      meshRef.current.scale.x += ((1 - idleSquash * 0.4) - meshRef.current.scale.x) * 0.14;
      meshRef.current.scale.y += ((1 + idleSquash) - meshRef.current.scale.y) * 0.14;
      meshRef.current.scale.z += ((1 - idleSquash * 0.4) - meshRef.current.scale.z) * 0.14;
    }

    playerPosition.copy(groupRef.current.position);
  });

  return (
    <group ref={groupRef} position={playerSpawn}>
      <mesh ref={meshRef} castShadow>
        <boxGeometry args={PLAYER_SIZE} />
        <meshStandardMaterial color="#ff7a00" />
      </mesh>
    </group>
  );
}
