import type { Obstacle } from "../types/game";

type ObstacleTemplate = Omit<Obstacle, "id">;
type ObstacleDifficultyProfile = {
  spacingMultiplier: number;
  sizeMultiplier: number;
  offsetScale: number;
};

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

function getObstacleDifficultyProfile(level: number): ObstacleDifficultyProfile {
  if (level <= 3) {
    return {
      spacingMultiplier: 1,
      sizeMultiplier: 1,
      offsetScale: 1,
    };
  }

  if (level <= 6) {
    return {
      spacingMultiplier: 0.93,
      sizeMultiplier: 1.08,
      offsetScale: 1.2,
    };
  }

  return {
    spacingMultiplier: 0.86,
    sizeMultiplier: 1.16,
    offsetScale: 1.45,
  };
}

export function getObstaclesForLevel(level: number): Obstacle[] {
  const normalizedLevel = Math.max(1, level);
  const layoutIndex = (normalizedLevel - 1) % OBSTACLE_LAYOUTS.length;
  const cycle = Math.floor((normalizedLevel - 1) / OBSTACLE_LAYOUTS.length);
  const profile = getObstacleDifficultyProfile(normalizedLevel);
  const offset = cycle * 0.35 * profile.offsetScale;

  return OBSTACLE_LAYOUTS[layoutIndex].map((obstacle, index) => ({
    id: normalizedLevel * 100 + index + 1,
    position: [
      obstacle.position[0] * profile.spacingMultiplier + (index % 2 === 0 ? offset : -offset),
      obstacle.position[1],
      obstacle.position[2] * profile.spacingMultiplier + (index % 2 === 0 ? -offset : offset),
    ],
    size:
      normalizedLevel <= 3 || index % 2 === 1
        ? obstacle.size
        : [
            Number((obstacle.size[0] * profile.sizeMultiplier).toFixed(2)),
            obstacle.size[1],
            Number((obstacle.size[2] * profile.sizeMultiplier).toFixed(2)),
          ],
  }));
}
