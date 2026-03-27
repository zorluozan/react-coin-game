import { useGameStore } from "../../store/useGameStore";

export default function HUD() {
  const score = useGameStore((state) => state.score);
  const totalCoins = useGameStore((state) => state.coins.length);
  const isGameWon = useGameStore((state) => state.isGameWon);
  const resetGame = useGameStore((state) => state.resetGame);

  return (
    <div className="hud">
      <div className="hud-panel">
        <p>
          Skor: {score} / {totalCoins}
        </p>

        <button onClick={resetGame}>Sıfırla</button>
      </div>

      {isGameWon && (
        <div className="win-panel">
          <h2>Kazandın 🎉</h2>
          <p>Tüm coin’leri topladın.</p>
          <button onClick={resetGame}>Tekrar Oyna</button>
        </div>
      )}
    </div>
  );
}
