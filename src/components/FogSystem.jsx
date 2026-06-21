import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createFogMaterial } from "../shaders/fogMaterial";

function FogLayer({ config, bounds }) {
  const meshRef = useRef();
  const material = useMemo(
    () => createFogMaterial(config.material),
    [config.material],
  );

  useLayoutEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;

    if (meshRef.current && config.animate) {
      meshRef.current.rotation.z = Math.sin(clock.elapsedTime * config.animate.speed) * 0.04;
      meshRef.current.position.x =
        config.position[0] + Math.sin(clock.elapsedTime * config.animate.drift) * config.animate.amount;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={config.position}
      rotation={config.rotation}
      scale={config.scale}
      renderOrder={config.renderOrder}
      frustumCulled={false}
    >
      <planeGeometry args={[1, 1, 1, 1]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

export default function FogSystem({ bounds, scrollProgress }) {
  const { scene } = useThree();
  const spread = bounds ? Math.max(bounds.width, bounds.height) * 2.4 : 80;
  const height = bounds?.height ?? 56;

  const layers = useMemo(() => {
    if (!bounds) return [];

    return [
      {
        key: "deep",
        position: [0, height * 0.18, -spread * 0.35],
        rotation: [0, 0, 0],
        scale: [spread * 2.8, height * 0.55, 1],
        renderOrder: 1,
        material: {
          colorA: "#1E3A8A",
          colorB: "#0B1023",
          opacity: 0.42,
          depthBias: height * 0.15,
          layerSeed: 0.2,
        },
        animate: { speed: 0.08, drift: 0.06, amount: 1.2 },
      },
      {
        key: "mid-purple",
        position: [spread * 0.15, height * 0.48, spread * 0.05],
        rotation: [0, -0.35, 0.08],
        scale: [spread * 2.2, height * 0.45, 1],
        renderOrder: 2,
        material: {
          colorA: "#2D1B69",
          colorB: "#1E3A8A",
          opacity: 0.38,
          depthBias: height * 0.45,
          layerSeed: 1.4,
        },
        animate: { speed: 0.11, drift: 0.09, amount: 0.9 },
      },
      {
        key: "rib-vault",
        position: [-spread * 0.12, height * 0.62, spread * 0.18],
        rotation: [0, 0.45, -0.06],
        scale: [spread * 1.9, height * 0.38, 1],
        renderOrder: 3,
        material: {
          colorA: "#2D1B69",
          colorB: "#6366F1",
          opacity: 0.32,
          depthBias: height * 0.62,
          layerSeed: 2.7,
        },
        animate: { speed: 0.14, drift: 0.07, amount: 1.4 },
      },
      {
        key: "skull-veil",
        position: [0, height * 0.88, spread * 0.28],
        rotation: [0.12, 0, 0],
        scale: [spread * 1.6, height * 0.28, 1],
        renderOrder: 4,
        material: {
          colorA: "#2D1B69",
          colorB: "#1E3A8A",
          opacity: 0.28,
          depthBias: height * 0.85,
          layerSeed: 3.9,
        },
        animate: { speed: 0.09, drift: 0.05, amount: 0.6 },
      },
      {
        key: "foreground",
        position: [spread * 0.08, height * 0.72, spread * 0.42],
        rotation: [0, -0.15, 0.03],
        scale: [spread * 1.4, height * 0.5, 1],
        renderOrder: 10,
        material: {
          colorA: "#2D1B69",
          colorB: "#8B5CF6",
          opacity: 0.22,
          depthBias: height * 0.7,
          layerSeed: 5.1,
        },
        animate: { speed: 0.16, drift: 0.11, amount: 1.8 },
      },
    ];
  }, [bounds, spread, height]);

  useFrame(() => {
    if (!scene.fog || !scrollProgress) return;
    const t = scrollProgress.current ?? 0;
    scene.fog.density = THREE.MathUtils.lerp(0.028, 0.044, t);
  });

  return (
    <>
      <fogExp2 attach="fog" args={["#2D1B69", 0.028]} />
      {layers.map((layer) => (
        <FogLayer key={layer.key} config={layer} bounds={bounds} />
      ))}
    </>
  );
}
