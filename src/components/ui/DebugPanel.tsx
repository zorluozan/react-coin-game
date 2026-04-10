import { useEffect, useState } from "react";
import type { Vector3 } from "three";
import { useGameStore } from "../../store/useGameStore";
import { GameStatus } from "../../types/game";

type DebugPanelProps = {
  playerPosition: Vector3;
};

function formatElapsedTime(elapsedMs: number) {
  const totalTenths = Math.floor(elapsedMs / 100);
  const minutes = Math.floor(totalTenths / 600);
  const seconds = Math.floor((totalTenths % 600) / 10);
  const tenths = totalTenths % 10;

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${tenths}`;
}

export default function DebugPanel({ playerPosition }: DebugPanelProps) {
  const level = useGameStore((state) => state.level);
  const score = useGameStore((state) => state.score);
  const totalCoins = useGameStore((state) => state.coins.length);
  const obstacleCount = useGameStore((state) => state.obstacles.length);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const roundStartedAt = useGameStore((state) => state.roundStartedAt);
  const roundFinishedAt = useGameStore((state) => state.roundFinishedAt);
  const pausedAt = useGameStore((state) => state.pausedAt);
  const showColliders = useGameStore((state) => state.showColliders);
  const showSpawnAreas = useGameStore((state) => state.showSpawnAreas);
  const showPlayerPosition = useGameStore((state) => state.showPlayerPosition);
  const toggleColliders = useGameStore((state) => state.toggleColliders);
  const toggleSpawnAreas = useGameStore((state) => state.toggleSpawnAreas);
  const togglePlayerPosition = useGameStore((state) => state.togglePlayerPosition);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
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

  const elapsedMs = Math.max(0, (roundFinishedAt ?? now) - roundStartedAt);
  const formattedPosition = `${playerPosition.x.toFixed(2)}, ${playerPosition.y.toFixed(2)}, ${playerPosition.z.toFixed(2)}`;

  return (
    <div className="debug-panel">
      <div className="debug-panel__header">
        <h3>Debug</h3>
      </div>

      <div className="debug-panel__stats">
        <p>Level: {level}</p>
        <p>Score: {score} / {totalCoins}</p>
        <p>Obstacles: {obstacleCount}</p>
        <p>Timer: {formatElapsedTime(elapsedMs)}</p>
        <p>State: {gameStatus}</p>
        <p>Player: {formattedPosition}</p>
      </div>

      <div className="debug-panel__toggles">
        <label>
          <input type="checkbox" checked={showColliders} onChange={toggleColliders} />
          Collider goster
        </label>
        <label>
          <input type="checkbox" checked={showSpawnAreas} onChange={toggleSpawnAreas} />
          Spawn alanlarini goster
        </label>
        <label>
          <input type="checkbox" checked={showPlayerPosition} onChange={togglePlayerPosition} />
          Player position goster
        </label>
      </div>
    </div>
  );
}
