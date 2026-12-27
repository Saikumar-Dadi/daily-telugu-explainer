import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

interface ExplainerProps {
  topic?: string;
}

const WaterStream: React.FC<{ bend: number; frame: number }> = ({ bend, frame }) => {
  const geometry = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-1.35, 2.25, 0),
      new THREE.Vector3(-1.35 + bend * 0.95, 0.95, 0),
      new THREE.Vector3(-1.35 + bend * 0.55, -0.85, 0)
    );
    return new THREE.TubeGeometry(curve, 32, 0.085, 16, false);
  }, [bend]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color="#4cc9f0"
        emissive="#0096c7"
        emissiveIntensity={0.45 + Math.sin(frame * 0.25) * 0.1}
        roughness={0.1}
        transparent
        opacity={0.9}
      />
    </mesh>
  );
};

const StaticSparks: React.FC<{ pos: [number, number, number]; active: number; frame: number }> = ({
  pos,
  active,
  frame,
}) => {
  if (active < 0.05) return null;
  return (
    <group position={pos}>
      {Array.from({ length: 10 }, (_, i) => {
        const angle = frame * 0.22 + (i * Math.PI * 2) / 10;
        const r = 0.25 + (i % 2) * 0.18;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * r, Math.sin(angle * 1.4) * 0.35, Math.sin(angle) * 0.2]}
          >
            <sphereGeometry args={[0.04 * active, 10, 10]} />
            <meshStandardMaterial color="#ffd60a" emissive="#ffb703" emissiveIntensity={3.5} />
          </mesh>
        );
      })}
    </group>
  );
};

const Comb: React.FC<{ glow: number }> = ({ glow }) => (
  <group>
    <mesh>
      <boxGeometry args={[0.12, 0.85, 0.12]} />
      <meshStandardMaterial
        color="#f97316"
        emissive="#f97316"
        emissiveIntensity={glow * 0.65}
        roughness={0.35}
      />
    </mesh>
    {Array.from({ length: 8 }, (_, i) => (
      <mesh key={i} position={[-0.14, -0.32 + i * 0.09, 0]}>
        <boxGeometry args={[0.2, 0.032, 0.1]} />
        <meshStandardMaterial color="#fb923c" roughness={0.35} />
      </mesh>
    ))}
  </group>
);

const PersonActor: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  // Phase 1: Hold near chest -> raise to hair & rub -> lower & move toward water
  const isRubbing = t > 0.14 && t < 0.42;
  const rubMotion = isRubbing ? Math.sin(frame * 0.65) * 0.22 : 0;

  // Shoulder & forearm positions driven by story timeline
  const handX = interpolate(t, [0, 0.15, 0.42, 0.6, 1], [-0.45, -0.1, -0.1, -1.65, -1.65], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const handY = interpolate(t, [0, 0.15, 0.42, 0.6, 1], [0.55, 1.95, 1.95, 0.95, 0.95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle head tilt when amazed by the bending water
  const headTilt = interpolate(t, [0.55, 0.72, 1], [0, 0.18, 0.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sparkStrength = interpolate(t, [0.16, 0.35, 0.88, 1], [0, 1, 1, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Position of the comb in world coordinates (relative to person at x=0.85)
  const combX = handX + rubMotion;
  const combY = handY;

  return (
    <group position={[0.85, 0, 0]}>
      {/* Torso */}
      <mesh position={[0, 0.15, 0]}>
        <capsuleGeometry args={[0.42, 1.05, 12, 24]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.65} />
      </mesh>

      {/* Neck & Head */}
      <group position={[0, 1.35, 0]} rotation={[0, 0, headTilt]}>
        <mesh position={[0, 0.18, 0]}>
          <sphereGeometry args={[0.42, 24, 24]} />
          <meshStandardMaterial color="#f1c27d" roughness={0.6} />
        </mesh>
        {/* Hair cap */}
        <mesh position={[0, 0.32, -0.04]}>
          <sphereGeometry args={[0.43, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.14, 0.2, 0.37]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.14, 0.2, 0.37]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* Animated Arm holding Comb */}
      <mesh position={[combX * 0.55 - 0.15, (combY + 0.55) * 0.5, 0.15]} rotation={[0, 0, 0.55]}>
        <cylinderGeometry args={[0.1, 0.09, 1.05, 16]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.65} />
      </mesh>

      {/* Hand + Comb + Sparks */}
      <group position={[combX, combY, 0.18]}>
        <mesh>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#f1c27d" roughness={0.6} />
        </mesh>
        <group position={[-0.18, 0, 0]}>
          <Comb glow={sparkStrength} />
        </group>
        <StaticSparks pos={[-0.2, 0, 0]} active={sparkStrength} frame={frame} />
      </group>
    </group>
  );
};

const SceneContent: React.FC<{ frame: number; durationInFrames: number }> = ({
  frame,
  durationInFrames,
}) => {
  const t = frame / Math.max(durationInFrames - 1, 1);

  // Water bends smoothly as the person brings the charged comb near the stream
  const waterBend = interpolate(t, [0.5, 0.68, 0.94, 1], [0, 1, 1, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <>
      <color attach="background" args={["#0f172a"]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff7e6" />
      <pointLight position={[-1, 1.5, 2]} intensity={1.4} color="#4cc9f0" />

      {/* Counter / Sink Surface */}
      <mesh position={[0, -0.95, 0]}>
        <boxGeometry args={[9, 0.28, 5]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>

      {/* Faucet / Tap */}
      <group position={[-1.35, 2.4, 0]}>
        <mesh position={[-0.7, 0.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 1.5, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.14, 0.45, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Water Stream */}
      <WaterStream bend={waterBend} frame={frame} />

      {/* Animated Person Performing the Experiment */}
      <PersonActor t={t} frame={frame} />
    </>
  );
};

export const ExplainerShort: React.FC<ExplainerProps> = ({
  topic = "STATIC ELECTRICITY WATER BENDING",
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const camZ = interpolate(
    frame / Math.max(durationInFrames - 1, 1),
    [0, 0.45, 0.72, 1],
    [6.6, 5.8, 4.9, 5.6],
    { extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [-0.2, 1.05, camZ], fov: 46 }}>
        <SceneContent frame={frame} durationInFrames={durationInFrames} />
      </ThreeCanvas>

      {/* Top Topic Badge */}
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 48,
          right: 48,
          textAlign: "center",
          fontFamily: "Arial, sans-serif",
          fontWeight: 900,
          fontSize: 42,
          color: "#FFFFFF",
          background: "rgba(15, 23, 42, 0.75)",
          padding: "16px 24px",
          borderRadius: 20,
          border: "3px solid #38bdf8",
        }}
      >
        {topic}
      </div>
    </AbsoluteFill>
  );
};
