"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Box } from "lucide-react";
import type { Product } from "@/types/store";
import { useCartStore } from "@/store/useCartStore";

interface ProductCardProps {
  product: Product;
  onInspect?: (product: Product) => void;
}

export default function ProductCard({ product, onInspect }: ProductCardProps) {
  const { addItem, openCart, wishlist, toggleWishlist } = useCartStore();
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [sizePrompt, setSizePrompt] = useState(false);
  const [hoverImgMounted, setHoverImgMounted] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  const cardRef = useRef<HTMLElement>(null);

  const isWishlisted = wishlist.includes(product.id);
  const discountPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 9,
      ry: (x - 0.5) * 11,
      gx: x * 100,
      gy: y * 100,
      hovering: true,
    });
  }

  function handleMouseLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  }

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedSize) {
      setSizePrompt(true);
      setTimeout(() => setSizePrompt(false), 1800);
      return;
    }
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        size: selectedSize,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.images[0]?.local || product.cutoutImage,
        cutoutImage: product.cutoutImage,
      },
      1
    );
    openCart();
  }

  return (
    <article
      ref={cardRef}
      onMouseEnter={() => {
        if (!hoverImgMounted) setHoverImgMounted(true);
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.hovering
          ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
          : "perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: tilt.hovering ? "transform 0.1s ease-out" : "transform 0.4s ease-out",
      }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#1B0633]/15 bg-[#FFE8A3]/90 text-[#1B0633] shadow-sm transition-colors hover:border-[#FF2E93]/45 hover:shadow-xl"
    >
      {/* Subtle 3D Specular Light Sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: tilt.hovering ? 0.35 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(0, 229, 255, 0.35), transparent 55%)`,
        }}
      />

      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#D2F7FF]/45">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0]?.local || product.cutoutImage}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover object-top transition-all duration-500 ${
              product.images[1]?.local
                ? "group-hover:scale-105 group-hover:opacity-0"
                : "group-hover:scale-105"
            }`}
          />
          {hoverImgMounted && product.images[1]?.local && (
            <img
              src={product.images[1].local}
              alt={`${product.name} alternate view`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
          {discountPct > 0 && (
            <span className="rounded-full bg-[#FF2E93] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
              {discountPct}% Off
            </span>
          )}
          {!product.inStock && (
            <span className="rounded-full border border-[#1B0633] bg-[#FF6B57] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1B0633]">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist & 3D Quick View */}
        <div className="absolute right-3 top-3 z-30 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
            className={`flex h-8 w-8 items-center justify-center rounded-full border border-[#1B0633]/25 backdrop-blur-sm transition-colors ${
              isWishlisted
                ? "bg-[#FF2E93] text-white"
                : "bg-[#FFD166]/90 text-[#1B0633] hover:bg-[#FF2E93] hover:text-white"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isWishlisted ? "fill-current" : ""}`} />
          </button>
          {onInspect && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onInspect(product);
              }}
              aria-label={`Inspect ${product.name} in 3D`}
              title="Inspect in 3D"
              className="flex h-8 items-center gap-1 rounded-full border border-[#1B0633]/25 bg-[#FFD166]/95 px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1B0633] backdrop-blur-sm transition-colors hover:bg-[#1B0633] hover:text-[#FFD166]"
            >
              <Box className="h-3 w-3" />
              3D
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#1B0633]/65">
            {product.collections[0] || "Series Essentials"}
          </p>
          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-1 line-clamp-1 text-sm font-extrabold tracking-tight hover:underline">
              {product.name}
            </h3>
          </Link>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-base font-extrabold">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs line-through opacity-60">
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>

        {/* Quick Size Picker + Add */}
        <div className="mt-3 border-t border-[#1B0633]/10 pt-2">
          <div className="flex flex-wrap gap-1">
            {product.sizes.map((sz) => {
              const soldOut = product.soldOutSizes?.includes(sz);
              const active = selectedSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={soldOut || !product.inStock}
                  onClick={() => {
                    setSelectedSize(sz);
                    setSizePrompt(false);
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                    soldOut
                      ? "cursor-not-allowed border border-[#1B0633]/20 line-through opacity-40"
                      : active
                      ? "bg-[#1B0633] text-[#FFD166]"
                      : "border border-[#1B0633]/25 bg-[#D2F7FF]/50 text-[#1B0633] hover:bg-[#1B0633]/15"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleQuickAdd}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1B0633] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FFD166] transition-colors hover:bg-[#7B2CBF] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {!product.inStock
              ? "Sold Out"
              : sizePrompt
              ? "Select Size Above"
              : selectedSize
              ? `Add (${selectedSize})`
              : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
