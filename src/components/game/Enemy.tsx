import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Group, Mesh } from "three";
import { MathUtils, Vector3 } from "three";
import { ENEMY_CONFIG, ENEMY_SIZE, type PatrolRoute } from "../../config/enemyConfig";
import { PLAYER_ENEMY_STOMP_CLEARANCE, PLAYER_SIZE } from "../../config/playerConfig";
import { useGameStore } from "../../store/useGameStore";
import { GameOverReason, GameStatus } from "../../types/game";
import { boxesOverlap, getBoxBounds } from "../../utils/collision";

type EnemyProps = {
  patrolRoute: PatrolRoute;
  playerPosition: Vector3;
};

const moveDirection = new Vector3();
const nextTargetPosition = new Vector3();
const currentEnemyPosition = new Vector3();

export default function Enemy({ patrolRoute, playerPosition }: EnemyProps) {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const currentWaypointIndexRef = useRef(0);
  const directionRef = useRef(1);
  const stompCooldownRef = useRef(0);

  const getWaypointIndex = (index: number) => {
    const waypointCount = patrolRoute.waypoints.length;

    if (waypointCount === 0) {
      return 0;
    }

    return (index + waypointCount) % waypointCount;
  };

  const gameStatus = useGameStore((state) => state.gameStatus);
  const gameRound = useGameStore((state) => state.gameRound);
  const roundStartedAt = useGameStore((state) => state.roundStartedAt);
  const endGame = useGameStore((state) => state.endGame);
  const triggerPlayerBounce = useGameStore((state) => state.triggerPlayerBounce);

  useEffect(() => {
    const firstWaypoint = patrolRoute.waypoints[0];

    currentWaypointIndexRef.current = 0;
    directionRef.current = 1;

    if (groupRef.current && firstWaypoint) {
      groupRef.current.position.set(firstWaypoint.position[0], firstWaypoint.position[1], firstWaypoint.position[2]);
      groupRef.current.rotation.set(0, Math.PI / 2, 0);
    }

    if (meshRef.current) {
      meshRef.current.position.set(0, 0, 0);
      meshRef.current.scale.set(1, 1, 1);
      meshRef.current.rotation.set(0, 0, 0);
    }

    stompCooldownRef.current = 0;
  }, [gameRound, patrolRoute]);

  useFrame((state, delta) => {
    if (!groupRef.current || !meshRef.current || patrolRoute.waypoints.length < 2) {
      return;
    }

    const elapsedTime = state.clock.getElapsedTime();
    stompCooldownRef.current = Math.max(0, stompCooldownRef.current - delta);
    const idleBob = Math.sin(elapsedTime * 4) * ENEMY_CONFIG.hoverAmplitude;
    const squash = Math.sin(elapsedTime * 8) * 0.04;

    meshRef.current.position.y += (idleBob - meshRef.current.position.y) * 0.18;
    meshRef.current.scale.x += ((1.04 - squash) - meshRef.current.scale.x) * 0.16;
    meshRef.current.scale.y += ((0.96 + squash) - meshRef.current.scale.y) * 0.16;
    meshRef.current.scale.z += ((1.04 - squash) - meshRef.current.scale.z) * 0.16;

    if (gameStatus !== GameStatus.Playing) {
      return;
    }

    if (Date.now() - roundStartedAt < ENEMY_CONFIG.spawnGraceMs) {
      return;
    }

    const currentWaypointIndex = currentWaypointIndexRef.current;
    let nextWaypointIndex = getWaypointIndex(currentWaypointIndex + directionRef.current);

    if (patrolRoute.mode === "ping-pong") {
      const lastWaypointIndex = patrolRoute.waypoints.length - 1;

      if (currentWaypointIndex === lastWaypointIndex) {
        directionRef.current = -1;
        nextWaypointIndex = currentWaypointIndex - 1;
      } else if (currentWaypointIndex === 0 && directionRef.current < 0) {
        directionRef.current = 1;
        nextWaypointIndex = 1;
      }
    }

    const targetWaypoint = patrolRoute.waypoints[nextWaypointIndex];

    nextTargetPosition.set(targetWaypoint.position[0], targetWaypoint.position[1], targetWaypoint.position[2]);
    moveDirection.subVectors(nextTargetPosition, groupRef.current.position);

    const distanceToTarget = moveDirection.length();

    if (distanceToTarget < 0.08) {
      currentWaypointIndexRef.current = nextWaypointIndex;
      return;
    }

    moveDirection.normalize();
    groupRef.current.position.addScaledVector(moveDirection, ENEMY_CONFIG.speed * delta);

    const targetRotation = Math.atan2(moveDirection.x, moveDirection.z);
    groupRef.current.rotation.y = MathUtils.lerp(groupRef.current.rotation.y, targetRotation, 0.18);

    currentEnemyPosition.copy(groupRef.current.position);

    const enemyBounds = getBoxBounds(
      [currentEnemyPosition.x, currentEnemyPosition.y, currentEnemyPosition.z],
      ENEMY_SIZE,
    );
    const playerBounds = getBoxBounds([playerPosition.x, playerPosition.y, playerPosition.z], PLAYER_SIZE);
    const enemyTop = currentEnemyPosition.y + ENEMY_SIZE[1] / 2;
    const playerBottom = playerPosition.y - PLAYER_SIZE[1] / 2;
    const isJumpingOverEnemy = playerBottom >= enemyTop - PLAYER_ENEMY_STOMP_CLEARANCE;

    const isOverlappingPlayer = boxesOverlap(enemyBounds, playerBounds);

    if (isOverlappingPlayer && isJumpingOverEnemy && stompCooldownRef.current <= 0) {
      triggerPlayerBounce();
      stompCooldownRef.current = 0.2;
    }

    if (isOverlappingPlayer && !isJumpingOverEnemy) {
      endGame(GameOverReason.Collision);
    }
  });

  return (
    <group ref={groupRef} position={patrolRoute.waypoints[0].position}>
      <mesh ref={meshRef} castShadow>
        <sphereGeometry args={[ENEMY_SIZE[0] * 0.5, 24, 24]} />
        <meshStandardMaterial color="#e23d28" emissive="#7f1d1d" emissiveIntensity={0.65} />
      </mesh>

      <mesh position={[0, 0.05, 0.42]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#fff4d6" emissive="#ffffff" emissiveIntensity={0.6} />
      </mesh>

      <mesh position={[-0.18, 0.18, 0.36]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      <mesh position={[0.18, 0.18, 0.36]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      <mesh position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.05, 12, 24]} />
        <meshStandardMaterial color="#fca5a5" emissive="#7f1d1d" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}
