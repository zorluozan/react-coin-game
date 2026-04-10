import { create } from "zustand";
import { COIN_COUNT, COIN_GENERATION_CONFIG, COIN_SIZE } from "../config/coinConfig";
import { ENEMY_CONFIG } from "../config/enemyConfig";
import { getObstaclesForLevel } from "../data/obstacles";
import { GameOverReason, GameStatus, type CoinPosition, type Obstacle, type PlayerSpawn } from "../types/game";
import { generateRandomCoins } from "../utils/generateRandomCoins";
import { getSafePlayerSpawn } from "../utils/playerSpawn";

type GameState = {
  level: number;
  maxLevel: number;
  score: number;
  bestScore: number;
  bestTimeMs: number | null;
  collectedCoins: number[];
  coins: CoinPosition[];
  obstacles: Obstacle[];
  gameStatus: GameStatus;
  roundDurationMs: number;
  playerSpawn: PlayerSpawn;
  gameRound: number;
  roundStartedAt: number;
  roundFinishedAt: number | null;
  pausedAt: number | null;
  gameOverReason: GameOverReason | null;
  playerBounceToken: number;
  playerCelebrateToken: number;
  showColliders: boolean;
  showSpawnAreas: boolean;
  showPlayerPosition: boolean;
  collectCoin: (coinId: number) => void;
  endGame: (reason: GameOverReason) => void;
  nextLevel: () => void;
  restartProgress: () => void;
  resetGame: () => void;
  triggerPlayerBounce: () => void;
  startGame: () => void;
  togglePause: () => void;
  toggleColliders: () => void;
  toggleSpawnAreas: () => void;
  togglePlayerPosition: () => void;
};

const MAX_LEVEL = 10;
const LEVEL_COIN_COUNTS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20] as const;
const LEVEL_DURATIONS_MS = [42_000, 40_000, 38_000, 36_000, 34_000, 32_000, 30_000, 28_000, 26_000, 24_000] as const;
const BEST_SCORE_STORAGE_KEY = "coin-game-best-score";
const BEST_TIME_STORAGE_KEY = "coin-game-best-time-ms";

function loadNumberFromStorage(key: string) {
  if (typeof window === "undefined") {
    return null;
  }

  const rawValue = window.localStorage.getItem(key);

  if (rawValue === null) {
    return null;
  }

  const parsedValue = Number(rawValue);

  return Number.isFinite(parsedValue) ? parsedValue : null;
}

function saveNumberToStorage(key: string, value: number) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(key, value.toString());
}

function loadBestStats() {
  return {
    bestScore: loadNumberFromStorage(BEST_SCORE_STORAGE_KEY) ?? 0,
    bestTimeMs: loadNumberFromStorage(BEST_TIME_STORAGE_KEY),
  };
}

function getCoinCountForLevel(level: number) {
  const normalizedLevel = Math.max(1, Math.min(level, MAX_LEVEL));

  return LEVEL_COIN_COUNTS[normalizedLevel - 1] ?? COIN_COUNT;
}

function getRoundDurationForLevel(level: number) {
  const normalizedLevel = Math.max(1, Math.min(level, MAX_LEVEL));

  return LEVEL_DURATIONS_MS[normalizedLevel - 1] ?? LEVEL_DURATIONS_MS[0];
}

function createLevelState(level: number) {
  const obstacles = getObstaclesForLevel(level);

  return {
    obstacles,
    roundDurationMs: getRoundDurationForLevel(level),
    coins: generateRandomCoins({
      count: getCoinCountForLevel(level),
      obstacles,
      coinSize: COIN_SIZE,
      ...COIN_GENERATION_CONFIG,
    }),
    playerSpawn: getSafePlayerSpawn(obstacles, ENEMY_CONFIG.enabled ? ENEMY_CONFIG.routes : []),
  };
}

export const useGameStore = create<GameState>((set) => ({
  level: 1,
  maxLevel: MAX_LEVEL,
  score: 0,
  ...loadBestStats(),
  collectedCoins: [],
  ...createLevelState(1),
  gameStatus: GameStatus.Start,
  gameRound: 0,
  roundStartedAt: 0,
  roundFinishedAt: null,
  pausedAt: null,
  gameOverReason: null,
  playerBounceToken: 0,
  playerCelebrateToken: 0,
  showColliders: false,
  showSpawnAreas: false,
  showPlayerPosition: false,

  collectCoin: (coinId) =>
    set((state) => {
      if (state.collectedCoins.includes(coinId) || state.gameStatus !== GameStatus.Playing) {
        return state;
      }

      const nextCollectedCoins = [...state.collectedCoins, coinId];
      const nextScore = state.score + 1;
      const didWin = nextCollectedCoins.length === state.coins.length;
      const didCompleteGame = didWin && state.level >= state.maxLevel;
      const bestScore = Math.max(state.bestScore, nextScore);
      const elapsedMs = Date.now() - state.roundStartedAt;
      const bestTimeMs =
        didWin && (state.bestTimeMs === null || elapsedMs < state.bestTimeMs) ? elapsedMs : state.bestTimeMs;

      if (bestScore !== state.bestScore) {
        saveNumberToStorage(BEST_SCORE_STORAGE_KEY, bestScore);
      }

      if (bestTimeMs !== null && bestTimeMs !== state.bestTimeMs) {
        saveNumberToStorage(BEST_TIME_STORAGE_KEY, bestTimeMs);
      }

      return {
        score: nextScore,
        bestScore,
        bestTimeMs,
        collectedCoins: nextCollectedCoins,
        gameStatus: didCompleteGame ? GameStatus.Completed : didWin ? GameStatus.Won : GameStatus.Playing,
        roundFinishedAt: didWin ? Date.now() : state.roundFinishedAt,
        gameOverReason: didWin ? null : state.gameOverReason,
        playerBounceToken: state.playerBounceToken,
        playerCelebrateToken: state.playerCelebrateToken + 1,
      };
    }),

  endGame: (reason) =>
    set((state) => {
      if (state.gameStatus !== GameStatus.Playing) {
        return state;
      }

      return {
        gameStatus: GameStatus.GameOver,
        roundFinishedAt: Date.now(),
        pausedAt: null,
        gameOverReason: reason,
      };
    }),

  startGame: () => {
    const now = Date.now();

    set((state) => {
      if (state.gameStatus !== GameStatus.Start) {
        return state;
      }

      return {
        gameStatus: GameStatus.Playing,
        roundStartedAt: now,
        roundFinishedAt: null,
        pausedAt: null,
        gameOverReason: null,
        gameRound: state.gameRound + 1,
      };
    });
  },

  togglePause: () => {
    const now = Date.now();

    set((state) => {
      if (state.gameStatus === GameStatus.Playing) {
        return {
          gameStatus: GameStatus.Paused,
          pausedAt: now,
        };
      }

      if (state.gameStatus === GameStatus.Paused) {
        const pausedDuration = state.pausedAt === null ? 0 : now - state.pausedAt;

        return {
          gameStatus: GameStatus.Playing,
          roundStartedAt: state.roundStartedAt + pausedDuration,
          pausedAt: null,
        };
      }

      return state;
    });
  },

  nextLevel: () => {
    const now = Date.now();

    set((state) => {
      if (state.level >= state.maxLevel) {
        return state;
      }

      const level = state.level + 1;

      return {
        level,
        score: 0,
        collectedCoins: [],
        ...createLevelState(level),
        gameStatus: GameStatus.Playing,
        gameRound: state.gameRound + 1,
        roundStartedAt: now,
        roundFinishedAt: null,
        pausedAt: null,
        gameOverReason: null,
        playerBounceToken: state.playerBounceToken,
        playerCelebrateToken: state.playerCelebrateToken,
      };
    });
  },

  restartProgress: () => {
    const now = Date.now();

    set(() => ({
      level: 1,
      score: 0,
      collectedCoins: [],
      ...createLevelState(1),
      gameStatus: GameStatus.Playing,
      gameRound: 0,
      roundStartedAt: now,
      roundFinishedAt: null,
      pausedAt: null,
      gameOverReason: null,
      playerBounceToken: 0,
      playerCelebrateToken: 0,
    }));
  },

  resetGame: () => {
    const now = Date.now();

    set((state) => ({
      ...createLevelState(state.level),
      score: 0,
      collectedCoins: [],
      gameStatus: GameStatus.Playing,
      gameRound: state.gameRound + 1,
      roundStartedAt: now,
      roundFinishedAt: null,
      pausedAt: null,
      gameOverReason: null,
      playerBounceToken: state.playerBounceToken,
      playerCelebrateToken: state.playerCelebrateToken,
    }));
  },

  triggerPlayerBounce: () => set((state) => ({ playerBounceToken: state.playerBounceToken + 1 })),

  toggleColliders: () => set((state) => ({ showColliders: !state.showColliders })),
  toggleSpawnAreas: () => set((state) => ({ showSpawnAreas: !state.showSpawnAreas })),
  togglePlayerPosition: () => set((state) => ({ showPlayerPosition: !state.showPlayerPosition })),
}));
