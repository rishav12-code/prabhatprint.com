import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, products, categories, users } from "@/db/schema";
import { desc } from "drizzle-orm";
import { isAdmin, ADMIN_UNAUTHORIZED } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json(ADMIN_UNAUTHORIZED, { status: 401 });
  const [os, ps, cs, us] = await Promise.all([
    db.select().from(orders).orderBy(desc(orders.id)),
    db.select().from(products),
    db.select().from(categories),
    db.select().from(users),
  ]);
  const catOf = new Map(ps.map((p) => [p.id, cs.find((c) => c.id === p.categoryId)?.name ?? "Other"]));
  const valid = os.filter((o) => o.status !== "cancelled");
  const revenue = valid.reduce((a, o) => a + o.total, 0);

  const days: { key: string; d: string; revenue: number; orders: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const dt = new Date(Date.now() - i * 86400000);
    days.push({ key: dt.toISOString().slice(0, 10), d: dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }), revenue: 0, orders: 0 });
  }
  const cat: Record<string, number> = {};
  const prod: Record<string, { name: string; qty: number; revenue: number }> = {};
  const city: Record<string, { city: string; orders: number; revenue: number }> = {};
  const cust: Record<string, { name: string; phone: string; orders: number; spent: number; last: string }> = {};
  for (const o of valid) {
    const k = o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : "";
    const day = days.find((x) => x.key === k);
    if (day) { day.revenue += o.total; day.orders += 1; }
    for (const it of o.items ?? []) {
      const cn = catOf.get(it.productId) ?? "Other";
      cat[cn] = (cat[cn] ?? 0) + it.total;
      const key = String(it.productId);
      prod[key] = prod[key] ?? { name: it.name.replace(" (Custom)", ""), qty: 0, revenue: 0 };
      prod[key].qty += it.qty; prod[key].revenue += it.total;
    }
    const cty = (o.address?.city || "Unknown").trim() || "Unknown";
    city[cty] = city[cty] ?? { city: cty, orders: 0, revenue: 0 };
    city[cty].orders += 1; city[cty].revenue += o.total;
    cust[o.phone] = cust[o.phone] ?? { name: o.name, phone: o.phone, orders: 0, spent: 0, last: String(o.createdAt ?? "") };
    cust[o.phone].orders += 1; cust[o.phone].spent += o.total;
  }
  for (const u of us) cust[u.phone] = cust[u.phone] ?? { name: u.name, phone: u.phone, orders: 0, spent: 0, last: String(u.createdAt ?? "") };

  return NextResponse.json({
    orders: os.length,
    revenue,
    products: ps.length,
    customers: Object.keys(cust).length,
    avgOrder: valid.length ? Math.round(revenue / valid.length) : 0,
    series: days.map(({ d, revenue, orders }) => ({ d, revenue, orders })),
    byCategory: Object.entries(cat).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
    topProducts: Object.values(prod).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    byCity: Object.values(city).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    customerList: Object.values(cust).sort((a, b) => b.spent - a.spent),
    recent: os.slice(0, 6),
  });
}
