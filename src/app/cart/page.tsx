"use client";

import Link from "next/link";
import { Trash2, ArrowRight, Minus, Plus, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { LiveProduct } from "@/components/live-product";
import { colorName } from "@/lib/product-preview";
import { useCart } from "@/lib/store";
import { formatINR } from "@/lib/catalog-data";

export default function CartPage() {
  const { items, updateQty, remove, subtotal, clear } = useCart();
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;

  return (
    <div className="pp-page pp-container mx-auto px-5 pt-[150px] md:pt-[130px]">
      <h1 className="pp-page-title font-display text-[clamp(32px,5vw,54px)]">Your <span className="italic text-[#B85C2F]">cart</span> <span className="text-lg font-sans font-bold text-black/40">({items.length} designs)</span></h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-dashed border-black/20 bg-white p-14 text-center">
          <ShoppingBag size={40} className="mx-auto opacity-20" />
          <p className="mt-3 font-display text-3xl">Cart is feeling light</p>
          <p className="mt-1 text-sm text-black/50">Every great print starts with one idea.</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/shop" className="rounded-full bg-[#141210] px-7 py-3 text-sm font-black text-white">SHOP ALL</Link>
            <Link href="/customize/polo" className="rounded-full border border-black/20 px-7 py-3 text-sm font-black">CUSTOMIZE</Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
            {items.map((it) => (
              <motion.div layout key={it.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -24, scale: .97 }} transition={{ duration: .22 }} className="flex gap-4 rounded-[22px] border border-[#E9DFCC] bg-white p-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-black/5 bg-[#f7f7f4]"><LiveProduct category={it.categorySlug} color={it.color} variety={it.varietySlug} text={it.previewText} artwork={it.artwork} /></div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-extrabold">{it.name}</p>
                  <p className="mt-0.5 text-[12px] font-bold text-black/45">{colorName(it.color)} • {it.size}{it.previewText ? ` • “${it.previewText}”` : ""}</p>
                  {it.unitLabel === "set" ? <p className="mt-0.5 text-[12px] font-black text-[#B85C2F]">= {it.qty * 100} cards ({it.qty} set × 100)</p> : null}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-full border border-black/15 p-1">
                      <button onClick={() => updateQty(it.key, it.qty - 1)} disabled={it.qty <= it.moq} className="grid h-7 w-7 place-items-center rounded-full bg-[#141210] text-white disabled:opacity-30"><Minus size={13} /></button>
                      <span className="min-w-8 text-center text-sm font-black tabular-nums">{it.qty}</span>
                      <button onClick={() => updateQty(it.key, it.qty + 1)} className="grid h-7 w-7 place-items-center rounded-full bg-[#141210] text-white"><Plus size={13} /></button>
                    </div>
                    <span className="text-[11px] font-bold text-black/40">MOQ {it.moq}</span>
                    <button onClick={() => remove(it.key)} className="ml-auto flex items-center gap-1 text-[12px] font-black text-red-600"><Trash2 size={14} /> Remove</button>
                  </div>
                </div>
                <p className="shrink-0 text-[15px] font-black">{formatINR(it.qty * it.unitPrice)}</p>
              </motion.div>
            ))}
            </AnimatePresence>
            <button onClick={clear} className="self-start text-[12px] font-bold text-black/40 underline">Clear cart</button>
          </div>

          <div className="h-fit rounded-[24px] bg-[#141210] p-6 text-white lg:sticky lg:top-32">
            <p className="text-[11px] font-black tracking-[0.3em] text-[#FF8A1E]">ORDER SUMMARY</p>
            <div className="mt-3 space-y-2 text-sm font-semibold text-white/70">
              <p className="flex justify-between">Subtotal <b className="text-white">{formatINR(subtotal)}</b></p>
              <p className="flex justify-between">Shipping <b className="text-white">{shipping === 0 ? "FREE" : formatINR(shipping)}</b></p>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-[#FF8A1E]" style={{ width: `${Math.min(100, Math.round((subtotal / 999) * 100))}%` }} />
              </div>
              <p className="text-[11px]">{subtotal >= 999 ? "FREE shipping unlocked ✓" : `Add ${formatINR(999 - subtotal)} for FREE shipping`}</p>
              <p className="flex justify-between border-t border-white/10 pt-3 text-base font-black text-white">Total <span>{formatINR(subtotal + shipping)}</span></p>
            </div>
            <Link href="/checkout" className="mt-4 flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#FF8A1E] py-4 text-sm font-black text-black">CHECKOUT <ArrowRight size={16} /></Link>
            <Link href="/shop" className="mt-2 flex h-12 items-center justify-center rounded-2xl border border-white/20 text-sm font-black">Continue shopping</Link>
            <p className="mt-3 text-center text-[11px] text-white/45">MOQs already enforced • Bulk discounts in unit price</p>
          </div>
        </div>
      )}
      <div className="h-24" />
    </div>
  );
}
