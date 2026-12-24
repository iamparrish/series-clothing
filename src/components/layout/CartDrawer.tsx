"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, Minus, Plus, Trash2, Tag, ArrowRight, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { validateStoreCoupon } from "@/lib/storeApi";
import { assetUrl } from "@/lib/assets";

export default function CartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    couponCode,
    couponDiscountPercent,
    couponError,
    setCoupon,
  } = useCartStore();

  const [mounted, setMounted] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCartOpen, closeCart]);

  if (!mounted || !isCartOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = Math.round((subtotal * couponDiscountPercent) / 100);
  const total = Math.max(0, subtotal - discount);

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setApplying(true);
    try {
      const data = await validateStoreCoupon(code, subtotal);
      if (data.valid) {
        setCoupon(data.code || code, data.discountPercent, null);
      } else {
        setCoupon(null, 0, data.message || "Invalid coupon code.");
      }
    } finally {
      setApplying(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1B0633]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={closeCart}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#1B0633]/20 bg-[#D2F7FF] text-[#1B0633] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1B0633]/15 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" />
            <h2 className="font-heading text-lg font-extrabold tracking-wide">
              Your Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="rounded-full border border-[#1B0633]/25 p-1.5 transition-colors hover:bg-[#1B0633] hover:text-[#FFD166]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#1B0633]/20 bg-[#FFD166]">
              <ShoppingBag className="h-7 w-7 text-[#1B0633]" />
            </div>
            <h3 className="font-heading text-xl font-extrabold">Your Bag Is Empty</h3>
            <p className="mt-2 max-w-xs text-sm text-[#1B0633]/80">
              Explore the 3D clothing rack or jump into Shop All to pick your size and add a piece.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={closeCart}
                className="rounded-full bg-[#1B0633] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FFD166]"
              >
                Explore 3D Rack
              </button>
              <Link
                href="/shop"
                onClick={closeCart}
                className="rounded-full border border-[#1B0633] bg-[#FFD166] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1B0633]"
              >
                Shop All
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.colour || ""}`}
                  className="flex gap-3.5 rounded-2xl border border-[#1B0633]/15 bg-[#FFD166]/75 p-3"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-[#1B0633]/15 bg-[#D2F7FF]/60"
                  >
                    <img
                      src={assetUrl(item.image)}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-bold leading-snug hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#1B0633]/75">
                          Size: <span className="font-semibold">{item.size}</span>
                          {item.colour ? ` · ${item.colour}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.size, item.colour)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-full p-1 text-[#1B0633]/70 transition-colors hover:bg-[#1B0633]/10 hover:text-[#1B0633]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#1B0633]/25 bg-[#D2F7FF]/50">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.size, item.quantity - 1, item.colour)
                          }
                          aria-label="Decrease quantity"
                          className="p-1.5 hover:bg-[#1B0633]/10 rounded-l-full"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.size, item.quantity + 1, item.colour)
                          }
                          aria-label="Increase quantity"
                          className="p-1.5 hover:bg-[#1B0633]/10 rounded-r-full"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-bold">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                        {item.originalPrice > item.price && (
                          <span className="ml-1.5 text-xs line-through opacity-60">
                            ₹{(item.originalPrice * item.quantity).toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer / Coupon / Totals */}
            <div className="border-t border-[#1B0633]/15 bg-[#FFD166] p-5">
              <form onSubmit={handleApplyCoupon} className="mb-3 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B0633]/60" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. WELCOME10)"
                    aria-label="Promo code"
                    className="h-9 w-full rounded-full border border-[#1B0633]/25 bg-[#D2F7FF]/40 pl-8 pr-3 text-xs font-semibold text-[#1B0633] placeholder:text-[#1B0633]/55"
                  />
                </div>
                <button
                  type="submit"
                  disabled={applying}
                  className="h-9 rounded-full bg-[#1B0633] px-4 text-xs font-semibold text-[#FFD166] transition-colors hover:bg-[#7B2CBF] disabled:opacity-50"
                >
                  {applying ? "..." : "Apply"}
                </button>
              </form>

              {couponCode && (
                <div className="mb-3 flex items-center justify-between rounded-xl border border-[#1B0633]/20 bg-[#D2F7FF]/50 px-3 py-1.5 text-xs">
                  <span className="font-semibold">
                    Applied: <strong>{couponCode}</strong> ({couponDiscountPercent}% off)
                  </span>
                  <button
                    type="button"
                    onClick={() => setCoupon(null, 0, null)}
                    className="font-bold underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              {couponError && (
                <p className="mb-2 text-xs font-semibold text-[#1B0633]">{couponError}</p>
              )}

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#1B0633]/80">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between font-semibold">
                    <span>Discount ({couponCode})</span>
                    <span>−₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#1B0633]/15 pt-2 text-base font-extrabold">
                  <span>Total</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={closeCart}
                  className="rounded-full border border-[#1B0633] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1B0633] transition-colors hover:bg-[#1B0633]/10"
                >
                  Continue Shopping
                </button>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#1B0633] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#FFD166] transition-colors hover:bg-[#7B2CBF]"
                >
                  Checkout
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
