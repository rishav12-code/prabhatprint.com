"use client";
import { loadCatalog } from "@/lib/catalog-client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search, Heart, ShoppingBag, User, Menu, X, Home, LayoutGrid,
  PenTool, Phone, ChevronRight, ChevronDown, Truck, ShieldCheck, Star, Minus, Plus, Trash2, ArrowRight, Package, Sparkles, Check, RefreshCw, Sun, Moon
} from "lucide-react";
import { catImg, POPUP_IMGS } from "@/lib/media";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCart, useAuth, useToast } from "@/lib/store";
import { formatINR } from "@/lib/catalog-data";

import { Logo, LogoMark, LogoLockup } from "./brand";
export { Logo };

export { BrandLoader as Loader, NavigationLoader as RouteLoader } from "./motion-ui";
export { CartFeedback as CartDrawer, CartFly as FlyLayer } from "./cart-feedback";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/customize/polo", label: "Custom Products" },
  { href: "/shop?cat=business", label: "Business Printing" },
  { href: "/shop?cat=bulk", label: "Bulk Orders" },
  { href: "/about", label: "About Us" },
];

const MEGA_CATS = [
  { slug: "tshirts", name: "T-Shirts", tagline: "Premium cotton, your print" },
  { slug: "mugs", name: "Coffee Mugs", tagline: "Everyday keepsakes" },
  { slug: "visiting-cards", name: "Visiting Cards", tagline: "First impressions" },
  { slug: "letterheads", name: "Letterheads", tagline: "Executive stationery" },
  { slug: "menus", name: "Menus", tagline: "Serve in style" },
  { slug: "stickers", name: "Stickers", tagline: "Vinyl that sticks" },
  { slug: "posters", name: "Posters", tagline: "Big bold walls" },
  { slug: "frames", name: "Frames", tagline: "Art, framed" },
  { slug: "badges", name: "Badges", tagline: "Pin your identity" },
  { slug: "photo-frames", name: "Photo Frames", tagline: "Memories, framed" },
  { slug: "keychains", name: "Keychains", tagline: "Carry your brand" },
  { slug: "knop", name: "KNOP Calendars", tagline: "A year of memories" },
  { slug: "standee", name: "Rolling Standees", tagline: "Stand tall" },
  { slug: "pads", name: "Mouse & Table Pads", tagline: "Desk-ready" },
];

export function Header() {
  const pathname = usePathname();
  const [mega, setMega] = useState(false);
  const [shopCats, setShopCats] = useState<any[]>([]);
  useEffect(() => {
    loadCatalog().then((j) => setShopCats(j.categories ?? [])).catch(() => {});
  }, []);
  const router = useRouter();
  const { count, bounceCart } = useCart();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [offers, setOffers] = useState(["Free design support on every order", "Bulk discounts up to 18% • Auto-applied", "Haldwani studio • Ships across India"]);

  useEffect(() => {
    let ticking = false;
    const f = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { setScrolled(window.scrollY > 24); ticking = false; }); };
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    const sync = () => fetch("/api/settings", { cache: "no-store" }).then(r => r.json()).then(j => {
      if (typeof j.settings?.announcement === "string" && j.settings.announcement.trim()) setOffers([j.settings.announcement, ""]);
    }).catch(() => {});
    sync(); window.addEventListener("focus", sync);
    return () => window.removeEventListener("focus", sync);
  }, []);
  if (pathname.startsWith("/admin")) return null;
  return (
    <>
      <div data-keep className="fixed inset-x-0 top-0 z-[90] bg-[#141210] py-1.5 text-center">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 text-[11px] font-bold tracking-[0.14em] text-[#FAF7F1] uppercase">
          <Sparkles size={12} className="text-[#FF8A1E]" />
          <span className="truncate">{offers.filter(Boolean).join(" — ")}</span>
        </div>
      </div>

      <header className={`fixed inset-x-0 top-[28px] z-[80] transition-all duration-500 ${scrolled ? "px-3 pt-2 md:px-6" : "px-0 pt-0"}`}>
        {/* desktop bar: straight at top, cylindrical pill on scroll */}
        <div className={`mx-auto hidden lg:block transition-all duration-500 ${scrolled ? "max-w-[1480px]" : "max-w-none"}`}>
          <div
            className={`backdrop-blur-xl transition-all duration-500 ${scrolled ? "pill-shadow rounded-full border border-[#E8DFD0] bg-white/90" : "rounded-none border-b border-black/10 bg-white/95"}`}
          >
            <div className="pp-nav-inner">
            <Logo size={34} />
            <nav className="pp-navigation" aria-label="Main navigation">
              {NAV.map((n) =>
                n.label === "Shop" ? (
                  <div
                    key={n.label}
                    className="relative"
                    onMouseEnter={() => setMega(true)}
                    onMouseLeave={() => setMega(false)}
                  >
                    <Link
                      href={n.href}
                      onClick={() => setMega(false)}
                      className={`relative flex items-center gap-1 text-[13.5px] font-bold transition-colors ${pathname === n.href ? "text-[#141210]" : "text-[#141210]/55 hover:text-[#141210]"}`}
                    >
                      {n.label} <ChevronDown size={13} className="opacity-60" />
                      {pathname === n.href ? (
                        <motion.span layoutId="nav-underline" className="absolute -bottom-1.5 left-0 h-[2.5px] w-full rounded-full bg-[#B85C2F]" />
                      ) : null}
                    </Link>
                    <AnimatePresence>
                      {mega ? (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.98 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="pp-mega-menu absolute top-[calc(100%+14px)] z-[70] rounded-[22px] border border-[#E8DFD0] bg-white p-6 shadow-[0_34px_80px_rgba(20,18,16,.22)]"
                        >
                          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 md:grid-cols-3">
                            {(shopCats.length ? shopCats : MEGA_CATS).slice(0, 6).map((c) => (
                              <Link
                                key={c.slug}
                                href={`/category/${c.slug}`}
                                onClick={() => setMega(false)}
                                className="group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-[#FAF7F1]"
                              >
                                <img src={catImg(c.slug)} alt={c.name} className="h-12 w-12 rounded-lg object-cover ring-1 ring-black/10 transition-transform group-hover:scale-105" />
                                <span className="leading-tight">
                                  <span className="block text-[13px] font-extrabold">{c.name}</span>
                                  <span className="block text-[11px] text-black/45">{c.tagline}</span>
                                </span>
                              </Link>
                            ))}
                          </div>
                          <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#141210] px-5 py-3.5 text-white">
                            <p className="text-[13px] font-bold">One bulk order? We ship 2,000+ pieces across India.</p>
                            <Link href="/shop?cat=bulk" onClick={() => setMega(false)} className="rounded-full bg-[#F28534] px-4 py-2 text-[12px] font-black text-black">Bulk orders →</Link>
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    key={n.label}
                    href={n.href}
                    className={`relative text-[13.5px] font-bold transition-colors ${pathname === n.href ? "text-[#141210]" : "text-[#141210]/55 hover:text-[#141210]"}`}
                  >
                    {n.label}
                    {pathname === n.href ? (
                      <motion.span layoutId="nav-underline" className="absolute -bottom-1.5 left-0 h-[2.5px] w-full rounded-full bg-[#B85C2F]" />
                    ) : null}
                  </Link>
                )
              )}
            </nav>
            <div className="pp-nav-actions">
              <form
                onSubmit={(e) => { e.preventDefault(); router.push(`/shop?q=${encodeURIComponent(q)}`); }}
                className="pp-nav-search rounded-full bg-[#141210] text-white/80 transition-colors"
              >
                <Search size={15} className="shrink-0 opacity-70" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full bg-transparent text-[13px] font-semibold outline-none placeholder:text-white/45" />
              </form>
              <Link href="/cart" data-cart-target aria-label="Cart" className={`grid h-10 w-10 place-items-center rounded-full border border-[#E8DFD0] bg-white transition-transform ${bounceCart ? "cart-bounce" : ""}`}>
                <ShoppingBag size={17} />
                {count > 0 ? <span className="absolute mt-[-26px] ml-7 grid h-5 min-w-5 place-items-center rounded-full bg-[#B85C2F] px-1 text-[10px] font-black text-white">{count}</span> : null}
              </Link>
              <ThemeToggle />
              <Link href={user ? "/account" : "/account"} className="grid h-10 w-10 place-items-center rounded-full bg-[#141210] text-[13px] font-black text-white">
                {user ? user.phone.slice(-1) : "G"}
              </Link>
            </div>
            </div>
          </div>
        </div>

        {/* mobile top */}
        <div className={`mx-auto lg:hidden transition-all duration-500 ${scrolled ? "max-w-7xl" : "max-w-none"}`}>
          <div className={`flex items-center justify-between px-4 py-2.5 backdrop-blur-xl transition-all duration-500 ${scrolled ? "pill-shadow rounded-2xl border border-white/60 bg-white/90" : "rounded-none border-b border-black/10 bg-white/95"}`}>
            <Logo size={34} />
            <div className="flex items-center gap-2">
              <Link href="/cart" data-cart-target aria-label="Cart" className={`relative grid h-10 w-10 place-items-center rounded-full bg-[#141210] text-white ${bounceCart ? "cart-bounce" : ""}`}>
                <ShoppingBag size={17} />
                {count > 0 ? <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#FF8A1E] px-1 text-[10px] font-black text-black">{count}</span> : null}
              </Link>
              <ThemeToggle />
            </div>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); router.push(`/shop?q=${encodeURIComponent(q)}`); }}
            className="mt-2 flex h-11 items-center gap-2 rounded-2xl bg-[#141210] px-4 text-white"
          >
            <Search size={16} className="opacity-70" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search T-shirts, mugs, cards…" className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-white/45" />
          </form>
        </div>
      </header>

      {/* mobile drawer */}
      <AnimatePresence>
        {open ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}>
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="absolute top-0 right-0 flex h-full w-[86%] max-w-sm flex-col bg-[#FAF7F1] p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <Logo size={36} />
                <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-[#141210] text-white"><X size={18} /></button>
              </div>
              <nav className="mt-8 flex flex-col gap-1">
                {[...NAV, { href: "/track", label: "Track Order" }, { href: "/admin", label: "Admin" }].map((n, i) => (
                  <motion.div key={n.label} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                    <Link href={n.href} onClick={() => setOpen(false)} className="group flex items-center justify-between rounded-2xl px-4 py-3.5 text-[17px] font-extrabold hover:bg-white">
                      {n.label}
                      <ChevronRight size={18} className="opacity-30 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="mt-auto rounded-2xl bg-[#141210] p-5 text-white">
                <p className="text-[11px] font-bold tracking-[0.28em] text-[#FF8A1E]">HALDWANI STUDIO</p>
                <p className="mt-2 font-display text-2xl">Your ideas.<br />Our prints.</p>
                <Link href="/shop" onClick={() => setOpen(false)} className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full bg-[#FF8A1E] text-sm font-black text-black">SHOP ALL <ArrowRight size={16} /></Link>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* mobile bottom nav — app style: pill tabs + floating action button */}
      <nav className="fixed inset-x-3 bottom-3 z-[80] flex items-center gap-2.5 lg:hidden">
        <div className="pill-shadow grid flex-1 grid-cols-4 items-center rounded-full border border-white/70 bg-white/92 px-1.5 py-1.5 backdrop-blur-xl">
          <BottomTab href="/" icon={<Home size={19} />} label="Home" active={pathname === "/"} />
          <BottomTab href="/account" icon={<User size={19} />} label="You" active={pathname.startsWith("/account")} />
          <BottomTab href="/cart" icon={<span className="relative"><ShoppingBag size={19} />{count > 0 ? <span className="absolute -top-2 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#F28534] px-1 text-[9px] font-black text-black">{count}</span> : null}</span>} label="Cart" active={pathname.startsWith("/cart")} />
          <button onClick={() => setOpen(true)} className="flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-black tracking-wide text-[#141210]/45">
            <span className="grid h-8 w-12 place-items-center rounded-full"><Menu size={19} /></span>Menu
          </button>
        </div>
        <Link href="/customize/polo" aria-label="Design studio" className="pill-shadow grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full bg-[#141210] text-white">
          <Sparkles size={22} />
        </Link>
      </nav>
    </>
  );
}

function BottomTab({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string; active: boolean }) {
  return (
    <Link href={href} data-cart-target={href === "/cart" ? true : undefined} className={`flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-black tracking-wide ${active ? "text-[#141210]" : "text-[#141210]/40"}`}>
      <span className={`grid h-8 w-12 place-items-center rounded-full ${active ? "bg-[#141210] text-white" : ""}`}>{icon}</span>
      {label}
    </Link>
  );
}

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer data-keep className="pp-footer mt-20 bg-[#141210] text-white">
      <div className="pp-container pp-footer-inner mx-auto px-5 pt-14 pb-28 lg:pb-10">
        <div className="pp-footer-grid grid gap-8 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <LogoLockup light h={46} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">Premium on-demand printing from Haldwani. T-shirts to standees — your ideas, our prints. Order 2 pieces or 2,000.</p>
            <div className="mt-5 flex items-center gap-1 text-[#FF8A1E]">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
              <span className="ml-2 text-xs font-bold text-white">4.8/5 from 5,000+ happy customers</span>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-black tracking-[0.3em] text-white/40">SHOP</p>
            <div className="mt-4 flex flex-col gap-2.5 text-sm font-semibold text-white/75">
              <Link href="/shop">All products</Link>
              <Link href="/category/tshirts">T-Shirts</Link>
              <Link href="/category/mugs">Coffee Mugs</Link>
              <Link href="/category/visiting-cards">Visiting Cards</Link>
              <Link href="/category/photo-frames">Photo Frames</Link>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-black tracking-[0.3em] text-white/40">COMPANY</p>
            <div className="mt-4 flex flex-col gap-2.5 text-sm font-semibold text-white/75">
              <Link href="/about">About Us</Link>
              <Link href="/track">Track Order</Link>
              <Link href="/account">My Account</Link>
              <Link href="/admin">Admin Dashboard</Link>
            </div>
          </div>
          <div className="rounded-3xl bg-white/[0.06] p-6">
            <p className="font-display text-2xl">Get ₹100 off your first order</p>
            <p className="mt-1 text-sm text-white/55">Join 12,000+ makers. No spam.</p>
            <form onSubmit={(e) => e.preventDefault()} className="mt-4 flex h-12 items-center gap-2 rounded-full bg-white p-1.5 pl-5">
              <input placeholder="Phone number" className="w-full bg-transparent text-sm font-bold text-black outline-none" />
              <button className="h-full shrink-0 rounded-full bg-[#141210] px-5 text-sm font-bold text-white">Join</button>
            </form>
            <p className="mt-3 flex items-center gap-2 text-xs text-white/50"><Truck size={14} /> Free shipping over ₹999 • <ShieldCheck size={14} /> Quality checked</p>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs font-semibold text-white/40 md:flex-row">
          <p>© 2026 PRABHAT PRINT.IN • Haldwani, Uttarakhand • YOUR IDEAS. OUR PRINTS.</p>
          <p>Made with care • UPI • Net Banking • BNPL</p>
        </div>
        <div className="mt-6 space-y-2">
          {[
            { icon: <ShieldCheck size={16} />, label: "Privacy Policy" },
            { icon: <RefreshCw size={16} />, label: "Refund Policy" },
            { icon: <Phone size={16} />, label: "Contact Us" },
          ].map((r) => (
            <Link key={r.label} href="/about" className="flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3 transition hover:bg-white/[0.08]">
              <span className="flex items-center gap-2.5 text-sm font-bold text-white/85">{r.icon} {r.label}</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-green-500"><Check size={15} strokeWidth={3.5} className="text-white" /></span>
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}

export function WelcomePopup() {
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", whatsapp: false });
  const [done, setDone] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    try {
      if (!localStorage.getItem("pp_welcome_v2")) {
        t = setTimeout(() => setShow(true), 2400);
      }
    } catch {}
    return () => clearTimeout(t);
  }, []);
  const close = () => {
    setShow(false);
    try { localStorage.setItem("pp_welcome_v2", "1"); } catch {}
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setDone(true);
    setTimeout(close, 1800);
  };
  const popPath = usePathname();
  if (popPath.startsWith("/admin") || popPath.startsWith("/customize")) return null;
  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] grid place-items-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <motion.div
            initial={{ scale: 0.9, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            transition={{ type: "spring", damping: 24, stiffness: 260 }}
            className="relative w-full max-w-[430px] overflow-hidden rounded-[26px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* image strip */}
            <div data-keep className="relative h-[104px] overflow-hidden">
              <div className="grid h-full grid-cols-3">
                {POPUP_IMGS.map((u, i) => <img key={i} src={u} alt="" className="h-full w-full object-cover" />)}
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black/25 to-transparent" />
              <button onClick={close} className="absolute top-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-white/92 text-black shadow-md transition hover:scale-110"><X size={15} /></button>
            </div>

            <div className="p-6 pb-6">
              <LogoLockup h={42} />
              <p className="mt-4 font-display text-[22px] leading-snug font-semibold">Welcome! Get early access to offers</p>
              <p className="mt-1 text-[13px] text-black/55">Share your details and we&apos;ll send printing deals and tips.</p>

              {done ? (
                <div className="mt-5 rounded-2xl bg-green-50 p-5 text-center">
                  <p className="text-3xl font-black text-green-700">✓</p>
                  <p className="mt-1 text-sm font-extrabold text-green-900">You&apos;re in, {form.name.split(" ")[0]}!</p>
                  <p className="text-[12px] text-green-800/70">Deals land at {form.phone} soon.</p>
                </div>
              ) : (
                <form onSubmit={submit} className="mt-4 flex flex-col gap-2.5">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Full name" className="h-12 rounded-full border border-black/15 bg-white px-5 text-sm font-semibold outline-none focus:border-black"
                    />
                    <input
                      required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^\d+]/g, "").slice(0, 14) })}
                      placeholder="Phone number" inputMode="tel" className="h-12 rounded-full border border-black/15 bg-white px-5 text-sm font-semibold outline-none focus:border-black sm:col-span-1"
                    />
                  </div>
                  <input
                    type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email address" className="h-12 rounded-full border border-black/15 bg-white px-5 text-sm font-semibold outline-none focus:border-black"
                  />
                  <label className="mt-1 flex cursor-pointer items-start gap-2 text-[12px] text-black/55">
                    <input type="checkbox" checked={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.checked })} className="mt-0.5 h-4 w-4 accent-black" />
                    <span>Yes, send me offers on WhatsApp (optional). See our <a href="/about" className="underline">privacy policy</a>.</span>
                  </label>
                  <button type="submit" className="mt-1 h-13 w-full rounded-full bg-[#141210] text-[15px] font-black tracking-[0.06em] text-white transition hover:brightness-110">
                    Continue
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.75, delay: delay / 1000, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({ eyebrow, title, sub, link, linkHref }: { eyebrow: string; title: React.ReactNode; sub?: string; link?: string; linkHref?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-black tracking-[0.32em] text-[#B85C2F] uppercase">{eyebrow}</p>
        <h2 className="pp-section-title mt-2 font-display text-[clamp(28px,4vw,48px)] leading-[1.02] font-medium">{title}</h2>
        {sub ? <p className="pp-section-subtitle mt-2 max-w-xl text-[15px] leading-relaxed text-black/60">{sub}</p> : null}
      </div>
      {link ? (
        <Link href={linkHref ?? "#"} className="group flex items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-[13px] font-black hover:bg-[#141210] hover:text-white">
          {link} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}


export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  const toggle = (e: React.MouseEvent) => {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    const apply = () => {
      root.classList.toggle("dark", next);
      try { localStorage.setItem("pp_theme", next ? "dark" : "light"); } catch {}
      setDark(next);
    };
    const doc = document as any;
    if (typeof doc.startViewTransition !== "function") {
      root.classList.add("theme-anim");
      apply();
      setTimeout(() => root.classList.remove("theme-anim"), 700);
      return;
    }
    const x = e.clientX, y = e.clientY;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const t = doc.startViewTransition(apply);
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
  };
  return (
    <button onClick={toggle} aria-label="Toggle light / night theme" title={dark ? "Switch to light" : "Switch to night"} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#E8DFD0] bg-white transition-transform hover:scale-110 active:scale-95">
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
