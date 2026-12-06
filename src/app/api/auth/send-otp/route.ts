import { NextResponse } from "next/server";
import { db } from "@/db";
import { otps } from "@/db/schema";
import { makeOtp } from "@/lib/server";

export async function POST(req: Request) {
  const { phone } = await req.json().catch(() => ({}));
  const clean = String(phone ?? "").replace(/\D/g, "").slice(-10);
  if (clean.length !== 10) return NextResponse.json({ error: "Enter a valid 10-digit mobile number" }, { status: 400 });
  const code = makeOtp();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  await db.insert(otps).values({ phone: clean, code, expiresAt, attempts: 0 });
  // Demo mode: return OTP in response (no SMS gateway). Log for admin.
  console.log(`[OTP] ${clean} => ${code}`);
  return NextResponse.json({ ok: true, demoOtp: code, message: `OTP sent to +91 ${clean} (demo: ${code})` });
}
