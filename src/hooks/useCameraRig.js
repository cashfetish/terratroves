import * as THREE from "three";

export const CHAPTERS = [
  { id: 0, title: "The Awakening", start: 0, end: 0.1 },
  { id: 1, title: "The Skull", start: 0.1, end: 0.24 },
  { id: 2, title: "The Rib Vault", start: 0.24, end: 0.38 },
  { id: 3, title: "The Spine Path", start: 0.38, end: 0.52 },
  { id: 4, title: "The Pelvis Gate", start: 0.52, end: 0.66 },
  { id: 5, title: "The Titan Legs", start: 0.66, end: 0.82 },
  { id: 6, title: "The Ancient Trove", start: 0.82, end: 1 },
];

export const WAYPOINTS = [
  { progress: 0, height: 0.98, radius: 0.28, orbit: 0, focus: 0.94, fov: 34 },
  { progress: 0.1, height: 0.9, radius: 0.34, orbit: 0.18, focus: 0.88, fov: 36 },
  { progress: 0.24, height: 0.78, radius: 0.42, orbit: 0.55, focus: 0.74, fov: 38 },
  { progress: 0.38, height: 0.62, radius: 0.52, orbit: 1.05, focus: 0.58, fov: 40 },
  { progress: 0.52, height: 0.46, radius: 0.58, orbit: 1.55, focus: 0.44, fov: 42 },
  { progress: 0.66, height: 0.3, radius: 0.54, orbit: 2.05, focus: 0.28, fov: 44 },
  { progress: 0.82, height: 0.14, radius: 0.48, orbit: 2.55, focus: 0.12, fov: 46 },
  { progress: 1, height: 0.03, radius: 0.44, orbit: 3.05, focus: 0.04, fov: 48 },
];

function smootherstep(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function getChapterAtProgress(t) {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  return (
    CHAPTERS.find((chapter) => clamped >= chapter.start && clamped < chapter.end) ??
    CHAPTERS[CHAPTERS.length - 1]
  );
}

export function sampleCameraPath(t) {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);

  let index = 0;
  while (index < WAYPOINTS.length - 1 && clamped > WAYPOINTS[index + 1].progress) {
    index += 1;
  }

  const current = WAYPOINTS[index];
  const next = WAYPOINTS[Math.min(index + 1, WAYPOINTS.length - 1)];
  const span = next.progress - current.progress || 1;
  const localT = smootherstep((clamped - current.progress) / span);

  return {
    height: lerp(current.height, next.height, localT),
    radius: lerp(current.radius, next.radius, localT),
    orbit: lerp(current.orbit, next.orbit, localT),
    focus: lerp(current.focus, next.focus, localT),
    fov: lerp(current.fov, next.fov, localT),
  };
}

export function computeIdleDrift(time, scrollT) {
  const intensity = THREE.MathUtils.lerp(1, 0.35, scrollT);

  return {
    x: Math.sin(time * 0.13) * 0.14 * intensity,
    y: Math.sin(time * 0.41) * 0.09 * intensity,
    z: Math.cos(time * 0.17) * 0.11 * intensity,
    orbit: Math.sin(time * 0.22) * 0.04 * intensity,
    fov: Math.sin(time * 0.31) * 0.35 * intensity,
  };
}

export function computeCameraState(scrollT, bounds, time) {
  const path = sampleCameraPath(scrollT);
  const drift = computeIdleDrift(time, scrollT);

  const camY = bounds.minY + bounds.height * path.height + drift.y;
  const camRadius = bounds.width * path.radius * 1.42;
  const angle = path.orbit * Math.PI + drift.orbit;

  const focusY = bounds.minY + bounds.height * path.focus;

  return {
    position: new THREE.Vector3(
      Math.sin(angle) * camRadius + drift.x,
      camY,
      Math.cos(angle) * camRadius + drift.z,
    ),
    lookAt: new THREE.Vector3(
      drift.x * 0.25,
      focusY,
      drift.z * 0.15,
    ),
    fov: path.fov + drift.fov,
  };
}
