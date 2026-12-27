import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";

type Props = {
  topic: string;
  ray_color: string;
  prop_type: string;
};

export const ExplainerShort: React.FC<Props> = ({ ray_color, prop_type }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;

  const rotY = Math.sin(t * 0.4) * 0.25;
  const beamScale = Math.min(1, t / 3);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1e1b18" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 3.2, 6.5], fov: 40 }}>
        <ambientLight intensity={0.45} />
        <pointLight position={[3, 5, 4]} intensity={1.8} color="#fff1d6" />

        <group rotation={[0, rotY, 0]}>
          {/* Wooden Desk */}
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[10, 0.4, 8]} />
            <meshStandardMaterial color="#8b5a2b" roughness={0.8} />
          </mesh>

          {/* Green Cutting Mat */}
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6, 4]} />
            <meshStandardMaterial color="#1f6f50" roughness={0.6} />
          </mesh>

          {/* Dynamic Center Prop */}
          <mesh position={[0, 0.85, 0]}>
            {prop_type === "lemon_battery" ? (
              <sphereGeometry args={[0.7, 32, 32]} />
            ) : (
              <cylinderGeometry args={[0.6, 0.6, 1.6, 32]} />
            )}
            <meshStandardMaterial
              color={prop_type === "lemon_battery" ? "#f4d03f" : "#a8dadc"}
              roughness={0.15}
              metalness={0.1}
            />
          </mesh>

          {/* Glowing Light / Energy Ray */}
          <mesh position={[0, 0.85, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, beamScale, 1]}>
            <cylinderGeometry args={[0.07, 0.07, 5, 16]} />
            <meshStandardMaterial
              color={ray_color}
              emissive={ray_color}
              emissiveIntensity={2.5}
            />
          </mesh>
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
