import { NextResponse } from "next/server";
import { db } from "@/db";
import { otps, users, sessions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export async function POST(req: Request) {
  const { phone, code, name } = await req.json().catch(() => ({}));
  const clean = String(phone ?? "").replace(/\D/g, "").slice(-10);
  const c = String(code ?? "").replace(/\D/g, "");
  if (clean.length !== 10) return NextResponse.json({ error: "Enter a valid 10-digit mobile number" }, { status: 400 });
  if (c.length !== 4) return NextResponse.json({ error: "OTP must be 4 digits" }, { status: 400 });

  const rows = await db.select().from(otps).where(eq(otps.phone, clean)).orderBy(desc(otps.id)).limit(1);
  const otp = rows[0];
  if (!otp) return NextResponse.json({ error: "No OTP found. Tap Send OTP again." }, { status: 400 });
  if (new Date(otp.expiresAt) < new Date()) return NextResponse.json({ error: "OTP expired. Tap Send OTP again." }, { status: 400 });
  if (otp.attempts >= 5) return NextResponse.json({ error: "Too many attempts. Request a new OTP." }, { status: 429 });
  if (otp.code !== c) {
    await db.update(otps).set({ attempts: otp.attempts + 1 }).where(eq(otps.id, otp.id));
    return NextResponse.json({ error: "Wrong OTP. Please check and retry." }, { status: 400 });
  }
  // burn the OTP so it can't be reused
  await db.update(otps).set({ expiresAt: new Date(0) }).where(eq(otps.id, otp.id));

  const cleanName = String(name ?? "").trim().slice(0, 80);
  let user = (await db.select().from(users).where(eq(users.phone, clean)).limit(1))[0];
  if (!user) {
    user = (await db.insert(users).values({ phone: clean, name: cleanName, verified: true }).returning())[0];
  } else if (cleanName && cleanName !== user.name) {
    await db.update(users).set({ name: cleanName, verified: true }).where(eq(users.id, user.id));
    user = { ...user, name: cleanName };
  }

  const token = randomUUID();
  await db.insert(sessions).values({ token, userId: user.id, expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000) });

  const res = NextResponse.json({ ok: true, token, user: { id: user.id, phone: user.phone, name: user.name } });
  const https = (req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol.replace(":", "")) === "https";
  res.cookies.set("pp_token", token, {
    httpOnly: true,
    sameSite: https ? "none" : "lax",
    secure: https,
    path: "/",
    maxAge: 30 * 24 * 3600,
  });
  return res;
}
