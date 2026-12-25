"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows, Sparkles } from "@react-three/drei";

interface ChromeRailProps {
  visibleSpan: number; // Visible architectural rack frame width in world units
  revealProgress?: number; // 0..1 for opening animation draw-across
  revealProgressRef?: React.MutableRefObject<number>;
  hidden?: boolean;
  spotlightX?: number;
  spotlightXRef?: React.MutableRefObject<number>;
  isDarkTheme?: boolean;
  reducedMotion?: boolean;
}

export default function ChromeRail({
  visibleSpan,
  revealProgress = 1,
  revealProgressRef,
  hidden = false,
  spotlightX = 0,
  spotlightXRef,
  isDarkTheme = false,
  reducedMotion = false,
}: ChromeRailProps) {
  const halfSpan = Math.max(1.8, visibleSpan / 2);
  const railScaleX = Math.max(0.001, Math.min(1, revealProgress));
  const focusLightRef = useRef<THREE.PointLight>(null);
  const floorHaloRef = useRef<THREE.Mesh>(null);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const targetSpot = spotlightXRef ? spotlightXRef.current : spotlightX;
    if (focusLightRef.current) {
      focusLightRef.current.position.x = THREE.MathUtils.lerp(
        focusLightRef.current.position.x,
        targetSpot,
        1 - Math.exp(-8 * delta)
      );
    }
    if (floorHaloRef.current) {
      floorHaloRef.current.position.x = THREE.MathUtils.lerp(
        floorHaloRef.current.position.x,
        targetSpot,
        1 - Math.exp(-8 * delta)
      );
    }
    void revealProgressRef;
  });

  const studioLights = useMemo(
    () => (
      <Environment resolution={64}>
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#00E5FF"
          scale={[16, 8, 1]}
          position={[0, 4, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#FFD166"
          scale={[10, 6, 1]}
          position={[-6, 2, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#FF2E93"
          scale={[14, 2, 1]}
          position={[4, 5, -3]}
          target={[0, 0, 0]}
        />
      </Environment>
    ),
    []
  );

  // Curved corner elbow radius
  const elbowRadius = 0.14;
  const barY = 1.48;
  const floorY = -1.26;
  const legHeight = barY - elbowRadius - floorY;

  return (
    <>
      {studioLights}

      {/* Calibrated Studio Lighting (ensures true bright whites & crisp shadows) */}
      <hemisphereLight args={["#FFFFFF", isDarkTheme ? "#1B0633" : "#D2F7FF", 1.35]} />
      <ambientLight intensity={1.25} color="#FFFFFF" />
      <directionalLight position={[-4, 5.5, 5.5]} intensity={1.35} color="#FFFDF8" />
      <directionalLight position={[0, 1.4, 7]} intensity={1.25} color="#FFFFFF" />
      <directionalLight position={[4.5, 2.5, 3]} intensity={0.65} color="#FF6B57" />

      {/* Dynamic Warm Studio Spotlight following active garment */}
      <pointLight
        ref={focusLightRef}
        position={[0, 1.95, 2.1]}
        intensity={1.45}
        distance={6.5}
        decay={2}
        color="#FFD166"
      />

      {/* Subtle Floating Dust Particles */}
      {!reducedMotion && (
        <Sparkles
          count={12}
          scale={[9, 3.6, 3.5]}
          position={[0, 0.2, 0.4]}
          size={1.4}
          speed={0.18}
          opacity={0.35}
          color={isDarkTheme ? "#00E5FF" : "#FF2E93"}
        />
      )}

      {/* Architectural Boutique Chrome Garment Rack */}
      <group visible={!hidden}>
        {/* Main Horizontal Brushed Chrome Rail */}
        <mesh
          position={[0, barY, 0]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[1, railScaleX, 1]}
        >
          <cylinderGeometry args={[0.028, 0.028, (halfSpan - elbowRadius) * 2, 24]} />
          <meshStandardMaterial color="#EDF1F5" metalness={0.95} roughness={0.16} />
        </mesh>

        {/* Overhead Boutique Gallery Track Light Bar */}
        <group position={[0, barY + 0.42, 0.35]} scale={[railScaleX, 1, 1]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.013, 0.013, halfSpan * 1.65, 14]} />
            <meshStandardMaterial color="#1B0633" metalness={0.55} roughness={0.35} />
          </mesh>
          {/* Left & Right Accent Spot Cans with Subtle Volumetric Light Cones */}
          {[-halfSpan * 0.55, 0, halfSpan * 0.55].map((lx, i) => (
            <group key={i} position={[lx, -0.05, 0]}>
              <mesh rotation={[0.35, 0, 0]}>
                <cylinderGeometry args={[0.032, 0.044, 0.1, 14]} />
                <meshStandardMaterial color="#1B0633" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0, -0.048, 0.015]} rotation={[0.35, 0, 0]}>
                <circleGeometry args={[0.032, 14]} />
                <meshBasicMaterial color="#FFD166" />
              </mesh>
              <mesh position={[0, -1.35, -0.25]} rotation={[0.14, 0, 0]}>
                <coneGeometry args={[0.92, 2.6, 20, 1, true]} />
                <meshBasicMaterial
                  color="#FFD166"
                  transparent
                  opacity={0.045}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Visible Left & Right Curved Chrome Uprights & Weighted Bases */}
        {[-1, 1].map((side) => {
          const postX = side * halfSpan * railScaleX;
          const elbowCenterX = side * (halfSpan - elbowRadius) * railScaleX;
          return (
            <group key={side}>
              {/* 90-degree Chrome Top Corner Elbow */}
              <mesh
                position={[elbowCenterX, barY - elbowRadius, 0]}
                rotation={[0, 0, side === 1 ? 0 : Math.PI / 2]}
              >
                <torusGeometry args={[elbowRadius, 0.028, 14, 20, Math.PI / 2]} />
                <meshStandardMaterial color="#EDF1F5" metalness={0.95} roughness={0.16} />
              </mesh>

              {/* Vertical Chrome Support Leg */}
              <mesh position={[postX, floorY + legHeight / 2, 0]}>
                <cylinderGeometry args={[0.028, 0.032, legHeight, 20]} />
                <meshStandardMaterial color="#E4EAF0" metalness={0.92} roughness={0.2} />
              </mesh>

              {/* Weighted Chocopie & Chrome Showroom Foot */}
              <mesh position={[postX, floorY + 0.025, 0]}>
                <cylinderGeometry args={[0.2, 0.24, 0.05, 28]} />
                <meshStandardMaterial color="#1B0633" metalness={0.35} roughness={0.45} />
              </mesh>
              <mesh position={[postX, floorY + 0.055, 0]}>
                <cylinderGeometry args={[0.055, 0.07, 0.03, 20]} />
                <meshStandardMaterial color="#EDF1F5" metalness={0.95} roughness={0.18} />
              </mesh>
            </group>
          );
        })}

        {/* 3D Perspective Boutique Showroom Floor */}
        <mesh position={[0, floorY - 0.03, -0.3]} receiveShadow>
          <boxGeometry args={[halfSpan * 2.55, 0.06, 4.4]} />
          <meshStandardMaterial
            color={isDarkTheme ? "#140426" : "#B0EEFF"}
            roughness={0.62}
            metalness={0.08}
          />
        </mesh>

        {/* Crisp Front & Back Showroom Architectural Trim Strips */}
        <mesh position={[0, floorY + 0.004, 1.86]}>
          <boxGeometry args={[halfSpan * 2.5, 0.012, 0.022]} />
          <meshStandardMaterial color="#1B0633" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, floorY + 0.004, -1.3]}>
          <boxGeometry args={[halfSpan * 2.5, 0.008, 0.015]} />
          <meshStandardMaterial color="#FF2E93" opacity={0.55} transparent />
        </mesh>

        {/* Active Garment Floor Spotlight Ring */}
        <mesh ref={floorHaloRef} position={[0, floorY + 0.006, 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.38, 0.52, 32]} />
          <meshBasicMaterial color="#00E5FF" transparent opacity={0.45} depthWrite={false} />
        </mesh>
      </group>

      {/* Real Soft Contact Shadows Beneath Hanging Garments */}
      <ContactShadows
        position={[0, floorY + 0.006, 0]}
        opacity={0.34}
        scale={13}
        blur={2.4}
        far={3.2}
        color="#1B0633"
        frames={1}
      />
    </>
  );
}
