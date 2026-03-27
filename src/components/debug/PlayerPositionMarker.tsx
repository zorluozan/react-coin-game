import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Vector3 } from "three";
import { useGameStore } from "../../store/useGameStore";

type PlayerPositionMarkerProps = {
  playerPosition: Vector3;
};

export default function PlayerPositionMarker({ playerPosition }: PlayerPositionMarkerProps) {
  const markerRef = useRef<Group>(null);
  const showPlayerPosition = useGameStore((state) => state.showPlayerPosition);

  useFrame(() => {
    if (!markerRef.current || !showPlayerPosition) {
      return;
    }

    markerRef.current.position.set(playerPosition.x, playerPosition.y, playerPosition.z);
  });

  if (!showPlayerPosition) {
    return null;
  }

  return (
    <group ref={markerRef}>
      <mesh position={[0, 1.15, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshBasicMaterial color="#60a5fa" />
      </mesh>

      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.1, 12]} />
        <meshBasicMaterial color="#93c5fd" />
      </mesh>
    </group>
  );
}
