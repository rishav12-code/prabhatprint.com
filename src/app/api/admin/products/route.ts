import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, categories, varieties } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ensureSeeded } from "@/lib/server";
import { isAdmin, ADMIN_UNAUTHORIZED } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
import { bumpCatalogVersion } from "../../catalog/route";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json(ADMIN_UNAUTHORIZED, { status: 401 });
  try {
    await ensureSeeded();
    const [items, cats, vars] = await Promise.all([db.select().from(products).orderBy(desc(products.id)), db.select().from(categories), db.select().from(varieties)]);
    return NextResponse.json({ items, categories: cats, varieties: vars });
  } catch { return NextResponse.json({ error: "Couldn't load the catalogue. Please refresh." }, { status: 500 }); }
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json(ADMIN_UNAUTHORIZED, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || !Number.isInteger(Number(body.id))) return NextResponse.json({ error: "A valid product ID is required." }, { status: 400 });
  const current = (await db.select().from(products).where(eq(products.id, Number(body.id))).limit(1))[0];
  if (!current) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const patch: Partial<typeof products.$inferInsert> = {};
  const fail = (error: string) => NextResponse.json({ error }, { status: 400 });
  for (const key of ["basePrice", "mrp", "moq"] as const) {
    if (body[key] === undefined) continue;
    const n = Number(body[key]);
    if (!Number.isInteger(n) || n < 1 || n > (key === "moq" ? 2000 : 10000000)) return fail(`${key === "moq" ? "MOQ" : "Price"} must be a positive whole number.`);
    patch[key] = n;
  }
  if ((patch.mrp ?? current.mrp) < (patch.basePrice ?? current.basePrice)) return fail("MRP cannot be lower than the selling price.");
  const cat = (await db.select().from(categories).where(eq(categories.id, current.categoryId)).limit(1))[0];
  if (patch.moq !== undefined && patch.moq < (cat?.moqQty ?? 1)) return fail(`Minimum for ${cat?.name ?? "this category"} is ${cat?.moqQty ?? 1}.`);
  for (const key of ["active", "featured"] as const) {
    if (body[key] !== undefined) { if (typeof body[key] !== "boolean") return fail("Invalid visibility value."); patch[key] = body[key]; }
  }
  for (const key of ["name", "description", "badge"] as const) {
    if (body[key] !== undefined) {
      if (typeof body[key] !== "string" || body[key].length > (key === "description" ? 3000 : 180)) return fail(`Invalid ${key}.`);
      if (key === "name" && !body[key].trim()) return fail("Product name cannot be empty.");
      patch[key] = body[key].trim();
    }
  }
  if (!Object.keys(patch).length) return fail("No supported changes were supplied.");
  const [item] = await db.update(products).set(patch).where(eq(products.id, current.id)).returning();
  bumpCatalogVersion();
  return NextResponse.json({ ok: true, item });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json(ADMIN_UNAUTHORIZED, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const cat = (await db.select().from(categories).where(eq(categories.id, Number(body.categoryId) || 0)).limit(1))[0];
  const variety = (await db.select().from(varieties).where(eq(varieties.id, Number(body.varietyId) || 0)).limit(1))[0];
  if (!cat || !variety || variety.categoryId !== cat.id) return NextResponse.json({ error: "Choose a valid category and variety." }, { status: 400 });
  const basePrice = Number(body.basePrice), mrp = Number(body.mrp), moq = Number(body.moq);
  if (!body.name?.trim() || ![basePrice, mrp, moq].every(n => Number.isInteger(n) && n > 0) || mrp < basePrice || moq < cat.moqQty || moq > 2000) return NextResponse.json({ error: "Enter a name, valid prices and a quantity at or above the category minimum." }, { status: 400 });
  const slug = String(body.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60) + "-" + Date.now().toString(36);
  const [item] = await db.insert(products).values({ categoryId: cat.id, varietyId: variety.id, slug, name: String(body.name).trim(), description: String(body.description ?? ""), basePrice, mrp, moq, unitLabel: cat.slug === "visiting-cards" ? "set" : "pcs", colors: body.colors ?? ["#FFFFFF"], sizes: body.sizes ?? ["Standard"], specs: body.specs ?? {}, images: [], badge: String(body.badge ?? ""), active: true, featured: false }).returning();
  bumpCatalogVersion();
  return NextResponse.json({ ok: true, item });
}
