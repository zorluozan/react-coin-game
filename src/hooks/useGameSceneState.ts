import type { Vector3 } from "three";
import { ENEMY_CONFIG } from "../config/enemyConfig";
import { useGameStore } from "../store/useGameStore";
import { useCoinSpawner } from "./useCoinSpawner";

type UseGameSceneStateOptions = {
  playerPosition: Vector3;
};

export function useGameSceneState({ playerPosition }: UseGameSceneStateOptions) {
  const obstacles = useGameStore((state) => state.obstacles);
  const gameRound = useGameStore((state) => state.gameRound);
  const spawnedCoins = useCoinSpawner({ playerPosition });
  const enemyPatrolRoutes = ENEMY_CONFIG.enabled ? ENEMY_CONFIG.routes : [];

  return {
    enemyPatrolRoutes,
    gameRound,
    obstacles,
    spawnedCoins,
  };
}
