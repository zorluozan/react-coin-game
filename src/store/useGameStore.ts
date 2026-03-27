import { create } from "zustand";
import { COIN_COUNT, COIN_GENERATION_CONFIG, COIN_SIZE } from "../config/gameConfig";
import { obstacles } from "../data/obstacles";
import type { CoinPosition, PlayerSpawn } from "../types/game";
import { generateRandomCoins } from "../utils/generateRandomCoins";
import { getSafePlayerSpawn } from "../utils/playerSpawn";

type GameState = {
  score: number;
  collectedCoins: number[];
  coins: CoinPosition[];
  isGameWon: boolean;
  playerSpawn: PlayerSpawn;
  gameRound: number;
  collectCoin: (coinId: number) => void;
  resetGame: () => void;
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
  isGameWon: false,
  playerSpawn: createPlayerSpawn(),
  gameRound: 0,

  collectCoin: (coinId) =>
    set((state) => {
      if (state.collectedCoins.includes(coinId) || state.isGameWon) {
        return state;
      }

      const nextCollectedCoins = [...state.collectedCoins, coinId];
      const nextScore = state.score + 1;
      const didWin = nextCollectedCoins.length === state.coins.length;

      return {
        score: nextScore,
        collectedCoins: nextCollectedCoins,
        isGameWon: didWin,
      };
    }),

  resetGame: () => {
    const nextCoins = createInitialCoins();
    const nextSpawn = createPlayerSpawn();

    set((state) => ({
      score: 0,
      collectedCoins: [],
      coins: nextCoins,
      isGameWon: false,
      playerSpawn: nextSpawn,
      gameRound: state.gameRound + 1,
    }));
  },
}));
