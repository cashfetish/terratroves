import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const LAYERS = [
  {
    id: "dust",
    count: 4200,
    size: 0.045,
    color: "#E7DCC7",
    opacity: 0.12,
    speed: 0.018,
    spreadMul: 1.6,
    yMin: 0,
    blending: THREE.NormalBlending,
  },
  {
    id: "ash",
    count: 2400,
    size: 0.07,
    color: "#9CA3AF",
    opacity: 0.08,
    speed: 0.012,
    spreadMul: 1.9,
    yMin: 0,
    blending: THREE.NormalBlending,
  },
  {
    id: "motes",
    count: 900,
    size: 0.11,
    color: "#A78BFA",
    opacity: 0.32,
    speed: 0.025,
    spreadMul: 1.4,
    yMin: 0.15,
    blending: THREE.AdditiveBlending,
  },
];

function createLayerData(count, spread, height, config) {
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * spread;
    positions[i3 + 1] =
      height * config.yMin + Math.random() * height * (1 - config.yMin);
    positions[i3 + 2] = (Math.random() - 0.5) * spread;

    velocities[i3] = (Math.random() - 0.5) * 0.008;
    velocities[i3 + 1] = config.speed + Math.random() * config.speed;
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.008;
    phases[i] = Math.random() * Math.PI * 2;
  }

  return { positions, velocities, phases };
}

function ParticleLayer({ config, spread, height }) {
  const pointsRef = useRef();
  const dataRef = useRef(null);

  const geometry = useMemo(() => {
    const data = createLayerData(config.count, spread, height, config);
    dataRef.current = data;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
    return geo;
  }, [config, spread, height]);

  useFrame(({ clock }, delta) => {
    const points = pointsRef.current;
    const data = dataRef.current;
    if (!points || !data) return;

    const positions = points.geometry.attributes.position.array;
    const time = clock.elapsedTime;
    const dt = delta * 60;

    for (let i = 0; i < config.count; i += 1) {
      const i3 = i * 3;
      const phase = data.phases[i];

      positions[i3] +=
        data.velocities[i3] * dt + Math.sin(time * 0.18 + phase) * 0.0008;
      positions[i3 + 1] += data.velocities[i3 + 1] * dt;
      positions[i3 + 2] +=
        data.velocities[i3 + 2] * dt + Math.cos(time * 0.14 + phase) * 0.0008;

      if (positions[i3 + 1] > height + 1.5) {
        positions[i3 + 1] = height * config.yMin - 1;
        positions[i3] = (Math.random() - 0.5) * spread;
        positions[i3 + 2] = (Math.random() - 0.5) * spread;
      }
    }

    points.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={config.size}
        color={config.color}
        transparent
        opacity={config.opacity}
        depthWrite={false}
        blending={config.blending}
        sizeAttenuation
      />
    </points>
  );
}

export default function ParticleField({ bounds }) {
  const spread = bounds
    ? Math.max(bounds.width, bounds.height) * 1.85
    : 90;
  const height = bounds?.height ?? 56;

  return (
    <group>
      {LAYERS.map((layer) => (
        <ParticleLayer
          key={layer.id}
          config={layer}
          spread={spread * layer.spreadMul}
          height={height}
        />
      ))}
    </group>
  );
}
