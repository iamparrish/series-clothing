"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Zap,
  Heart,
  Truck,
  RefreshCw,
  ShieldCheck,
  Award,
  Ruler,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Check,
} from "lucide-react";
import type { Product } from "@/types/store";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { useCartStore } from "@/store/useCartStore";
import { trackStoreEvent } from "@/lib/analytics";

interface ProductDetailPanelProps {
  product: Product;
  isDarkTheme?: boolean;
  onClose?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSelectProduct?: (product: Product) => void;
  zoom?: number;
  onZoomChange?: (z: number) => void;
  showingBack?: boolean;
  onToggleBack?: () => void;
}

export default function ProductDetailPanel({
  product,
  isDarkTheme = false,
  onClose,
  onPrev,
  onNext,
  onSelectProduct,
  zoom = 1,
  onZoomChange,
  showingBack = false,
  onToggleBack,
}: ProductDetailPanelProps) {
  const router = useRouter();
  const { addItem, openCart, wishlist, toggleWishlist } = useCartStore();

  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColour, setSelectedColour] = useState<string>(product.colours[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const [pincode, setPincode] = useState("");
  const [pinStatus, setPinStatus] = useState<{
    loading: boolean;
    message?: string;
    ok?: boolean;
  }>({ loading: false });

  const [addedFeedback, setAddedFeedback] = useState(false);

  const isWishlisted = wishlist.includes(product.id);

  const related = useMemo(() => {
    const primaryCol = product.collectionSlugs[0];
    return CATALOG_PRODUCTS.filter(
      (p) => p.id !== product.id && p.collectionSlugs.includes(primaryCol)
    ).slice(0, 4);
  }, [product]);

  function findVariationId(): number | undefined {
    const match = product.variations.find((v) => {
      const sMatch = v.attributes.size === selectedSize;
      const cMatch = !selectedColour || (v.attributes.colour || v.attributes.colours) === selectedColour;
      return sMatch && cMatch;
    });
    return match?.id;
  }

  function handleAddToCart() {
    if (!selectedSize || !product.inStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        size: selectedSize,
        colour: selectedColour || undefined,
        variationId: findVariationId(),
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.images[0]?.local || product.cutoutImage,
        cutoutImage: product.cutoutImage,
      },
      quantity
    );
    trackStoreEvent("add_to_cart", {
      currency: "INR",
      value: product.price * quantity,
      items: [{ item_id: product.id, item_name: product.name, item_variant: selectedSize, quantity }],
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
    openCart();
  }

  function handleBuyNow() {
    if (!selectedSize || !product.inStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        size: selectedSize,
        colour: selectedColour || undefined,
        variationId: findVariationId(),
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.images[0]?.local || product.cutoutImage,
        cutoutImage: product.cutoutImage,
      },
      quantity
    );
    router.push("/checkout");
  }

  async function handleCheckPincode(e: React.FormEvent) {
    e.preventDefault();
    setPinStatus({ loading: true });
    try {
      const res = await fetch(`/api/pincode?pincode=${encodeURIComponent(pincode.trim())}`);
      const data = await res.json();
      setPinStatus({
        loading: false,
        ok: Boolean(data.serviceable),
        message: data.message,
      });
    } catch {
      setPinStatus({
        loading: false,
        ok: false,
        message: "Could not check pincode right now.",
      });
    }
  }

  // Strictly compliant palette tokens
  const surfaceClass = isDarkTheme
    ? "bg-[#432F2E] text-[#FEEFB8] border-[#FEEFB8]/20"
    : "bg-[#FEEFB8] text-[#432F2E] border-[#432F2E]/20";
  const mutedText = isDarkTheme ? "text-[#FEEFB8]/75" : "text-[#432F2E]/75";
  const pillBorder = isDarkTheme ? "border-[#FEEFB8]/30" : "border-[#432F2E]/25";
  const primaryBtn = isDarkTheme
    ? "bg-[#FEEFB8] text-[#432F2E] hover:bg-[#F3DF99]"
    : "bg-[#432F2E] text-[#FEEFB8] hover:bg-[#5C4443]";
  const secondaryBtn = isDarkTheme
    ? "border border-[#FEEFB8] text-[#FEEFB8] hover:bg-[#FEEFB8]/10"
    : "border border-[#432F2E] text-[#432F2E] hover:bg-[#432F2E]/10";

  return (
    <div
      data-surface={isDarkTheme ? "dark" : "light"}
      className={`flex h-full flex-col overflow-hidden border ${surfaceClass}`}
    >
      {/* Top Bar: Prev/Next & Close */}
      <div className={`flex items-center justify-between border-b px-5 py-3.5 ${pillBorder}`}>
        <div className="flex items-center gap-2">
          {onPrev && (
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous product"
              className={`rounded-full border p-1.5 transition-colors ${pillBorder}`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              aria-label="Next product"
              className={`rounded-full border p-1.5 transition-colors ${pillBorder}`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
          <span className={`ml-1 text-[11px] font-bold uppercase tracking-widest ${mutedText}`}>
            {product.collections.join(" · ")}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onZoomChange && (
            <>
              <button
                type="button"
                onClick={() => onZoomChange(Math.max(0.85, zoom - 0.15))}
                aria-label="Zoom out garment"
                className={`rounded-full border p-1.5 ${pillBorder}`}
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onZoomChange(Math.min(1.45, zoom + 0.15))}
                aria-label="Zoom in garment"
                className={`rounded-full border p-1.5 ${pillBorder}`}
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          {product.hasRealBackView && onToggleBack && (
            <button
              type="button"
              onClick={onToggleBack}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${pillBorder}`}
            >
              <RotateCw className="h-3 w-3" />
              {showingBack ? "Front" : "Back"}
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
            className={`rounded-full border p-1.5 ${pillBorder}`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Return garment to rack"
              className={`rounded-full border p-1.5 ${pillBorder}`}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        <div>
          <h2 className="font-heading text-2xl font-black leading-tight sm:text-3xl">
            {product.name}
          </h2>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-extrabold">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.originalPrice > product.price && (
              <span className={`text-base line-through ${mutedText}`}>
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
            )}
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${pillBorder}`}
            >
              {product.inStock ? "In Stock" : "Sold Out"}
            </span>
          </div>
        </div>

        {/* Original Photo Gallery Strip */}
        <div>
          <p className={`mb-2 text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
            Studio Gallery ({product.images.length} photos)
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {product.images.map((img, i) => (
              <button
                key={img.local}
                type="button"
                onClick={() => setActivePhotoIdx(i)}
                className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                  activePhotoIdx === i
                    ? isDarkTheme
                      ? "border-[#FEEFB8]"
                      : "border-[#432F2E]"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={img.local} alt={img.alt} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          {product.images[activePhotoIdx] && (
            <div className="mt-2.5 overflow-hidden rounded-2xl border border-current/15">
              <img
                src={product.images[activePhotoIdx].local}
                alt={product.images[activePhotoIdx].alt}
                className="max-h-72 w-full object-cover object-top"
              />
            </div>
          )}
        </div>

        {/* Colour Selector (only when multiple colours exist) */}
        {product.colours.length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider">
              Colour: <span className={mutedText}>{selectedColour}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.colours.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColour(c)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                    selectedColour === c ? primaryBtn : pillBorder
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Size Selector + Size Guide */}
        <div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider">
              Select Size{" "}
              {!selectedSize && <span className={`font-normal normal-case ${mutedText}`}>(Required)</span>}
            </p>
            <button
              type="button"
              onClick={() => setShowSizeGuide((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold underline"
            >
              <Ruler className="h-3.5 w-3.5" />
              Size Guide
            </button>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {product.sizes.map((sz) => {
              const soldOut = product.soldOutSizes?.includes(sz);
              const active = selectedSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={soldOut || !product.inStock}
                  onClick={() => setSelectedSize(sz)}
                  className={`min-w-12 rounded-full border px-4 py-2 text-xs font-extrabold transition-colors ${
                    soldOut
                      ? "cursor-not-allowed line-through opacity-40"
                      : active
                      ? primaryBtn
                      : `${pillBorder} hover:opacity-80`
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>

          {showSizeGuide && (
            <div className={`mt-3 rounded-2xl border p-3.5 text-xs ${pillBorder}`}>
              <p className="font-bold uppercase tracking-wider">Size Guide</p>
              <p className={`mt-1 leading-relaxed ${mutedText}`}>
                Available sizes for this garment: <strong>{product.sizes.join(", ")}</strong>.
                Official garment measurements (chest, length, shoulder in inches) are pending from
                SERIES and will be displayed here once supplied—no estimated measurements are shown.
              </p>
            </div>
          )}
        </div>

        {/* Quantity + Sticky Action Buttons */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider">Qty</span>
            <div className={`inline-flex items-center rounded-full border ${pillBorder}`}>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-1.5 text-sm font-bold"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="min-w-6 text-center text-xs font-extrabold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="px-3.5 py-1.5 text-sm font-bold"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={!selectedSize || !product.inStock}
              onClick={handleAddToCart}
              className={`flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-extrabold uppercase tracking-wider transition-all disabled:cursor-not-allowed disabled:opacity-50 ${primaryBtn}`}
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" /> Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  {!product.inStock
                    ? "Sold Out"
                    : !selectedSize
                    ? "Choose Size to Add"
                    : "Add to Cart"}
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!selectedSize || !product.inStock}
              onClick={handleBuyNow}
              className={`flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-extrabold uppercase tracking-wider transition-all disabled:cursor-not-allowed disabled:opacity-50 ${secondaryBtn}`}
            >
              <Zap className="h-4 w-4" />
              Buy Now
            </button>
          </div>
        </div>

        {/* Pincode Delivery Check */}
        <form onSubmit={handleCheckPincode} className={`rounded-2xl border p-3.5 ${pillBorder}`}>
          <label htmlFor={`pin-${product.id}`} className="block text-xs font-bold uppercase tracking-wider">
            Delivery Check
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id={`pin-${product.id}`}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 6-digit pincode"
              className={`h-9 flex-1 rounded-full border bg-transparent px-3.5 text-xs font-semibold focus:outline-none ${pillBorder}`}
            />
            <button
              type="submit"
              disabled={pinStatus.loading}
              className={`h-9 rounded-full px-4 text-xs font-bold uppercase tracking-wider ${primaryBtn}`}
            >
              {pinStatus.loading ? "..." : "Check"}
            </button>
          </div>
          {pinStatus.message && (
            <p className={`mt-2 text-xs ${mutedText}`}>{pinStatus.message}</p>
          )}
        </form>

        {/* Value Notes */}
        <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
          <div className={`flex items-center gap-2 rounded-xl border p-2.5 ${pillBorder}`}>
            <Truck className="h-4 w-4 shrink-0" />
            <span>Fast Shipping across India</span>
          </div>
          <div className={`flex items-center gap-2 rounded-xl border p-2.5 ${pillBorder}`}>
            <RefreshCw className="h-4 w-4 shrink-0" />
            <span>Easy Exchange</span>
          </div>
          <div className={`flex items-center gap-2 rounded-xl border p-2.5 ${pillBorder}`}>
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Secure Payment</span>
          </div>
          <div className={`flex items-center gap-2 rounded-xl border p-2.5 ${pillBorder}`}>
            <Award className="h-4 w-4 shrink-0" />
            <span>Premium Quality</span>
          </div>
        </div>

        {/* Description & Real WooCommerce Details */}
        <div className={`space-y-3 border-t pt-4 ${pillBorder}`}>
          <p className={`text-sm leading-relaxed ${mutedText}`}>{product.summary}</p>
          {product.details.length > 0 && (
            <dl className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
              {product.details.map((d) => (
                <div key={d.label} className={`rounded-xl border px-3 py-2 ${pillBorder}`}>
                  <dt className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                    {d.label}
                  </dt>
                  <dd className="mt-0.5 font-semibold">{d.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Shareable Link */}
        <div className={`border-t pt-3 text-xs ${pillBorder}`}>
          <Link href={`/products/${product.slug}`} className="font-bold underline">
            Open full product page (/products/{product.slug}) →
          </Link>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className={`border-t pt-4 ${pillBorder}`}>
            <p className="mb-3 text-xs font-bold uppercase tracking-wider">
              More from {product.collections[0]}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() =>
                    onSelectProduct ? onSelectProduct(rel) : router.push(`/products/${rel.slug}`)
                  }
                  className={`flex items-center gap-2.5 rounded-xl border p-2 text-left transition-opacity hover:opacity-85 ${pillBorder}`}
                >
                  <img
                    src={rel.images[0]?.local || rel.cutoutImage}
                    alt={rel.name}
                    className="h-14 w-12 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{rel.name}</p>
                    <p className="text-xs font-extrabold">₹{rel.price.toLocaleString("en-IN")}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
