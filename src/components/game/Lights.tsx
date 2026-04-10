export default function Lights() {
  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight
        position={[10, 14, 8]}
        intensity={1.8}
        color="#fff4d6"
        castShadow
        shadow-bias={-0.00015}
        shadow-normalBias={0.025}
        shadow-radius={4}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={36}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
    </>
  );
}
