import type { Vector3 } from "three";
import { useHudState } from "../../hooks/useHudState";
import { GameStatus } from "../../types/game";
import DebugPanel from "./DebugPanel";

type HUDProps = {
  playerPosition: Vector3;
};

export default function HUD({ playerPosition }: HUDProps) {
  const {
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
  } = useHudState();

  return (
    <div className="hud">
      {gameStatus !== GameStatus.Start && (
        <div className="hud-panel">
          <p>
            Level: {level} / {maxLevel}
          </p>
          <p>
            Score: {score} / {totalCoins}
          </p>
          <p>Time: {formattedRemainingTime}</p>

          <button onClick={togglePause}>{gameStatus === GameStatus.Paused ? "Resume" : "Pause"}</button>
          <button onClick={resetGame}>Reset</button>
        </div>
      )}

      {showDebugPanel && <DebugPanel playerPosition={playerPosition} />}

      {gameStatus === GameStatus.Start && (
        <div className="win-overlay">
          <div className="win-panel win-panel--start">
            <div className="win-panel__badge">Coin Run</div>
            <h2>Ready to Run?</h2>
            <p className="win-panel__subtitle">
              Collect every coin before the timer runs out. Dodge obstacles and patrol enemies.
            </p>

            <div className="win-panel__stats win-panel__stats--compact">
              <div className="win-stat">
                <span>Goal</span>
                <strong>{totalCoins} Coin</strong>
              </div>
              <div className="win-stat">
                <span>Time</span>
                <strong>{formattedRemainingTime}</strong>
              </div>
            </div>

            <div className="win-panel__how-to">
              <h3>How to Play</h3>
              <ul>
                <li>Move with WASD or the joystick.</li>
                <li>Jump with Space or the Jump button.</li>
                <li>Dash with Shift or the Dash button.</li>
                <li>Press Esc to pause.</li>
              </ul>
            </div>

            <div className="win-panel__actions">
              <button onClick={startGame}>Start</button>
            </div>
          </div>
        </div>
      )}

      {gameStatus === GameStatus.Won && (
        <div className="win-overlay">
          <div className="win-panel">
            <div className="win-panel__badge">Stage Clear</div>
            <h2>You Won</h2>
            <p className="win-panel__subtitle">
              You collected every coin and cleared the level. The next level gives you less time and tighter routes.
            </p>

            <div className="win-panel__stats">
              <div className="win-stat">
                <span>Collected</span>
                <strong>
                  {score} / {totalCoins}
                </strong>
              </div>
              <div className="win-stat">
                <span>Time</span>
                <strong>{formattedTime}</strong>
              </div>
              <div className="win-stat">
                <span>Level</span>
                <strong>
                  {level} / {maxLevel}
                </strong>
              </div>
            </div>

            <button onClick={nextLevel}>Next Level</button>
          </div>
        </div>
      )}

      {gameStatus === GameStatus.Paused && (
        <div className="win-overlay">
          <div className="win-panel win-panel--pause">
            <div className="win-panel__badge">Paused</div>
            <h2>Game Paused</h2>
            <p className="win-panel__subtitle">Resume when you are ready. Esc works as a shortcut too.</p>

            <div className="win-panel__stats">
              <div className="win-stat">
                <span>Level</span>
                <strong>
                  {level} / {maxLevel}
                </strong>
              </div>
              <div className="win-stat">
                <span>Score</span>
                <strong>
                  {score} / {totalCoins}
                </strong>
              </div>
              <div className="win-stat">
                <span>Time Left</span>
                <strong>{formattedRemainingTime}</strong>
              </div>
            </div>

            <div className="win-panel__settings">
              <h3>Settings</h3>
              <label className="win-panel__toggle">
                <input type="checkbox" checked={coinCollectSoundEnabled} onChange={toggleCoinCollectSound} />
                Coin collect sound
              </label>
            </div>

            <div className="win-panel__actions">
              <button onClick={togglePause}>Resume</button>
            </div>
          </div>
        </div>
      )}

      {gameStatus === GameStatus.Completed && (
        <div className="win-overlay">
          <div className="win-panel">
            <div className="win-panel__badge">Run Complete</div>
            <h2>Game Complete</h2>
            <p className="win-panel__subtitle">You cleared level 10 and finished every stage.</p>

            <div className="win-panel__stats">
              <div className="win-stat">
                <span>Final Level</span>
                <strong>
                  {level} / {maxLevel}
                </strong>
              </div>
              <div className="win-stat">
                <span>Collected</span>
                <strong>
                  {score} / {totalCoins}
                </strong>
              </div>
              <div className="win-stat">
                <span>Time</span>
                <strong>{formattedTime}</strong>
              </div>
            </div>

            <button onClick={restartProgress}>Play Again</button>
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
                <span>Collected</span>
                <strong>
                  {score} / {totalCoins}
                </strong>
              </div>
              <div className="win-stat">
                <span>Elapsed Time</span>
                <strong>{formattedTime}</strong>
              </div>
              <div className="win-stat">
                <span>Level</span>
                <strong>
                  {level} / {maxLevel}
                </strong>
              </div>
            </div>

            <button onClick={resetGame}>Try Again</button>
          </div>
        </div>
      )}
    </div>
  );
}
