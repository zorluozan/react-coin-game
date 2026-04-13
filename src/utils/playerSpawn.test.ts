import { describe, expect, it } from "vitest";
import { PLAYER_FALLBACK_SPAWNS, PLAYER_SPAWN } from "../config/playerConfig";
import type { PatrolRoute } from "../config/enemyConfig";
import type { Obstacle } from "../types/game";
import { getSafePlayerSpawn } from "./playerSpawn";

describe("getSafePlayerSpawn", () => {
  it("uses the default spawn when it does not collide", () => {
    expect(getSafePlayerSpawn([])).toEqual(PLAYER_SPAWN);
  });

  it("falls back when the default spawn collides with an obstacle", () => {
    const obstacles: Obstacle[] = [{ id: 1, position: PLAYER_SPAWN, size: [2, 1, 2] }];

    expect(getSafePlayerSpawn(obstacles)).toEqual(PLAYER_FALLBACK_SPAWNS[0]);
  });

  it("avoids enemy route waypoints when picking a spawn", () => {
    const patrolRoutes: PatrolRoute[] = [
      {
        id: "center",
        mode: "loop",
        waypoints: [{ id: "center", position: PLAYER_SPAWN }],
      },
    ];

    expect(getSafePlayerSpawn([], patrolRoutes)).toEqual(PLAYER_FALLBACK_SPAWNS[0]);
  });
});
