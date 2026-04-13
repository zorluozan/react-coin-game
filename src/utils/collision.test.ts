import { describe, expect, it } from "vitest";
import type { Obstacle } from "../types/game";
import {
  areBoxesColliding,
  getPaddedSize,
  isBottomAboveBoxTop,
  isCollidingWithAnyObstacle,
  isWithinDistance,
  isWithinMapBounds,
} from "./collision";

describe("collision helpers", () => {
  it("detects overlapping boxes and treats edge-touching boxes as non-colliding", () => {
    expect(
      areBoxesColliding({ position: [0, 0, 0], size: [2, 1, 2] }, { position: [0.9, 0, 0.9], size: [2, 1, 2] }),
    ).toBe(true);

    expect(areBoxesColliding({ position: [0, 0, 0], size: [2, 1, 2] }, { position: [2, 0, 0], size: [2, 1, 2] })).toBe(
      false,
    );
  });

  it("supports Vector3-like positions for distance checks", () => {
    expect(isWithinDistance({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 }, 5)).toBe(true);
    expect(isWithinDistance({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 }, 4.99)).toBe(false);
  });

  it("checks padded obstacle collision and map bounds", () => {
    const obstacles: Obstacle[] = [{ id: 1, position: [4, 0.5, 4], size: [2, 1, 2] }];

    expect(isCollidingWithAnyObstacle([2.7, 0.5, 4], getPaddedSize([1, 1, 1], { x: 1 }), obstacles)).toBe(true);
    expect(isWithinMapBounds([0, 0.5, 0], [1, 1, 1], 12, 1)).toBe(true);
    expect(isWithinMapBounds([11.6, 0.5, 0], [1, 1, 1], 12, 1)).toBe(false);
  });

  it("checks whether a target bottom is above a box top with clearance", () => {
    expect(isBottomAboveBoxTop([0, 1.7, 0], [1, 1, 1], [0, 0.5, 0], [1, 1, 1], 0.2)).toBe(true);
    expect(isBottomAboveBoxTop([0, 1.1, 0], [1, 1, 1], [0, 0.5, 0], [1, 1, 1], 0.2)).toBe(false);
  });
});
