import { PLAYER_FALLBACK_SPAWNS, PLAYER_SPAWN } from "../../config/playerConfig";
import { useGameStore } from "../../store/useGameStore";
import type { PlayerSpawn } from "../../types/game";

const SPAWN_MARKERS: PlayerSpawn[] = [PLAYER_SPAWN, ...PLAYER_FALLBACK_SPAWNS];

function isSameSpawn(a: PlayerSpawn, b: PlayerSpawn) {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

export default function SpawnDebugAreas() {
  const showSpawnAreas = useGameStore((state) => state.showSpawnAreas);
  const activeSpawn = useGameStore((state) => state.playerSpawn);

  if (!showSpawnAreas) {
    return null;
  }

  return (
    <>
      {SPAWN_MARKERS.map((spawn, index) => {
        const isActive = isSameSpawn(spawn, activeSpawn);
        const color = isActive ? "#34d399" : "#fbbf24";

        return (
          <group key={`${spawn.join("-")}-${index}`} position={[spawn[0], 0.02, spawn[2]]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.65, 1.1, 32]} />
              <meshBasicMaterial color={color} transparent opacity={0.8} side={2} />
            </mesh>

            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.4, 16]} />
              <meshBasicMaterial color={color} />
            </mesh>
          </group>
        );
      })}
    </>
  );
}
