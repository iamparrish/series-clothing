import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";
import { hasWooRestCredentials, wcRestFetch } from "@/lib/server/woocommerce";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`auth:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: `Too many attempts. Please wait ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      action: "login" | "register" | "reset" | "orders";
      email?: string;
      name?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, message: "Enter a valid email address." }, { status: 400 });
    }

    if (!hasWooRestCredentials()) {
      return NextResponse.json({
        ok: false,
        simulated: true,
        requiresBackend: true,
        message:
          "Customer accounts and live order history require WordPress / WooCommerce REST API keys (WC_CONSUMER_KEY & WC_CONSUMER_SECRET) or a WordPress JWT plugin in .env.local. You can still browse and place guest orders on the store.",
      }, { status: 501 });
    }

    if (body.action === "orders") {
      const orders = await wcRestFetch<Array<{ id: number; status: string; total: string; date_created: string }>>(
        `/orders?search=${encodeURIComponent(email)}&per_page=10`
      );
      return NextResponse.json({ ok: true, orders });
    }

    if (body.action === "register") {
      const customers = await wcRestFetch<Array<{ id: number; email: string }>>(
        `/customers?email=${encodeURIComponent(email)}`
      );
      if (customers.length > 0) {
        return NextResponse.json({ ok: false, message: "An account with this email already exists." }, { status: 409 });
      }
      const parts = (body.name || "Series Customer").trim().split(/\s+/);
      const created = await wcRestFetch<{ id: number; email: string; first_name: string }>("/customers", {
        method: "POST",
        body: JSON.stringify({
          email,
          first_name: parts[0],
          last_name: parts.slice(1).join(" ") || "",
        }),
      });
      return NextResponse.json({ ok: true, customer: created });
    }

    return NextResponse.json({
      ok: true,
      message: `Password/login link handling connects to WordPress My Account (${process.env.NEXT_PUBLIC_WC_BASE_URL || "https://seriesclothing.com"}/my-account/).`,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Authentication service unavailable.";
    return NextResponse.json({ ok: false, message: msg }, { status: 500 });
  }
}
