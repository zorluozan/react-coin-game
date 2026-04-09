export type EnemyWaypoint = {
  id: string;
  position: [number, number, number];
};

export type PatrolRouteMode = "loop" | "ping-pong";

export type PatrolRoute = {
  id: string;
  mode: PatrolRouteMode;
  waypoints: EnemyWaypoint[];
};

export const ENEMY_SIZE: [number, number, number] = [1, 1, 1];

export const ENEMY_CONFIG = {
  enabled: true,
  speed: 2.8,
  collisionDistance: 1.05,
  hoverAmplitude: 0.08,
  spawnGraceMs: 900,
  routes: [
    {
      id: "north-lane",
      mode: "ping-pong",
      waypoints: [
        { id: "north-west", position: [-11, 0.5, -10] },
        { id: "north-center", position: [0, 0.5, -8.5] },
        { id: "north-east", position: [11, 0.5, -10] },
      ],
    },
    {
      id: "south-lane",
      mode: "loop",
      waypoints: [
        { id: "south-east", position: [11, 0.5, 10] },
        { id: "south-mid", position: [2, 0.5, 11.5] },
        { id: "south-west", position: [-11, 0.5, 10] },
        { id: "south-return", position: [-2, 0.5, 8.5] },
      ],
    },
  ] satisfies PatrolRoute[],
};
