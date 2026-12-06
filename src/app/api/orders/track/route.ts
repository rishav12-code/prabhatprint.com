import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, or } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (!q) return NextResponse.json({ items: [] });
  const rows = await db.select().from(orders).where(or(eq(orders.orderNumber, q.toUpperCase()), eq(orders.phone, q.replace(/\D/g, "").slice(-10)))).limit(20);
  return NextResponse.json({ items: rows });
}
