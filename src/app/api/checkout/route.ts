import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";
import {
  computeServerTotals,
  hasRazorpayCredentials,
  hasWooRestCredentials,
  wcRestFetch,
} from "@/lib/server/woocommerce";
import type { CartItem } from "@/types/store";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`checkout:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many checkout requests. Please wait ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      items?: CartItem[];
      couponCode?: string | null;
      paymentMethod?: "razorpay" | "cod";
      customer?: {
        name?: string;
        email?: string;
        phone?: string;
        address?: string;
        city?: string;
        state?: string;
        pincode?: string;
      };
    };

    const customer = body.customer || {};
    const fieldErrors: Record<string, string> = {};

    if (!customer.name || customer.name.trim().length < 2) {
      fieldErrors.name = "Please enter your full name.";
    }
    if (!customer.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      fieldErrors.email = "Enter a valid email address.";
    }
    const cleanPhone = (customer.phone || "").replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      fieldErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }
    if (!customer.address || customer.address.trim().length < 6) {
      fieldErrors.address = "Enter your full street address and landmark.";
    }
    if (!customer.city || customer.city.trim().length < 2) {
      fieldErrors.city = "Enter your city.";
    }
    if (!customer.state || customer.state.trim().length < 2) {
      fieldErrors.state = "Enter your state.";
    }
    if (!customer.pincode || !/^[1-9][0-9]{5}$/.test(customer.pincode.trim())) {
      fieldErrors.pincode = "Enter a valid 6-digit pincode.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json({ error: "Please fix the highlighted fields.", fieldErrors }, { status: 400 });
    }

    const totals = computeServerTotals(body.items || [], body.couponCode);
    if (totals.validItems.length === 0 || totals.errors.length > 0) {
      return NextResponse.json(
        { error: totals.errors[0] || "Your cart is empty." },
        { status: 400 }
      );
    }

    const paymentMethod = body.paymentMethod === "cod" ? "cod" : "razorpay";
    const codEnabled = process.env.NEXT_PUBLIC_ENABLE_COD !== "false";
    if (paymentMethod === "cod" && !codEnabled) {
      return NextResponse.json({ error: "Cash on Delivery is currently disabled." }, { status: 400 });
    }

    const orderNumber = `SRS-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    let wcOrderId: number | undefined;
    let mode: "woocommerce-live" | "test-mode" = "test-mode";

    // Create order in WooCommerce if REST keys are supplied
    if (hasWooRestCredentials()) {
      const nameParts = customer.name!.trim().split(/\s+/);
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(" ") || "-";
      const wcOrder = await wcRestFetch<{ id: number }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          payment_method: paymentMethod,
          payment_method_title: paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay",
          set_paid: false,
          status: paymentMethod === "cod" ? "processing" : "pending",
          billing: {
            first_name: firstName,
            last_name: lastName,
            address_1: customer.address!.trim(),
            city: customer.city!.trim(),
            state: customer.state!.trim(),
            postcode: customer.pincode!.trim(),
            country: "IN",
            email: customer.email!.trim(),
            phone: cleanPhone,
          },
          shipping: {
            first_name: firstName,
            last_name: lastName,
            address_1: customer.address!.trim(),
            city: customer.city!.trim(),
            state: customer.state!.trim(),
            postcode: customer.pincode!.trim(),
            country: "IN",
          },
          line_items: totals.validItems.map((item) => ({
            product_id: item.productId,
            ...(item.variationId ? { variation_id: item.variationId } : {}),
            quantity: item.quantity,
          })),
          coupon_lines: totals.appliedCoupon ? [{ code: totals.appliedCoupon }] : [],
        }),
      });
      wcOrderId = wcOrder.id;
      mode = "woocommerce-live";
    }

    // If Razorpay is selected and server keys are present, create a real Razorpay order
    if (paymentMethod === "razorpay" && hasRazorpayCredentials()) {
      const rzpAuth = Buffer.from(
        `${process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
      ).toString("base64");

      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${rzpAuth}`,
        },
        body: JSON.stringify({
          amount: totals.total * 100, // paise
          currency: "INR",
          receipt: wcOrderId ? `wc_${wcOrderId}` : orderNumber,
          notes: {
            orderNumber,
            wcOrderId: wcOrderId ? String(wcOrderId) : "local-test",
          },
        }),
      });

      if (!rzpRes.ok) {
        const errTxt = await rzpRes.text();
        return NextResponse.json(
          { error: `Payment gateway could not start order (${rzpRes.status}). ${errTxt.slice(0, 140)}` },
          { status: 502 }
        );
      }

      const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };
      return NextResponse.json({
        mode,
        gatewayMode: "razorpay-live-ready",
        requiresPayment: true,
        orderNumber,
        wcOrderId,
        razorpayOrderId: rzpOrder.id,
        razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amountPaise: rzpOrder.amount,
        totals,
      });
    }

    // Test Mode (no Razorpay keys yet, or COD)
    return NextResponse.json({
      mode,
      gatewayMode: paymentMethod === "cod" ? "cod" : "test-mode-simulated",
      requiresPayment: paymentMethod === "razorpay",
      orderNumber,
      wcOrderId,
      totals,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Checkout failed.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
