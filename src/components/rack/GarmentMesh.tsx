"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import type { Product } from "@/types/store";
import { getSharedGarmentGeometry, getSharedHangerGeometry } from "./rackGeometry";

interface GarmentMeshProps {
  product: Product;
  index: number;
  baseX: number;
  rackOffset: number;
  dragVelocity: number;
  hoveredIndex: number | null;
  selectedId: number | null;
  isMobile: boolean;
  dropProgress: number;
  reducedMotion: boolean;
  inspectTilt: { x: number; y: number };
  inspectZoom: number;
  showingBack: boolean;
  modalCentered?: boolean;
  visibleLimitX: number; // Half-width of visible rack rail
  onHoverChange: (index: number | null) => void;
  onSelect: (product: Product) => void;
}

export default function GarmentMesh({
  product,
  index,
  baseX,
  rackOffset,
  dragVelocity,
  hoveredIndex,
  selectedId,
  isMobile,
  dropProgress,
  reducedMotion,
  inspectTilt,
  inspectZoom,
  showingBack,
  modalCentered = false,
  visibleLimitX,
  onHoverChange,
  onSelect,
}: GarmentMeshProps) {
  const pivotRef = useRef<THREE.Group>(null);
  const garmentGroupRef = useRef<THREE.Group>(null);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const [frontTexture, setFrontTexture] = useState<THREE.Texture | null>(null);
  const [backTexture, setBackTexture] = useState<THREE.Texture | null>(null);

  const isSelected = selectedId === product.id;
  const isAnySelected = selectedId !== null;
  const isHovered = hoveredIndex === index && !isAnySelected;

  const distFromCenter = Math.abs(baseX - rackOffset);
  // Load cutout texture lazily only when within active window or selected
  const shouldLoadTexture = isSelected || modalCentered || distFromCenter < visibleLimitX + 4.2;

  useEffect(() => {
    if (!shouldLoadTexture || frontTexture) return;
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      product.cutoutImage,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        setFrontTexture(tex);
      },
      undefined,
      () => {
        if (product.images[0]?.local) {
          loader.load(product.images[0].local, (fallbackTex) => {
            if (!active) return;
            fallbackTex.colorSpace = THREE.SRGBColorSpace;
            setFrontTexture(fallbackTex);
          });
        }
      }
    );
    return () => {
      active = false;
    };
  }, [shouldLoadTexture, frontTexture, product.cutoutImage, product.images]);

  useEffect(() => {
    if (!isSelected || !product.hasRealBackView || !product.backImage || backTexture) return;
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(product.backImage, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      setBackTexture(tex);
    });
    return () => {
      active = false;
    };
  }, [isSelected, product.hasRealBackView, product.backImage, backTexture]);

  const geometry = useMemo(() => getSharedGarmentGeometry(), []);
  const hangerGeo = useMemo(() => getSharedHangerGeometry(), []);

  const swingState = useRef({ angle: 0, velocity: 0 });
  const currentPos = useRef(new THREE.Vector3(baseX, 1.48, 0));
  const currentScale = useRef(1);
  const currentRotY = useRef(0);
  const currentRotX = useRef(0);

  const garmentScaleBase = product.isHoodie ? 1.05 : 1.0;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!pivotRef.current || !garmentGroupRef.current) return;

    let neighborPush = 0;
    if (hoveredIndex !== null && hoveredIndex !== index && !isAnySelected) {
      const dist = index - hoveredIndex;
      if (Math.abs(dist) <= 2) {
        neighborPush = Math.sign(dist) * (0.24 / Math.abs(dist));
      }
    }

    const staggerDelay = Math.min(0.65, index * 0.055);
    const localDrop = Math.max(0, Math.min(1, (dropProgress - staggerDelay) / 0.35));
    const dropOffsetY = reducedMotion ? 0 : (1 - localDrop) * 1.15;

    const relX = baseX - rackOffset;
    // Slight gentle perspective depth & inward showroom angle across the rail
    const isCentered = Math.abs(relX) < 0.72 && !isAnySelected;

    let targetX = relX + neighborPush;
    let targetY = 1.48 + dropOffsetY;
    let targetZ = isHovered ? 0.44 : isCentered ? 0.14 : -Math.min(0.22, Math.abs(relX) * 0.045);
    let targetScale = (isHovered ? 1.08 : isCentered ? 1.03 : 0.98) * garmentScaleBase;

    if (isSelected) {
      if (modalCentered) {
        targetX = 0;
        targetY = 0.88;
        targetZ = 0.3;
        targetScale = 1.12 * inspectZoom;
      } else {
        targetX = isMobile ? 0 : -1.02;
        targetY = isMobile ? 1.56 : 1.38;
        targetZ = isMobile ? 1.35 : 1.65;
        targetScale = (isMobile ? 1.05 : 1.24) * inspectZoom;
      }
    } else if (isAnySelected) {
      targetZ = -0.8;
    }

    const posLerp = isSelected ? 6.5 : 9;
    currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, targetX, 1 - Math.exp(-posLerp * delta));
    currentPos.current.y = THREE.MathUtils.lerp(currentPos.current.y, targetY, 1 - Math.exp(-posLerp * delta));
    currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, targetZ, 1 - Math.exp(-posLerp * delta));
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale, 1 - Math.exp(-7.5 * delta));

    pivotRef.current.position.copy(currentPos.current);
    pivotRef.current.scale.setScalar(currentScale.current);

    if (!reducedMotion && !isSelected) {
      const stiffness = 24 + (index % 4) * 2.5;
      const damping = 5.4;
      const targetForce = THREE.MathUtils.clamp(-dragVelocity * 0.035, -0.14, 0.14);
      const accel = (targetForce - swingState.current.angle) * stiffness - swingState.current.velocity * damping;
      swingState.current.velocity += accel * delta;
      swingState.current.angle += swingState.current.velocity * delta;
      swingState.current.angle = THREE.MathUtils.clamp(swingState.current.angle, -0.14, 0.14);
      pivotRef.current.rotation.z = swingState.current.angle;
    } else {
      pivotRef.current.rotation.z = THREE.MathUtils.lerp(pivotRef.current.rotation.z, 0, 1 - Math.exp(-10 * delta));
    }

    let desiredRotY = 0;
    let desiredRotX = 0;
    if (isSelected) {
      desiredRotY = inspectTilt.y + (showingBack && product.hasRealBackView ? Math.PI : 0);
      desiredRotX = inspectTilt.x;
    } else if (isHovered && !reducedMotion) {
      desiredRotY = 0.2;
    } else {
      // Subtle boutique showroom turn toward center + gentle sway
      const showroomTurn = THREE.MathUtils.clamp(-relX * 0.055, -0.2, 0.2);
      const sway = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.75 + index * 0.9) * 0.028;
      desiredRotY = showroomTurn + sway;
    }

    currentRotY.current = THREE.MathUtils.lerp(currentRotY.current, desiredRotY, 1 - Math.exp(-7.5 * delta));
    currentRotX.current = THREE.MathUtils.lerp(currentRotX.current, desiredRotX, 1 - Math.exp(-7.5 * delta));
    garmentGroupRef.current.rotation.y = currentRotY.current;
    garmentGroupRef.current.rotation.x = currentRotX.current;
  });

  // Cull garments outside the visible architectural chrome stanchions (smooth rail clip)
  if (!isSelected && !modalCentered && distFromCenter > visibleLimitX - 0.18) {
    return null;
  }

  const activeTexture = showingBack && backTexture ? backTexture : frontTexture;
  const opacity = isAnySelected && !isSelected ? 0.26 : 1;

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!pointerDownPos.current) return;
    const dx = e.clientX - pointerDownPos.current.x;
    const dy = e.clientY - pointerDownPos.current.y;
    pointerDownPos.current = null;
    if (Math.hypot(dx, dy) < 8) {
      onSelect(product);
    }
  };

  return (
    <group ref={pivotRef} position={[baseX, 1.48, 0]}>
      <group ref={garmentGroupRef}>
        {/* Slim Brushed Chrome Hanger Hook Locked on Rail */}
        <group visible={!isSelected}>
          <mesh position={[0, 0.015, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.042, 0.008, 10, 20, Math.PI * 1.45]} />
            <meshStandardMaterial color="#EDF1F5" metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh position={[0, -0.065, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.11, 10]} />
            <meshStandardMaterial color="#DCE4EA" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh geometry={hangerGeo}>
            <meshStandardMaterial color="#EDF1F5" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>

        {/* Front Volumetric Curved 3D Garment Mesh (toneMapped=false keeps true whites & vibrant prints) */}
        <mesh
          geometry={geometry}
          position={[0, -0.82, 0.025]}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (!isAnySelected) {
              document.body.style.cursor = "pointer";
              onHoverChange(index);
            }
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
            if (hoveredIndex === index) onHoverChange(null);
          }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          {activeTexture ? (
            <meshStandardMaterial
              map={activeTexture}
              emissiveMap={activeTexture}
              emissive="#ffffff"
              emissiveIntensity={0.44}
              toneMapped={false}
              transparent
              alphaTest={0.08}
              roughness={0.85}
              metalness={0}
              side={THREE.DoubleSide}
              opacity={opacity}
            />
          ) : (
            <meshStandardMaterial color="#FEEFB8" transparent opacity={0.35} />
          )}
        </mesh>

        {/* Back Depth Shell for realistic 3D thickness during rotation/tilt */}
        {activeTexture && (
          <mesh
            geometry={geometry}
            position={[0, -0.82, -0.018]}
            scale={[0.985, 0.99, -0.8]}
          >
            <meshStandardMaterial
              map={activeTexture}
              color="#7a6d6b"
              transparent
              alphaTest={0.1}
              roughness={0.95}
              metalness={0}
              side={THREE.DoubleSide}
              opacity={opacity * 0.9}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
