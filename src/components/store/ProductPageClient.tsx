"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { RotateCw, ArrowLeft } from "lucide-react";
import type { Product } from "@/types/store";
import Navbar from "@/components/layout/Navbar";
import CartDrawer from "@/components/layout/CartDrawer";
import SearchModal from "@/components/layout/SearchModal";
import Footer from "@/components/layout/Footer";
import ChromeRail from "@/components/rack/ChromeRail";
import GarmentMesh from "@/components/rack/GarmentMesh";
import ProductDetailPanel from "@/components/store/ProductDetailPanel";

export default function ProductPageClient({ product }: { product: Product }) {
  const [inspectTilt, setInspectTilt] = useState({ x: 0, y: 0 });
  const [inspectZoom, setInspectZoom] = useState(1);
  const [showingBack, setShowingBack] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [lastX, setLastX] = useState(0);

  const isDark =
    product.collectionSlugs.includes("meme-series") ||
    product.collectionSlugs.includes("hoodies");
  const isButter = product.collectionSlugs.includes("quotes-series") && !isDark;
  const studioBg = isDark ? "#432F2E" : isButter ? "#FEEFB8" : "#C4DAE8";

  return (
    <div
      data-surface={isDark ? "dark" : "light"}
      style={{ backgroundColor: studioBg }}
      className={`min-h-screen ${isDark ? "text-[#FEEFB8]" : "text-[#432F2E]"}`}
    >
      <Navbar />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-current/25 px-4 py-1.5 text-xs font-bold uppercase tracking-wider hover:opacity-80"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to 3D Rack
          </Link>
          <span className="text-xs font-bold uppercase tracking-widest opacity-70">
            {product.collections.join(" · ")}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Interactive 3D Garment Stage */}
          <div
            className="relative h-[430px] overflow-hidden rounded-3xl border border-current/15 sm:h-[560px] lg:col-span-7 lg:h-[720px]"
            onPointerDown={(e) => {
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
            {/* Giant Product Name Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
            >
              <p className="font-heading text-center text-[11vw] font-black leading-none opacity-[0.07] lg:text-[7vw]">
                {product.name.split("–")[0].trim()}
              </p>
            </div>

            <Canvas
              shadows
              dpr={[1, 1.5]}
              camera={{ position: [0, 0, 3.9], fov: 32 }}
              gl={{ alpha: true, antialias: true }}
            >
              <ChromeRail visibleSpan={4} revealProgress={1} hidden />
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

            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-current/25 bg-[#FEEFB8]/90 px-4 py-1.5 text-xs font-semibold text-[#432F2E]">
              <span className="inline-flex items-center gap-1.5">
                <RotateCw className="h-3.5 w-3.5" /> Drag garment to tilt · View gallery on right
              </span>
            </div>
          </div>

          {/* Right: Full Product Details & Checkout Panel */}
          <div className="overflow-hidden rounded-3xl lg:col-span-5">
            <ProductDetailPanel
              product={product}
              isDarkTheme={isDark}
              zoom={inspectZoom}
              onZoomChange={setInspectZoom}
              showingBack={showingBack}
              onToggleBack={() => setShowingBack((b) => !b)}
            />
          </div>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
