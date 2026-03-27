import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import { Vector3 } from "three";
import Coin from "./components/game/Coin";
import FollowCamera from "./components/game/FollowCamera";
import Ground from "./components/game/Ground";
import Lights from "./components/game/Lights";
import Obstacle from "./components/game/Obstacle";
import Player from "./components/game/Player";
import HUD from "./components/ui/HUD";
import { obstacles } from "./data/obstacles";
import { useGameStore } from "./store/useGameStore";

export default function App() {
  const playerPosition = useMemo(() => new Vector3(0, 0.5, 0), []);
  const coins = useGameStore((state) => state.coins);
  const gameRound = useGameStore((state) => state.gameRound);

  return (
    <>
      <HUD />

      <Canvas shadows camera={{ position: [5, 6, 8], fov: 60 }} gl={{ antialias: true }}>
        <color attach="background" args={["#87ceeb"]} />

        <Lights />
        <Ground />
        <Player playerPosition={playerPosition} />
        <FollowCamera target={playerPosition} />

        {coins.map((position, index) => (
          <Coin key={`${gameRound}-${index}`} id={index} position={position} playerPosition={playerPosition} />
        ))}

        {obstacles.map((obstacle) => (
          <Obstacle key={obstacle.id} obstacle={obstacle} />
        ))}
      </Canvas>
    </>
  );
}
