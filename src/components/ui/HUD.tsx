import { useEffect, useRef, useState } from "react";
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
  const startGame = useGameStore((state) => state.startGame);
  const togglePause = useGameStore((state) => state.togglePause);
  const roundStartedAt = useGameStore((state) => state.roundStartedAt);
  const roundFinishedAt = useGameStore((state) => state.roundFinishedAt);
  const pausedAt = useGameStore((state) => state.pausedAt);
  const gameOverReason = useGameStore((state) => state.gameOverReason);
  const [now, setNow] = useState(() => Date.now());
  const [showDebugPanel, setShowDebugPanel] = useState(() => {
    if (typeof window === "undefined") {
      return true;
    }

    return !window.matchMedia("(pointer: coarse)").matches && window.innerWidth > 900;
  });
  const pauseKeyPressedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");
    const updateShowDebugPanel = () => {
      setShowDebugPanel(!coarsePointerQuery.matches && window.innerWidth > 900);
    };

    updateShowDebugPanel();
    coarsePointerQuery.addEventListener("change", updateShowDebugPanel);
    window.addEventListener("resize", updateShowDebugPanel);

    return () => {
      coarsePointerQuery.removeEventListener("change", updateShowDebugPanel);
      window.removeEventListener("resize", updateShowDebugPanel);
    };
  }, []);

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
  }, [endGame, gameStatus, roundDurationMs, roundStartedAt, now]);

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
  const formattedBestTime = bestTimeMs === null ? "--:--.-" : formatElapsedTime(bestTimeMs);
  const gameOverBadge = gameOverReason === GameOverReason.TimeUp ? "Time Up" : "Collision";
  const gameOverSubtitle =
    gameOverReason === GameOverReason.TimeUp
      ? "Sure bitti. Ayni leveli tekrar deneyebilirsin."
      : "Bir engele ya da devriyeye temas ettin. Sure bitmeden run sona erdi.";

  return (
    <div className="hud">
      {gameStatus !== GameStatus.Start && (
        <div className="hud-panel">
          <p>
            Level: {level} / {maxLevel}
          </p>
          <p>
            Skor: {score} / {totalCoins}
          </p>
          <p>Sure: {formattedRemainingTime}</p>

          <button onClick={togglePause}>{gameStatus === GameStatus.Paused ? "Devam Et" : "Duraklat"}</button>
          <button onClick={resetGame}>Sifirla</button>

          <div className="hud-panel__records">
            <p>Best Score: {bestScore}</p>
            <p>Best Time: {formattedBestTime}</p>
          </div>
        </div>
      )}

      {showDebugPanel && <DebugPanel playerPosition={playerPosition} />}

      {gameStatus === GameStatus.Start && (
        <div className="win-overlay">
          <div className="win-panel win-panel--start">
            <div className="win-panel__badge">Coin Run</div>
            <h2>Hazir misin?</h2>
            <p className="win-panel__subtitle">
              Tum coinleri sure bitmeden topla, engellerden ve devriye dusmanlardan kacin.
            </p>

            <div className="win-panel__stats">
              <div className="win-stat">
                <span>Hedef</span>
                <strong>{totalCoins} Coin</strong>
              </div>
              <div className="win-stat">
                <span>Sure</span>
                <strong>{formattedRemainingTime}</strong>
              </div>
              <div className="win-stat">
                <span>Best Score</span>
                <strong>{bestScore}</strong>
              </div>
            </div>

            <div className="win-panel__actions">
              <button onClick={startGame}>Basla</button>
            </div>
          </div>
        </div>
      )}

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

      {gameStatus === GameStatus.Paused && (
        <div className="win-overlay">
          <div className="win-panel win-panel--pause">
            <div className="win-panel__badge">Paused</div>
            <h2>Oyun Duraklatildi</h2>
            <p className="win-panel__subtitle">Hazir oldugunda devam edebilirsin. Kisayol olarak `Esc` tusu da calisir.</p>

            <div className="win-panel__stats">
              <div className="win-stat">
                <span>Level</span>
                <strong>
                  {level} / {maxLevel}
                </strong>
              </div>
              <div className="win-stat">
                <span>Skor</span>
                <strong>
                  {score} / {totalCoins}
                </strong>
              </div>
              <div className="win-stat">
                <span>Kalan Sure</span>
                <strong>{formattedRemainingTime}</strong>
              </div>
            </div>

            <div className="win-panel__actions">
              <button onClick={togglePause}>Devam Et</button>
            </div>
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
