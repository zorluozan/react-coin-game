import { useMemo } from "react";
import { CanvasTexture, RepeatWrapping } from "three";

function createGroundTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const context = canvas.getContext("2d");

  if (!context) {
    return null;
  }

  context.fillStyle = "#549469";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "rgba(255, 255, 255, 0.055)";
  context.fillRect(0, 0, canvas.width, canvas.height / 2);

  for (let x = 0; x <= canvas.width; x += 32) {
    context.strokeStyle = x % 64 === 0 ? "rgba(245, 255, 233, 0.27)" : "rgba(245, 255, 233, 0.14)";
    context.lineWidth = x % 64 === 0 ? 3 : 1;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, canvas.height);
    context.stroke();
  }

  for (let y = 0; y <= canvas.height; y += 32) {
    context.strokeStyle = y % 64 === 0 ? "rgba(245, 255, 233, 0.27)" : "rgba(245, 255, 233, 0.14)";
    context.lineWidth = y % 64 === 0 ? 3 : 1;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y);
    context.stroke();
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(12, 12);
  texture.anisotropy = 8;

  return texture;
}

export default function Ground() {
  const texture = useMemo(() => createGroundTexture(), []);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial color="#3f7d58" map={texture} roughness={0.9} metalness={0.05} />
    </mesh>
  );
}
