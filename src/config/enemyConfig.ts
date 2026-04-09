export type PatrolRoute = {
  id: string;
  points: Array<[number, number, number]>;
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
      points: [
        [-11, 0.5, -10],
        [11, 0.5, -10],
      ],
    },
    {
      id: "south-lane",
      points: [
        [11, 0.5, 10],
        [-11, 0.5, 10],
      ],
    },
  ] satisfies PatrolRoute[],
};
