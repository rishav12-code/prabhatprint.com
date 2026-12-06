import { NextResponse } from "next/server";
import { ADMIN_COOKIE, ADMIN_PASSWORD, adminToken, isAdmin, passwordMatches } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!ADMIN_PASSWORD) return NextResponse.json({ error: "Admin access is not configured. Set ADMIN_PASSWORD on the server." }, { status: 503 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body.password !== "string" || body.password.length > 256 || !passwordMatches(body.password)) {
    await new Promise(r => setTimeout(r, 350));
    return NextResponse.json({ error: "Wrong password. Please try again." }, { status: 401 });
  }
  const token = adminToken();
  const res = NextResponse.json({ ok: true, token });
  const https = (req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol.replace(":", "")) === "https";
  res.cookies.set(ADMIN_COOKIE, token, { httpOnly: true, sameSite: https ? "none" : "lax", secure: https, path: "/", maxAge: 12 * 3600 });
  res.headers.set("Cache-Control", "no-store");
  return res;
}
export async function GET() { return NextResponse.json({ admin: await isAdmin() }, { headers: { "Cache-Control": "no-store" } }); }
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
