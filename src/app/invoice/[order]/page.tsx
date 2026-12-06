"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Printer, ArrowLeft, Package, CheckCircle2 } from "lucide-react";
import { LogoLockup } from "@/components/brand";
import { formatINR } from "@/lib/catalog-data";

type Settings = { shopName?: string; shopAddress?: string; shopPhone?: string; shopEmail?: string; gstin?: string };

export default function InvoicePage({ params }: { params: Promise<{ order: string }> }) {
  const { order } = use(params);
  const [o, setO] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [s, setS] = useState<Settings>({});

  useEffect(() => {
    Promise.all([
      fetch(`/api/orders/track?q=${encodeURIComponent(order)}`, { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/settings", { cache: "no-store" }).then((r) => r.json()).catch(() => ({ settings: {} })),
    ]).then(([t, st]) => {
      setO((t.items ?? []).find((x: any) => x.orderNumber === decodeURIComponent(order)) ?? null);
      setS(st.settings ?? {});
    }).finally(() => setLoading(false));
  }, [order]);

  if (loading) return <div className="grid min-h-screen place-items-center bg-[#2b2f36] text-sm font-bold text-white/60">Generating invoice…</div>;
  if (!o) return (
    <div className="grid min-h-screen place-items-center px-5 pt-32 text-center">
      <div><p className="font-display text-3xl">Invoice not found</p><Link href="/track" className="mt-4 inline-block rounded-full bg-black px-6 py-3 text-sm font-black text-white">Track an order</Link></div>
    </div>
  );

  const shopName = s.shopName || "PRABHAT PRINT.IN";
  const shopAddress = s.shopAddress || "Haldwani, Uttarakhand, India";
  const discount = Math.max(0, o.subtotal + o.shipping - o.total);
  const method = o.address?.paymentMethod === "NB" ? "Net Banking" : o.address?.paymentMethod === "UPI" ? "UPI" : (o.paymentId ? "UPI" : "—");
  const date = new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });

  return (
    <div className="min-h-screen bg-[#2b2f36] px-3 pt-[140px] pb-28 md:pt-[110px]">
      {/* toolbar */}
      <div className="mx-auto mb-4 flex max-w-[820px] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 rounded-full bg-green-500/15 px-4 py-2 text-[13px] font-black text-green-300">
          <CheckCircle2 size={16} /> Order {o.orderNumber} confirmed
        </div>
        <div className="flex gap-2">
          <Link href="/shop" className="flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 text-[12px] font-black text-white"><ArrowLeft size={14} /> Shop</Link>
          <Link href={`/track?q=${o.orderNumber}`} className="flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 text-[12px] font-black text-white"><Package size={14} /> Track</Link>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-[12px] font-black text-black"><Printer size={14} /> Download / Print</button>
        </div>
      </div>

      <div id="invoice" className="mx-auto max-w-[820px] bg-white px-6 py-10 text-[#1b1b1b] shadow-2xl md:px-14 md:py-14">
        {/* header */}
        <div className="flex items-start justify-between gap-4">
          <LogoLockup h={52} />
          <p className="font-display text-[44px] leading-none md:text-[56px]">Invoice</p>
        </div>

        {/* meta */}
        <div className="mt-10 grid gap-6 text-[13px] sm:grid-cols-2">
          <div>
            <p className="font-black">Billed to:</p>
            <p className="mt-1 font-semibold">{o.name || "Customer"}</p>
            <p className="text-black/60">+91 {o.phone}</p>
            <p className="text-black/60">{o.address?.line}</p>
            <p className="text-black/60">{[o.address?.city, o.address?.state].filter(Boolean).join(", ")} {o.address?.pin}</p>
          </div>
          <div className="sm:text-right">
            <p className="font-black">Invoice No. {o.orderNumber}</p>
            <p className="text-black/60">{date}</p>
            <p className="mt-2 inline-block rounded-full bg-[#141210] px-3 py-1 text-[10px] font-black tracking-wider text-white uppercase">{o.paymentStatus === "paid" ? "PAID" : o.paymentStatus === "cod" ? "PAID" : o.paymentStatus}</p>
          </div>
        </div>

        {/* items */}
        <table className="mt-8 w-full text-[13px]">
          <thead>
            <tr className="border-y border-black/80 text-left">
              <th className="py-2.5 font-black">Item</th>
              <th className="py-2.5 text-center font-black">Quantity</th>
              <th className="py-2.5 text-right font-black">Unit Price</th>
              <th className="py-2.5 text-right font-black">Total</th>
            </tr>
          </thead>
          <tbody>
            {(o.items ?? []).map((it: any, i: number) => (
              <tr key={i} className="border-b border-black/10 align-top">
                <td className="py-3 pr-2">
                  <p className="font-semibold">{it.name}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-black/50">
                    {it.color ? <span className="inline-block h-3 w-3 rounded-full border border-black/20" style={{ background: it.color }} /> : null}
                    {it.size}{it.previewText ? ` • Print: “${it.previewText}”` : ""}{it.customizationId ? ` • Design #${it.customizationId}` : ""}
                  </p>
                  {it.unitLabel === "set" ? <p className="text-[11px] font-bold text-[#B85C2F]">{it.qty} set × 100 = {it.qty * 100} cards</p> : null}
                </td>
                <td className="py-3 text-center">{it.qty} {it.unitLabel}</td>
                <td className="py-3 text-right">{formatINR(it.unitPrice)}</td>
                <td className="py-3 text-right font-semibold">{formatINR(it.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* totals */}
        <div className="mt-4 flex justify-end">
          <div className="w-full max-w-[300px] text-[13px]">
            <p className="flex justify-between py-1.5"><span className="font-semibold">Subtotal</span><span>{formatINR(o.subtotal)}</span></p>
            <p className="flex justify-between py-1.5"><span className="font-semibold">Shipping</span><span>{o.shipping ? formatINR(o.shipping) : "FREE"}</span></p>
            {discount ? <p className="flex justify-between py-1.5"><span className="font-semibold">Discount</span><span>−{formatINR(discount)}</span></p> : null}
            <p className="mt-2 flex justify-between bg-[#141210] px-4 py-3 text-[16px] font-black text-white"><span>Total</span><span>{formatINR(o.total)}</span></p>
          </div>
        </div>

        {/* footer */}
        <div className="mt-14 grid items-end gap-8 sm:grid-cols-2">
          <div>
            <p className="font-script text-[52px] leading-none">Thank You!</p>
            <div className="mt-6 text-[12px]">
              <p className="font-black">Payment Information</p>
              <p className="text-black/60">Method: {method}</p>
              <p className="text-black/60">Status: {o.paymentStatus}</p>
              {o.paymentId ? <p className="text-black/60">Transaction ID: {o.paymentId}</p> : null}
            </div>
          </div>
          <div className="sm:text-right">
            <p className="font-display text-[24px]">{shopName}</p>
            <p className="text-[12px] text-black/60">{shopAddress}</p>
            {s.shopPhone ? <p className="text-[12px] text-black/60">{s.shopPhone}</p> : null}
            {s.shopEmail ? <p className="text-[12px] text-black/60">{s.shopEmail}</p> : null}
            {s.gstin ? <p className="text-[12px] text-black/60">GSTIN: {s.gstin}</p> : null}
          </div>
        </div>
        <p className="mt-10 border-t border-black/10 pt-4 text-center text-[10px] font-bold tracking-[0.3em] text-black/40">YOUR IDEAS. OUR PRINTS. • COMPUTER-GENERATED INVOICE</p>
      </div>
    </div>
  );
}
