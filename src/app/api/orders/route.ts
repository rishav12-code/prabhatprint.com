import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { getSessionUser, makeOrderNumber } from "@/lib/server";
import { eq, desc, inArray } from "drizzle-orm";
import { qtyPrice } from "@/lib/catalog-data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const phone = url.searchParams.get("phone")?.replace(/\D/g, "").slice(-10) ?? "";
  const user = await getSessionUser();
  let rows: any[] = [];
  if (user) {
    rows = await db.select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.id)).limit(50);
  } else if (phone) {
    rows = await db.select().from(orders).where(eq(orders.phone, phone)).orderBy(desc(orders.id)).limit(50);
  } else {
    return NextResponse.json({ items: [] });
  }
  return NextResponse.json({ items: rows });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = await req.json().catch(() => ({}));
  const { phone, name, address, items, paymentId, paymentMethod } = body as {
    paymentMethod?: "UPI" | "NB";
    phone: string; name: string; address: Record<string, string>;
    items: Array<{ productId: number; color?: string; size?: string; qty: number; previewText?: string; customizationId?: number | null }>;
    paymentId?: string;
  };
  const clean = String(phone ?? "").replace(/\D/g, "").slice(-10);
  if (clean.length !== 10) return NextResponse.json({ error: "Valid 10-digit phone required" }, { status: 400 });
  if (!items?.length) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });

  const ids = items.map((i) => Number(i.productId));
  const prods = ids.length ? await db.select().from(products).where(inArray(products.id, ids)) : [];
  const pmap = new Map(prods.map((p) => [p.id, p]));

  let subtotal = 0;
  const finalItems: any[] = [];
  for (const it of items) {
    const p: any = pmap.get(Number(it.productId));
    if (!p || !p.active) return NextResponse.json({ error: `Product ${it.productId} not found` }, { status: 400 });
    const qty = Number(it.qty);
    // MOQ enforcement — server side
    if (!Number.isInteger(qty) || qty < p.moq) {
      return NextResponse.json({ error: `"${p.name}" needs minimum ${p.moq} ${p.unitLabel}. You sent ${it.qty}.` }, { status: 400 });
    }
    if (qty > 2000) return NextResponse.json({ error: `Max 2000 per line item` }, { status: 400 });
    if ((it.color && !p.colors.includes(it.color)) || (it.size && !p.sizes.includes(it.size))) return NextResponse.json({ error: `Choose an available colour and size for ${p.name}.` }, { status: 400 });
    const { unit, total } = qtyPrice(p.basePrice, qty, p.moq);
    subtotal += total;
    finalItems.push({
      productId: p.id,
      name: p.name,
      image: "",
      color: it.color ?? p.colors?.[0] ?? "",
      size: it.size ?? p.sizes?.[0] ?? "Standard",
      qty,
      unitPrice: unit,
      total,
      customizationId: it.customizationId ?? null,
      previewText: it.previewText ?? "",
      unitLabel: p.unitLabel,
    });
  }

  const shipping = subtotal >= 999 ? 0 : 79;
  let discount = 0;
  // PRABHAT100: ₹100 off above ₹499
  if ((address as any)?.coupon === "PRABHAT100" && subtotal >= 499) discount = 100;
  const total = Math.max(0, subtotal + shipping - discount);

  const orderNumber = makeOrderNumber();
  const [row] = await db.insert(orders).values({
    orderNumber,
    userId: user?.id ?? null,
    phone: clean,
    name: String(name ?? user?.name ?? ""),
    address: { ...(address ?? {}), paymentMethod: paymentMethod === "NB" ? "NB" : "UPI", discount: String(discount) },
    items: finalItems,
    subtotal,
    shipping,
    total,
    status: "placed",
    paymentStatus: paymentId ? "paid" : "pending",
    paymentId: paymentId ?? "",
  }).returning();

  return NextResponse.json({ ok: true, order: row });
}
