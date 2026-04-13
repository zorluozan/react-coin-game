import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";

export default function LoadingScreen() {
  const { active, progress, item, loaded, total } = useProgress();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (active || progress < 100) {
      setIsVisible(true);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setIsVisible(false);
    }, 180);

    return () => window.clearTimeout(timeoutId);
  }, [active, progress]);

  if (!isVisible) {
    return null;
  }

  const normalizedProgress = total > 0 ? Math.round(progress) : 0;
  const loadingLabel = item ? item.split("/").at(-1) ?? item : "assets";

  return (
    <div className={`loading-screen${!active && progress >= 100 ? " loading-screen--done" : ""}`}>
      <div className="loading-screen__panel">
        <div className="loading-screen__badge">Loading</div>
        <h1>Preparing Coin Run</h1>
        <p className="loading-screen__subtitle">
          Loading models and scene assets. The game will be ready automatically when loading is complete.
        </p>

        <div className="loading-screen__progress">
          <div className="loading-screen__progress-bar">
            <div className="loading-screen__progress-fill" style={{ width: `${normalizedProgress}%` }} />
          </div>
          <div className="loading-screen__progress-meta">
            <span>{normalizedProgress}%</span>
            <span>
              {loaded} / {total || 0}
            </span>
          </div>
        </div>

        <p className="loading-screen__item">{loadingLabel}</p>
      </div>
    </div>
  );
}
