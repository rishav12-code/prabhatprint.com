import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";

// Mock UPI verification — validates format + marks order paid
export async function POST(req: Request) {
  const { orderNumber, upiId, txnId } = await req.json().catch(() => ({}));
  const upi = String(upiId ?? "").trim();
  if (!upi.includes("@") || upi.length < 5) {
    return NextResponse.json({ error: "Enter a valid UPI ID (e.g. name@okhdfc)" }, { status: 400 });
  }
  // simulate gateway latency + verification
  await new Promise((r) => setTimeout(r, 900));
  const paymentId = String(txnId ?? `UPI${Date.now().toString().slice(-8)}`);

  if (orderNumber) {
    const rows = await db.select().from(orders).where(eq(orders.orderNumber, String(orderNumber))).limit(1);
    if (rows[0]) {
      await db.update(orders).set({ paymentStatus: "paid", paymentId, status: rows[0].status === "placed" ? "confirmed" : rows[0].status }).where(eq(orders.id, rows[0].id));
    }
  }
  return NextResponse.json({ ok: true, paymentId, message: "Payment verified ✓" });
}
