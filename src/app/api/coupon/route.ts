import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";
import { hasWooRestCredentials, wcRestFetch } from "@/lib/server/woocommerce";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`coupon:${ip}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { valid: false, message: `Too many attempts. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { code?: string; subtotal?: number };
    const code = (body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);

    if (!code) {
      return NextResponse.json({ valid: false, message: "Enter a promo code." }, { status: 400 });
    }

    // If WooCommerce REST keys are configured, validate directly against WordPress
    if (hasWooRestCredentials()) {
      try {
        const coupons = await wcRestFetch<Array<{ code: string; discount_type: string; amount: string; minimum_amount?: string }>>(
          `/coupons?code=${encodeURIComponent(code)}`
        );
        if (coupons.length > 0) {
          const c = coupons[0];
          const minAmt = Number(c.minimum_amount || 0);
          if (minAmt > 0 && subtotal < minAmt) {
            return NextResponse.json({
              valid: false,
              message: `Minimum order of ₹${minAmt} required for ${code}.`,
            });
          }
          const amount = Number(c.amount || 0);
          const percent = c.discount_type === "percent" ? amount : Math.min(100, Math.round((amount / Math.max(1, subtotal)) * 100));
          return NextResponse.json({
            valid: true,
            code,
            discountPercent: percent,
            source: "woocommerce",
            message: `${code} applied (${c.discount_type === "percent" ? `${amount}% off` : `₹${amount} off`}).`,
          });
        }
      } catch {
        // Fall through to store rule if WC coupon lookup fails
      }
    }

    if (code === "WELCOME10") {
      return NextResponse.json({
        valid: true,
        code: "WELCOME10",
        discountPercent: 10,
        source: hasWooRestCredentials() ? "woocommerce" : "store-rule",
        message: "WELCOME10 applied — 10% off your first order.",
      });
    }

    return NextResponse.json(
      { valid: false, message: `Promo code "${code}" is not valid. Try WELCOME10.` },
      { status: 404 }
    );
  } catch {
    return NextResponse.json({ valid: false, message: "Invalid request." }, { status: 400 });
  }
}
