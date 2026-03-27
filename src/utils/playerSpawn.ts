import { PLAYER_SIZE, PLAYER_SPAWN } from "../config/gameConfig";
import type { Obstacle, PlayerSpawn } from "../types/game";
import { isCollidingWithAnyObstacle } from "./collision";

export function getSafePlayerSpawn(obstacles: Obstacle[]): PlayerSpawn {
  const hasCollision = isCollidingWithAnyObstacle(PLAYER_SPAWN, PLAYER_SIZE, obstacles);

  if (!hasCollision) {
    return PLAYER_SPAWN;
  }

  const fallbackSpawns: PlayerSpawn[] = [
    [0, 0.5, -6],
    [0, 0.5, 6],
    [-6, 0.5, 0],
    [6, 0.5, 0],
    [-8, 0.5, -8],
    [8, 0.5, 8],
  ];

  const safeFallback = fallbackSpawns.find((spawn) => !isCollidingWithAnyObstacle(spawn, PLAYER_SIZE, obstacles));

  return safeFallback ?? PLAYER_SPAWN;
}
