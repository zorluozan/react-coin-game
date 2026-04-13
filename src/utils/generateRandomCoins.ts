import { MAP_LIMIT } from "../config/mapConfig";
import type { CoinPosition, Obstacle } from "../types/game";
import { getPaddedSize, isCollidingWithAnyObstacle, isWithinDistance, isWithinMapBounds } from "./collision";

type GenerateRandomCoinsOptions = {
  count: number;
  obstacles?: Obstacle[];
  minX?: number;
  maxX?: number;
  minZ?: number;
  maxZ?: number;
  y?: number;
  minDistanceBetweenCoins?: number;
  safeRadiusFromCenter?: number;
  coinSize?: [number, number, number];
  obstaclePadding?: number;
  edgePadding?: number;
};

function randomBetween(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function isFarEnough(newPos: CoinPosition, existing: CoinPosition[], minDistance: number) {
  return existing.every((position) => !isWithinDistance(position, newPos, minDistance));
}

function isInsideObstacleArea(
  coinPosition: CoinPosition,
  coinSize: [number, number, number],
  obstacles: Obstacle[],
  obstaclePadding: number,
) {
  const paddedCoinSize = getPaddedSize(coinSize, { x: obstaclePadding, z: obstaclePadding });

  return isCollidingWithAnyObstacle(coinPosition, paddedCoinSize, obstacles);
}

export function generateRandomCoins({
  count,
  obstacles = [],
  minX = -12,
  maxX = 12,
  minZ = -12,
  maxZ = 12,
  y = 0.5,
  minDistanceBetweenCoins = 2.5,
  safeRadiusFromCenter = 2.5,
  coinSize = [0.7, 0.15, 0.7],
  obstaclePadding = 0.8,
  edgePadding = 1.2,
}: GenerateRandomCoinsOptions): CoinPosition[] {
  const coins: CoinPosition[] = [];
  let attempts = 0;
  const maxAttempts = 1500;

  while (coins.length < count && attempts < maxAttempts) {
    attempts += 1;

    const x = Number(randomBetween(minX, maxX).toFixed(2));
    const z = Number(randomBetween(minZ, maxZ).toFixed(2));
    const newCoin: CoinPosition = [x, y, z];

    if (isWithinDistance(newCoin, [0, y, 0], safeRadiusFromCenter)) {
      continue;
    }

    if (!isFarEnough(newCoin, coins, minDistanceBetweenCoins)) {
      continue;
    }

    if (isInsideObstacleArea(newCoin, coinSize, obstacles, obstaclePadding)) {
      continue;
    }

    if (!isWithinMapBounds(newCoin, coinSize, MAP_LIMIT, edgePadding)) {
      continue;
    }

    coins.push(newCoin);
  }

  return coins;
}
