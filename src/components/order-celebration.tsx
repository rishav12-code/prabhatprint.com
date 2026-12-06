"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Check, PackageSearch, Printer, ShoppingBag, X } from "lucide-react";
import { LogoMark } from "./brand";
import { LiveProduct } from "./live-product";
import { colorName } from "@/lib/product-preview";
import { formatINR } from "@/lib/catalog-data";

export type CelebrationOrder = {
  orderNumber: string;
  total: number;
  name?: string;
  paymentLabel?: string;
  items: { key?: string; name: string; color: string; categorySlug: string; varietySlug?: string; qty: number; unitLabel?: string; previewText?: string; artwork?: string }[];
};

type Piece = { id: number; left: number; delay: number; drift: number; size: number; spin: number; color: string; shape: "rect" | "circle" | "star" };
const CONFETTI = ["#F28534", "#FFC233", "#00AEEF", "#EC008C", "#FFF200", "#2E8A59", "#FFFFFF"];

function usePieces(active: boolean, count = 90) {
  return useMemo(() => {
    if (!active) return [];
    return Array.from({ length: count }, (_, id) => ({
      id, left: Math.random() * 100, delay: Math.random() * .9, drift: (Math.random() - .5) * 220,
      size: 7 + Math.random() * 9, spin: (Math.random() - .5) * 900,
      color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
      shape: (["rect", "circle", "star"] as const)[Math.floor(Math.random() * 3)],
    }));
  }, [active, count]);
}

function Piece({ p }: { p: Piece }) {
  const style: CSSProperties = { left: `${p.left}%`, width: p.size, height: p.shape === "rect" ? p.size * 1.7 : p.size, background: p.color, borderRadius: p.shape === "circle" ? "50%" : 2 };
  return <motion.span className="celebration-piece" style={style}
    initial={{ y: -40, x: 0, opacity: 0, rotate: 0 }}
    animate={{ y: "115vh", x: p.drift, opacity: [0, 1, 1, .9], rotate: p.spin }}
    transition={{ duration: 3.1 + Math.random(), delay: p.delay, ease: [0.2, 0.6, 0.4, 1] }} />;
}

export function OrderCelebration({ order, onClose }: { order: CelebrationOrder | null; onClose: () => void }) {
  const reduced = useReducedMotion();
  const active = !!order && !reduced;
  const pieces = usePieces(active);
  const [showBody, setShowBody] = useState(false);
  const done = useRef(false);
  useEffect(() => {
    if (!order) { setShowBody(false); done.current = false; return; }
    const timer = setTimeout(() => setShowBody(true), reduced ? 200 : 950);
    return () => clearTimeout(timer);
  }, [order, reduced]);
  useEffect(() => {
    if (!order) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [order]);
  const first = order?.items?.[0];

  return <AnimatePresence>
    {order && <motion.div role="alertdialog" aria-label="Order placed successfully" className="celebration-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25 }} onClick={onClose}>
      <div className="celebration-sky" aria-hidden="true">
        {pieces.map(p => <Piece key={p.id} p={p} />)}
      </div>
      <motion.div className="celebration-card" onClick={e => e.stopPropagation()}
        initial={{ scale: reduced ? 1 : .82, y: reduced ? 0 : 26, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: .95, opacity: 0 }}
        transition={{ type: "spring", stiffness: 210, damping: 22 }}>
        <button className="celebration-close" aria-label="Close order confirmation" onClick={onClose}><X size={17} /></button>
        <div className="celebration-hero">
          <span className="celebration-halo" aria-hidden="true" />
          <motion.span className="celebration-tick" initial={{ scale: 0, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 15, delay: .15 }}><Check size={30} strokeWidth={3.4} /></motion.span>
          <motion.span className="celebration-mark" initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: .3, type: "spring", stiffness: 200, damping: 16 }}><LogoMark size={54} bg={false} /></motion.span>
        </div>
        <p className="celebration-kicker">ORDER CONFIRMED</p>
        <h2 className="celebration-title">{order.name?.trim() ? `Boom, ${order.name.trim().split(" ")[0]}! 🎉` : "Boom! Order placed 🎉"}</h2>
        <p className="celebration-sub">Your order is in our Haldwani print queue. Payment verified, artwork checked.</p>

        {showBody && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }}>
          <div className="celebration-order-box">
            {first && <div className="celebration-thumb"><LiveProduct category={first.categorySlug} color={first.color} variety={first.varietySlug} text={first.previewText} artwork={first.artwork} mini /></div>}
            <div className="celebration-order-meta">
              <p className="celebration-order-label">ORDER NUMBER</p>
              <p className="celebration-order-number">{order.orderNumber}</p>
              <p className="celebration-order-detail">
                {order.items.length} {order.items.length === 1 ? "item" : "items"} · {formatINR(order.total)}
                {order.paymentLabel ? ` · ${order.paymentLabel}` : ""}
              </p>
            </div>
            <span className="celebration-paid"><Check size={12} strokeWidth={3} /> Paid</span>
          </div>
          <div className="celebration-actions">
            <Link href={`/track?q=${order.orderNumber}`} className="celebration-track" onClick={onClose}>
              <PackageSearch size={17} /> <span>Track order</span>
            </Link>
            <Link href={`/invoice/${order.orderNumber}`} className="celebration-invoice" onClick={onClose}><Printer size={16} /> Invoice</Link>
            <Link href="/shop" className="celebration-shop" onClick={onClose}><ShoppingBag size={16} /> Shop more</Link>
          </div>
          <p className="celebration-hint">We&apos;ll start printing right away — track live anytime.</p>
        </motion.div>}
      </motion.div>
    </motion.div>}
  </AnimatePresence>;
}
