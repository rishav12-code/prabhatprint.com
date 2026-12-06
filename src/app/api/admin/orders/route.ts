import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { isAdmin, ADMIN_UNAUTHORIZED } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json(ADMIN_UNAUTHORIZED, { status: 401 });
  try { return NextResponse.json({ items: await db.select().from(orders).orderBy(desc(orders.id)).limit(500) }); }
  catch { return NextResponse.json({ error: "Couldn't load orders. Please refresh." }, { status: 500 }); }
}
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json(ADMIN_UNAUTHORIZED, { status: 401 });
  const { id, status, paymentStatus } = await req.json().catch(() => ({}));
  if (!Number.isInteger(Number(id)) || (!status && !paymentStatus)) return NextResponse.json({ error: "Select an order and a valid status." }, { status: 400 });
  const patch: Partial<typeof orders.$inferInsert> = { updatedAt: new Date() };
  if (status) {
    if (!["placed", "confirmed", "printing", "shipped", "delivered", "cancelled"].includes(status)) return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    patch.status = status;
  }
  if (paymentStatus) {
    if (!["pending", "paid", "failed", "refunded"].includes(paymentStatus)) return NextResponse.json({ error: "Invalid payment status." }, { status: 400 });
    patch.paymentStatus = paymentStatus;
  }
  const [order] = await db.update(orders).set(patch).where(eq(orders.id, Number(id))).returning();
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ ok: true, order });
}
