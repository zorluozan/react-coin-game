import { MAP_LIMIT } from "../config/gameConfig";
import type { CoinPosition, Obstacle } from "../types/game";
import { getBoxBounds, isCollidingWithAnyObstacle } from "./collision";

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
  return existing.every(([x, y, z]) => {
    const dx = x - newPos[0];
    const dy = y - newPos[1];
    const dz = z - newPos[2];

    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    return distance >= minDistance;
  });
}

function isInsideObstacleArea(
  coinPosition: CoinPosition,
  coinSize: [number, number, number],
  obstacles: Obstacle[],
  obstaclePadding: number,
) {
  const paddedCoinSize: [number, number, number] = [
    coinSize[0] + obstaclePadding,
    coinSize[1],
    coinSize[2] + obstaclePadding,
  ];

  return isCollidingWithAnyObstacle(coinPosition, paddedCoinSize, obstacles);
}

function isTooCloseToMapEdge(coinPosition: CoinPosition, coinSize: [number, number, number], edgePadding: number) {
  const bounds = getBoxBounds(coinPosition, coinSize);

  return (
    bounds.minX < -MAP_LIMIT + edgePadding ||
    bounds.maxX > MAP_LIMIT - edgePadding ||
    bounds.minZ < -MAP_LIMIT + edgePadding ||
    bounds.maxZ > MAP_LIMIT - edgePadding
  );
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

    const distanceFromCenter = Math.sqrt(x * x + z * z);

    if (distanceFromCenter < safeRadiusFromCenter) {
      continue;
    }

    const newCoin: CoinPosition = [x, y, z];

    if (!isFarEnough(newCoin, coins, minDistanceBetweenCoins)) {
      continue;
    }

    if (isInsideObstacleArea(newCoin, coinSize, obstacles, obstaclePadding)) {
      continue;
    }

    if (isTooCloseToMapEdge(newCoin, coinSize, edgePadding)) {
      continue;
    }

    coins.push(newCoin);
  }

  return coins;
}
