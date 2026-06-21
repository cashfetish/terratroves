import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Loader } from "@react-three/drei";
import Skeleton from "./components/Skeleton";
import CameraRig from "./components/CameraRig";
import FogSystem from "./components/FogSystem";
import ParticleField from "./components/ParticleField";
import EyeGlow from "./components/EyeGlow";

export default function SkeletonWorld({ scrollProgress }) {
  const [bounds, setBounds] = useState(null);

  return (
    <>
      <Canvas
        camera={{
          position: [0, 52, 10],
          fov: 34,
          near: 0.1,
          far: 300,
        }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          background: "#050816",
        }}
      >
        <color attach="background" args={["#050816"]} />

        <ambientLight intensity={0.08} color="#1E3A8A" />
        <hemisphereLight
          args={["#111827", "#050816", 0.22]}
          position={[0, 60, 0]}
        />
        <directionalLight
          position={[14, 32, 10]}
          intensity={0.38}
          color="#E7DCC7"
        />
        <directionalLight
          position={[-12, 18, -8]}
          intensity={0.12}
          color="#6366F1"
        />

        <Suspense fallback={null}>
          <Skeleton onBoundsReady={setBounds} />
          <EyeGlow skull={bounds?.skull} />
          <ParticleField bounds={bounds} />
        </Suspense>

        <FogSystem bounds={bounds} scrollProgress={scrollProgress} />
        <CameraRig scrollProgress={scrollProgress} bounds={bounds} />
      </Canvas>

      <Loader
        containerStyles={{ background: "#050816" }}
        innerStyles={{ background: "#111827", width: "280px" }}
        barStyles={{ background: "#A78BFA" }}
        dataStyles={{
          color: "#F8F8F8",
          fontFamily: "var(--font-display)",
          letterSpacing: "0.35em",
          fontSize: "11px",
        }}
      />
    </>
  );
}
