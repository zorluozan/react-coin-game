import type { Obstacle as ObstacleType } from "../../types/game";
import { useGameStore } from "../../store/useGameStore";

type ObstacleProps = {
  obstacle: ObstacleType;
};

export default function Obstacle({ obstacle }: ObstacleProps) {
  const showColliders = useGameStore((state) => state.showColliders);

  return (
    <group position={obstacle.position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={obstacle.size} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>

      {showColliders && (
        <mesh>
          <boxGeometry args={obstacle.size} />
          <meshBasicMaterial wireframe color="white" />
        </mesh>
      )}
    </group>
  );
}
