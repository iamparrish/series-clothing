"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import type { Product } from "@/types/store";
import {
  createCurvedGarmentGeometry,
  getSharedHangerGeometry,
  getSharedHookGeometry,
} from "./rackGeometry";

interface GarmentMeshProps {
  product: Product;
  index: number;
  baseX: number;
  rackOffset?: number;
  dragVelocity?: number;
  dropProgress?: number;
  rackOffsetRef?: React.MutableRefObject<number>;
  dragVelocityRef?: React.MutableRefObject<number>;
  dropProgressRef?: React.MutableRefObject<number>;
  centerIdx?: number;
  hoveredIndex: number | null;
  selectedId: number | null;
  isMobile: boolean;
  reducedMotion: boolean;
  inspectTilt: { x: number; y: number };
  inspectZoom: number;
  showingBack: boolean;
  modalCentered?: boolean;
  visibleLimitX: number;
  onHoverChange: (index: number | null) => void;
  onSelect: (product: Product) => void;
}

export default function GarmentMesh({
  product,
  index,
  baseX,
  rackOffset = 0,
  dragVelocity = 0,
  dropProgress = 1,
  rackOffsetRef,
  dragVelocityRef,
  dropProgressRef,
  centerIdx = 0,
  hoveredIndex,
  selectedId,
  isMobile,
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

  const shouldLoadTexture =
    isSelected ||
    modalCentered ||
    Math.abs(index - centerIdx) <= 4 ||
    Math.abs(baseX - rackOffset) < visibleLimitX + 4.0;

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
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
        setFrontTexture(tex);
      },
      undefined,
      () => {
        if (product.images[0]?.local) {
          loader.load(product.images[0].local, (fallbackTex) => {
            if (!active) return;
            fallbackTex.colorSpace = THREE.SRGBColorSpace;
            fallbackTex.anisotropy = 4;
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
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      setBackTexture(tex);
    });
    return () => {
      active = false;
    };
  }, [isSelected, product.hasRealBackView, product.backImage, backTexture]);

  const { geometry, baseZ } = useMemo(() => createCurvedGarmentGeometry(), []);
  const hangerGeo = useMemo(() => getSharedHangerGeometry(), []);
  const hookGeo = useMemo(() => getSharedHookGeometry(), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const swingState = useRef({ angle: 0, velocity: 0 });
  const currentPos = useRef(new THREE.Vector3(baseX, 1.48, 0));
  const currentScale = useRef(1);
  const currentRotY = useRef(0);
  const currentRotX = useRef(0);

  const garmentScaleBase = product.isHoodie ? 1.05 : 1.0;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!pivotRef.current || !garmentGroupRef.current) return;

    const activeOffset = rackOffsetRef ? rackOffsetRef.current : rackOffset;
    const activeVel = dragVelocityRef ? dragVelocityRef.current : dragVelocity;
    const activeDrop = dropProgressRef ? dropProgressRef.current : dropProgress;

    const relX = baseX - activeOffset;
    const isVisible = isSelected || modalCentered || Math.abs(relX) <= visibleLimitX + 0.35;
    pivotRef.current.visible = isVisible;
    if (!isVisible) return;

    let neighborPush = 0;
    if (hoveredIndex !== null && hoveredIndex !== index && !isAnySelected) {
      const dist = index - hoveredIndex;
      if (Math.abs(dist) <= 2) {
        neighborPush = Math.sign(dist) * (0.24 / Math.abs(dist));
      }
    }

    const staggerDelay = Math.min(0.6, (index % 8) * 0.06);
    const localDrop = Math.max(0, Math.min(1, (activeDrop - staggerDelay) / 0.4));
    const dropOffsetY = reducedMotion ? 0 : (1 - localDrop) * 0.95;

    const isCentered = Math.abs(relX) < 0.72 && !isAnySelected;

    let targetX = relX + neighborPush;
    let targetY = 1.48 + dropOffsetY + (isHovered ? 0.04 : 0);
    let targetZ = isHovered ? 0.48 : isCentered ? 0.16 : -Math.min(0.22, Math.abs(relX) * 0.045);
    let targetScale = (isHovered ? 1.09 : isCentered ? 1.04 : 0.98) * garmentScaleBase;

    if (isSelected) {
      if (modalCentered) {
        targetX = 0;
        targetY = 0.84;
        targetZ = 0.3;
        targetScale = 1.12 * inspectZoom;
      } else {
        targetX = isMobile ? 0 : -1.02;
        targetY = isMobile ? 1.52 : 1.34;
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
      const damping = 5.2;
      const targetForce = THREE.MathUtils.clamp(-activeVel * 0.036, -0.14, 0.14);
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
      desiredRotY = 0.24;
    } else {
      const showroomTurn = THREE.MathUtils.clamp(-relX * 0.055, -0.2, 0.2);
      const sway = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.85 + index * 0.9) * 0.032;
      desiredRotY = showroomTurn + sway;
    }

    currentRotY.current = THREE.MathUtils.lerp(currentRotY.current, desiredRotY, 1 - Math.exp(-7.5 * delta));
    currentRotX.current = THREE.MathUtils.lerp(currentRotX.current, desiredRotX, 1 - Math.exp(-7.5 * delta));
    garmentGroupRef.current.rotation.y = currentRotY.current;
    garmentGroupRef.current.rotation.x = currentRotX.current;

    // Gentle living cloth ripple along the lower garment hem (only when hovered, selected, or moving)
    if (!reducedMotion && (isHovered || isSelected || Math.abs(activeVel) > 0.08)) {
      const pos = geometry.attributes.position;
      const t = state.clock.elapsedTime * 2.4 + index * 1.1;
      const amp = Math.min(0.024, 0.008 + Math.abs(activeVel) * 0.012);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const bottomWeight = Math.max(0, (0.67 - y) / 1.34);
        pos.setZ(i, baseZ[i] + Math.sin(x * 3.8 + t) * amp * bottomWeight * bottomWeight);
      }
      pos.needsUpdate = true;
    }
  });

  const activeTexture = showingBack && backTexture ? backTexture : frontTexture;
  const opacity = isAnySelected && !isSelected ? 0.26 : 1;
  const garmentY = product.isHoodie ? -0.79 : -0.77;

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
        {/* Boutique Hanger: Continuous Chrome Rail Hook, Brushed Collar Ferrule & Sculpted Chocopie Wood Body */}
        <group visible={!isSelected}>
          {/* Continuous Brushed Chrome Swivel Hook */}
          <mesh geometry={hookGeo}>
            <meshStandardMaterial color="#F2F5F8" metalness={0.96} roughness={0.12} />
          </mesh>
          {/* Rounded Ball Tip on Hook Front End */}
          <mesh position={[0, -0.018, 0.036]}>
            <sphereGeometry args={[0.0105, 10, 10]} />
            <meshStandardMaterial color="#F2F5F8" metalness={0.96} roughness={0.12} />
          </mesh>
          {/* Turned Chrome Collar Ferrule */}
          <mesh position={[0, -0.114, 0.056]}>
            <cylinderGeometry args={[0.012, 0.015, 0.02, 16]} />
            <meshStandardMaterial color="#E4EAF0" metalness={0.95} roughness={0.16} />
          </mesh>
          {/* Warm Butter-Brass Hardware Ring */}
          <mesh position={[0, -0.125, 0.056]}>
            <cylinderGeometry args={[0.0165, 0.0165, 0.005, 16]} />
            <meshStandardMaterial color="#FFD166" metalness={0.78} roughness={0.25} />
          </mesh>
          {/* Sculpted Chamfered Chocopie Wood Shoulder Bar (tees only; hoodies house shoulder bar inside hood) */}
          {!product.isHoodie && (
            <mesh geometry={hangerGeo}>
              <meshStandardMaterial color="#1B0633" metalness={0.12} roughness={0.48} />
            </mesh>
          )}
        </group>

        {/* Crisp Front Garment Mesh (collar draped cleanly over hanger crown & shoulders) */}
        <mesh
          geometry={geometry}
          position={[0, garmentY, 0.018]}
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
              emissiveIntensity={0.62}
              toneMapped={false}
              transparent
              alphaTest={0.02}
              roughness={0.9}
              metalness={0}
              side={THREE.DoubleSide}
              opacity={opacity}
            />
          ) : (
            <meshStandardMaterial color="#FFD166" transparent opacity={0.35} />
          )}
        </mesh>

        {/* Recessed Inner Depth Layer ONLY visible during deep 3D inspection rotation (no halo on rack) */}
        {activeTexture && isSelected && (
          <mesh
            geometry={geometry}
            position={[0, garmentY, -0.022]}
            scale={[0.94, 0.95, 1]}
          >
            <meshStandardMaterial
              map={activeTexture}
              color="#4A2574"
              transparent
              alphaTest={0.5}
              roughness={0.95}
              metalness={0}
              side={THREE.DoubleSide}
              opacity={0.85}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
