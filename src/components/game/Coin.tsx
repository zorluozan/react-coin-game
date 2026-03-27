import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Mesh } from "three";
import { Vector3 } from "three";
import { useGameStore } from "../../store/useGameStore";

type CoinProps = {
  id: number;
  position: [number, number, number];
  playerPosition: Vector3;
};

export default function Coin({ id, position, playerPosition }: CoinProps) {
  const meshRef = useRef<Mesh>(null);

  const collectedCoins = useGameStore((state) => state.collectedCoins);
  const collectCoin = useGameStore((state) => state.collectCoin);

  const [isRemoving, setIsRemoving] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const isCollected = collectedCoins.includes(id);
  const baseY = position[1];

  useEffect(() => {
    setIsRemoving(false);
    setIsHidden(false);

    if (meshRef.current) {
      meshRef.current.scale.set(1, 1, 1);
      meshRef.current.position.set(position[0], position[1], position[2]);
      meshRef.current.rotation.set(0, 0, 0);
    }
  }, [id, position]);

  useEffect(() => {
    if (isCollected) {
      setIsRemoving(true);
    } else {
      setIsRemoving(false);
      setIsHidden(false);

      if (meshRef.current) {
        meshRef.current.scale.set(1, 1, 1);
      }
    }
  }, [isCollected]);

  useFrame((state, delta) => {
    if (!meshRef.current || isHidden) return;

    const elapsedTime = state.clock.getElapsedTime();

    if (!isRemoving) {
      meshRef.current.rotation.y += delta * 2;
      meshRef.current.position.y = baseY + Math.sin(elapsedTime * 2 + id) * 0.2;

      const distance = meshRef.current.position.distanceTo(playerPosition);

      if (distance < 1.2) {
        collectCoin(id);
      }

      return;
    }

    meshRef.current.scale.x = Math.max(0, meshRef.current.scale.x - delta * 4);
    meshRef.current.scale.y = Math.max(0, meshRef.current.scale.y - delta * 4);
    meshRef.current.scale.z = Math.max(0, meshRef.current.scale.z - delta * 4);

    meshRef.current.position.y += delta * 0.8;
    meshRef.current.rotation.y += delta * 5;

    if (meshRef.current.scale.x <= 0.02) {
      setIsHidden(true);
    }
  });

  if (isHidden) return null;

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <cylinderGeometry args={[0.35, 0.35, 0.15, 24]} />
      <meshStandardMaterial color="#f4c542" />
    </mesh>
  );
}
