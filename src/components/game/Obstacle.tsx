import { DEBUG_SHOW_OBSTACLE_WIREFRAME } from "../../config/gameConfig";
import type { Obstacle as ObstacleType } from "../../types/game";

type ObstacleProps = {
  obstacle: ObstacleType;
};

export default function Obstacle({ obstacle }: ObstacleProps) {
  return (
    <group position={obstacle.position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={obstacle.size} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>

      {DEBUG_SHOW_OBSTACLE_WIREFRAME && (
        <mesh>
          <boxGeometry args={obstacle.size} />
          <meshBasicMaterial wireframe color="white" />
        </mesh>
      )}
    </group>
  );
}
