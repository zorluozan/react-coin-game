import type { Vector3 } from "three";
import { GameStatus } from "../../types/game";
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
  const score = useGameStore((state) => state.score);
  const totalCoins = useGameStore((state) => state.coins.length);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const resetGame = useGameStore((state) => state.resetGame);
  const roundStartedAt = useGameStore((state) => state.roundStartedAt);
  const roundFinishedAt = useGameStore((state) => state.roundFinishedAt);
  const gameRound = useGameStore((state) => state.gameRound);

  const elapsedMs = Math.max(0, (roundFinishedAt ?? Date.now()) - roundStartedAt);
  const formattedTime = formatElapsedTime(elapsedMs);

  return (
    <div className="hud">
      <div className="hud-panel">
        <p>
          Skor: {score} / {totalCoins}
        </p>

        <button onClick={resetGame}>Sifirla</button>
      </div>

      <DebugPanel playerPosition={playerPosition} />

      {gameStatus === GameStatus.Won && (
        <div className="win-overlay">
          <div className="win-panel">
            <div className="win-panel__badge">Stage Clear</div>
            <h2>Kazandin</h2>
            <p className="win-panel__subtitle">Tum coinleri toplayip bolumu temizledin.</p>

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
                <span>Tur</span>
                <strong>{gameRound + 1}</strong>
              </div>
            </div>

            <button onClick={resetGame}>Tekrar Oyna</button>
          </div>
        </div>
      )}
    </div>
  );
}
