"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { LogoMark } from "./brand";

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: .28, ease: [.22, 1, .36, 1] }}>{children}</MotionConfig>;
}

export function PageMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return <motion.div key={pathname} initial={{ opacity: .4 }} animate={{ opacity: 1 }} transition={{ duration: .24 }}>{children}</motion.div>;
}

export function BrandLoader() {
  const [show, setShow] = useState(true);
  const [first, setFirst] = useState(false);
  const skip = useRef<() => void>(() => setShow(false));
  const reduced = useReducedMotion();
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("pp_loaded") === "1"; } catch {}
    setFirst(!seen);
    if (seen) { setShow(false); return; }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const finish = () => {
      try { sessionStorage.setItem("pp_loaded", "1"); } catch {}
      setShow(false); document.body.style.overflow = previous;
    };
    const timer = setTimeout(finish, reduced ? 120 : 920);
    skip.current = () => { clearTimeout(timer); finish(); };
    return () => { clearTimeout(timer); document.body.style.overflow = previous; };
  }, [reduced]);
  return <AnimatePresence>{show && <motion.div data-keep className="brand-intro pp-loader" role="status" aria-label="Welcome to Prabhat Printing Zone" exit={{ opacity: 0 }} transition={{ duration: .22 }}>
    <div className="absolute h-72 w-72 rounded-full bg-[#F28534]/10 blur-[90px]" />
    <div className="brand-intro-orbit">
      <div className="brand-orbit-ring" />
      <svg viewBox="0 0 154 154" className="brand-orbit-sweep"><circle cx="77" cy="77" r="76" fill="none" stroke="#f28534" strokeWidth="1.5" strokeDasharray="105 373" strokeLinecap="round" /></svg>
      <motion.div className="brand-intro-mark" initial={{ opacity: .4, scale: .85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .5 }}><LogoMark size={67} bg={false} /><span className="brand-print-sweep" /></motion.div>
    </div>
    {first && <><p className="brand-intro-title">PRABHAT PRINTING ZONE</p><p className="brand-intro-caption">Your ideas. Coming to life.</p><div className="brand-intro-dots"><i /><i /><i /></div></>}
    <button className="brand-skip" onClick={() => skip.current()}>SKIP INTRO →</button>
  </motion.div>}</AnimatePresence>;
}

export function NavigationLoader() {
  const path = usePathname();
  const previous = useRef(path);
  const [show, setShow] = useState(false);
  const [key, setKey] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const target = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(target instanceof HTMLAnchorElement) || target.target === "_blank" || target.hasAttribute("download")) return;
      const url = new URL(target.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (timer.current) clearTimeout(timer.current);
      setKey(v => v + 1); setShow(true);
      timer.current = setTimeout(() => setShow(false), 1800);
    };
    document.addEventListener("click", click);
    return () => { document.removeEventListener("click", click); if (timer.current) clearTimeout(timer.current); };
  }, []);
  useEffect(() => {
    if (previous.current === path) return;
    previous.current = path;
    if (timer.current) clearTimeout(timer.current);
    setShow(true);
    timer.current = setTimeout(() => setShow(false), reduced ? 80 : 280);
  }, [path, reduced]);
  return <AnimatePresence>{show && <motion.div key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .16 }} className="pointer-events-none">
    <motion.div className="route-progress-line" initial={{ scaleX: .08 }} animate={{ scaleX: .95 }} transition={{ duration: .7, ease: "easeOut" }} />
    <div className="route-indicator-wrap"><div className="route-indicator"><span className="route-logo-ring"><LogoMark size={18} bg={false} /></span><span>Making room for your ideas…</span></div></div>
  </motion.div>}</AnimatePresence>;
}
