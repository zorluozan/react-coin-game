import type { Vector3 } from "three";
import { GameStatus } from "../../types/game";
import { useGameStore } from "../../store/useGameStore";
import DebugPanel from "./DebugPanel";

type HUDProps = {
  playerPosition: Vector3;
};

export default function HUD({ playerPosition }: HUDProps) {
  const score = useGameStore((state) => state.score);
  const totalCoins = useGameStore((state) => state.coins.length);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const resetGame = useGameStore((state) => state.resetGame);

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
        <div className="win-panel">
          <h2>Kazandin</h2>
          <p>Tum coinleri topladin.</p>
          <button onClick={resetGame}>Tekrar Oyna</button>
        </div>
      )}
    </div>
  );
}
