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
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.hovering
          ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
          : "perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: tilt.hovering ? "transform 0.1s ease-out" : "transform 0.4s ease-out",
      }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#432F2E]/15 bg-[#FEEFB8]/80 text-[#432F2E] shadow-sm hover:shadow-xl"
    >
      {/* Subtle 3D Specular Light Sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: tilt.hovering ? 0.35 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(254, 239, 184, 0.7), transparent 55%)`,
        }}
      />

      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#C4DAE8]/45">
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
          {product.images[1]?.local && (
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
            <span className="rounded-full bg-[#432F2E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FEEFB8]">
              {discountPct}% Off
            </span>
          )}
          {!product.inStock && (
            <span className="rounded-full border border-[#432F2E] bg-[#FEEFB8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#432F2E]">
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
            className={`flex h-8 w-8 items-center justify-center rounded-full border border-[#432F2E]/25 backdrop-blur-sm transition-colors ${
              isWishlisted
                ? "bg-[#432F2E] text-[#FEEFB8]"
                : "bg-[#FEEFB8]/90 text-[#432F2E] hover:bg-[#432F2E] hover:text-[#FEEFB8]"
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
              className="flex h-8 items-center gap-1 rounded-full border border-[#432F2E]/25 bg-[#FEEFB8]/95 px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-[#432F2E] backdrop-blur-sm transition-colors hover:bg-[#432F2E] hover:text-[#FEEFB8]"
            >
              <Box className="h-3 w-3" />
              3D
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#432F2E]/65">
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
        <div className="mt-3 border-t border-[#432F2E]/10 pt-2">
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
                      ? "cursor-not-allowed border border-[#432F2E]/20 line-through opacity-40"
                      : active
                      ? "bg-[#432F2E] text-[#FEEFB8]"
                      : "border border-[#432F2E]/25 bg-[#C4DAE8]/50 text-[#432F2E] hover:bg-[#432F2E]/15"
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
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#432F2E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FEEFB8] transition-colors hover:bg-[#5C4443] disabled:cursor-not-allowed disabled:opacity-50"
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
