import type { Obstacle } from "../types/game";

export type CollisionPosition = [number, number, number] | { x: number; y: number; z: number };
export type CollisionSize = [number, number, number];

export type CollisionBox = {
  position: CollisionPosition;
  size: CollisionSize;
};

export type BoxBounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

function getPositionComponents(position: CollisionPosition) {
  if (Array.isArray(position)) {
    return {
      x: position[0],
      y: position[1],
      z: position[2],
    };
  }

  return position;
}

export function getBoxBounds(position: CollisionPosition, size: CollisionSize): BoxBounds {
  const { x, z } = getPositionComponents(position);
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

export function getPaddedSize(size: CollisionSize, padding: number | Partial<{ x: number; y: number; z: number }>) {
  if (typeof padding === "number") {
    return [size[0] + padding, size[1] + padding, size[2] + padding] satisfies CollisionSize;
  }

  return [
    size[0] + (padding.x ?? 0),
    size[1] + (padding.y ?? 0),
    size[2] + (padding.z ?? 0),
  ] satisfies CollisionSize;
}

export function areBoxesColliding(a: CollisionBox, b: CollisionBox) {
  return boxesOverlap(getBoxBounds(a.position, a.size), getBoxBounds(b.position, b.size));
}

export function isWithinDistance(a: CollisionPosition, b: CollisionPosition, distance: number) {
  const positionA = getPositionComponents(a);
  const positionB = getPositionComponents(b);
  const dx = positionA.x - positionB.x;
  const dy = positionA.y - positionB.y;
  const dz = positionA.z - positionB.z;

  return dx * dx + dy * dy + dz * dz <= distance * distance;
}

export function isWithinMapBounds(position: CollisionPosition, size: CollisionSize, mapLimit: number, edgePadding = 0) {
  const bounds = getBoxBounds(position, size);

  return (
    bounds.minX >= -mapLimit + edgePadding &&
    bounds.maxX <= mapLimit - edgePadding &&
    bounds.minZ >= -mapLimit + edgePadding &&
    bounds.maxZ <= mapLimit - edgePadding
  );
}

export function isBottomAboveBoxTop(
  targetPosition: CollisionPosition,
  targetSize: CollisionSize,
  boxPosition: CollisionPosition,
  boxSize: CollisionSize,
  clearance = 0,
) {
  const target = getPositionComponents(targetPosition);
  const box = getPositionComponents(boxPosition);
  const targetBottom = target.y - targetSize[1] / 2;
  const boxTop = box.y + boxSize[1] / 2;

  return targetBottom >= boxTop - clearance;
}

export function isCollidingWithObstacle(
  targetPosition: CollisionPosition,
  targetSize: CollisionSize,
  obstacle: Obstacle,
) {
  return areBoxesColliding({ position: targetPosition, size: targetSize }, obstacle);
}

export function isCollidingWithAnyObstacle(
  targetPosition: CollisionPosition,
  targetSize: CollisionSize,
  obstacles: Obstacle[],
) {
  return obstacles.some((obstacle) => isCollidingWithObstacle(targetPosition, targetSize, obstacle));
}
