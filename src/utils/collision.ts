import type { Obstacle } from "../types/game";

export type BoxBounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

export function getBoxBounds(position: [number, number, number], size: [number, number, number]): BoxBounds {
  const [x, , z] = position;
  const [width, , depth] = size;

  return {
    minX: x - width / 2,
    maxX: x + width / 2,
    minZ: z - depth / 2,
    maxZ: z + depth / 2,
  };
}

export function boxesOverlap(a: BoxBounds, b: BoxBounds) {
  const overlapX = a.minX < b.maxX && a.maxX > b.minX;
  const overlapZ = a.minZ < b.maxZ && a.maxZ > b.minZ;

  return overlapX && overlapZ;
}

export function isCollidingWithObstacle(
  targetPosition: [number, number, number],
  targetSize: [number, number, number],
  obstacle: Obstacle,
) {
  const targetBounds = getBoxBounds(targetPosition, targetSize);
  const obstacleBounds = getBoxBounds(obstacle.position, obstacle.size);

  return boxesOverlap(targetBounds, obstacleBounds);
}

export function isCollidingWithAnyObstacle(
  targetPosition: [number, number, number],
  targetSize: [number, number, number],
  obstacles: Obstacle[],
) {
  return obstacles.some((obstacle) => isCollidingWithObstacle(targetPosition, targetSize, obstacle));
}
