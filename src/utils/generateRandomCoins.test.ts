import { afterEach, describe, expect, it, vi } from "vitest";
import { generateRandomCoins } from "./generateRandomCoins";
import type { Obstacle } from "../types/game";

function mockRandomSequence(values: number[]) {
  let index = 0;

  return vi.spyOn(Math, "random").mockImplementation(() => {
    const value = values[index] ?? values.at(-1);
    index += 1;

    return value ?? 0;
  });
}

describe("generateRandomCoins", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("skips candidates that are too close to existing coins", () => {
    mockRandomSequence([0.5, 0.5, 0.55, 0.55, 0.9, 0.9]);

    const coins = generateRandomCoins({
      count: 2,
      minX: 0,
      maxX: 10,
      minZ: 0,
      maxZ: 10,
      y: 0.5,
      minDistanceBetweenCoins: 2.5,
      safeRadiusFromCenter: 0,
      edgePadding: 0,
      coinSize: [1, 1, 1],
    });

    expect(coins).toEqual([
      [5, 0.5, 5],
      [9, 0.5, 9],
    ]);
  });

  it("skips candidates that collide with padded obstacle space", () => {
    const obstacles: Obstacle[] = [{ id: 1, position: [5, 0.5, 5], size: [2, 1, 2] }];
    mockRandomSequence([0.5, 0.5, 0.9, 0.9]);

    const coins = generateRandomCoins({
      count: 1,
      obstacles,
      minX: 0,
      maxX: 10,
      minZ: 0,
      maxZ: 10,
      y: 0.5,
      safeRadiusFromCenter: 0,
      obstaclePadding: 0.8,
      edgePadding: 0,
      coinSize: [1, 1, 1],
    });

    expect(coins).toEqual([[9, 0.5, 9]]);
  });
});
