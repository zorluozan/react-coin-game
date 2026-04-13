import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../store/useGameStore";
import { GameOverReason, GameStatus } from "../types/game";

function formatElapsedTime(elapsedMs: number) {
  const totalTenths = Math.floor(elapsedMs / 100);
  const minutes = Math.floor(totalTenths / 600);
  const seconds = Math.floor((totalTenths % 600) / 10);
  const tenths = totalTenths % 10;

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${tenths}`;
}

export function useHudState() {
  const level = useGameStore((state) => state.level);
  const maxLevel = useGameStore((state) => state.maxLevel);
  const score = useGameStore((state) => state.score);
  const totalCoins = useGameStore((state) => state.coins.length);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const roundDurationMs = useGameStore((state) => state.roundDurationMs);
  const resetGame = useGameStore((state) => state.resetGame);
  const endGame = useGameStore((state) => state.endGame);
  const nextLevel = useGameStore((state) => state.nextLevel);
  const restartProgress = useGameStore((state) => state.restartProgress);
  const startGame = useGameStore((state) => state.startGame);
  const togglePause = useGameStore((state) => state.togglePause);
  const roundStartedAt = useGameStore((state) => state.roundStartedAt);
  const roundFinishedAt = useGameStore((state) => state.roundFinishedAt);
  const pausedAt = useGameStore((state) => state.pausedAt);
  const gameOverReason = useGameStore((state) => state.gameOverReason);
  const showDebugPanel = useGameStore((state) => state.showDebugPanel);
  const coinCollectSoundEnabled = useGameStore((state) => state.coinCollectSoundEnabled);
  const toggleCoinCollectSound = useGameStore((state) => state.toggleCoinCollectSound);
  const [now, setNow] = useState(() => Date.now());
  const pauseKeyPressedRef = useRef(false);

  useEffect(() => {
    if (gameStatus === GameStatus.Start) {
      setNow(Date.now());
      return;
    }

    if (gameStatus === GameStatus.Paused) {
      setNow(pausedAt ?? Date.now());
      return;
    }

    if (roundFinishedAt !== null) {
      setNow(roundFinishedAt);
      return;
    }

    setNow(Date.now());

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [gameStatus, pausedAt, roundFinishedAt, roundStartedAt]);

  useEffect(() => {
    if (gameStatus !== GameStatus.Playing) {
      return;
    }

    const remainingMs = roundDurationMs - (Date.now() - roundStartedAt);

    if (remainingMs <= 0) {
      endGame(GameOverReason.TimeUp);
    }
  }, [endGame, gameStatus, now, roundDurationMs, roundStartedAt]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Escape") {
        return;
      }

      if (pauseKeyPressedRef.current) {
        return;
      }

      pauseKeyPressedRef.current = true;

      if (gameStatus === GameStatus.Playing || gameStatus === GameStatus.Paused) {
        event.preventDefault();
        togglePause();
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Escape") {
        pauseKeyPressedRef.current = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameStatus, togglePause]);

  const elapsedMs = Math.max(0, (roundFinishedAt ?? now) - roundStartedAt);
  const formattedTime = formatElapsedTime(elapsedMs);
  const remainingMs = Math.max(0, roundDurationMs - elapsedMs);
  const formattedRemainingTime = formatElapsedTime(remainingMs);
  const gameOverBadge = gameOverReason === GameOverReason.TimeUp ? "Time Up" : "Collision";
  const gameOverSubtitle =
    gameOverReason === GameOverReason.TimeUp
      ? "Time is up. Try the same level again."
      : "You hit an obstacle or a patrol enemy. The run ended before the timer ran out.";

  return {
    coinCollectSoundEnabled,
    formattedRemainingTime,
    formattedTime,
    gameOverBadge,
    gameOverSubtitle,
    gameStatus,
    level,
    maxLevel,
    nextLevel,
    resetGame,
    restartProgress,
    score,
    showDebugPanel,
    startGame,
    toggleCoinCollectSound,
    togglePause,
    totalCoins,
  };
}
