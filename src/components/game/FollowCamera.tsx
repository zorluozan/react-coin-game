import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";

type FollowCameraProps = {
  target: Vector3;
};

export default function FollowCamera({ target }: FollowCameraProps) {
  const { camera } = useThree();

  useFrame(() => {
    const desiredPosition = new Vector3(target.x + 4, target.y + 6, target.z + 6);

    camera.position.lerp(desiredPosition, 0.08);
    camera.lookAt(target);
  });

  return null;
}
