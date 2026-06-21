import { useLayoutEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

const TARGET_HEIGHT = 56;
const BONE_COLOR = "#E7DCC7";
const SKULL_MESH = "sub01_1_1";

function applyBoneMaterial(object) {
  object.traverse((child) => {
    if (!child.isMesh) return;

    child.castShadow = true;
    child.receiveShadow = true;

    const source = Array.isArray(child.material)
      ? child.material[0]
      : child.material;

    child.material = new THREE.MeshStandardMaterial({
      color: BONE_COLOR,
      map: source?.map ?? null,
      normalMap: source?.normalMap ?? null,
      roughnessMap: source?.roughnessMap ?? null,
      aoMap: source?.aoMap ?? null,
      roughness: 0.88,
      metalness: 0.04,
      emissive: "#1a1520",
      emissiveIntensity: 0.08,
    });
  });
}

function computeSkullAnchors(model) {
  const skullMesh = model.getObjectByName(SKULL_MESH);
  if (!skullMesh) return null;

  const box = new THREE.Box3().setFromObject(skullMesh);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  const eyeY = center.y + size.y * 0.08;
  const eyeX = size.x * 0.22;
  const eyeZ = center.z + size.z * 0.38;

  return {
    center: center.toArray(),
    eyeLeft: [-eyeX, eyeY, eyeZ],
    eyeRight: [eyeX, eyeY, eyeZ],
  };
}

export default function Skeleton({ onBoundsReady }) {
  const { scene } = useGLTF("/models/skeleton.glb");

  const model = useMemo(() => {
    const clone = scene.clone(true);
    applyBoneMaterial(clone);
    return clone;
  }, [scene]);

  useLayoutEffect(() => {
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = TARGET_HEIGHT / size.y;

    model.scale.setScalar(scale);
    model.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale,
    );

    model.updateMatrixWorld(true);

    const fittedBox = new THREE.Box3().setFromObject(model);
    const fittedSize = fittedBox.getSize(new THREE.Vector3());
    const skull = computeSkullAnchors(model);

    onBoundsReady?.({
      minY: fittedBox.min.y,
      maxY: fittedBox.max.y,
      height: fittedSize.y,
      width: Math.max(fittedSize.x, fittedSize.z),
      center: fittedBox.getCenter(new THREE.Vector3()),
      skull,
    });
  }, [model, onBoundsReady]);

  return <primitive object={model} />;
}

useGLTF.preload("/models/skeleton.glb");
