import type { PlayerSpawn } from "../types/game";

export const MAP_LIMIT = 14;

export const PLAYER_SIZE: [number, number, number] = [1, 1, 1];
export const PLAYER_SPAWN: PlayerSpawn = [0, 0.5, 0];

export const COIN_COUNT = 6;
export const COIN_SIZE: [number, number, number] = [0.7, 0.15, 0.7];

export const COIN_GENERATION_CONFIG = {
  minX: -12,
  maxX: 12,
  minZ: -12,
  maxZ: 12,
  y: 0.5,
  minDistanceBetweenCoins: 2.5,
  safeRadiusFromCenter: 2.5,
  obstaclePadding: 0.8,
  edgePadding: 1.2,
};

export const DEBUG_SHOW_OBSTACLE_WIREFRAME = true;
