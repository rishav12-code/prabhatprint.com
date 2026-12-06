import { db } from "@/db";
import { categories, varieties, products, siteSettings } from "@/db/schema";
import { SEED_CATEGORIES } from "./catalog-data";
import { eq, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { sessions, users } from "@/db/schema";

export async function ensureSeeded() {
  try {
    const existing = await db.select({ c: sql<number>`count(*)` }).from(categories);
    const count = Number((existing as any)[0]?.c ?? 0);
    if (count > 0) return { seeded: false, count };
  } catch (e) {
    // tables missing — let drizzle push create them; throw to surface
    throw e;
  }

  // insert seed
  for (const cat of SEED_CATEGORIES) {
    const [c] = await db
      .insert(categories)
      .values({
        slug: cat.slug,
        name: cat.name,
        tagline: cat.tagline,
        description: cat.description,
        image: "",
        moqQty: cat.moqQty,
        moqLabel: cat.moqLabel,
        sort: cat.sort,
        active: true,
      })
      .returning();
    for (const v of cat.varieties) {
      const [vv] = await db
        .insert(varieties)
        .values({ categoryId: c.id, slug: v.slug, name: v.name, description: v.description })
        .returning();
      const plist = cat.products[v.slug] ?? [];
      for (const p of plist) {
        await db.insert(products).values({
          categoryId: c.id,
          varietyId: vv.id,
          slug: p.slug,
          name: p.name,
          description: p.description,
          basePrice: p.basePrice,
          mrp: p.mrp,
          moq: p.moq,
          unitLabel: p.unitLabel,
          colors: p.colors,
          sizes: p.sizes,
          specs: p.specs,
          images: p.slug === "polo-white-pique" ? ["/images/polo-front-cut.png", "/images/polo-back-cut.png"] : [],
          badge: p.badge,
          rating: 48,
          reviewsCount: 120 + Math.floor(Math.random() * 400),
          active: true,
          featured: !!p.featured,
        });
      }
    }
  }

  const defaults: Record<string, unknown> = {
    announcement: "Free design support on every order • Bulk discounts up to 18%",
    heroTitle: "YOUR IDEAS. OUR PRINTS.",
    heroSubtitle: "Customise t-shirts, mugs and calendars with your logo, photo or words.",
    welcomeOffer: "PRABHAT100",
    shippingFreeAbove: 999,
    shippingFlat: 79,
  };
  for (const [k, v] of Object.entries(defaults)) {
    try {
      await db.insert(siteSettings).values({ key: k, value: v }).onConflictDoNothing();
    } catch {}
  }
  return { seeded: true, count: SEED_CATEGORIES.length };
}

export async function getSessionUser() {
  try {
    const h = await headers();
    const store = await cookies();
    const token = h.get("x-pp-token") || store.get("pp_token")?.value;
    if (!token) return null;
    const rows = await db.select().from(sessions).where(eq(sessions.token, token)).limit(1);
    if (!rows[0]) return null;
    if (new Date(rows[0].expiresAt) < new Date()) return null;
    const u = await db.select().from(users).where(eq(users.id, rows[0].userId)).limit(1);
    return u[0] ?? null;
  } catch {
    return null;
  }
}

export function makeOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `PP-${ymd}-${rand}`;
}

export function makeOtp() {
  // demo OTP — in production send via SMS gateway
  return String(Math.floor(1000 + Math.random() * 9000));
}
