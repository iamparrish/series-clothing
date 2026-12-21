import { CATALOG_PRODUCTS } from "@/data/catalog";
import type { CartItem } from "@/types/store";

const WC_BASE = process.env.NEXT_PUBLIC_WC_BASE_URL || "https://seriesclothing.com";
const WC_KEY = process.env.WC_CONSUMER_KEY || "";
const WC_SECRET = process.env.WC_CONSUMER_SECRET || "";

export function hasWooRestCredentials(): boolean {
  return Boolean(WC_KEY && WC_SECRET);
}

export function hasRazorpayCredentials(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

function getAuthHeader(): string {
  const token = Buffer.from(`${WC_KEY}:${WC_SECRET}`).toString("base64");
  return `Basic ${token}`;
}

export async function wcRestFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (!hasWooRestCredentials()) {
    throw new Error("WooCommerce REST credentials are not configured.");
  }
  const url = `${WC_BASE}/wp-json/wc/v3${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: getAuthHeader(),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`WooCommerce API ${res.status}: ${body.slice(0, 240)}`);
  }
  return (await res.json()) as T;
}

export function computeServerTotals(
  items: CartItem[],
  couponCode?: string | null
): {
  validItems: CartItem[];
  subtotal: number;
  discount: number;
  discountPercent: number;
  appliedCoupon: string | null;
  shipping: number;
  total: number;
  errors: string[];
} {
  const errors: string[] = [];
  const validItems: CartItem[] = [];

  for (const item of items) {
    const catalogProduct = CATALOG_PRODUCTS.find((p) => p.id === item.productId);
    if (!catalogProduct) {
      errors.push(`Product "${item.name}" was not found in the catalogue.`);
      continue;
    }
    if (!catalogProduct.inStock) {
      errors.push(`"${catalogProduct.name}" is currently sold out.`);
      continue;
    }
    if (!item.size || !catalogProduct.sizes.includes(item.size)) {
      errors.push(`Please choose an available size for "${catalogProduct.name}".`);
      continue;
    }
    const qty = Math.max(1, Math.min(10, Math.floor(Number(item.quantity) || 1)));
    validItems.push({
      ...item,
      name: catalogProduct.name,
      price: catalogProduct.price,
      originalPrice: catalogProduct.originalPrice,
      quantity: qty,
    });
  }

  const subtotal = validItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const normalizedCode = (couponCode || "").trim().toUpperCase();
  let discountPercent = 0;
  let appliedCoupon: string | null = null;

  if (normalizedCode === "WELCOME10" && subtotal > 0) {
    discountPercent = 10;
    appliedCoupon = "WELCOME10";
  }

  const discount = Math.round((subtotal * discountPercent) / 100);
  const flatShipping = Number(process.env.NEXT_PUBLIC_SHIPPING_FEE_INR || 0);
  const freeMin = Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_MIN_INR || 0);
  const shipping =
    subtotal === 0 ? 0 : freeMin > 0 && subtotal - discount >= freeMin ? 0 : flatShipping;
  const total = Math.max(0, subtotal - discount + shipping);

  return {
    validItems,
    subtotal,
    discount,
    discountPercent,
    appliedCoupon,
    shipping,
    total,
    errors,
  };
}
