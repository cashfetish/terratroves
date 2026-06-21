import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { computeCameraState } from "../hooks/useCameraRig";

export default function CameraRig({ scrollProgress, bounds }) {
  const { camera } = useThree();
  const lookAt = useRef(new THREE.Vector3(0, 20, 0));
  const smoothedLookAt = useRef(new THREE.Vector3(0, 20, 0));

  useFrame(({ clock }, delta) => {
    if (!bounds) return;

    const scrollT = scrollProgress.current ?? 0;
    const state = computeCameraState(scrollT, bounds, clock.elapsedTime);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, state.position.x, 3.2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, state.position.y, 3.2, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, state.position.z, 3.2, delta);

    lookAt.current.copy(state.lookAt);
    smoothedLookAt.current.lerp(lookAt.current, 1 - Math.exp(-4.5 * delta));
    camera.lookAt(smoothedLookAt.current);

    if (Math.abs(camera.fov - state.fov) > 0.01) {
      camera.fov = THREE.MathUtils.damp(camera.fov, state.fov, 2.8, delta);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
