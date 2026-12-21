import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

const PINCODE_ZONES: Record<string, { region: string; days: string }> = {
  "1": { region: "Delhi NCR / North India", days: "3–5 business days" },
  "2": { region: "Uttar Pradesh / Uttarakhand", days: "3–5 business days" },
  "3": { region: "Rajasthan / Gujarat", days: "3–5 business days" },
  "4": { region: "Maharashtra / MP / Goa", days: "2–4 business days" },
  "5": { region: "Telangana / Andhra / Karnataka", days: "3–5 business days" },
  "6": { region: "Tamil Nadu / Kerala", days: "4–6 business days" },
  "7": { region: "West Bengal / Odisha / East", days: "4–6 business days" },
  "8": { region: "Bihar / Jharkhand", days: "4–6 business days" },
};

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`pincode:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { serviceable: false, message: "Too many pincode checks. Please wait a moment." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const pin = (searchParams.get("pincode") || "").trim();

  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return NextResponse.json(
      {
        serviceable: false,
        simulated: true,
        message: "Enter a valid 6-digit Indian pincode (for example 400001 or 110001).",
      },
      { status: 400 }
    );
  }

  const zone = PINCODE_ZONES[pin[0]] || { region: "India", days: "4–7 business days" };
  return NextResponse.json({
    serviceable: true,
    simulated: true,
    pincode: pin,
    region: zone.region,
    estimatedDelivery: zone.days,
    codAvailable: process.env.NEXT_PUBLIC_ENABLE_COD !== "false",
    message: `Estimated delivery to ${pin} (${zone.region}) in ${zone.days}. (Estimated — connect courier API for live slot lookup.)`,
  });
}
