import type { PlayerSpawn } from "../types/game";

export const PLAYER_SIZE: [number, number, number] = [1, 1, 1];
export const PLAYER_MAX_SPEED = 6;
export const PLAYER_ACCELERATION = 22;
export const PLAYER_DECELERATION = 28;
export const PLAYER_DASH_SPEED = 15;
export const PLAYER_DASH_DURATION = 0.15;
export const PLAYER_DASH_COOLDOWN = 0.8;
export const PLAYER_JUMP_SPEED = 7.5;
export const PLAYER_GRAVITY = 24;
export const PLAYER_ENEMY_STOMP_CLEARANCE = 0.8;
export const PLAYER_ENEMY_BOUNCE_SPEED = 4.5;
export const PLAYER_SPAWN: PlayerSpawn = [0, 0.5, 0];
export const PLAYER_FALLBACK_SPAWNS: PlayerSpawn[] = [
  [0, 0.5, -6],
  [0, 0.5, 6],
  [-6, 0.5, 0],
  [6, 0.5, 0],
  [-8, 0.5, -8],
  [8, 0.5, 8],
];
