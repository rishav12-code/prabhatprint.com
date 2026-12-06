"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import { useCart } from "@/lib/store";
import { formatINR } from "@/lib/catalog-data";
import { colorName } from "@/lib/product-preview";
import { LiveProduct } from "./live-product";

export function CartFeedback() {
  const { lastAddedAt, lastAddedItem: item, subtotal, count } = useCart();
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!lastAddedAt) return;
    const show = setTimeout(() => setVisible(true), reduced ? 0 : 360);
    const hide = setTimeout(() => setVisible(false), 4800);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [lastAddedAt, reduced]);
  return <div className="cart-feedback-wrap" aria-live="polite"><AnimatePresence>{visible && item && count > 0 && <motion.div key={lastAddedAt} className="cart-feedback" initial={{ opacity: 0, y: reduced ? 0 : 25, scale: reduced ? 1 : .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: reduced ? 0 : 12, scale: .98 }} transition={{ type: "spring", stiffness: 330, damping: 28 }}>
    <div className="buy-dock-thumb"><LiveProduct category={item.categorySlug} color={item.color} variety={item.varietySlug} text={item.previewText} artwork={item.artwork} /></div>
    <div className="buy-dock-meta"><p className="cart-feedback-label"><CheckCircle2 size={13} /> Added to your cart · {count} items</p><p className="cart-feedback-title">{colorName(item.color)} · {item.name}</p><p className="text-[12px] font-semibold">{formatINR(subtotal)} <span className="font-normal text-black/45">cart total</span></p></div>
    <Link href="/cart" onClick={() => setVisible(false)} className="cart-feedback-link">View cart <ArrowRight size={13} /></Link>
    <button className="cart-feedback-close" aria-label="Dismiss cart confirmation" onClick={() => setVisible(false)}><X size={14} /></button>
  </motion.div>}</AnimatePresence></div>;
}

export function CartFly() {
  const { flyFrom: flight, lastAddedItem: item } = useCart();
  const reduced = useReducedMotion();
  if (!flight || reduced) return null;
  const middleX = flight.x + (flight.toX - flight.x) * .43;
  const middleY = Math.max(10, Math.min(flight.y, flight.toY) - 90);
  return <motion.div key={flight.id} data-testid="cart-flight" className="cart-flight" initial={{ x: flight.x, y: flight.y, scale: 1, opacity: 1 }} animate={{ x: [flight.x, middleX, flight.toX], y: [flight.y, middleY, flight.toY], scale: [1, .82, .18], rotate: [0, -12, 10], opacity: [1, 1, 0] }} transition={{ duration: .68, times: [0, .48, 1], ease: [.32, .05, .3, 1] }}>
    {item && <LiveProduct category={item.categorySlug} color={item.color} variety={item.varietySlug} text={item.previewText} artwork={item.artwork} />}
  </motion.div>;
}
