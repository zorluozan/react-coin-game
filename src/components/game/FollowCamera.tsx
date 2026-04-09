import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Vector3 } from "three";

type FollowCameraProps = {
  target: Vector3;
};

export default function FollowCamera({ target }: FollowCameraProps) {
  const { camera } = useThree();
  const currentLookAtRef = useRef(new Vector3());
  const desiredPositionRef = useRef(new Vector3());
  const positionVelocityRef = useRef(new Vector3());
  const lookAtVelocityRef = useRef(new Vector3());

  useEffect(() => {
    currentLookAtRef.current.copy(target);
  }, [target]);

  useFrame((_, delta) => {
    const desiredPosition = desiredPositionRef.current.set(target.x + 4, target.y + 6, target.z + 6);
    const lookAtPosition = currentLookAtRef.current;
    const positionVelocity = positionVelocityRef.current;
    const lookAtVelocity = lookAtVelocityRef.current;

    // Simple critically damped spring integration for camera follow.
    positionVelocity.addScaledVector(desiredPosition.clone().sub(camera.position), delta * 11);
    positionVelocity.multiplyScalar(Math.exp(-delta * 7));
    camera.position.addScaledVector(positionVelocity, delta);

    lookAtVelocity.addScaledVector(target.clone().sub(lookAtPosition), delta * 14);
    lookAtVelocity.multiplyScalar(Math.exp(-delta * 8));
    lookAtPosition.addScaledVector(lookAtVelocity, delta);

    camera.lookAt(lookAtPosition);
  });

  return null;
}
