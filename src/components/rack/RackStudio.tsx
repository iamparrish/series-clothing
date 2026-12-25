"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import {
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  Sparkles,
  RotateCw,
} from "lucide-react";
import type { Product } from "@/types/store";
import { BRAND_CONFIG } from "@/data/brand";
import { baseUrl } from "@/lib/assets";
import ChromeRail from "./ChromeRail";
import GarmentMesh from "./GarmentMesh";
import ProductDetailPanel from "@/components/store/ProductDetailPanel";
import ProductCard from "@/components/store/ProductCard";

interface RackStudioProps {
  products: Product[];
  activeCollection: string;
  onCollectionChange: (slug: string) => void;
  onExploreBelow: () => void;
}

const RACK_TABS = [
  { label: "All", slug: "all" },
  { label: "Series Essentials", slug: "series-essentials" },
  { label: "Meme Series", slug: "meme-series" },
  { label: "Quotes Series", slug: "quotes-series" },
  { label: "Women", slug: "women" },
  { label: "Hoodies", slug: "hoodies" },
  { label: "Winter Drops", slug: "winter-drops", comingSoon: true },
  { label: "Go-Fit", slug: "go-fit-series", comingSoon: true },
];

// Smooth camera zoom & mouse parallax controller inside Canvas
function CameraRig({
  selectedId,
  viewportWidth,
  reducedMotion,
  pointerParallax,
}: {
  selectedId: number | null;
  viewportWidth: number;
  reducedMotion: boolean;
  pointerParallax: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const isMobile = viewportWidth < 768;
  const isTablet = viewportWidth >= 768 && viewportWidth < 1024;
  const baseZ = isMobile ? 6.2 : isTablet ? 7.0 : 6.75;

  useFrame(({ camera }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const targetZ = selectedId !== null ? (isMobile ? 4.45 : 4.6) : baseZ;
    const px = reducedMotion || selectedId !== null ? 0 : pointerParallax.current.x * 0.28;
    const py = reducedMotion || selectedId !== null ? 0 : pointerParallax.current.y * 0.1;
    const targetY =
      (selectedId !== null ? (isMobile ? 0.36 : 0.14) : isMobile ? 0.36 : 0.34) + py;
    const speed = reducedMotion ? 20 : 6;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px, 1 - Math.exp(-speed * delta));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 1 - Math.exp(-speed * delta));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 1 - Math.exp(-speed * delta));
    camera.lookAt(px * 0.18, selectedId !== null ? 0.18 : 0.12, 0);
  });

  return null;
}

function getCollectionStudioTheme(product: Product | null): {
  bg: string;
  isDark: boolean;
} {
  if (!product) return { bg: "#CCF6FF", isDark: false };
  const cols = product.collectionSlugs;
  if (cols.includes("meme-series") || cols.includes("hoodies")) {
    return { bg: "#240638", isDark: true };
  }
  if (cols.includes("quotes-series")) {
    return { bg: "#FFE28A", isDark: false };
  }
  if (cols.includes("women")) {
    return { bg: "#FFD6CE", isDark: false };
  }
  return { bg: "#CCF6FF", isDark: false };
}

export default function RackStudio({
  products,
  activeCollection,
  onCollectionChange,
  onExploreBelow,
}: RackStudioProps) {
  const [webglSupported, setWebglSupported] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);
  const [isOffscreen, setIsOffscreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1280);

  // Opening animation state
  const [introDone, setIntroDone] = useState(false);
  const [introStage, setIntroStage] = useState<"butter" | "blue" | "done">("butter");
  const [railReveal, setRailReveal] = useState(0);
  const dropProgressRef = useRef(0);
  const [uiOpacity, setUiOpacity] = useState(0);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);

  // Rack physics & selection (all continuous motion stored in refs -> 0 per-frame React re-renders!)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [inspectTilt, setInspectTilt] = useState({ x: 0, y: 0 });
  const [inspectZoom, setInspectZoom] = useState(1);
  const [showingBack, setShowingBack] = useState(false);

  const rackOffsetRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const velocityRef = useRef(0);
  const spotlightXRef = useRef(0);
  const pointerParallaxRef = useRef({ x: 0, y: 0 });
  const wordmarkRef = useRef<HTMLParagraphElement>(null);
  const stageWrapperRef = useRef<HTMLDivElement>(null);
  const scrollYRef = useRef(0);
  const [centerIdx, setCenterIdx] = useState(0);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
  });

  const isComingSoon =
    activeCollection === "winter-drops" || activeCollection === "go-fit-series";

  const filteredProducts = useMemo(() => {
    if (isComingSoon) return [];
    if (!activeCollection || activeCollection === "all") return products;
    return products.filter((p) => p.collectionSlugs.includes(activeCollection));
  }, [products, activeCollection, isComingSoon]);

  const itemSpacing = viewportWidth < 640 ? 1.52 : 1.44;
  const maxOffset = Math.max(0, (filteredProducts.length - 1) * itemSpacing);
  const visibleSpan = viewportWidth < 640 ? 3.55 : viewportWidth < 1024 ? 5.4 : 7.4;
  const visibleLimitX = visibleSpan / 2;

  // Detect WebGL, reduced motion, viewport size, visibility
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);

    const onResize = () => setViewportWidth(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);

    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);

    let sRaf = 0;
    const onScroll = () => {
      cancelAnimationFrame(sRaf);
      sRaf = requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        scrollYRef.current = y;
        setIsOffscreen(y > window.innerHeight * 0.92);
        if (stageWrapperRef.current) {
          stageWrapperRef.current.style.transform = `translate3d(0, ${Math.min(40, y * 0.06)}px, 0) scale(${Math.max(0.95, 1 - y * 0.0001)})`;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(sRaf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // GSAP Opening Animation (~1.5s, skippable)
  const skipIntro = useCallback(() => {
    introTlRef.current?.kill();
    setIntroStage("done");
    setRailReveal(1);
    dropProgressRef.current = 1;
    setUiOpacity(1);
    setIntroDone(true);
    sessionStorage.setItem("series-intro-seen", "1");
  }, []);

  useEffect(() => {
    const alreadySeen = sessionStorage.getItem("series-intro-seen");
    if (alreadySeen || reducedMotion || !webglSupported) {
      skipIntro();
      return;
    }

    const animState = { rail: 0, drop: 0, ui: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        setIntroStage("done");
        setIntroDone(true);
        sessionStorage.setItem("series-intro-seen", "1");
      },
    });

    tl.to({}, { duration: 0.4 })
      .call(() => setIntroStage("blue"))
      .to(animState, {
        rail: 1,
        duration: 0.45,
        ease: "power3.out",
        onUpdate: () => setRailReveal(animState.rail),
      })
      .to(
        animState,
        {
          drop: 1,
          duration: 0.72,
          ease: "power2.out",
          onUpdate: () => {
            dropProgressRef.current = animState.drop;
          },
        },
        "-=0.2"
      )
      .to(
        animState,
        {
          ui: 1,
          duration: 0.4,
          ease: "power2.out",
          onUpdate: () => setUiOpacity(animState.ui),
        },
        "-=0.28"
      );

    introTlRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [reducedMotion, webglSupported, skipIntro]);

  // Reset rack scroll & play staggered garment drop-in whenever collection changes
  useEffect(() => {
    const centerStart = Math.min(maxOffset, Math.min(2, Math.floor(filteredProducts.length / 2)) * itemSpacing);
    targetOffsetRef.current = filteredProducts.length > 4 ? centerStart : maxOffset / 2;
    if (filteredProducts.length <= 3) targetOffsetRef.current = maxOffset / 2;
    setHoveredIndex(null);

    if (introDone && !reducedMotion) {
      const dropState = { p: 0 };
      dropProgressRef.current = 0;
      const t = gsap.to(dropState, {
        p: 1,
        duration: 0.65,
        ease: "power2.out",
        onUpdate: () => {
          dropProgressRef.current = dropState.p;
        },
      });
      return () => {
        t.kill();
      };
    } else {
      dropProgressRef.current = 1;
    }
  }, [activeCollection, filteredProducts.length, maxOffset, itemSpacing, introDone, reducedMotion]);

  // Smooth inertia physics loop (updates refs & wordmark DOM transform with 0 per-frame React re-renders)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let prevSnapped = -1;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!dragRef.current.active) {
        if (Math.abs(velocityRef.current) > 0.002) {
          targetOffsetRef.current += velocityRef.current * dt * 16;
          velocityRef.current *= Math.pow(0.88, dt * 60);
        } else {
          velocityRef.current = 0;
        }
        if (targetOffsetRef.current < 0) {
          targetOffsetRef.current = THREE.MathUtils.lerp(targetOffsetRef.current, 0, 1 - Math.exp(-10 * dt));
        } else if (targetOffsetRef.current > maxOffset) {
          targetOffsetRef.current = THREE.MathUtils.lerp(targetOffsetRef.current, maxOffset, 1 - Math.exp(-10 * dt));
        }
      }

      const prev = rackOffsetRef.current;
      const next = THREE.MathUtils.lerp(prev, targetOffsetRef.current, 1 - Math.exp(-11 * dt));
      rackOffsetRef.current = next;

      if (wordmarkRef.current && !selectedProduct) {
        wordmarkRef.current.style.transform = `translate3d(${-next * 26 - scrollYRef.current * 0.14}px, ${-4 + scrollYRef.current * 0.04}%, 0)`;
      }

      const snapped =
        filteredProducts.length > 0
          ? Math.max(0, Math.min(filteredProducts.length - 1, Math.round(next / itemSpacing)))
          : -1;
      if (snapped !== prevSnapped) {
        prevSnapped = snapped;
        setCenterIdx(snapped);
      }

      spotlightXRef.current = selectedProduct
        ? -1.02
        : hoveredIndex !== null
        ? hoveredIndex * itemSpacing - next
        : 0;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [maxOffset, itemSpacing, filteredProducts.length, selectedProduct, hoveredIndex]);

  // Open / close Product View + browser Back button & Esc support
  const openProductView = useCallback((product: Product) => {
    setSelectedProduct(product);
    setInspectTilt({ x: 0, y: 0 });
    setInspectZoom(1);
    setShowingBack(false);
    setHoveredIndex(null);
    const url = new URL(window.location.href);
    if (url.searchParams.get("piece") !== product.slug) {
      url.searchParams.set("piece", product.slug);
      window.history.pushState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  const closeProductView = useCallback((fromPopState = false) => {
    setSelectedProduct(null);
    setShowingBack(false);
    setInspectTilt({ x: 0, y: 0 });
    setInspectZoom(1);
    const url = new URL(window.location.href);
    if (!fromPopState && url.searchParams.has("piece")) {
      url.searchParams.delete("piece");
      window.history.pushState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  useEffect(() => {
    const syncFromQuery = () => {
      const slug = new URLSearchParams(window.location.search).get("piece");
      if (!slug) {
        closeProductView(true);
        return;
      }
      const match = products.find((p) => p.slug === slug || p.wpSlug === slug);
      if (match) setSelectedProduct(match);
    };
    const initSlug = new URLSearchParams(window.location.search).get("piece");
    if (initSlug) {
      const match = products.find((p) => p.slug === initSlug || p.wpSlug === initSlug);
      if (match) setSelectedProduct(match);
    }
    window.addEventListener("popstate", syncFromQuery);
    return () => window.removeEventListener("popstate", syncFromQuery);
  }, [products, closeProductView]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedProduct) {
        closeProductView(false);
      } else if (!selectedProduct && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const dir = e.key === "ArrowRight" ? 1 : -1;
        targetOffsetRef.current = THREE.MathUtils.clamp(
          targetOffsetRef.current + dir * itemSpacing,
          0,
          maxOffset
        );
        velocityRef.current = dir * 0.25;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProduct, closeProductView, itemSpacing, maxOffset]);

  // Pointer drag for rack OR tilt in Product View
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Update subtle 3D camera parallax coordinates (-1..1)
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      pointerParallaxRef.current = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        y: -((e.clientY - rect.top) / rect.height - 0.5) * 2,
      };
    }

    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const totalMove = Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY);
    if (totalMove > 6) dragRef.current.moved = true;

    const dt = Math.max(8, performance.now() - dragRef.current.lastTime);
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastTime = performance.now();

    if (selectedProduct) {
      // Tilt / inspect garment
      setInspectTilt((t) => ({
        x: THREE.MathUtils.clamp(t.x + (e.movementY || 0) * 0.005, -0.35, 0.35),
        y: THREE.MathUtils.clamp(t.y + dx * 0.008, -0.85, 0.85),
      }));
    } else {
      // Drag rack horizontally with soft resistance at ends
      const sensitivity = viewportWidth < 640 ? 0.0085 : 0.0068;
      let nextTarget = targetOffsetRef.current - dx * sensitivity;
      if (nextTarget < -0.5) nextTarget = -0.5;
      if (nextTarget > maxOffset + 0.5) nextTarget = maxOffset + 0.5;
      targetOffsetRef.current = nextTarget;
      velocityRef.current = (-dx * sensitivity * 16) / (dt / 16);
    }
  };

  const handleStagePointerUp = () => {
    dragRef.current.active = false;
  };

  // Horizontal wheel moves rack; vertical wheel only zooms in product view (never traps page scroll!)
  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (selectedProduct) {
      if (Math.abs(e.deltaY) > 2) {
        setInspectZoom((z) => THREE.MathUtils.clamp(z - e.deltaY * 0.0008, 0.85, 1.45));
      }
      return;
    }
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetOffsetRef.current = THREE.MathUtils.clamp(
        targetOffsetRef.current + delta * 0.0055,
        0,
        maxOffset
      );
      velocityRef.current = delta * 0.0025;
    }
  };

  const stepRack = (dir: -1 | 1) => {
    targetOffsetRef.current = THREE.MathUtils.clamp(
      targetOffsetRef.current + dir * itemSpacing * 1.4,
      0,
      maxOffset
    );
    velocityRef.current = dir * 0.35;
  };

  const studioTheme = getCollectionStudioTheme(selectedProduct);
  const hoveredProduct = hoveredIndex !== null ? filteredProducts[hoveredIndex] : null;
  const spotlightProduct = hoveredProduct || (centerIdx >= 0 ? filteredProducts[centerIdx] : null);
  const selectedIdx = selectedProduct
    ? filteredProducts.findIndex((p) => p.id === selectedProduct.id)
    : -1;

  // WebGL Unavailable Fallback
  if (!webglSupported) {
    return (
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="mb-8 rounded-3xl border border-[#1B0633]/20 bg-[#FFD166] p-6 text-[#1B0633]">
          <p className="text-xs font-bold uppercase tracking-widest">2D Storefront Mode</p>
          <h1 className="font-heading mt-1 text-3xl font-black sm:text-5xl">
            {BRAND_CONFIG.headline}
          </h1>
          <p className="mt-2 text-sm">
            3D WebGL is unavailable on this browser or device, so all {products.length} SERIES
            garments are shown in full interactive 2D mode below.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="SERIES 3D Virtual Clothing Rack Studio"
      data-surface={studioTheme.isDark ? "dark" : "light"}
      style={{ backgroundColor: studioTheme.bg }}
      className="relative h-[86vh] min-h-[580px] max-h-[860px] w-full overflow-hidden border-b border-[#1B0633]/15 transition-colors duration-700"
    >
      {/* Opening Butter Screen Overlay (steps 1 -> 2) */}
      {!introDone && introStage === "butter" && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#FFD166] text-[#1B0633] transition-opacity duration-500">
          <span
            aria-hidden="true"
            className="inline-block h-14 w-48 animate-pulse bg-[#1B0633]"
            style={{
              WebkitMaskImage: `url(${BRAND_CONFIG.logoPath})`,
              maskImage: `url(${BRAND_CONFIG.logoPath})`,
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskPosition: "center",
              maskPosition: "center",
            }}
          />
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.28em]">
            Express Yourself Effortlessly
          </p>
          <button
            type="button"
            onClick={skipIntro}
            className="mt-8 rounded-full border border-[#1B0633]/35 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider hover:bg-[#1B0633] hover:text-[#FFD166]"
          >
            Skip Intro
          </button>
        </div>
      )}

      {/* Subtle Editorial Thin Frame Lines */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-3 z-10 rounded-3xl border transition-colors duration-700 sm:inset-5 ${
          studioTheme.isDark ? "border-[#FFD166]/20" : "border-[#7B2CBF]/25"
        }`}
      />

      {/* Ambient 5-Color Synthwave Studio Spotlight Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-80"
        style={{
          background: studioTheme.isDark
            ? "radial-gradient(circle at 30% 35%, rgba(255,46,147,0.22), transparent 50%), radial-gradient(circle at 75% 60%, rgba(0,229,255,0.16), transparent 52%)"
            : "radial-gradient(circle at 22% 32%, rgba(0,229,255,0.28), transparent 46%), radial-gradient(circle at 52% 45%, rgba(123,44,191,0.14), transparent 52%), radial-gradient(circle at 80% 30%, rgba(255,46,147,0.16), transparent 44%), radial-gradient(circle at 70% 80%, rgba(255,107,87,0.16), transparent 46%)",
        }}
      />

      {/* Giant Faded Parallax Wordmark Behind Rack (updated via ref without React re-renders) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        <p
          ref={wordmarkRef}
          style={{
            transform: selectedProduct ? "translate3d(0, -10%, 0)" : undefined,
            opacity: uiOpacity,
          }}
          className={`font-heading whitespace-nowrap px-6 text-center text-[17vw] font-black leading-none tracking-tighter transition-colors duration-700 sm:text-[14vw] ${
            studioTheme.isDark ? "text-[#FFD166]/[0.08]" : "text-[#7B2CBF]/[0.09]"
          }`}
        >
          {selectedProduct ? selectedProduct.name.split("–")[0].trim() : "SERIES"}
        </p>
      </div>

      {/* Top Studio Bar: Headline + Collection Filter Pills */}
      <div
        style={{ opacity: uiOpacity }}
        className="relative z-20 mx-auto flex max-w-[1440px] flex-col gap-3 px-6 pt-6 transition-opacity duration-500 sm:px-10 sm:pt-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p
              className={`text-[10px] font-bold uppercase tracking-[0.26em] ${
                studioTheme.isDark ? "text-[#FFD166]/70" : "text-[#1B0633]/70"
              }`}
            >
              Indian Streetwear Studio
            </p>
            <h1
              className={`font-heading text-xl font-black tracking-tight sm:text-3xl ${
                studioTheme.isDark ? "text-[#FFD166]" : "text-[#1B0633]"
              }`}
            >
              {BRAND_CONFIG.headline}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {!introDone && (
              <button
                type="button"
                onClick={skipIntro}
                className="rounded-full border border-[#1B0633]/30 bg-[#FFD166] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1B0633]"
              >
                Skip Intro
              </button>
            )}
            <Link
              href="/shop"
              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                studioTheme.isDark
                  ? "bg-[#FFD166] text-[#1B0633]"
                  : "bg-[#1B0633] text-[#FFD166]"
              }`}
            >
              2D Grid ({products.length})
            </Link>
          </div>
        </div>

        {/* Collection Pills */}
        {!selectedProduct && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {RACK_TABS.map((tab) => {
              const active = activeCollection === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => onCollectionChange(tab.slug)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? "bg-[#1B0633] text-[#FFD166] shadow-sm"
                      : "border border-[#1B0633]/20 bg-[#FFD166]/75 text-[#1B0633] hover:bg-[#FFD166]"
                  }`}
                >
                  {tab.label}
                  {tab.comingSoon && (
                    <span className="ml-1.5 rounded-full bg-[#FF2E93] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-white">
                      Soon
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Coming Soon Overlay for Winter Drops / Go-Fit */}
      {isComingSoon ? (
        <div className="relative z-20 flex h-[60%] items-center justify-center px-6">
          <div className="max-w-md rounded-3xl border border-[#1B0633]/25 bg-[#FFD166] p-8 text-center text-[#1B0633] shadow-xl">
            <Sparkles className="mx-auto h-7 w-7" />
            <h2 className="font-heading mt-3 text-2xl font-black">
              {activeCollection === "winter-drops" ? "Winter Drops" : "Go-Fit Series"} — Coming Soon
            </h2>
            <p className="mt-2 text-sm text-[#1B0633]/80">
              {activeCollection === "winter-drops"
                ? "This seasonal drop is preparing for the rail. Explore our 8 heavyweight Hoodies live now."
                : "Go-Fit Series has no live products yet on seriesclothing.com. Check back soon or explore our live drops."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {activeCollection === "winter-drops" && (
                <button
                  type="button"
                  onClick={() => onCollectionChange("hoodies")}
                  className="rounded-full bg-[#1B0633] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FFD166]"
                >
                  Browse 8 Hoodies
                </button>
              )}
              <button
                type="button"
                onClick={() => onCollectionChange("all")}
                className="rounded-full border border-[#1B0633] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1B0633]"
              >
                Back to Full Rack
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 3D Interactive Rack Canvas (pauses automatically when scrolled past hero) */
        <div
          ref={stageWrapperRef}
          className={`absolute inset-x-0 bottom-0 z-10 touch-pan-y transition-transform duration-75 ${
            selectedProduct ? "top-0" : "top-[198px] sm:top-[136px]"
          }`}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          onWheel={handleStageWheel}
        >
          <Canvas
            dpr={[1, 1.5]}
            frameloop={tabHidden || isOffscreen ? "never" : "always"}
            camera={{ position: [0, 0.34, 6.75], fov: 32, near: 0.1, far: 40 }}
            gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          >
            <CameraRig
              selectedId={selectedProduct?.id ?? null}
              viewportWidth={viewportWidth}
              reducedMotion={reducedMotion}
              pointerParallax={pointerParallaxRef}
            />

            <ChromeRail
              visibleSpan={visibleSpan}
              revealProgress={railReveal}
              hidden={Boolean(selectedProduct)}
              isDarkTheme={studioTheme.isDark}
              reducedMotion={reducedMotion}
              spotlightXRef={spotlightXRef}
            />

            {filteredProducts.map((product, idx) => (
              <GarmentMesh
                key={product.id}
                product={product}
                index={idx}
                baseX={idx * itemSpacing}
                rackOffsetRef={rackOffsetRef}
                dragVelocityRef={velocityRef}
                dropProgressRef={dropProgressRef}
                centerIdx={centerIdx}
                hoveredIndex={hoveredIndex}
                selectedId={selectedProduct?.id ?? null}
                isMobile={viewportWidth < 768}
                reducedMotion={reducedMotion}
                inspectTilt={inspectTilt}
                inspectZoom={inspectZoom}
                showingBack={showingBack}
                visibleLimitX={visibleLimitX}
                onHoverChange={setHoveredIndex}
                onSelect={(p) => {
                  if (!dragRef.current.moved) openProductView(p);
                }}
              />
            ))}
          </Canvas>
        </div>
      )}

      {/* Active Center / Hovered Piece Boutique HUD */}
      {spotlightProduct && !selectedProduct && !isComingSoon && (
        <div
          style={{ opacity: uiOpacity }}
          className="pointer-events-none absolute bottom-20 left-1/2 z-20 flex -translate-x-1/2 justify-center px-4 transition-opacity duration-300"
        >
          <button
            type="button"
            onClick={() => openProductView(spotlightProduct)}
            className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#1B0633]/25 bg-[#FFD166]/95 px-4 py-2 text-left text-[#1B0633] shadow-lg backdrop-blur-sm transition-transform hover:scale-[1.02]"
          >
            <div className="min-w-0">
              <p className="max-w-[200px] truncate text-xs font-extrabold sm:max-w-[280px]">
                {spotlightProduct.name}
              </p>
              <p className="text-[11px] font-semibold opacity-80">
                {spotlightProduct.collections[0]} · ₹{spotlightProduct.price.toLocaleString("en-IN")}
                {spotlightProduct.originalPrice > spotlightProduct.price && (
                  <span className="ml-1.5 line-through opacity-60">
                    ₹{spotlightProduct.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[#1B0633] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FFD166]">
              Inspect
            </span>
          </button>
        </div>
      )}

      {/* Bottom Controls: On-screen Arrows, Hint, Scroll Down */}
      {!selectedProduct && !isComingSoon && (
        <div
          style={{ opacity: uiOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-5 z-20 mx-auto flex max-w-[1440px] items-center justify-between px-4 transition-opacity duration-500 sm:px-10"
        >
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepRack(-1)}
              aria-label="Slide rack left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1B0633]/30 bg-[#FFD166] text-[#1B0633] shadow-md transition-transform hover:scale-105"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => stepRack(1)}
              aria-label="Slide rack right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1B0633]/30 bg-[#FFD166] text-[#1B0633] shadow-md transition-transform hover:scale-105"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="hidden items-center gap-3 rounded-full border border-[#1B0633]/20 bg-[#FFD166]/90 px-4 py-1.5 text-xs font-semibold text-[#1B0633] backdrop-blur-sm md:flex pointer-events-auto">
            <span>
              Piece {Math.max(1, centerIdx + 1)}/{filteredProducts.length}
            </span>
            <input
              type="range"
              aria-label="Scrub through clothing rack"
              min={0}
              max={Math.max(0, filteredProducts.length - 1)}
              value={Math.max(0, centerIdx)}
              onChange={(e) => {
                const idx = Number(e.target.value);
                targetOffsetRef.current = idx * itemSpacing;
                velocityRef.current = 0;
              }}
              className="h-1.5 w-28 cursor-pointer accent-[#1B0633]"
            />
            <span className="opacity-75">Drag or Click</span>
          </div>

          <button
            type="button"
            onClick={onExploreBelow}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#1B0633] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FFD166] shadow-md transition-transform hover:translate-y-0.5"
          >
            <span>Explore Store</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Selected Product Controls (Drag-to-tilt hint on left) */}
      {selectedProduct && (
        <>
          <div className="pointer-events-none absolute bottom-5 left-6 z-20 hidden items-center gap-2 rounded-full border border-current/25 bg-[#FFD166]/90 px-4 py-1.5 text-xs font-semibold text-[#1B0633] lg:flex">
            <RotateCw className="h-3.5 w-3.5" />
            <span>Drag garment to tilt · Scroll to zoom · Esc to return</span>
          </div>

          {/* Right Panel (Desktop) / Bottom Sheet (Mobile) */}
          <div className="absolute inset-x-0 bottom-0 z-30 h-[56vh] overflow-hidden rounded-t-3xl shadow-2xl md:inset-y-4 md:left-auto md:right-6 md:h-auto md:w-[440px] md:rounded-3xl lg:w-[480px]">
            <ProductDetailPanel
              product={selectedProduct}
              isDarkTheme={studioTheme.isDark}
              onClose={() => closeProductView(false)}
              onPrev={
                selectedIdx > 0
                  ? () => openProductView(filteredProducts[selectedIdx - 1])
                  : undefined
              }
              onNext={
                selectedIdx >= 0 && selectedIdx < filteredProducts.length - 1
                  ? () => openProductView(filteredProducts[selectedIdx + 1])
                  : undefined
              }
              onSelectProduct={(p) => openProductView(p)}
              zoom={inspectZoom}
              onZoomChange={setInspectZoom}
              showingBack={showingBack}
              onToggleBack={() => setShowingBack((b) => !b)}
            />
          </div>
        </>
      )}
    </section>
  );
}
