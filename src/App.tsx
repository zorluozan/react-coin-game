import { Preload } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useMemo } from "react";
import { Vector3 } from "three";
import Coin from "./components/game/Coin";
import Enemy from "./components/game/Enemy";
import PlayerPositionMarker from "./components/debug/PlayerPositionMarker";
import SpawnDebugAreas from "./components/debug/SpawnDebugAreas";
import FollowCamera from "./components/game/FollowCamera";
import Ground from "./components/game/Ground";
import Lights from "./components/game/Lights";
import Obstacle from "./components/game/Obstacle";
import Player from "./components/game/Player";
import HUD from "./components/ui/HUD";
import LoadingScreen from "./components/ui/LoadingScreen";
import TouchControls from "./components/ui/TouchControls";
import { useGameSceneState } from "./hooks/useGameSceneState";

export default function App() {
  const playerPosition = useMemo(() => new Vector3(0, 0.5, 0), []);
  const { enemyPatrolRoutes, gameRound, obstacles, spawnedCoins } = useGameSceneState({ playerPosition });

  return (
    <>
      <LoadingScreen />
      <HUD playerPosition={playerPosition} />
      <TouchControls />

      <Canvas
        shadows="soft"
        dpr={[1, 1.5]}
        camera={{ position: [5, 6, 8], fov: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#87ceeb"]} />

        <Suspense fallback={null}>
          <Lights />
          <Ground />
          <SpawnDebugAreas />
          <PlayerPositionMarker playerPosition={playerPosition} />
          <Player playerPosition={playerPosition} />
          <FollowCamera target={playerPosition} />

          {enemyPatrolRoutes.map((patrolRoute) => (
            <Enemy key={`${gameRound}-${patrolRoute.id}`} patrolRoute={patrolRoute} playerPosition={playerPosition} />
          ))}

          {spawnedCoins.map((coin) => (
            <Coin key={coin.key} id={coin.id} position={coin.position} playerPosition={coin.playerPosition} />
          ))}

          {obstacles.map((obstacle) => (
            <Obstacle key={obstacle.id} obstacle={obstacle} />
          ))}
          <Preload all />
        </Suspense>
      </Canvas>
    </>
  );
}
