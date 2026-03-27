import { create } from "zustand";
import { COIN_COUNT, COIN_GENERATION_CONFIG, COIN_SIZE } from "../config/coinConfig";
import { obstacles } from "../data/obstacles";
import { GameStatus, type CoinPosition, type PlayerSpawn } from "../types/game";
import { generateRandomCoins } from "../utils/generateRandomCoins";
import { getSafePlayerSpawn } from "../utils/playerSpawn";

type GameState = {
  score: number;
  collectedCoins: number[];
  coins: CoinPosition[];
  gameStatus: GameStatus;
  playerSpawn: PlayerSpawn;
  gameRound: number;
  roundStartedAt: number;
  roundFinishedAt: number | null;
  showColliders: boolean;
  showSpawnAreas: boolean;
  showPlayerPosition: boolean;
  collectCoin: (coinId: number) => void;
  resetGame: () => void;
  toggleColliders: () => void;
  toggleSpawnAreas: () => void;
  togglePlayerPosition: () => void;
};

function createInitialCoins() {
  return generateRandomCoins({
    count: COIN_COUNT,
    obstacles,
    coinSize: COIN_SIZE,
    ...COIN_GENERATION_CONFIG,
  });
}

function createPlayerSpawn() {
  return getSafePlayerSpawn(obstacles);
}

export const useGameStore = create<GameState>((set) => ({
  score: 0,
  collectedCoins: [],
  coins: createInitialCoins(),
  gameStatus: GameStatus.Playing,
  playerSpawn: createPlayerSpawn(),
  gameRound: 0,
  roundStartedAt: Date.now(),
  roundFinishedAt: null,
  showColliders: false,
  showSpawnAreas: false,
  showPlayerPosition: false,

  collectCoin: (coinId) =>
    set((state) => {
      if (state.collectedCoins.includes(coinId) || state.gameStatus === GameStatus.Won) {
        return state;
      }

      const nextCollectedCoins = [...state.collectedCoins, coinId];
      const nextScore = state.score + 1;
      const didWin = nextCollectedCoins.length === state.coins.length;

      return {
        score: nextScore,
        collectedCoins: nextCollectedCoins,
        gameStatus: didWin ? GameStatus.Won : GameStatus.Playing,
        roundFinishedAt: didWin ? Date.now() : state.roundFinishedAt,
      };
    }),

  resetGame: () => {
    const nextCoins = createInitialCoins();
    const nextSpawn = createPlayerSpawn();
    const now = Date.now();

    set((state) => ({
      score: 0,
      collectedCoins: [],
      coins: nextCoins,
      gameStatus: GameStatus.Playing,
      playerSpawn: nextSpawn,
      gameRound: state.gameRound + 1,
      roundStartedAt: now,
      roundFinishedAt: null,
    }));
  },

  toggleColliders: () => set((state) => ({ showColliders: !state.showColliders })),
  toggleSpawnAreas: () => set((state) => ({ showSpawnAreas: !state.showSpawnAreas })),
  togglePlayerPosition: () => set((state) => ({ showPlayerPosition: !state.showPlayerPosition })),
}));
