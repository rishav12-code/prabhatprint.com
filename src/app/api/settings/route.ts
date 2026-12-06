import { NextResponse } from "next/server";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";

export const dynamic = "force-dynamic";

/** Public storefront settings only — safe for the invoice page and any visitor. */
const PUBLIC_KEYS = new Set([
  "announcement",
  "heroTitle",
  "heroSubtitle",
  "welcomeOffer",
  "shippingFreeAbove",
  "shippingFlat",
  "shopName",
  "shopAddress",
  "shopPhone",
  "shopEmail",
  "gstin",
]);

export async function GET() {
  try {
    const rows = await db.select().from(siteSettings);
    const out: Record<string, unknown> = {};
    rows.forEach((r) => {
      if (PUBLIC_KEYS.has(r.key)) (out as any)[r.key] = r.value;
    });
    return NextResponse.json({ settings: out }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" } });
  } catch {
    return NextResponse.json({ settings: {} });
  }
}
