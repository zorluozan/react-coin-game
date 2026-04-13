import { useMemo } from "react";
import type { Vector3 } from "three";
import { useGameStore } from "../store/useGameStore";
import type { CoinPosition } from "../types/game";

type UseCoinSpawnerOptions = {
  playerPosition: Vector3;
};

type SpawnedCoin = {
  id: number;
  key: string;
  position: CoinPosition;
  playerPosition: Vector3;
};

export function useCoinSpawner({ playerPosition }: UseCoinSpawnerOptions): SpawnedCoin[] {
  const coins = useGameStore((state) => state.coins);
  const gameRound = useGameStore((state) => state.gameRound);

  return useMemo(
    () =>
      coins.map((position, index) => ({
        id: index,
        key: `${gameRound}-${index}`,
        position,
        playerPosition,
      })),
    [coins, gameRound, playerPosition],
  );
}
