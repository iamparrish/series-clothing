import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

const DATA_FILE = path.join(process.cwd(), ".data", "subscribers.json");

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`newsletter:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: `Too many signup requests. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { email?: string };
    const email = (body.email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, message: "Please enter a valid email address." }, { status: 400 });
    }

    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    let list: Array<{ email: string; createdAt: string }> = [];
    if (fs.existsSync(DATA_FILE)) {
      try {
        list = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
      } catch {
        list = [];
      }
    }

    const already = list.some((s) => s.email === email);
    if (!already) {
      list.push({ email, createdAt: new Date().toISOString() });
      fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
    }

    return NextResponse.json({
      ok: true,
      alreadySubscribed: already,
      simulatedWordPressSync: true,
      message: already
        ? "You are already on the Series Community early-access list. Use WELCOME10 for 10% off."
        : "Welcome to the Series Community! Saved locally — connect your WordPress/email provider webhook to sync subscribers automatically. Use code WELCOME10 for 10% off.",
    });
  } catch {
    return NextResponse.json({ ok: false, message: "Could not save signup." }, { status: 500 });
  }
}
