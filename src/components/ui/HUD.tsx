import { useEffect, useState } from "react";
import type { Vector3 } from "three";
import { GameOverReason, GameStatus } from "../../types/game";
import { useGameStore } from "../../store/useGameStore";
import DebugPanel from "./DebugPanel";

type HUDProps = {
  playerPosition: Vector3;
};

function formatElapsedTime(elapsedMs: number) {
  const totalTenths = Math.floor(elapsedMs / 100);
  const minutes = Math.floor(totalTenths / 600);
  const seconds = Math.floor((totalTenths % 600) / 10);
  const tenths = totalTenths % 10;

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${tenths}`;
}

export default function HUD({ playerPosition }: HUDProps) {
  const level = useGameStore((state) => state.level);
  const maxLevel = useGameStore((state) => state.maxLevel);
  const score = useGameStore((state) => state.score);
  const bestScore = useGameStore((state) => state.bestScore);
  const bestTimeMs = useGameStore((state) => state.bestTimeMs);
  const totalCoins = useGameStore((state) => state.coins.length);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const roundDurationMs = useGameStore((state) => state.roundDurationMs);
  const resetGame = useGameStore((state) => state.resetGame);
  const endGame = useGameStore((state) => state.endGame);
  const nextLevel = useGameStore((state) => state.nextLevel);
  const restartProgress = useGameStore((state) => state.restartProgress);
  const roundStartedAt = useGameStore((state) => state.roundStartedAt);
  const roundFinishedAt = useGameStore((state) => state.roundFinishedAt);
  const gameOverReason = useGameStore((state) => state.gameOverReason);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (roundFinishedAt !== null) {
      setNow(roundFinishedAt);
      return;
    }

    setNow(Date.now());

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [roundFinishedAt, roundStartedAt]);

  useEffect(() => {
    if (gameStatus !== GameStatus.Playing) {
      return;
    }

    const remainingMs = roundDurationMs - (Date.now() - roundStartedAt);

    if (remainingMs <= 0) {
      endGame(GameOverReason.TimeUp);
    }
  }, [endGame, gameStatus, roundDurationMs, roundStartedAt, now]);

  const elapsedMs = Math.max(0, (roundFinishedAt ?? now) - roundStartedAt);
  const formattedTime = formatElapsedTime(elapsedMs);
  const remainingMs = Math.max(0, roundDurationMs - elapsedMs);
  const formattedRemainingTime = formatElapsedTime(remainingMs);
  const formattedBestTime = bestTimeMs === null ? "--:--.-" : formatElapsedTime(bestTimeMs);
  const gameOverBadge = gameOverReason === GameOverReason.TimeUp ? "Time Up" : "Collision";
  const gameOverSubtitle =
    gameOverReason === GameOverReason.TimeUp
      ? "Sure bitti. Ayni leveli tekrar deneyebilirsin."
      : "Bir engele ya da devriyeye temas ettin. Sure bitmeden run sona erdi.";

  return (
    <div className="hud">
      <div className="hud-panel">
        <p>
          Level: {level} / {maxLevel}
        </p>
        <p>
          Skor: {score} / {totalCoins}
        </p>
        <p>Sure: {formattedRemainingTime}</p>

        <button onClick={resetGame}>Sifirla</button>

        <div className="hud-panel__records">
          <p>Best Score: {bestScore}</p>
          <p>Best Time: {formattedBestTime}</p>
        </div>
      </div>

      <DebugPanel playerPosition={playerPosition} />

      {gameStatus === GameStatus.Won && (
        <div className="win-overlay">
          <div className="win-panel">
            <div className="win-panel__badge">Stage Clear</div>
            <h2>Kazandin</h2>
            <p className="win-panel__subtitle">
              Tum coinleri toplayip leveli temizledin. Sonraki level daha kisa sure ve daha dar rotalar sunar.
            </p>

            <div className="win-panel__stats">
              <div className="win-stat">
                <span>Toplanan</span>
                <strong>
                  {score} / {totalCoins}
                </strong>
              </div>
              <div className="win-stat">
                <span>Sure</span>
                <strong>{formattedTime}</strong>
              </div>
              <div className="win-stat">
                <span>Level</span>
                <strong>
                  {level} / {maxLevel}
                </strong>
              </div>
            </div>

            <button onClick={nextLevel}>Sonraki Level</button>
          </div>
        </div>
      )}

      {gameStatus === GameStatus.Completed && (
        <div className="win-overlay">
          <div className="win-panel">
            <div className="win-panel__badge">Run Complete</div>
            <h2>Oyun Tamamlandi</h2>
            <p className="win-panel__subtitle">10. leveli de temizledin. Tum bolumleri basariyla bitirdin.</p>

            <div className="win-panel__stats">
              <div className="win-stat">
                <span>Son Level</span>
                <strong>
                  {level} / {maxLevel}
                </strong>
              </div>
              <div className="win-stat">
                <span>Toplanan</span>
                <strong>
                  {score} / {totalCoins}
                </strong>
              </div>
              <div className="win-stat">
                <span>Sure</span>
                <strong>{formattedTime}</strong>
              </div>
            </div>

            <button onClick={restartProgress}>Bastan Oyna</button>
          </div>
        </div>
      )}

      {gameStatus === GameStatus.GameOver && (
        <div className="win-overlay">
          <div className="win-panel win-panel--game-over">
            <div className="win-panel__badge">{gameOverBadge}</div>
            <h2>Game Over</h2>
            <p className="win-panel__subtitle">{gameOverSubtitle}</p>

            <div className="win-panel__stats">
              <div className="win-stat">
                <span>Toplanan</span>
                <strong>
                  {score} / {totalCoins}
                </strong>
              </div>
              <div className="win-stat">
                <span>Gecen Sure</span>
                <strong>{formattedTime}</strong>
              </div>
              <div className="win-stat">
                <span>Level</span>
                <strong>
                  {level} / {maxLevel}
                </strong>
              </div>
            </div>

            <button onClick={resetGame}>Tekrar Oyna</button>
          </div>
        </div>
      )}
    </div>
  );
}
