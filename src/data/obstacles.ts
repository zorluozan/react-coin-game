import type { Obstacle } from "../types/game";

type ObstacleTemplate = Omit<Obstacle, "id">;

const OBSTACLE_LAYOUTS: ObstacleTemplate[][] = [
  [
    { position: [4, 0.75, 0], size: [2, 1.5, 2] },
    { position: [-3, 0.75, -4], size: [3, 1.5, 2] },
    { position: [0, 0.75, 5], size: [2, 1.5, 3] },
    { position: [-7, 0.75, 3], size: [2, 1.5, 2] },
  ],
  [
    { position: [5, 0.75, -4], size: [2.4, 1.5, 2] },
    { position: [-4.5, 0.75, -1], size: [2, 1.5, 3.4] },
    { position: [0, 0.75, 3.8], size: [4.2, 1.5, 1.8] },
    { position: [-8, 0.75, 6], size: [2, 1.5, 2] },
  ],
  [
    { position: [6.5, 0.75, 2], size: [2, 1.5, 4] },
    { position: [-6, 0.75, -5], size: [4, 1.5, 2] },
    { position: [0.5, 0.75, -1.5], size: [2.8, 1.5, 2.8] },
    { position: [-1.5, 0.75, 6], size: [2, 1.5, 2.6] },
  ],
  [
    { position: [4.5, 0.75, 5], size: [3.2, 1.5, 2] },
    { position: [-5, 0.75, 4], size: [2, 1.5, 4] },
    { position: [-1, 0.75, -4.5], size: [4.5, 1.5, 1.8] },
    { position: [7.5, 0.75, -3], size: [2, 1.5, 2.8] },
    { position: [-8.5, 0.75, -6], size: [1.8, 1.5, 1.8] },
  ],
];

export function getObstaclesForLevel(level: number): Obstacle[] {
  const normalizedLevel = Math.max(1, level);
  const layoutIndex = (normalizedLevel - 1) % OBSTACLE_LAYOUTS.length;
  const cycle = Math.floor((normalizedLevel - 1) / OBSTACLE_LAYOUTS.length);
  const offset = cycle * 0.35;

  return OBSTACLE_LAYOUTS[layoutIndex].map((obstacle, index) => ({
    id: normalizedLevel * 100 + index + 1,
    position: [
      obstacle.position[0] + (index % 2 === 0 ? offset : -offset),
      obstacle.position[1],
      obstacle.position[2] + (index % 2 === 0 ? -offset : offset),
    ],
    size: obstacle.size,
  }));
}
