"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Star, ArrowRight, ShoppingBag, Eye } from "lucide-react";
import { useCart, useToast } from "@/lib/store";
import { formatINR, qtyPrice } from "@/lib/catalog-data";
import { LiveProduct } from "./live-product";
import { openQuickView } from "./quick-view";

export type ProductDTO = {
  id: number;
  slug: string;
  name: string;
  description: string;
  basePrice: number;
  mrp: number;
  moq: number;
  unitLabel: string;
  colors: string[];
  sizes: string[];
  specs: Record<string, string>;
  badge: string;
  rating: number;
  reviewsCount: number;
  featured: boolean;
  categorySlug: string;
  categoryName: string;
  varietyName: string;
  varietySlug: string;
};

export function isLight(hex: string) {
  try {
    const h = hex.replace("#", "");
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 150;
  } catch { return true; }
}

/** The live visual is shared with product detail, quick view and the cart. */
export function ProductVisual({ categorySlug, color = "#FFFFFF", previewText = "", size = "md", tilt = false }: { categorySlug: string; color?: string; previewText?: string; size?: "sm" | "md" | "lg"; tilt?: boolean }) {
  return <div className="h-full w-full bg-[#f7f7f3] p-2"><LiveProduct category={categorySlug} color={color} text={previewText} mini={size === "sm"} /></div>;
}

export function ProductCard({ p, index = 0 }: { p: ProductDTO; index?: number }) {
  const { add, triggerFly } = useCart();
  const { push } = useToast();
  const color = p.colors[0] ?? "#FFFFFF";
  const rating = (p.rating / 10).toFixed(1);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    add({
      productId: p.id, name: p.name, categorySlug: p.categorySlug,
      varietySlug: p.varietySlug, color, size: p.sizes[0] ?? "Standard", qty: p.moq, moq: p.moq,
      unitLabel: p.unitLabel, basePrice: p.basePrice, previewText: "YOUR IDEA",
    });
    triggerFly(e.clientX, e.clientY);

  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      <article className="pp-product-card group block overflow-hidden rounded-[22px] border border-[#E9DFCC] bg-white transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(20,18,16,0.15)]">
        <div className="relative m-2 overflow-hidden rounded-[16px] bg-[#f7f7f3]">
          <button type="button" className="product-card-image-button" onClick={() => openQuickView(p)} aria-label={`Quick view ${p.name}`}>
          <div className="pp-product-thumbnail aspect-[4/4.05]">
            <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.05]">
              <LiveProduct category={p.categorySlug} color={color} variety={p.varietySlug} />
            </div>
          </div>
          {p.badge ? (
            <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-black tracking-[0.18em] text-[#141210] backdrop-blur">{p.badge}</span>
          ) : null}
          <span className="absolute top-3 right-3 rounded-full bg-[#141210]/85 px-2.5 py-1 text-[10px] font-black text-white backdrop-blur">
            {p.unitLabel === "set" ? `min ${p.moq} set` : p.moq === 1 ? "min 1 pc" : `min ${p.moq} pcs`}
          </span>
            <span className="card-quick-hint"><Eye size={12} /> Quick view</span>
          </button>
        </div>
        <div className="px-4 pt-0.5 pb-4">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#B85C2F] uppercase">{p.varietyName || p.categoryName}</p>
          <Link href={`/product/${p.id}`} className="pp-product-name mt-1 line-clamp-1 block text-[15.5px] font-semibold hover:text-[#B85C2F]">{p.name}</Link>
          <p className="pp-product-description mt-0.5 line-clamp-1 text-[12.5px] text-black/50">{p.description}</p>
          <div className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-black/60">
            <Star size={12} className="text-[#B85C2F]" fill="currentColor" /> {rating} <span className="font-semibold text-black/35">({p.reviewsCount})</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-[16px] font-black">{formatINR(p.basePrice)} <span className="ml-1 text-[12px] font-bold text-black/35 line-through">{formatINR(p.mrp)}</span></p>
            <button type="button" onClick={handleAdd} aria-label={`Add ${p.name} to cart`} className="flex h-8 items-center gap-1.5 rounded-full bg-[#141210] px-3.5 text-[12px] font-semibold text-white transition-transform hover:scale-105"><ShoppingBag size={12} /> Add</button>
          </div>
        </div>
      </article>
    </motion.div>
  );
}

export function QtyStepper({ qty, moq, setQty, small }: { qty: number; moq: number; setQty: (n: number) => void; small?: boolean }) {
  return (
    <div className={`flex items-center gap-1 rounded-full border border-black/15 bg-white ${small ? "p-1" : "p-1.5"}`}>
      <button onClick={() => setQty(Math.max(moq, qty - 1))} disabled={qty <= moq} className="grid h-8 w-8 place-items-center rounded-full bg-[#141210] text-white disabled:opacity-30"><span className="text-lg leading-none">−</span></button>
      <span className={`min-w-10 text-center font-black tabular-nums ${small ? "text-sm" : "text-base"}`}>{qty}</span>
      <button onClick={() => setQty(Math.min(2000, qty + 1))} className="grid h-8 w-8 place-items-center rounded-full bg-[#141210] text-white"><span className="text-lg leading-none">+</span></button>
    </div>
  );
}

export function PriceBreakup({ base, qty, moq, unitLabel }: { base: number; qty: number; moq: number; unitLabel: string }) {
  const { unit, discount, total } = qtyPrice(base, qty, moq);
  const isSet = unitLabel === "set";
  return (
    <div className="rounded-2xl border border-[#E8DFD0] bg-[#FFFDF6] p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-black/55">{qty} {unitLabel} × {formatINR(unit)}</span>
        <span className="text-lg font-black">{formatINR(total)}</span>
      </div>
      {isSet ? <p className="mt-1 text-xs font-bold text-[#B85C2F]">= {qty * 100} visiting cards total ({qty} set × 100)</p> : null}
      {discount > 0 ? (
        <p className="mt-1.5 inline-block rounded-full bg-green-100 px-2.5 py-1 text-[11px] font-black text-green-800">Bulk save {Math.round(discount * 100)}% applied ✓</p>
      ) : (
        <p className="mt-1.5 text-[11px] font-semibold text-black/45">Tip: order {moq * 2}+ for 5% off, {moq * 5}+ for 9% off</p>
      )}
    </div>
  );
}
