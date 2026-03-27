import { PLAYER_FALLBACK_SPAWNS, PLAYER_SIZE, PLAYER_SPAWN } from "../config/playerConfig";
import type { Obstacle, PlayerSpawn } from "../types/game";
import { isCollidingWithAnyObstacle } from "./collision";

export function getSafePlayerSpawn(obstacles: Obstacle[]): PlayerSpawn {
  const hasCollision = isCollidingWithAnyObstacle(PLAYER_SPAWN, PLAYER_SIZE, obstacles);

  if (!hasCollision) {
    return PLAYER_SPAWN;
  }

  const safeFallback = PLAYER_FALLBACK_SPAWNS.find((spawn) => !isCollidingWithAnyObstacle(spawn, PLAYER_SIZE, obstacles));

  return safeFallback ?? PLAYER_SPAWN;
}
