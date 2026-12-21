import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { hasRazorpayCredentials, hasWooRestCredentials, wcRestFetch } from "@/lib/server/woocommerce";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      orderNumber?: string;
      wcOrderId?: number;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      testOutcome?: "success" | "failed" | "cancelled";
    };

    // Real Razorpay cryptographic verification when keys are configured
    if (hasRazorpayCredentials() && body.razorpay_order_id && body.razorpay_payment_id) {
      const secret = process.env.RAZORPAY_KEY_SECRET!;
      const expected = crypto
        .createHmac("sha256", secret)
        .update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`)
        .digest("hex");

      if (expected !== body.razorpay_signature) {
        return NextResponse.json(
          { verified: false, status: "failed", message: "Payment signature verification failed." },
          { status: 400 }
        );
      }

      if (hasWooRestCredentials() && body.wcOrderId) {
        await wcRestFetch(`/orders/${body.wcOrderId}`, {
          method: "PUT",
          body: JSON.stringify({
            set_paid: true,
            status: "processing",
            transaction_id: body.razorpay_payment_id,
          }),
        });
      }

      return NextResponse.json({
        verified: true,
        mode: hasWooRestCredentials() ? "woocommerce-live" : "razorpay-verified",
        status: "confirmed",
        orderNumber: body.orderNumber,
        paymentId: body.razorpay_payment_id,
      });
    }

    // Clearly labelled Test Mode verification (no real money charged)
    if (body.testOutcome === "failed") {
      return NextResponse.json(
        {
          verified: false,
          mode: "test-mode",
          status: "failed",
          message: "Test payment declined. Your cart has been preserved so you can retry.",
        },
        { status: 402 }
      );
    }

    if (body.testOutcome === "cancelled") {
      return NextResponse.json(
        {
          verified: false,
          mode: "test-mode",
          status: "cancelled",
          message: "Payment window closed before completion. No order was placed.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      verified: true,
      mode: "test-mode",
      status: "confirmed",
      orderNumber: body.orderNumber,
      paymentId: `test_pay_${Date.now()}`,
      message: "Test mode order recorded (connect Razorpay & WooCommerce keys in .env.local for live processing).",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Payment verification error.";
    return NextResponse.json({ verified: false, status: "failed", message: msg }, { status: 500 });
  }
}
