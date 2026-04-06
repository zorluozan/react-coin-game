import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Group, Mesh, PointLight } from "three";
import { Color, Vector3 } from "three";
import { useGameStore } from "../../store/useGameStore";
import { GameStatus } from "../../types/game";
import { playCoinCollectSound } from "../../utils/playCoinCollectSound";

type CoinProps = {
  id: number;
  position: [number, number, number];
  playerPosition: Vector3;
};

const PARTICLE_COUNT = 10;
const glowColor = new Color("#ffd76a");

type ParticleConfig = {
  angle: number;
  speed: number;
  drift: number;
  lift: number;
  scale: number;
};

function createParticleConfigs(id: number): ParticleConfig[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, index) => {
    const seededOffset = id * 0.37 + index * 1.91;

    return {
      angle: (Math.PI * 2 * index) / PARTICLE_COUNT + seededOffset,
      speed: 0.8 + (index % 4) * 0.12,
      drift: index % 2 === 0 ? 1 : -1,
      lift: 0.8 + ((index + id) % 3) * 0.18,
      scale: 0.07 + (index % 3) * 0.015,
    };
  });
}

export default function Coin({ id, position, playerPosition }: CoinProps) {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const glowRef = useRef<PointLight>(null);
  const particleRefs = useRef<Array<Mesh | null>>([]);
  const particleConfigsRef = useRef(createParticleConfigs(id));
  const removeElapsedRef = useRef(0);
  const didPlaySoundRef = useRef(false);

  const collectedCoins = useGameStore((state) => state.collectedCoins);
  const collectCoin = useGameStore((state) => state.collectCoin);
  const gameStatus = useGameStore((state) => state.gameStatus);

  const [isRemoving, setIsRemoving] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const isCollected = collectedCoins.includes(id);
  const baseY = position[1];

  useEffect(() => {
    setIsRemoving(false);
    setIsHidden(false);
    removeElapsedRef.current = 0;
    didPlaySoundRef.current = false;
    particleConfigsRef.current = createParticleConfigs(id);
    particleRefs.current = [];

    if (groupRef.current) {
      groupRef.current.position.set(position[0], position[1], position[2]);
    }

    if (meshRef.current) {
      meshRef.current.scale.set(1, 1, 1);
      meshRef.current.position.set(0, 0, 0);
      meshRef.current.rotation.set(0, 0, 0);
    }

    if (glowRef.current) {
      glowRef.current.intensity = 0.85;
      glowRef.current.distance = 2.7;
    }
  }, [id, position]);

  useEffect(() => {
    if (isCollected) {
      setIsRemoving(true);
      removeElapsedRef.current = 0;

      if (!didPlaySoundRef.current) {
        playCoinCollectSound();
        didPlaySoundRef.current = true;
      }
    } else {
      setIsRemoving(false);
      setIsHidden(false);
      removeElapsedRef.current = 0;
      didPlaySoundRef.current = false;

      if (meshRef.current) {
        meshRef.current.scale.set(1, 1, 1);
      }

      if (glowRef.current) {
        glowRef.current.intensity = 0.85;
      }
    }
  }, [isCollected]);

  useFrame((state, delta) => {
    if (!groupRef.current || !meshRef.current || isHidden) return;

    const elapsedTime = state.clock.getElapsedTime();

    if (!isRemoving) {
      meshRef.current.rotation.y += delta * 2;
      groupRef.current.position.y = baseY + Math.sin(elapsedTime * 2 + id) * 0.2;

      if (glowRef.current) {
        glowRef.current.intensity = 0.8 + Math.sin(elapsedTime * 5 + id) * 0.18;
      }

      const distance = groupRef.current.position.distanceTo(playerPosition);

      if (gameStatus === GameStatus.Playing && distance < 1.2) {
        collectCoin(id);
      }

      return;
    }

    removeElapsedRef.current += delta;

    const progress = Math.min(removeElapsedRef.current / 0.32, 1);
    const easedProgress = 1 - (1 - progress) * (1 - progress);
    const shrinkScale = Math.max(0.01, 1 - easedProgress * 0.96);

    meshRef.current.scale.setScalar(shrinkScale);
    groupRef.current.position.y = baseY + 0.08 + easedProgress * 0.7;
    meshRef.current.rotation.y += delta * 9;
    meshRef.current.rotation.z += delta * 3.5;

    if (glowRef.current) {
      glowRef.current.intensity = Math.max(0, 1.6 - progress * 1.6);
      glowRef.current.distance = 2.7 + progress * 1.2;
    }

    particleRefs.current.forEach((particle, index) => {
      if (!particle) {
        return;
      }

      const particleConfig = particleConfigsRef.current[index];
      const spread = 0.18 + particleConfig.speed * easedProgress * 0.9;

      particle.position.x = Math.cos(particleConfig.angle) * spread;
      particle.position.z = Math.sin(particleConfig.angle) * spread * particleConfig.drift;
      particle.position.y = easedProgress * particleConfig.lift;

      const particleScale = Math.max(0.01, particleConfig.scale * (1 - progress));
      particle.scale.setScalar(particleScale);
    });

    if (progress >= 1) {
      setIsHidden(true);
    }
  });

  if (isHidden) return null;

  return (
    <group ref={groupRef} position={position}>
      <pointLight ref={glowRef} color={glowColor} intensity={0.85} distance={2.7} decay={2} />

      {particleConfigsRef.current.map((particleConfig, index) => (
        <mesh
          key={`${id}-particle-${index}`}
          ref={(element) => {
            particleRefs.current[index] = element;
          }}
          visible={isRemoving}
          position={[0, 0, 0]}
        >
          <sphereGeometry args={[particleConfig.scale, 8, 8]} />
          <meshStandardMaterial color="#ffe38a" emissive="#ffbe3b" emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
      ))}

      <mesh ref={meshRef} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.15, 24]} />
        <meshStandardMaterial
          color="#f4c542"
          emissive="#ffcc33"
          emissiveIntensity={isRemoving ? 1.5 : 0.9}
          metalness={0.35}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}
