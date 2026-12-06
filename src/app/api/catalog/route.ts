import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories, varieties, products, siteSettings } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { ensureSeeded } from "@/lib/server";

export const dynamic = "force-dynamic";

// Short server-side cache: admin edits invalidate it via /api/admin/* (see bumpCatalogVersion).
let memo: { at: number; body: string } | null = null;
let seeded = false;
export function bumpCatalogVersion() { memo = null; }

export async function GET() {
  if (memo && Date.now() - memo.at < 15_000) return new NextResponse(memo.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=15, stale-while-revalidate=60" } });
  try {
    if (!seeded) { await ensureSeeded(); seeded = true; }
  } catch (e: any) {
    return NextResponse.json({ error: "DB not migrated yet. Run drizzle push.", detail: String(e?.message ?? e) }, { status: 500 });
  }
  const cats = await db.select().from(categories).orderBy(asc(categories.sort));
  const vars = await db.select().from(varieties);
  const prods = await db.select().from(products);
  const settingsRows = await db.select().from(siteSettings);

  const PUBLIC_KEYS = new Set(["announcement","heroTitle","heroSubtitle","welcomeOffer","shippingFreeAbove","shippingFlat","shopName","shopAddress","shopPhone","shopEmail","gstin"]);
  const settings: Record<string, unknown> = {};
  settingsRows.forEach((s) => { if (PUBLIC_KEYS.has(s.key)) (settings as any)[s.key] = s.value; });

  const out = cats.filter((c) => c.active).map((c) => {
    const pp = prods.filter((p) => p.categoryId === c.id && p.active);
    const vv = vars.filter((v) => v.categoryId === c.id && pp.some((p) => p.varietyId === v.id));
    return {
      ...c,
      varieties: vv.map((v) => ({
        ...v,
        products: pp.filter((p) => p.varietyId === v.id).map((p) => ({
          ...p,
          categorySlug: c.slug,
          categoryName: c.name,
          varietyName: v.name,
          varietySlug: v.slug,
        })),
      })),
      productCount: pp.length,
      varietyCount: vv.length,
    };
  });

  const flat = prods.filter((p) => p.active && cats.some(c => c.id === p.categoryId && c.active)).map((p) => {
    const c = cats.find((x) => x.id === p.categoryId);
    const v = vars.find((x) => x.id === p.varietyId);
    return {
      ...p,
      categorySlug: c?.slug ?? "",
      categoryName: c?.name ?? "",
      varietyName: v?.name ?? "",
      varietySlug: v?.slug ?? "",
    };
  });

  const body = JSON.stringify({ categories: out, products: flat, settings });
  memo = { at: Date.now(), body };
  return new NextResponse(body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=15, stale-while-revalidate=60" } });
}
