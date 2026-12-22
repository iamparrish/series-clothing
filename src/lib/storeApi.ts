import type { CartItem, OrderRecord, Product } from "@/types/store";
import { CATALOG_PRODUCTS } from "@/data/catalog";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

export async function fetchStoreProducts(): Promise<Product[]> {
  if (!API_BASE) return CATALOG_PRODUCTS;
  try {
    const res = await fetch(`${API_BASE}/api/products`);
    if (!res.ok) return CATALOG_PRODUCTS;
    const data = await res.json();
    return Array.isArray(data.products) && data.products.length > 0
      ? data.products
      : CATALOG_PRODUCTS;
  } catch {
    return CATALOG_PRODUCTS;
  }
}

export async function validateStoreCoupon(
  codeInput: string,
  subtotal: number
): Promise<{ valid: boolean; code?: string; discountPercent: number; message: string }> {
  const code = codeInput.trim().toUpperCase();
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/coupon`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      return await res.json();
    } catch {
      return { valid: false, discountPercent: 0, message: "Could not verify coupon right now." };
    }
  }

  if (code === "WELCOME10") {
    return {
      valid: true,
      code: "WELCOME10",
      discountPercent: 10,
      message: "WELCOME10 applied — 10% off your order.",
    };
  }
  return {
    valid: false,
    discountPercent: 0,
    message: "Invalid coupon code. Try WELCOME10 for 10% off.",
  };
}

export async function checkDeliveryPincode(
  pincode: string
): Promise<{ serviceable: boolean; message: string }> {
  const clean = pincode.trim();
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/pincode?pincode=${encodeURIComponent(clean)}`);
      return await res.json();
    } catch {
      return { serviceable: false, message: "Could not check pincode right now." };
    }
  }

  if (!/^[1-9][0-9]{5}$/.test(clean)) {
    return { serviceable: false, message: "Enter a valid 6-digit Indian pincode." };
  }
  const metro = /^[1456]/.test(clean);
  return {
    serviceable: true,
    message: `Delivery available to ${clean} (${metro ? "3–4" : "4–6"} business days · Static preview).`,
  };
}

export async function subscribeCommunity(
  emailInput: string
): Promise<{ ok: boolean; message: string }> {
  const email = emailInput.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Please enter a valid email address." };
  }

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      return { ok: res.ok && Boolean(data.ok), message: data.message };
    } catch {
      return { ok: false, message: "Network error. Please try again." };
    }
  }

  try {
    const key = "series-community-emails";
    const existing = JSON.parse(localStorage.getItem(key) || "[]") as string[];
    if (!existing.includes(email)) {
      localStorage.setItem(key, JSON.stringify([...existing, email]));
    }
  } catch {
    // Ignore storage quota issues
  }
  return {
    ok: true,
    message: "You're on the early-drop list (saved locally; connect a backend API for CRM sync).",
  };
}

export async function submitAccountPortal(payload: {
  action: "login" | "register" | "reset" | "orders";
  email: string;
  name?: string;
}): Promise<{
  ok: boolean;
  message: string;
  orders?: Array<{ id: number; status: string; total: string; date_created: string }>;
}> {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return await res.json();
    } catch {
      return { ok: false, message: "Network error. Please try again." };
    }
  }

  const labelMap = {
    login: "Static GitHub Pages demo: connect a WooCommerce / REST backend for live customer login.",
    register: "Static GitHub Pages demo: connect a backend to register live customer accounts.",
    reset: "Static GitHub Pages demo: password reset requires a live WordPress/WooCommerce server.",
    orders: "Static GitHub Pages demo: 0 live orders found without a connected store backend.",
  };
  return { ok: true, message: labelMap[payload.action], orders: [] };
}

export async function startCheckoutSession(payload: {
  items: CartItem[];
  couponCode: string | null;
  paymentMethod: "razorpay" | "cod";
  customer: OrderRecord["customer"];
}): Promise<{
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  orderNumber?: string;
  wcOrderId?: number;
  mode?: "woocommerce-live" | "test-mode";
  gatewayMode?: "razorpay-live-ready" | "test-mode" | "cod";
  razorpayKeyId?: string;
  razorpayOrderId?: string;
  amountPaise?: number;
  totals?: {
    subtotal: number;
    discount: number;
    appliedCoupon: string | null;
    shipping: number;
    total: number;
  };
}> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return { ok: res.ok, ...data };
  }

  const subtotal = payload.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const appliedCoupon = payload.couponCode?.toUpperCase() === "WELCOME10" ? "WELCOME10" : null;
  const discount = appliedCoupon ? Math.round(subtotal * 0.1) : 0;
  const shipping = Number(process.env.NEXT_PUBLIC_SHIPPING_FEE_INR || 0);
  const total = Math.max(0, subtotal - discount + (payload.items.length > 0 ? shipping : 0));
  const orderNumber = `SER-TEST-${Math.floor(100000 + Math.random() * 900000)}`;

  return {
    ok: true,
    orderNumber,
    mode: "test-mode",
    gatewayMode: payload.paymentMethod === "cod" ? "cod" : "test-mode",
    totals: { subtotal, discount, appliedCoupon, shipping, total },
  };
}

export async function verifyCheckoutSession(payload: {
  orderNumber: string;
  wcOrderId?: number;
  testOutcome?: "success" | "failed" | "cancelled";
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}): Promise<{
  ok: boolean;
  verified: boolean;
  mode: "woocommerce-live" | "test-mode";
  paymentId?: string;
  message: string;
}> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/checkout/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return { ok: res.ok, ...data };
  }

  if (payload.testOutcome === "success") {
    return {
      ok: true,
      verified: true,
      mode: "test-mode",
      paymentId: `pay_test_${Date.now()}`,
      message: "Test-mode payment simulated (connect Razorpay & WooCommerce API backend for live charges).",
    };
  }
  return {
    ok: false,
    verified: false,
    mode: "test-mode",
    message:
      payload.testOutcome === "cancelled"
        ? "Payment cancelled before completion. Your cart has been preserved."
        : "Test payment failed. Your cart items have been restored.",
  };
}
