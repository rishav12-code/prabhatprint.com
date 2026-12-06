import { NextResponse } from "next/server";
import { db } from "@/db";
import { customizations, products } from "@/db/schema";
import { getSessionUser } from "@/lib/server";
import { isAdmin } from "@/lib/admin-auth";
import { eq, desc } from "drizzle-orm";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  const admin = await isAdmin();
  if (!user && !admin) return NextResponse.json({ items: [] });
  const items = admin
    ? await db.select().from(customizations).orderBy(desc(customizations.id)).limit(100)
    : await db.select().from(customizations).where(eq(customizations.userId, user!.id)).orderBy(desc(customizations.id)).limit(50);
  return NextResponse.json({ items });
}
export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = await req.json().catch(() => null);
  if (!body || !Number.isInteger(Number(body.productId))) return NextResponse.json({ error: "A valid product is required." }, { status: 400 });
  const p = (await db.select().from(products).where(eq(products.id, Number(body.productId))).limit(1))[0];
  if (!p || !p.active) return NextResponse.json({ error: "This product is no longer available." }, { status: 404 });
  const qty = Number(body.qty);
  if (!Number.isInteger(qty) || qty < p.moq || qty > 2000) return NextResponse.json({ error: `Choose at least ${p.moq} ${p.unitLabel}, up to 2,000.` }, { status: 400 });
  if (!p.colors.includes(body.color) || !p.sizes.includes(body.size)) return NextResponse.json({ error: "Select an available colour and size." }, { status: 400 });
  const image = String(body.imageUrl ?? "");
  if (image && (!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(image) || image.length > 3000000)) return NextResponse.json({ error: "Artwork must be a PNG, JPG or WebP under 3 MB after resizing." }, { status: 400 });
  if (!body.designJson || typeof body.designJson !== "object" || JSON.stringify(body.designJson).length > 8000000) return NextResponse.json({ error: "Please reduce the size of your design." }, { status: 400 });
  const [item] = await db.insert(customizations).values({ userId: user?.id ?? null, productId: p.id, designJson: body.designJson, previewText: String(body.previewText ?? "").slice(0, 100), color: body.color, size: body.size, qty, imageUrl: image }).returning();
  return NextResponse.json({ ok: true, item });
}
