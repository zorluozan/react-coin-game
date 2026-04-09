import type { PatrolRoute } from "../config/enemyConfig";
import { MAP_LIMIT } from "../config/mapConfig";
import { PLAYER_FALLBACK_SPAWNS, PLAYER_SIZE, PLAYER_SPAWN } from "../config/playerConfig";
import type { Obstacle, PlayerSpawn } from "../types/game";
import { isCollidingWithAnyObstacle } from "./collision";

const GRID_STEP = 1.5;
const ENEMY_CLEARANCE = 2.4;

function isFarEnoughFromEnemyRoutes(spawn: PlayerSpawn, patrolRoutes: PatrolRoute[]) {
  return patrolRoutes.every((route) =>
    route.waypoints.every((waypoint) => {
      const dx = waypoint.position[0] - spawn[0];
      const dz = waypoint.position[2] - spawn[2];

      return Math.sqrt(dx * dx + dz * dz) >= ENEMY_CLEARANCE;
    }),
  );
}

function isSafeSpawn(spawn: PlayerSpawn, obstacles: Obstacle[], patrolRoutes: PatrolRoute[]) {
  return !isCollidingWithAnyObstacle(spawn, PLAYER_SIZE, obstacles) && isFarEnoughFromEnemyRoutes(spawn, patrolRoutes);
}

function createGridSpawns(): PlayerSpawn[] {
  const spawns: PlayerSpawn[] = [];

  for (let z = -MAP_LIMIT + 1; z <= MAP_LIMIT - 1; z += GRID_STEP) {
    for (let x = -MAP_LIMIT + 1; x <= MAP_LIMIT - 1; x += GRID_STEP) {
      spawns.push([Number(x.toFixed(2)), 0.5, Number(z.toFixed(2))]);
    }
  }

  spawns.sort((a, b) => {
    const distanceA = Math.abs(a[0]) + Math.abs(a[2]);
    const distanceB = Math.abs(b[0]) + Math.abs(b[2]);

    return distanceA - distanceB;
  });

  return spawns;
}

const GRID_SPAWNS = createGridSpawns();

export function getSafePlayerSpawn(obstacles: Obstacle[], patrolRoutes: PatrolRoute[] = []): PlayerSpawn {
  const hasCollision = !isSafeSpawn(PLAYER_SPAWN, obstacles, patrolRoutes);

  if (!hasCollision) {
    return PLAYER_SPAWN;
  }

  const safeFallback = PLAYER_FALLBACK_SPAWNS.find((spawn) => isSafeSpawn(spawn, obstacles, patrolRoutes));

  if (safeFallback) {
    return safeFallback;
  }

  const safeGridSpawn = GRID_SPAWNS.find((spawn) => isSafeSpawn(spawn, obstacles, patrolRoutes));

  return safeGridSpawn ?? PLAYER_SPAWN;
}
