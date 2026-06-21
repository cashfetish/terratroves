import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const EYE_COLORS = {
  core: "#8B5CF6",
  halo: "#6366F1",
};

function Eye({ position, side, introRef }) {
  const lightRef = useRef();
  const coreRef = useRef();
  const haloRef = useRef();

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime;
    const intro = THREE.MathUtils.smoothstep(introRef.current, 0, 1);
    const pulse = 0.55 + Math.sin(elapsed * 0.9 + side) * 0.12;
    const breathe = 0.85 + Math.sin(elapsed * 0.35) * 0.08;
    const intensity = intro * pulse * breathe;

    if (lightRef.current) {
      lightRef.current.intensity = THREE.MathUtils.lerp(0, 2.2, intensity);
    }

    if (coreRef.current) {
      coreRef.current.material.opacity = THREE.MathUtils.lerp(0, 0.85, intensity);
      const scale = 0.55 + Math.sin(elapsed * 1.1 + side * 0.5) * 0.06;
      coreRef.current.scale.setScalar(scale * intro);
    }

    if (haloRef.current) {
      haloRef.current.material.opacity = THREE.MathUtils.lerp(0, 0.22, intensity);
      const haloScale = 1.4 + Math.sin(elapsed * 0.7 + side) * 0.15;
      haloRef.current.scale.setScalar(haloScale * intro);
    }
  });

  return (
    <group position={position}>
      <pointLight
        ref={lightRef}
        color={EYE_COLORS.core}
        intensity={0}
        distance={9}
        decay={2}
      />
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshBasicMaterial
          color={EYE_COLORS.core}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={haloRef}>
        <sphereGeometry args={[0.38, 16, 16]} />
        <meshBasicMaterial
          color={EYE_COLORS.halo}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export default function EyeGlow({ skull }) {
  const introRef = useRef(0);

  const eyes = useMemo(() => {
    if (!skull?.eyeLeft || !skull?.eyeRight) return null;
    return {
      left: skull.eyeLeft,
      right: skull.eyeRight,
    };
  }, [skull]);

  useFrame(({ clock }, delta) => {
    introRef.current = THREE.MathUtils.clamp(
      introRef.current + delta / 5.5,
      0,
      1,
    );
  });

  if (!eyes) return null;

  return (
    <group>
      <Eye position={eyes.left} side={0} introRef={introRef} />
      <Eye position={eyes.right} side={1.7} introRef={introRef} />
    </group>
  );
}
