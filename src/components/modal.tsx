"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";

export function Modal({ open, onClose, label, children, className = "", variant = "center" }:
  { open: boolean; onClose: () => void; label: string; children: ReactNode; className?: string; variant?: "center" | "sheet" }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose); close.current = onClose;
  const reduced = useReducedMotion();
  const sheet = variant === "sheet";
  useEffect(() => {
    if (!open) return;
    const last = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => ref.current?.querySelector<HTMLButtonElement>("button")?.focus(), 50);
    const handle = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); close.current(); }
      if (event.key !== "Tab") return;
      const list = [...(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex="0"]') ?? [])].filter(e => e.getClientRects().length);
      const first = list[0], last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", handle);
    return () => { clearTimeout(timer); document.body.style.overflow = previous; document.removeEventListener("keydown", handle); last?.focus(); };
  }, [open]);
  return <AnimatePresence>{open && <motion.div className={`commerce-modal-backdrop ${sheet ? "is-sheet" : ""}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .18 }} onClick={onClose}>
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={label}
      className={`commerce-modal ${sheet ? "is-sheet" : ""} ${className}`}
      initial={sheet ? { opacity: 0, y: reduced ? 0 : 90 } : { opacity: 0, y: reduced ? 0 : 24, scale: reduced ? 1 : .97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={sheet ? { opacity: 0, y: reduced ? 0 : 70 } : { opacity: 0, y: reduced ? 0 : 10, scale: reduced ? 1 : .98 }}
      transition={sheet ? { type: "spring", stiffness: 260, damping: 28 } : { duration: .28, ease: [.22, 1, .36, 1] }}
      onClick={e => e.stopPropagation()}>
      {sheet ? <>
        <button type="button" className="sheet-collapse" aria-label="Collapse preview" onClick={onClose}><ChevronDown size={19} /></button>
        <button type="button" className="commerce-modal-close" aria-label="Close preview" onClick={onClose}><X size={17} /></button>
      </> : <button type="button" className="commerce-modal-close" aria-label="Close preview" onClick={onClose}><X size={19} /></button>}
      {children}
    </motion.div>
  </motion.div>}</AnimatePresence>;
}
