import { NextResponse } from "next/server";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { isAdmin, ADMIN_UNAUTHORIZED } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
import { bumpCatalogVersion } from "../../catalog/route";
const PUBLIC_KEYS = new Set(["announcement", "heroTitle", "heroSubtitle", "welcomeOffer", "shippingFreeAbove", "shippingFlat", "shopName", "shopAddress", "shopPhone", "shopEmail", "gstin"]);

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json(ADMIN_UNAUTHORIZED, { status: 401 });
  try {
    const rows = await db.select().from(siteSettings);
    return NextResponse.json({ settings: Object.fromEntries(rows.filter(r => PUBLIC_KEYS.has(r.key)).map(r => [r.key, r.value])) });
  } catch { return NextResponse.json({ error: "Settings couldn't be loaded. Please refresh." }, { status: 500 }); }
}
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json(ADMIN_UNAUTHORIZED, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid settings." }, { status: 400 });
  const rows: { key: string; value: string | number }[] = [];
  for (const [key, value] of Object.entries(body)) {
    if (!PUBLIC_KEYS.has(key)) continue;
    if (key.startsWith("shipping")) {
      if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return NextResponse.json({ error: "Shipping values must be non-negative whole numbers." }, { status: 400 });
      rows.push({ key, value });
    } else {
      if (typeof value !== "string" || value.length > 2500) return NextResponse.json({ error: `Invalid ${key}.` }, { status: 400 });
      rows.push({ key, value: value.trim() });
    }
  }
  if (!rows.length) return NextResponse.json({ error: "No changes to publish." }, { status: 400 });
  await db.transaction(async tx => {
    for (const row of rows) await tx.insert(siteSettings).values(row).onConflictDoUpdate({ target: siteSettings.key, set: { value: row.value, updatedAt: new Date() } });
  });
  bumpCatalogVersion();
  return NextResponse.json({ ok: true });
}
