"use client";

import React, { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { RotateCw, X } from "lucide-react";
import type { Product } from "@/types/store";
import ChromeRail from "@/components/rack/ChromeRail";
import GarmentMesh from "@/components/rack/GarmentMesh";
import ProductDetailPanel from "@/components/store/ProductDetailPanel";

interface Quick3DModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function Quick3DModal({ product, onClose }: Quick3DModalProps) {
  const [inspectTilt, setInspectTilt] = useState({ x: 0, y: 0 });
  const [inspectZoom, setInspectZoom] = useState(1);
  const [showingBack, setShowingBack] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [lastX, setLastX] = useState(0);

  useEffect(() => {
    if (!product) return;
    setInspectTilt({ x: 0, y: 0 });
    setInspectZoom(1);
    setShowingBack(false);
    setAutoSpin(true);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  useEffect(() => {
    if (!product || !autoSpin || dragging) return;
    let raf = 0;
    const start = performance.now();
    const spin = (now: number) => {
      const t = (now - start) / 1000;
      setInspectTilt((prev) => ({ ...prev, y: Math.sin(t * 0.9) * 0.34 }));
      raf = requestAnimationFrame(spin);
    };
    raf = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(raf);
  }, [product, autoSpin, dragging]);

  if (!product) return null;

  const isDark =
    product.collectionSlugs.includes("meme-series") ||
    product.collectionSlugs.includes("hoodies");
  const isButter = product.collectionSlugs.includes("quotes-series") && !isDark;
  const studioBg = isDark ? "#432F2E" : isButter ? "#FEEFB8" : "#C4DAE8";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`3D Inspection for ${product.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#432F2E]/70 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        data-surface={isDark ? "dark" : "light"}
        style={{ backgroundColor: studioBg }}
        className={`relative grid h-[88vh] w-full max-w-6xl grid-cols-1 overflow-hidden rounded-3xl border border-current/25 shadow-2xl lg:grid-cols-12 ${
          isDark ? "text-[#FEEFB8]" : "text-[#432F2E]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close 3D quick view"
          className="absolute right-4 top-4 z-40 rounded-full border border-current/25 bg-[#FEEFB8] p-2 text-[#432F2E] shadow-md hover:bg-[#432F2E] hover:text-[#FEEFB8] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left 3D Stage */}
        <div
          className="relative h-[42vh] overflow-hidden lg:col-span-7 lg:h-full"
          onPointerDown={(e) => {
            setAutoSpin(false);
            setDragging(true);
            setLastX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            const dx = e.clientX - lastX;
            setLastX(e.clientX);
            setInspectTilt((t) => ({
              x: Math.max(-0.35, Math.min(0.35, t.x + (e.movementY || 0) * 0.005)),
              y: Math.max(-0.85, Math.min(0.85, t.y + dx * 0.009)),
            }));
          }}
          onPointerUp={() => setDragging(false)}
          onPointerLeave={() => setDragging(false)}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
          >
            <p className="font-heading text-center text-[10vw] font-black leading-none opacity-[0.08] lg:text-[6.5vw]">
              {product.name.split("–")[0].trim()}
            </p>
          </div>

          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 3.9], fov: 32 }}
            gl={{ alpha: true, antialias: true }}
          >
            <ChromeRail
              visibleSpan={4}
              revealProgress={1}
              hidden
              isDarkTheme={isDark}
              spotlightX={0}
            />
            <GarmentMesh
              product={product}
              index={0}
              baseX={0}
              rackOffset={0}
              dragVelocity={0}
              hoveredIndex={null}
              selectedId={product.id}
              isMobile={true}
              dropProgress={1}
              reducedMotion={false}
              inspectTilt={inspectTilt}
              inspectZoom={inspectZoom}
              showingBack={showingBack}
              modalCentered
              visibleLimitX={4}
              onHoverChange={() => {}}
              onSelect={() => {}}
            />
          </Canvas>

          <div className="pointer-events-auto absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-current/25 bg-[#FEEFB8]/95 px-3.5 py-1.5 text-xs font-semibold text-[#432F2E] shadow-md">
            <RotateCw className={`h-3.5 w-3.5 ${autoSpin ? "animate-spin" : ""}`} style={{ animationDuration: "5s" }} />
            <span className="hidden sm:inline">Drag to inspect ·</span>
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className="rounded-full bg-[#432F2E] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FEEFB8]"
            >
              {autoSpin ? "Pause 3D" : "Auto-Spin"}
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoSpin(false);
                setInspectTilt({ x: 0, y: 0 });
                setInspectZoom(1);
              }}
              className="rounded-full border border-[#432F2E]/30 px-2 py-0.5 text-[10px] font-bold uppercase"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Right Details Panel */}
        <div className="h-[46vh] overflow-hidden lg:col-span-5 lg:h-full">
          <ProductDetailPanel
            product={product}
            isDarkTheme={isDark}
            onClose={onClose}
            zoom={inspectZoom}
            onZoomChange={setInspectZoom}
            showingBack={showingBack}
            onToggleBack={() => setShowingBack((b) => !b)}
          />
        </div>
      </div>
    </div>
  );
}
