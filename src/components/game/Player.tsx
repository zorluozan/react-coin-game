import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Group, Mesh, MeshStandardMaterial } from "three";
import { Color, Vector3 } from "three";
import { MAP_LIMIT } from "../../config/mapConfig";
import {
  PLAYER_ACCELERATION,
  PLAYER_DASH_COOLDOWN,
  PLAYER_DASH_DURATION,
  PLAYER_DASH_SPEED,
  PLAYER_DECELERATION,
  PLAYER_ENEMY_BOUNCE_SPEED,
  PLAYER_GRAVITY,
  PLAYER_JUMP_SPEED,
  PLAYER_MAX_SPEED,
  PLAYER_SIZE,
} from "../../config/playerConfig";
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
  const materialRef = useRef<MeshStandardMaterial>(null);
  const moveCycleRef = useRef(0);
  const velocityRef = useRef(new Vector3());
  const verticalVelocityRef = useRef(0);
  const facingDirectionRef = useRef(new Vector3(0, 0, 1));
  const dashDirectionRef = useRef(new Vector3(0, 0, 1));
  const dashTimerRef = useRef(0);
  const dashCooldownRef = useRef(0);
  const dashPressedRef = useRef(false);
  const jumpPressedRef = useRef(false);
  const isGroundedRef = useRef(true);
  const collisionNudgeRef = useRef(new Vector3());
  const collisionPulseRef = useRef(0);
  const keys = useKeyboard();

  const gameStatus = useGameStore((state) => state.gameStatus);
  const playerSpawn = useGameStore((state) => state.playerSpawn);
  const obstacles = useGameStore((state) => state.obstacles);
  const playerBounceToken = useGameStore((state) => state.playerBounceToken);
  const lastProcessedBounceRef = useRef(playerBounceToken);
  const groundY = playerSpawn[1];

  useEffect(() => {
    if (!groupRef.current || !meshRef.current) return;

    groupRef.current.position.set(playerSpawn[0], playerSpawn[1], playerSpawn[2]);
    groupRef.current.rotation.set(0, 0, 0);
    meshRef.current.position.set(0, 0, 0);
    meshRef.current.rotation.set(0, 0, 0);
    meshRef.current.scale.set(1, 1, 1);
    facingDirectionRef.current.set(0, 0, 1);
    dashDirectionRef.current.set(0, 0, 1);
    dashTimerRef.current = 0;
    dashCooldownRef.current = 0;
    dashPressedRef.current = false;
    jumpPressedRef.current = false;
    isGroundedRef.current = true;
    verticalVelocityRef.current = 0;
    collisionNudgeRef.current.set(0, 0, 0);
    collisionPulseRef.current = 0;
    velocityRef.current.set(0, 0, 0);
    playerPosition.copy(groupRef.current.position);
  }, [playerSpawn, playerPosition]);

  useFrame((state, delta) => {
    if (!groupRef.current || !meshRef.current) return;

    if (gameStatus !== GameStatus.Playing) {
      velocityRef.current.set(0, 0, 0);
      verticalVelocityRef.current = 0;
      dashTimerRef.current = 0;
      dashCooldownRef.current = 0;
      dashPressedRef.current = keys.dash;
      jumpPressedRef.current = keys.jump;
      isGroundedRef.current = true;
      collisionNudgeRef.current.set(0, 0, 0);
      collisionPulseRef.current = 0;
      playerPosition.copy(groupRef.current.position);
      return;
    }

    let moveX = 0;
    let moveZ = 0;

    if (keys.forward) moveZ -= 1;
    if (keys.backward) moveZ += 1;
    if (keys.left) moveX -= 1;
    if (keys.right) moveX += 1;

    const hasMoveInput = moveX !== 0 || moveZ !== 0;
    const dashPressedThisFrame = keys.dash && !dashPressedRef.current;
    const jumpPressedThisFrame = keys.jump && !jumpPressedRef.current;
    dashPressedRef.current = keys.dash;
    jumpPressedRef.current = keys.jump;

    if (hasMoveInput) {
      const length = Math.sqrt(moveX * moveX + moveZ * moveZ);
      moveX /= length;
      moveZ /= length;
      facingDirectionRef.current.set(moveX, 0, moveZ);
    }

    const velocity = velocityRef.current;
    const collisionNudge = collisionNudgeRef.current;
    const wasGrounded = isGroundedRef.current;
    dashCooldownRef.current = Math.max(0, dashCooldownRef.current - delta);

    if (playerBounceToken !== lastProcessedBounceRef.current) {
      verticalVelocityRef.current = Math.max(verticalVelocityRef.current, PLAYER_ENEMY_BOUNCE_SPEED);
      isGroundedRef.current = false;
      collisionPulseRef.current = Math.max(collisionPulseRef.current, 0.55);
      lastProcessedBounceRef.current = playerBounceToken;
    }

    if (jumpPressedThisFrame && isGroundedRef.current) {
      verticalVelocityRef.current = PLAYER_JUMP_SPEED;
      isGroundedRef.current = false;
      collisionPulseRef.current = Math.max(collisionPulseRef.current, 0.22);
    }

    if (dashPressedThisFrame && dashTimerRef.current <= 0 && dashCooldownRef.current <= 0) {
      if (hasMoveInput) {
        dashDirectionRef.current.set(moveX, 0, moveZ);
      } else {
        dashDirectionRef.current.copy(facingDirectionRef.current);
      }

      if (dashDirectionRef.current.lengthSq() === 0) {
        dashDirectionRef.current.set(0, 0, 1);
      }

      dashDirectionRef.current.normalize();
      dashTimerRef.current = PLAYER_DASH_DURATION;
      dashCooldownRef.current = PLAYER_DASH_COOLDOWN;
      collisionPulseRef.current = Math.max(collisionPulseRef.current, 0.35);
    }

    const isDashing = dashTimerRef.current > 0;

    if (isDashing) {
      velocity.x = dashDirectionRef.current.x * PLAYER_DASH_SPEED;
      velocity.z = dashDirectionRef.current.z * PLAYER_DASH_SPEED;
      facingDirectionRef.current.copy(dashDirectionRef.current);
      dashTimerRef.current = Math.max(0, dashTimerRef.current - delta);
    } else {
      const targetVelocityX = moveX * PLAYER_MAX_SPEED;
      const targetVelocityZ = moveZ * PLAYER_MAX_SPEED;
      const velocityDeltaX = targetVelocityX - velocity.x;
      const velocityDeltaZ = targetVelocityZ - velocity.z;
      const velocityDeltaLength = Math.hypot(velocityDeltaX, velocityDeltaZ);

      if (velocityDeltaLength > 0) {
        const acceleration = hasMoveInput ? PLAYER_ACCELERATION : PLAYER_DECELERATION;
        const maxVelocityChange = acceleration * delta;
        const appliedChange = Math.min(velocityDeltaLength, maxVelocityChange);
        const changeRatio = appliedChange / velocityDeltaLength;

        velocity.x += velocityDeltaX * changeRatio;
        velocity.z += velocityDeltaZ * changeRatio;
      }
    }

    const isMoving = Math.hypot(velocity.x, velocity.z) > 0.01;

    if (isMoving) {
      moveCycleRef.current += delta * (4.2 + Math.hypot(velocity.x, velocity.z) * 1.4);
    } else {
      moveCycleRef.current += delta * 2.8;
      velocity.set(0, 0, 0);
    }

    const currentX = groupRef.current.position.x;
    const currentY = groupRef.current.position.y;
    const currentZ = groupRef.current.position.z;

    const nextX = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, currentX + velocity.x * delta));
    const nextZ = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, currentZ + velocity.z * delta));

    const nextPositionX: [number, number, number] = [nextX, currentY, currentZ];
    const collideX = isCollidingWithAnyObstacle(nextPositionX, PLAYER_SIZE, obstacles);

    if (!collideX) {
      groupRef.current.position.x = nextX;
    } else {
      collisionNudge.x = -Math.sign(velocity.x || moveX) * 0.12;
      collisionPulseRef.current = 1;
      dashTimerRef.current = 0;
      velocity.x = 0;
    }

    const nextPositionZ: [number, number, number] = [groupRef.current.position.x, currentY, nextZ];
    const collideZ = isCollidingWithAnyObstacle(nextPositionZ, PLAYER_SIZE, obstacles);

    if (!collideZ) {
      groupRef.current.position.z = nextZ;
    } else {
      collisionNudge.z = -Math.sign(velocity.z || moveZ) * 0.12;
      collisionPulseRef.current = 1;
      dashTimerRef.current = 0;
      velocity.z = 0;
    }

    verticalVelocityRef.current -= PLAYER_GRAVITY * delta;
    const nextY = currentY + verticalVelocityRef.current * delta;

    if (nextY <= groundY) {
      if (!wasGrounded && verticalVelocityRef.current < -0.5) {
        collisionPulseRef.current = Math.max(collisionPulseRef.current, 0.45);
      }

      groupRef.current.position.y = groundY;
      verticalVelocityRef.current = 0;
      isGroundedRef.current = true;
    } else {
      groupRef.current.position.y = nextY;
      isGroundedRef.current = false;
    }

    if (isMoving) {
      const targetAngle = Math.atan2(velocity.x, velocity.z);
      meshRef.current.rotation.y += (targetAngle - meshRef.current.rotation.y) * 0.15;
    }

    const elapsedTime = state.clock.getElapsedTime();
    collisionPulseRef.current = Math.max(0, collisionPulseRef.current - delta * 5.5);
    collisionNudge.lerp(new Vector3(0, 0, 0), Math.min(1, delta * 14));
    const collisionPulse = collisionPulseRef.current;

    if (isMoving) {
      const bobOffset = Math.sin(moveCycleRef.current) * 0.11;
      const squash = Math.sin(moveCycleRef.current) * 0.08;
      const impactLift = collisionPulse * 0.05;
      const dashStretch = isDashing ? 0.22 : 0;
      const jumpLift = Math.max(0, groupRef.current.position.y - groundY) * 0.22;
      const airStretch = isGroundedRef.current ? 0 : 0.18;
      const impactStretch = collisionPulse * 0.16 + dashStretch;

      meshRef.current.position.x += (collisionNudge.x - meshRef.current.position.x) * 0.28;
      meshRef.current.position.y +=
        ((bobOffset + 0.04 + impactLift + dashStretch * 0.08 + jumpLift) - meshRef.current.position.y) * 0.22;
      meshRef.current.position.z += (collisionNudge.z - meshRef.current.position.z) * 0.28;
      meshRef.current.scale.x += ((1.06 + squash * 0.35 + impactStretch + airStretch) - meshRef.current.scale.x) * 0.18;
      meshRef.current.scale.y += ((0.9 - squash - impactStretch * 1.1 - airStretch * 0.8) - meshRef.current.scale.y) * 0.18;
      meshRef.current.scale.z += ((1.06 + squash * 0.35 + impactStretch + airStretch) - meshRef.current.scale.z) * 0.18;
    } else {
      const idleFloat = Math.sin(elapsedTime * 2.4) * 0.035;
      const idleSquash = Math.sin(elapsedTime * 2.4) * 0.025;
      const impactLift = collisionPulse * 0.04;
      const impactStretch = collisionPulse * 0.12;
      const jumpLift = Math.max(0, groupRef.current.position.y - groundY) * 0.24;
      const airStretch = isGroundedRef.current ? 0 : 0.15;

      meshRef.current.position.x += (collisionNudge.x - meshRef.current.position.x) * 0.22;
      meshRef.current.position.y += ((idleFloat + impactLift + jumpLift) - meshRef.current.position.y) * 0.16;
      meshRef.current.position.z += (collisionNudge.z - meshRef.current.position.z) * 0.22;
      meshRef.current.scale.x += ((1 - idleSquash * 0.4 + impactStretch + airStretch) - meshRef.current.scale.x) * 0.14;
      meshRef.current.scale.y += ((1 + idleSquash - impactStretch * 0.9 - airStretch * 0.85) - meshRef.current.scale.y) * 0.14;
      meshRef.current.scale.z += ((1 - idleSquash * 0.4 + impactStretch + airStretch) - meshRef.current.scale.z) * 0.14;
    }

    if (materialRef.current) {
      const dashGlow = isDashing ? 0.45 : 0;
      materialRef.current.color
        .copy(new Color("#ff7a00"))
        .lerp(new Color("#ff4d00"), Math.min(1, collisionPulse * 0.75 + dashGlow));
    }

    playerPosition.copy(groupRef.current.position);
  });

  return (
    <group ref={groupRef} position={playerSpawn}>
      <mesh ref={meshRef} castShadow>
        <boxGeometry args={PLAYER_SIZE} />
        <meshStandardMaterial ref={materialRef} color="#ff7a00" />
      </mesh>
    </group>
  );
}
