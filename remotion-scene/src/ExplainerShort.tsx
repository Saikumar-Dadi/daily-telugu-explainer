import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";

interface ExplainerProps {
  topic?: string;
  ray_color?: string;
  prop_type?: string;
}

const ParticleFlow: React.FC<{ color: string; frame: number; active: boolean }> = ({
  color,
  frame,
  active,
}) => {
  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        offset: (i / 18) * 6,
        y: Math.sin(i * 1.7) * 0.35,
        z: Math.cos(i * 2.1) * 0.35,
        size: 0.04 + (i % 3) * 0.025,
      })),
    []
  );

  if (!active) return null;

  return (
    <group>
      {particles.map((p, idx) => {
        const x = ((frame * 0.06 + p.offset) % 6) - 3;
        return (
          <mesh key={idx} position={[x, 0.9 + p.y, p.z]}>
            <sphereGeometry args={[p.size, 12, 12]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} />
          </mesh>
        );
      })}
    </group>
  );
};

const SceneContent: React.FC<{
  frame: number;
  fps: number;
  rayColor: string;
  propType: string;
}> = ({ frame, fps, rayColor, propType }) => {
  // Stage 1: Prop bounce-in onto desk (frames 30 -> 120)
  const dropProgress = spring({
    frame: frame - 30,
    fps,
    config: { damping: 12, stiffness: 90 },
  });
  const propY = interpolate(dropProgress, [0, 1], [5, 0.85]);

  // Stage 2: Energy beam turns on after prop lands (frame 150+)
  const beamScaleX = interpolate(frame, [150, 220], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const beamPulse = 1 + Math.sin(frame * 0.25) * 0.15;

  // Dynamic gentle motion
  const hoverY = propY + (frame > 120 ? Math.sin(frame * 0.08) * 0.08 : 0);
  const spinY = frame * 0.015;

  return (
    <>
      <color attach="background" args={["#111522"]} />

      {/* Warm Studio Lighting */}
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 7, 5]} intensity={2.2} color="#fff4dc" />
      <pointLight position={[-3, 3, 3]} intensity={1.8} color={rayColor} />
      <pointLight position={[0, 1.5, -2.5]} intensity={1.2} color="#4cc9f0" />

      {/* Wooden Desk Surface */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[10, 0.2, 6]} />
        <meshStandardMaterial color="#6b4423" roughness={0.65} metalness={0.05} />
      </mesh>
      {/* Back Studio Wall */}
      <mesh position={[0, 3, -3]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#1a2238" roughness={0.9} />
      </mesh>

      {/* Main Science Prop */}
      <group position={[0, hoverY, 0]} rotation={[0, spinY, 0]}>
        {propType === "prism_light" ? (
          <mesh>
            <coneGeometry args={[0.85, 1.5, 3]} />
            <meshPhysicalMaterial
              color="#dff6ff"
              roughness={0.08}
              metalness={0.1}
              transmission={0.6}
              thickness={1.2}
            />
          </mesh>
        ) : propType === "lemon_battery" ? (
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.55, 0.65, 16, 24]} />
            <meshStandardMaterial color="#ffd60a" roughness={0.35} />
          </mesh>
        ) : (
          <mesh>
            <cylinderGeometry args={[0.55, 0.65, 1.5, 32]} />
            <meshStandardMaterial
              color="#90e0ef"
              roughness={0.15}
              metalness={0.2}
              transparent
              opacity={0.85}
            />
          </mesh>
        )}

        {/* Accent Glowing Ring around Prop */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.05, 0.045, 16, 64]} />
          <meshStandardMaterial color={rayColor} emissive={rayColor} emissiveIntensity={2.5} />
        </mesh>
      </group>

      {/* Glowing Energy Beam Shooting Across Scene */}
      {beamScaleX > 0.01 && (
        <mesh
          position={[0, 0.9, 0]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[beamPulse, beamScaleX, beamPulse]}
        >
          <cylinderGeometry args={[0.07, 0.07, 7, 16]} />
          <meshStandardMaterial
            color={rayColor}
            emissive={rayColor}
            emissiveIntensity={4}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}

      {/* Flowing Energy Particles */}
      <ParticleFlow color={rayColor} frame={frame} active={frame > 170} />
    </>
  );
};

export const ExplainerShort: React.FC<ExplainerProps> = ({
  topic = "DIY Science Explainer",
  ray_color = "#00F5D4",
  prop_type = "bottle_lens",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();

  // Multi-stage Camera Angles (Hook zoom -> Orbit -> Reveal close-up)
  const camZ = interpolate(
    frame,
    [0, 120, 600, 1200, durationInFrames],
    [7.2, 4.6, 5.2, 3.9, 4.4],
    { extrapolateRight: "clamp" }
  );
  const camX = Math.sin(frame * 0.008) * 1.4;
  const camY = interpolate(frame, [0, 300, durationInFrames], [2.4, 1.65, 2.1]);

  const titleOpacity = interpolate(frame, [0, 20, 160, 190], [0, 1, 1, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#111522" }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [camX, camY, camZ], fov: 45 }}
      >
        <SceneContent frame={frame} fps={fps} rayColor={ray_color} propType={prop_type} />
      </ThreeCanvas>

      {/* Top Topic Hook Badge */}
      <div
        style={{
          position: "absolute",
          top: 130,
          left: 60,
          right: 60,
          textAlign: "center",
          opacity: titleOpacity,
          fontFamily: "Arial, sans-serif",
          fontWeight: 900,
          fontSize: 54,
          color: "#FFFFFF",
          textTransform: "uppercase",
          textShadow: "0 6px 20px rgba(0,0,0,0.8)",
          background: "rgba(0,0,0,0.45)",
          padding: "20px 28px",
          borderRadius: 24,
          border: `3px solid ${ray_color}`,
        }}
      >
        {topic}
      </div>
    </AbsoluteFill>
  );
};
