import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Group, Mesh, Object3D, PointLight } from "three";
import { Box3, Color, Vector3 } from "three";
import { useGameStore } from "../../store/useGameStore";
import { GameStatus } from "../../types/game";
import { isWithinDistance } from "../../utils/collision";
import { playCoinCollectSound } from "../../utils/playCoinCollectSound";

type CoinProps = {
  id: number;
  position: [number, number, number];
  playerPosition: Vector3;
};

const COIN_MODEL_PATH = "/models/coin.glb";
const COIN_MODEL_HEIGHT = 0.82;
const COIN_MODEL_SCALE_BOOST = 1.05;
const COIN_MODEL_Y_ROTATION = Math.PI / 2;
const COIN_MODEL_DEPTH_SCALE = 0.72;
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

function CoinModel() {
  const { scene } = useGLTF(COIN_MODEL_PATH);
  const coinScene = useMemo(() => scene.clone(), [scene]);

  useLayoutEffect(() => {
    const bounds = new Box3().setFromObject(coinScene);
    const size = bounds.getSize(new Vector3());
    const fitScale = size.y > 0 ? (COIN_MODEL_HEIGHT / size.y) * COIN_MODEL_SCALE_BOOST : COIN_MODEL_SCALE_BOOST;

    coinScene.scale.setScalar(fitScale);
    coinScene.updateMatrixWorld(true);

    const scaledBounds = new Box3().setFromObject(coinScene);
    const scaledCenter = scaledBounds.getCenter(new Vector3());

    coinScene.position.set(-scaledCenter.x, -scaledCenter.y, -scaledCenter.z);
    coinScene.rotation.y = COIN_MODEL_Y_ROTATION;
    coinScene.scale.z *= COIN_MODEL_DEPTH_SCALE;
    coinScene.updateMatrixWorld(true);

    coinScene.traverse((child) => {
      child.castShadow = true;
      child.receiveShadow = true;
    });
  }, [coinScene]);

  return <primitive object={coinScene} />;
}

export default function Coin({ id, position, playerPosition }: CoinProps) {
  const groupRef = useRef<Group>(null);
  const visualRef = useRef<Object3D>(null);
  const glowRef = useRef<PointLight>(null);
  const particleRefs = useRef<Array<Mesh | null>>([]);
  const particleConfigsRef = useRef(createParticleConfigs(id));
  const removeElapsedRef = useRef(0);
  const didPlaySoundRef = useRef(false);

  const isCollected = useGameStore((state) => state.collectedCoins.includes(id));
  const collectCoin = useGameStore((state) => state.collectCoin);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const coinCollectSoundEnabled = useGameStore((state) => state.coinCollectSoundEnabled);

  const [isRemoving, setIsRemoving] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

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

    if (visualRef.current) {
      visualRef.current.scale.set(1, 1, 1);
      visualRef.current.position.set(0, 0, 0);
      visualRef.current.rotation.set(0, 0, 0);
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
        if (coinCollectSoundEnabled) {
          playCoinCollectSound();
        }

        didPlaySoundRef.current = true;
      }
    } else {
      setIsRemoving(false);
      setIsHidden(false);
      removeElapsedRef.current = 0;
      didPlaySoundRef.current = false;

      if (visualRef.current) {
        visualRef.current.scale.set(1, 1, 1);
      }

      if (glowRef.current) {
        glowRef.current.intensity = 0.85;
      }
    }
  }, [coinCollectSoundEnabled, isCollected]);

  useFrame((state, delta) => {
    if (!groupRef.current || !visualRef.current || isHidden) return;

    const elapsedTime = state.clock.getElapsedTime();

    if (!isRemoving) {
      groupRef.current.position.y = baseY + Math.sin(elapsedTime * 2 + id) * 0.2;

      if (glowRef.current) {
        glowRef.current.intensity = 0.8 + Math.sin(elapsedTime * 5 + id) * 0.18;
      }

      if (gameStatus === GameStatus.Playing && isWithinDistance(groupRef.current.position, playerPosition, 1.2)) {
        collectCoin(id);
      }

      return;
    }

    removeElapsedRef.current += delta;

    const progress = Math.min(removeElapsedRef.current / 0.32, 1);
    const easedProgress = 1 - (1 - progress) * (1 - progress);
    const shrinkScale = Math.max(0.01, 1 - easedProgress * 0.96);

    visualRef.current.scale.setScalar(shrinkScale);
    groupRef.current.position.y = baseY + 0.08 + easedProgress * 0.7;
    visualRef.current.rotation.y += delta * 9;
    visualRef.current.rotation.z += delta * 3.5;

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

      <group ref={visualRef}>
        <CoinModel />
      </group>
    </group>
  );
}

useGLTF.preload(COIN_MODEL_PATH);
