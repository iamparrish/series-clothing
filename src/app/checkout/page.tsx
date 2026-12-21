"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lock,
  Truck,
  Tag,
  ArrowLeft,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import SearchModal from "@/components/layout/SearchModal";
import type { OrderRecord } from "@/types/store";
import { trackStoreEvent } from "@/lib/analytics";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: () => void) => void;
    };
  }
}

export default function CheckoutPage() {
  const {
    items,
    couponCode,
    couponDiscountPercent,
    setCoupon,
    clearCart,
    restoreItems,
  } = useCartStore();

  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");

  const [promoInput, setPromoInput] = useState(couponCode || "");
  const [promoStatus, setPromoStatus] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Test mode modal & confirmation state
  const [testPayDialog, setTestPayDialog] = useState<{
    orderNumber: string;
    wcOrderId?: number;
    total: number;
  } | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const codEnabled = process.env.NEXT_PUBLIC_ENABLE_COD !== "false";

  useEffect(() => {
    setMounted(true);
    // Load Razorpay Checkout script if key is configured
    if (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && !window.Razorpay) {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.async = true;
      document.body.appendChild(s);
    }
  }, []);

  if (!mounted) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = Math.round((subtotal * couponDiscountPercent) / 100);
  const shippingFee = Number(process.env.NEXT_PUBLIC_SHIPPING_FEE_INR || 0);
  const total = Math.max(0, subtotal - discount + (items.length > 0 ? shippingFee : 0));

  function validateInline(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = "Full name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = "Enter a valid email.";
    if (phone.replace(/\D/g, "").length < 10) errs.phone = "Enter a 10-digit mobile number.";
    if (address.trim().length < 6) errs.address = "Enter complete street address.";
    if (city.trim().length < 2) errs.city = "City is required.";
    if (stateName.trim().length < 2) errs.state = "State is required.";
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) errs.pincode = "Enter a valid 6-digit pincode.";
    return errs;
  }

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const res = await fetch("/api/coupon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal }),
    });
    const data = await res.json();
    if (data.valid) {
      setCoupon(data.code, data.discountPercent, null);
      setPromoStatus(data.message);
    } else {
      setCoupon(null, 0, data.message);
      setPromoStatus(data.message);
    }
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setGeneralError(null);

    const errs = validateInline();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (items.length === 0) {
      setGeneralError("Your bag is empty. Add a garment before checking out.");
      return;
    }

    const cartSnapshot = [...items];
    setSubmitting(true);
    trackStoreEvent("begin_checkout", { currency: "INR", value: total, items: cartSnapshot.length });

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          couponCode,
          paymentMethod,
          customer: { name, email, phone, address, city, state: stateName, pincode },
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setGeneralError(data.error || "Could not start checkout.");
        setSubmitting(false);
        return;
      }

      // Case 1: Cash on Delivery
      if (paymentMethod === "cod") {
        const order: OrderRecord = {
          orderNumber: data.orderNumber,
          wcOrderId: data.wcOrderId,
          mode: data.mode,
          status: "confirmed",
          paymentMethod: "cod",
          items: cartSnapshot,
          subtotal: data.totals.subtotal,
          discount: data.totals.discount,
          couponCode: data.totals.appliedCoupon,
          shipping: data.totals.shipping,
          total: data.totals.total,
          customer: { name, email, phone, address, city, state: stateName, pincode },
          createdAt: new Date().toISOString(),
        };
        setConfirmedOrder(order);
        clearCart();
        setSubmitting(false);
        return;
      }

      // Case 2: Live Razorpay key configured
      if (data.gatewayMode === "razorpay-live-ready" && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: data.razorpayKeyId,
          amount: data.amountPaise,
          currency: "INR",
          name: "SERIES Clothing",
          description: `Order ${data.orderNumber}`,
          order_id: data.razorpayOrderId,
          prefill: { name, email, contact: phone },
          theme: { color: "#432F2E" },
          modal: {
            ondismiss: async () => {
              await fetch("/api/checkout/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderNumber: data.orderNumber, testOutcome: "cancelled" }),
              });
              restoreItems(cartSnapshot);
              setGeneralError("Payment window closed before completion. Your cart has been preserved.");
              setSubmitting(false);
            },
          },
          handler: async (response: Record<string, string>) => {
            const vRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderNumber: data.orderNumber,
                wcOrderId: data.wcOrderId,
                ...response,
              }),
            });
            const vData = await vRes.json();
            if (vRes.ok && vData.verified) {
              setConfirmedOrder({
                orderNumber: data.orderNumber,
                wcOrderId: data.wcOrderId,
                mode: vData.mode,
                status: "confirmed",
                paymentMethod: "razorpay",
                paymentId: vData.paymentId,
                items: cartSnapshot,
                subtotal: data.totals.subtotal,
                discount: data.totals.discount,
                couponCode: data.totals.appliedCoupon,
                shipping: data.totals.shipping,
                total: data.totals.total,
                customer: { name, email, phone, address, city, state: stateName, pincode },
                createdAt: new Date().toISOString(),
              });
              clearCart();
            } else {
              restoreItems(cartSnapshot);
              setGeneralError(vData.message || "Payment verification failed.");
            }
            setSubmitting(false);
          },
        });
        rzp.open();
        return;
      }

      // Case 3: Clearly labelled Test Mode Gateway (until Razorpay keys are pasted in .env.local)
      setTestPayDialog({
        orderNumber: data.orderNumber,
        wcOrderId: data.wcOrderId,
        total: data.totals.total,
      });
      setSubmitting(false);
    } catch {
      setGeneralError("Network error while creating order. Please retry.");
      setSubmitting(false);
    }
  }

  async function resolveTestPayment(outcome: "success" | "failed" | "cancelled") {
    if (!testPayDialog) return;
    const cartSnapshot = [...items];
    const res = await fetch("/api/checkout/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber: testPayDialog.orderNumber,
        wcOrderId: testPayDialog.wcOrderId,
        testOutcome: outcome,
      }),
    });
    const data = await res.json();

    if (outcome === "success" && data.verified) {
      setConfirmedOrder({
        orderNumber: testPayDialog.orderNumber,
        wcOrderId: testPayDialog.wcOrderId,
        mode: "test-mode",
        status: "confirmed",
        paymentMethod: "razorpay",
        paymentId: data.paymentId,
        items: cartSnapshot,
        subtotal,
        discount,
        couponCode: couponCode || undefined,
        shipping: shippingFee,
        total: testPayDialog.total,
        customer: { name, email, phone, address, city, state: stateName, pincode },
        createdAt: new Date().toISOString(),
      });
      clearCart();
      setTestPayDialog(null);
    } else {
      restoreItems(cartSnapshot);
      setGeneralError(data.message);
      setTestPayDialog(null);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-[#C4DAE8] text-[#432F2E]">
        <Navbar />
        <main className="mx-auto max-w-2xl px-4 py-14">
          <div className="rounded-3xl border border-[#432F2E]/25 bg-[#FEEFB8] p-8 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
              <CheckCircle2 className="h-5 w-5" />
              <span>
                {confirmedOrder.mode === "test-mode"
                  ? "Test Mode Order Recorded (Not a Real Charge)"
                  : "Order Confirmed"}
              </span>
            </div>
            <h1 className="font-heading mt-2 text-3xl font-black">
              Thank You, {confirmedOrder.customer.name}
            </h1>
            <p className="mt-2 text-sm">
              Order Number: <strong>{confirmedOrder.orderNumber}</strong>
              {confirmedOrder.wcOrderId ? ` (WooCommerce #${confirmedOrder.wcOrderId})` : ""}
            </p>
            {confirmedOrder.mode === "test-mode" && (
              <div className="mt-4 rounded-2xl border border-[#432F2E]/30 bg-[#C4DAE8]/70 p-3.5 text-xs">
                <strong>Test Mode Notice:</strong> Razorpay and/or WooCommerce API keys are not set
                in <code>.env.local</code> yet, so no live card charge occurred. Add your keys in{" "}
                <code>.env.local</code> when ready to process real orders.
              </div>
            )}

            <div className="mt-6 space-y-2 border-t border-[#432F2E]/15 pt-4 text-sm">
              {confirmedOrder.items.map((item) => (
                <div key={`${item.productId}-${item.size}`} className="flex justify-between">
                  <span>
                    {item.name} ({item.size}) × {item.quantity}
                  </span>
                  <span className="font-bold">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#432F2E]/15 pt-2 text-base font-extrabold">
                <span>Total ({confirmedOrder.paymentMethod.toUpperCase()})</span>
                <span>₹{confirmedOrder.total.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/"
                className="rounded-full bg-[#432F2E] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#FEEFB8]"
              >
                Return to 3D Studio
              </Link>
              <Link
                href="/shop"
                className="rounded-full border border-[#432F2E] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#432F2E]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#C4DAE8] text-[#432F2E]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Shop
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#432F2E]/15 pb-5">
          <div>
            <h1 className="font-heading text-3xl font-black sm:text-4xl">Checkout</h1>
            <p className="text-xs font-semibold opacity-75">
              Guest checkout enabled · Server-verified totals
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#432F2E]/25 bg-[#FEEFB8] px-3.5 py-1.5 text-xs font-bold">
            <AlertTriangle className="h-3.5 w-3.5" />
            {process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
              ? "Razorpay Connected"
              : "Test Mode (Add Razorpay Keys in .env.local for Live)"}
          </div>
        </div>

        {generalError && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-2xl border border-[#432F2E] bg-[#FEEFB8] p-4 text-sm font-bold"
          >
            <XCircle className="h-5 w-5 shrink-0" />
            <span>{generalError}</span>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Form */}
          <form onSubmit={handleSubmitOrder} className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#432F2E]/20 bg-[#FEEFB8] p-6">
              <h2 className="font-heading text-xl font-black">1. Contact & Delivery Details</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs font-bold">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs font-bold">{fieldErrors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-xs font-bold">{fieldErrors.phone}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat, Street, Landmark"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
                  />
                  {fieldErrors.address && (
                    <p className="mt-1 text-xs font-bold">{fieldErrors.address}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
                  />
                  {fieldErrors.city && (
                    <p className="mt-1 text-xs font-bold">{fieldErrors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider">State</label>
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
                  />
                  {fieldErrors.state && (
                    <p className="mt-1 text-xs font-bold">{fieldErrors.state}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider">
                    Pincode
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
                  />
                  {fieldErrors.pincode && (
                    <p className="mt-1 text-xs font-bold">{fieldErrors.pincode}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Choice */}
            <div className="rounded-3xl border border-[#432F2E]/20 bg-[#FEEFB8] p-6">
              <h2 className="font-heading text-xl font-black">2. Payment Method</h2>
              <div className="mt-4 space-y-2.5">
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#432F2E]/25 bg-[#C4DAE8]/50 p-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "razorpay"}
                      onChange={() => setPaymentMethod("razorpay")}
                    />
                    <div>
                      <p className="text-sm font-extrabold">
                        Razorpay (UPI, Cards, NetBanking, Wallets)
                      </p>
                      <p className="text-xs opacity-75">
                        {process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
                          ? "Live server-verified Razorpay Checkout"
                          : "Test Mode simulator until Razorpay keys are supplied"}
                      </p>
                    </div>
                  </div>
                  <Lock className="h-4 w-4" />
                </label>

                {codEnabled && (
                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#432F2E]/25 bg-[#C4DAE8]/50 p-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "cod"}
                        onChange={() => setPaymentMethod("cod")}
                      />
                      <div>
                        <p className="text-sm font-extrabold">Cash on Delivery (COD)</p>
                        <p className="text-xs opacity-75">Pay at your doorstep across India</p>
                      </div>
                    </div>
                    <Truck className="h-4 w-4" />
                  </label>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#432F2E] px-6 py-4 text-xs font-extrabold uppercase tracking-wider text-[#FEEFB8] transition-colors hover:bg-[#5C4443] disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {submitting
                  ? "Processing..."
                  : `Place Order · ₹${total.toLocaleString("en-IN")}`}
              </button>
            </div>
          </form>

          {/* Order Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-[#432F2E]/20 bg-[#FEEFB8] p-6">
              <h2 className="font-heading text-xl font-black">Order Summary</h2>
              {items.length === 0 ? (
                <p className="mt-4 text-sm opacity-80">Your bag is empty.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="flex items-center gap-3 border-b border-[#432F2E]/10 pb-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-12 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-extrabold">{item.name}</p>
                        <p className="text-[11px] opacity-75">
                          Size {item.size} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-extrabold">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={applyCoupon} className="mt-4 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-60" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="WELCOME10"
                    className="h-9 w-full rounded-full border border-[#432F2E]/25 bg-[#C4DAE8]/45 pl-8 pr-3 text-xs font-bold"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 rounded-full bg-[#432F2E] px-4 text-xs font-bold text-[#FEEFB8]"
                >
                  Apply
                </button>
              </form>
              {promoStatus && <p className="mt-1.5 text-xs font-semibold">{promoStatus}</p>}

              <div className="mt-5 space-y-2 border-t border-[#432F2E]/15 pt-4 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between font-bold">
                    <span>Discount ({couponCode})</span>
                    <span>−₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? "Free" : `₹${shippingFee}`}</span>
                </div>
                <div className="flex justify-between border-t border-[#432F2E]/15 pt-2 text-lg font-black">
                  <span>Total</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Clearly Labelled Test Mode Payment Simulation Modal */}
      {testPayDialog && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#432F2E]/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#432F2E]/25 bg-[#FEEFB8] p-6 text-[#432F2E] shadow-2xl">
            <p className="text-[11px] font-bold uppercase tracking-widest opacity-70">
              Test Mode Payment Gateway
            </p>
            <h3 className="font-heading mt-1 text-2xl font-black">
              Razorpay Keys Pending
            </h3>
            <p className="mt-2 text-sm opacity-85">
              Order <strong>{testPayDialog.orderNumber}</strong> for{" "}
              <strong>₹{testPayDialog.total.toLocaleString("en-IN")}</strong> is ready. Test how the
              store handles each payment outcome before adding your live Razorpay keys:
            </p>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => resolveTestPayment("success")}
                className="w-full rounded-full bg-[#432F2E] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#FEEFB8]"
              >
                Simulate Test Payment Success
              </button>
              <button
                type="button"
                onClick={() => resolveTestPayment("failed")}
                className="w-full rounded-full border border-[#432F2E] px-5 py-3 text-xs font-extrabold uppercase tracking-wider"
              >
                Simulate Failed Payment (Restore Cart)
              </button>
              <button
                type="button"
                onClick={() => resolveTestPayment("cancelled")}
                className="w-full rounded-full border border-[#432F2E]/35 px-5 py-2.5 text-xs font-bold uppercase tracking-wider opacity-80"
              >
                Close Window (Cancelled)
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
