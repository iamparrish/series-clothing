"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem } from "@/types/store";

export interface CartState {
  items: CartItem[];
  wishlist: number[];
  couponCode: string | null;
  couponDiscountPercent: number;
  couponError: string | null;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  flyToCartPulse: number;

  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: number, size: string, colour?: string) => void;
  updateQuantity: (productId: number, size: string, quantity: number, colour?: string) => void;
  clearCart: () => void;
  restoreItems: (items: CartItem[]) => void;

  toggleWishlist: (productId: number) => void;

  setCoupon: (code: string | null, discountPercent?: number, error?: string | null) => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  triggerFlyPulse: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      wishlist: [],
      couponCode: null,
      couponDiscountPercent: 0,
      couponError: null,
      isCartOpen: false,
      isSearchOpen: false,
      flyToCartPulse: 0,

      addItem: (item, quantity = 1) =>
        set((state) => {
          const existingIdx = state.items.findIndex(
            (i) =>
              i.productId === item.productId &&
              i.size === item.size &&
              (i.colour || "") === (item.colour || "")
          );
          const nextItems = [...state.items];
          if (existingIdx >= 0) {
            nextItems[existingIdx] = {
              ...nextItems[existingIdx],
              quantity: Math.min(10, nextItems[existingIdx].quantity + quantity),
            };
          } else {
            nextItems.push({ ...item, quantity });
          }
          return {
            items: nextItems,
            flyToCartPulse: state.flyToCartPulse + 1,
          };
        }),

      removeItem: (productId, size, colour) =>
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(
                i.productId === productId &&
                i.size === size &&
                (i.colour || "") === (colour || "")
              )
          ),
        })),

      updateQuantity: (productId, size, quantity, colour) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (i) =>
                  !(
                    i.productId === productId &&
                    i.size === size &&
                    (i.colour || "") === (colour || "")
                  )
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId &&
              i.size === size &&
              (i.colour || "") === (colour || "")
                ? { ...i, quantity: Math.min(10, quantity) }
                : i
            ),
          };
        }),

      clearCart: () =>
        set({
          items: [],
          couponCode: null,
          couponDiscountPercent: 0,
          couponError: null,
        }),

      restoreItems: (items) => set({ items }),

      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        })),

      setCoupon: (code, discountPercent = 0, error = null) =>
        set({
          couponCode: code,
          couponDiscountPercent: discountPercent,
          couponError: error,
        }),

      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      toggleCart: () => set((s) => ({ isCartOpen: !s.isCartOpen })),
      openSearch: () => set({ isSearchOpen: true }),
      closeSearch: () => set({ isSearchOpen: false }),
      triggerFlyPulse: () => set((s) => ({ flyToCartPulse: s.flyToCartPulse + 1 })),
    }),
    {
      name: "series-clothing-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        wishlist: state.wishlist,
        couponCode: state.couponCode,
        couponDiscountPercent: state.couponDiscountPercent,
      }),
    }
  )
);
