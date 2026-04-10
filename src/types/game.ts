export type CoinPosition = [number, number, number];

export enum GameStatus {
  Start = "start",
  Playing = "playing",
  Paused = "paused",
  Won = "won",
  GameOver = "gameOver",
  Completed = "completed",
}

export enum GameOverReason {
  TimeUp = "timeUp",
  Collision = "collision",
}

export type KeyboardState = {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  dash: boolean;
  jump: boolean;
};

export type Obstacle = {
  id: number;
  position: [number, number, number];
  size: [number, number, number];
};

export type PlayerSpawn = [number, number, number];
