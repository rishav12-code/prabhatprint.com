"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Star, Truck, ShieldCheck, PenTool, BadgeCheck, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { HERO_ROTATING_WORDS, formatINR } from "@/lib/catalog-data";
import { ProductVisual, ProductCard, type ProductDTO } from "./product-ui";
import { HERO_IMG, catImg } from "@/lib/media";
import { Reveal, SectionHead } from "./chrome";

export function Hero() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setIdx((i) => (i + 1) % HERO_ROTATING_WORDS.length), 1700);
    return () => clearInterval(iv);
  }, []);
  const word = HERO_ROTATING_WORDS[idx];

  return (
    <section className="pp-hero relative hidden overflow-hidden lg:block">
      <div className="absolute inset-0 bg-[#FAF7F1]" />
      <div className="bg-grid-cream absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -top-20 right-0 h-full w-1/2 rounded-full bg-gradient-to-br from-[#FFE7C7] via-[#F3D9B8] to-transparent blur-3xl opacity-65" />

      <div className="pp-container pp-hero-grid mx-auto px-5">
        <div className="pp-hero-copy">
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="inline-block border-b-2 border-[#B85C2F]/40 pb-1 text-[11px] font-extrabold tracking-[0.24em] text-[#B85C2F]">
            PRINTING STUDIO • HALDWANI
          </motion.p>
          <h1 className="pp-hero-title">
            <motion.span initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="block">Your idea.</motion.span>
            <motion.span initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex items-baseline gap-x-[0.18em]">
              <span>On</span>
              <span className="pp-hero-word relative inline-flex h-[1.2em] items-end overflow-hidden tracking-[-0.02em]">
                <AnimatePresence mode="wait">
                  <motion.span key={word} initial={{ y: "80%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-80%", opacity: 0 }} transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }} className="inline-block whitespace-nowrap text-[#F28534]">
                    {word}.
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.span>
          </h1>
          <p className="mt-3 text-[11.5px] font-extrabold tracking-[0.23em] text-[#B85C2F]">YOUR IDEAS. OUR PRINTS.</p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="pp-hero-description text-black/65">
            Customise t-shirts, mugs and calendars with your logo, photo or words. Order just 2 pieces — or 2,000.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="pp-hero-buttons">
            <Link href="/customize/polo" className="group flex items-center gap-2 rounded-[10px] bg-[#141210] text-white transition-transform hover:scale-[1.02]">
              DESIGN A T-SHIRT <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/shop" className="flex items-center rounded-[10px] border border-black/25 hover:bg-[#141210] hover:text-white">SHOP ALL</Link>
          </motion.div>
          <div className="pp-hero-rating flex flex-wrap items-center gap-2 text-black/60">
            <span className="flex text-[#C06A3A]">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={12} fill="currentColor" />)}</span>
            <b className="text-black">4.8/5</b> from 5,000+ happy customers
          </div>
        </div>

        <div className="pp-hero-art">
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} data-keep className="pp-hero-photo overflow-hidden rounded-[24px] shadow-[0_24px_55px_rgba(120,70,25,0.22)]">
            <img src={HERO_IMG} alt="Custom-printed tees and desk calendar" fetchPriority="high" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/15 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-4 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-extrabold text-[#141210]">★ 4.8/5 • Quality checked</div>
          </motion.div>
          <motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} data-keep className="pp-hero-float overflow-hidden rounded-[18px] border-[3px] border-white shadow-xl">
            <img src={catImg("knop")} alt="Desk calendar" className="object-cover" />
            <div className="absolute right-2 bottom-2 rounded-full bg-[#141210] px-2 py-1 text-[9px] font-bold text-white">2026 DESK DECKS</div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function ShopByCategory({ categories }: { categories: any[] }) {
  const list = categories.slice(0, 8);
  return (
    <section className="pp-container pp-section mx-auto px-5 pt-12">
      <div className="pp-category-strip grid gap-8 lg:grid-cols-[240px_1fr]">
        <Reveal>
          <p className="text-[11px] font-black tracking-[0.3em] text-[#B85C2F] underline decoration-[#B85C2F]/30 underline-offset-8">SHOP BY CATEGORY</p>
          <p className="mt-4 text-[15px] leading-relaxed text-black/55">Every piece printed on demand in our Haldwani studio.</p>
          <div className="mt-6 flex flex-col gap-3 text-[14px] font-extrabold">
            <Link href="/shop" className="group flex items-center gap-2">View all products <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></Link>
            <Link href="/customize/polo" className="group flex items-center gap-2">Design your own <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></Link>
          </div>
        </Reveal>
        <div className="no-scrollbar -mx-5 flex gap-5 overflow-x-auto px-5 pb-2">
          {(list.length ? list : fallbackCats).map((c: any, i: number) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className="pp-category-tile group w-44 shrink-0 md:w-52">
              <div data-keep className="relative aspect-[3/4] overflow-hidden rounded-[18px] border border-black/5 transition-transform duration-500 group-hover:-translate-y-1.5 group-hover:shadow-xl">
                <img src={catImg(c.slug)} alt={c.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <p className="absolute bottom-3 left-3 text-[13px] font-black tracking-[0.12em] text-white uppercase">{c.name}</p>
              </div>
              <p className="mt-2.5 text-[13px] font-extrabold">{c.name}</p>
              <p className="text-[12px] text-black/50">{c.tagline}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function pickColor(i: number) {
  return ["#FFFFFF", "#E8DCC8", "#C96F3B", "#1E3A5F", "#7A8B6F", "#141210", "#FF8A1E", "#D9CFC0"][i % 8];
}
const fallbackCats = [
  { slug: "tshirts", name: "Custom T-shirts", tagline: "Premium cotton, your print" },
  { slug: "mugs", name: "Personalized Mugs", tagline: "Everyday keepsakes" },
  { slug: "standee", name: "Custom Standees", tagline: "Event-ready branding" },
  { slug: "knop", name: "Photo Calendars", tagline: "A year of memories" },
  { slug: "visiting-cards", name: "Business Cards", tagline: "First impressions" },
  { slug: "pads", name: "Corporate Gifts", tagline: "Curated gift sets" },
];

export function CategoryGrid({ categories }: { categories: any[] }) {
  return (
    <section className="pp-container pp-section mx-auto px-5 pt-12">
      <Reveal><SectionHead eyebrow="Bestsellers by need" title={<>Shop what you <span className="text-[#B85C2F] italic font-display">came for</span></>} sub="MOQ badges on every tile — no surprises at checkout." link="View everything" linkHref="/shop" /></Reveal>
      <div className="pp-section-grid mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
        {categories.map((c, i) => (
          <Reveal key={c.slug} delay={(i % 3) * 80}>
            <Link href={`/category/${c.slug}`} className="group block">
              <div data-keep className="relative aspect-[4/3.4] overflow-hidden rounded-[20px] border border-black/5 bg-[#EFE7D6] md:aspect-[4/2.6]">
                <img src={catImg(c.slug)} alt={c.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/58 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1.5 text-[11px] font-black shadow">{c.moqLabel}</span>
                <span className="absolute right-3 bottom-3 grid h-9 w-9 place-items-center rounded-full bg-white opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100"><ArrowUpRight size={17} /></span>
                <p className="absolute bottom-3 left-3 max-w-[75%] text-[15px] leading-snug font-black text-white">{c.name}</p>
              </div>
              <div className="flex items-center justify-between px-1 pt-2.5">
                <div>
                  <p className="text-[12px] font-semibold text-black/50">{c.productCount ?? "6 products"} • {c.varietyCount ?? 3} varieties</p>
                </div>
                <ArrowRight size={17} className="text-black/30 transition-transform group-hover:translate-x-1 group-hover:text-black" />
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Bestsellers({ products }: { products: ProductDTO[] }) {
  const feat = products.filter((p) => p.featured).slice(0, 8);
  const list = (feat.length ? feat : products).slice(0, 8);
  return (
    <section className="pp-container pp-section mx-auto px-5 pt-12">
      <Reveal><SectionHead eyebrow="Loved across India" title={<>Bestsellers, <span className="font-display italic text-[#B85C2F]">reprinted daily</span></>} sub="Real MOQs, live previews, bulk savings auto-applied." link="Shop all" linkHref="/shop" /></Reveal>
      <div className="pp-section-grid mt-7 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
      </div>
    </section>
  );
}

export function CustomizeCTA() {
  return (
    <section className="pp-container pp-section mx-auto px-5 pt-12">
      <Reveal>
        <div data-keep className="relative overflow-hidden rounded-[28px] bg-[#141210] text-white">
          <div className="bg-grid-dark absolute inset-0" />
          <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#FF8A1E]/25 blur-[90px]" />
          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#B85C2F]/30 blur-[80px]" />
          <div className="pp-feature-panel relative grid gap-8 p-8 md:grid-cols-2 md:p-12">
            <div>
              <p className="text-[11px] font-black tracking-[0.3em] text-[#FF8A1E]">CUSTOMIZATION STUDIO</p>
              <p className="pp-feature-title mt-3 font-display text-[clamp(30px,4.5vw,52px)] leading-[1.02]">Turn ideas into something uniquely yours.</p>
              <p className="mt-3 max-w-md text-[15px] text-white/60">Add names, photos & artwork. See a live 3D-style preview, pick colour + size, and we print exactly that.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/customize/polo" className="flex h-[52px] items-center gap-2 rounded-[10px] bg-white px-7 text-[13px] font-black tracking-[0.14em] text-black hover:bg-[#FF8A1E]">EXPLORE COLLECTION</Link>
                <Link href="/customize/polo" className="flex h-[52px] items-center rounded-[10px] border border-white/30 px-7 text-[13px] font-black tracking-[0.14em] hover:bg-white hover:text-black">CUSTOMIZE YOUR PRODUCT</Link>
              </div>
              <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-black">
                {["3D PREVIEW", "COLOUR-TRUE", "MOQ PROTECTED", "FREE DESIGN HELP"].map((t) => (
                  <span key={t} className="rounded-full border border-white/20 px-3 py-1.5 text-white/70">{t}</span>
                ))}
              </div>
            </div>
            <div className="perspective-1200 grid place-items-center">
              <div className="pp-feature-image preserve-3d w-full max-w-sm overflow-hidden rounded-[22px] border border-white/15 bg-white/5 p-3 backdrop-blur" style={{ transform: "rotateY(-8deg) rotateX(3deg)" }}>
                <div className="aspect-[4/3.6] overflow-hidden rounded-[16px]">
                  <img src={HERO_IMG} alt="Your idea tee" className="h-full w-full object-cover" />
                </div>
                <div className="flex items-center justify-between px-2 py-3">
                  <div><p className="text-[11px] font-bold tracking-[0.24em] text-white/50">SIGNATURE TEE</p><p className="font-extrabold">Your Idea Tee • ₹299</p></div>
                  <Link href="/customize/polo" className="rounded-full bg-white px-5 py-2.5 text-[12px] font-black text-black">Design →</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function PromiseSection() {
  const items = [
    { n: "01", t: "Print-Perfect Guarantee", d: "Every piece is quality-checked and hand-finished. If your print arrives flawed, we reprint free — no questions." },
    { n: "02", t: "Free Design Polish", d: "Send any logo or photo — our designers clean, align and colour-fix it free, forever. Your shine never fades." },
    { n: "03", t: "Premium Gift Packaging", d: "Kraft boxes, handwritten notes and ribbon finishing — every order arrives ready to gift." },
    { n: "04", t: "7-Day Easy Reprint", d: "Not in love? Tell us within 7 days and we reprint or exchange. Shopping with PRABHAT is risk-free." },
  ];
  return (
    <section className="pp-promise mt-12 bg-[#EFE7D6]/60 py-12">
      <div className="pp-container mx-auto px-5">
        <Reveal>
          <p className="text-[11px] font-black tracking-[0.3em] text-[#8A6D3B]">THE PRABHAT PROMISE</p>
          <h2 className="pp-promise-title mt-2 max-w-xl font-display text-[clamp(32px,5vw,60px)] leading-[1.0]">Why shoppers choose PRABHAT</h2>
          <p className="mt-3 text-black/55">Where shine meets elegance — and every purchase comes with promises we actually keep.</p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((c, i) => (
            <Reveal key={c.n} delay={i * 90}>
              <div className="pp-promise-card h-full rounded-[24px] border border-[#E3D5B8] bg-white p-6 transition-transform duration-500 hover:-translate-y-1.5 hover:shadow-xl">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#141210] text-[12px] font-black text-white">{c.n}</span>
                <p className="mt-4 text-[17px] font-extrabold">{c.t}</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-black/55">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4 rounded-[20px] bg-white p-5">
          <span className="flex items-center gap-2 text-sm font-bold"><Truck size={17} /> Ships in 2–5 days</span>
          <span className="hidden h-5 w-px bg-black/10 sm:block" />
          <span className="flex items-center gap-2 text-sm font-bold"><ShieldCheck size={17} /> Secure UPI checkout</span>
          <span className="hidden h-5 w-px bg-black/10 sm:block" />
          <span className="flex items-center gap-2 text-sm font-bold"><BadgeCheck size={17} /> GST invoice available</span>
          <Link href="/track" className="ml-auto flex items-center gap-1 rounded-full bg-[#141210] px-5 py-2.5 text-[12px] font-black text-white">TRACK ORDER <ArrowRight size={14} /></Link>
        </div>
      </div>
    </section>
  );
}

export function Reviews() {
  const revs = [
    { n: "Rohit Bisht", c: "Haldwani", t: "Ordered 50 team tees. Colour matched our logo perfectly. MOQ of 2 let us test first — genius.", p: "T-Shirts" },
    { n: "Priya Agarwal", c: "Delhi", t: "Velvet visiting cards with gold foil — clients literally keep my card. 1 set = 100 cards, counted exact.", p: "Visiting Cards" },
    { n: "Café Buransh", c: "Nainital", t: "Tri-fold menus survived a full monsoon season. Wipeable lamination actually works.", p: "Menus" },
  ];
  return (
    <section className="pp-container pp-section mx-auto px-5 pt-12">
      <Reveal><SectionHead eyebrow="5,000+ reviews" title={<>Loved, reordered, <span className="font-display italic text-[#B85C2F]">gifted</span></>} /></Reveal>
      <div className="pp-section-grid mt-7 grid gap-4 md:grid-cols-3">
        {revs.map((r, i) => (
          <Reveal key={r.n} delay={i * 90}>
            <div className="pp-promise-card h-full rounded-[24px] border border-[#E9DFCC] bg-white p-6">
              <div className="flex text-[#C06A3A]">{Array.from({ length: 5 }).map((_, k) => <Star key={k} size={14} fill="currentColor" />)}</div>
              <p className="pp-review-copy mt-3 text-[15px] leading-relaxed font-semibold">“{r.t}”</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#141210] text-sm font-black text-white">{r.n[0]}</span>
                <div><p className="text-sm font-extrabold">{r.n} • {r.c}</p><p className="text-xs text-black/45">Verified • {r.p}</p></div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}


// ---------------- Trusted by ----------------
type Brand = { n: string; img?: string; c?: string; sub?: string };
const COMPANIES: Brand[] = [
  { n: "Taj", img: "/brands/taj.png" }, { n: "HP Petrol Pumps", img: "/brands/w_hp.png" }, { n: "Indian Oil", img: "/brands/w_iocl.png" },
  { n: "Bajaj", img: "/brands/w_bajaj.png" }, { n: "KIA", c: "#05141F" }, { n: "SBI", c: "#1E4FA3" }, { n: "Axis Bank", c: "#97144D" },
  { n: "Radisson", img: "/brands/radisson.png" }, { n: "Tata Motors", c: "#00357A" }, { n: "Ashok Leyland", c: "#0B4EA2" },
  { n: "Mahindra", img: "/brands/w_mahindra.png" }, { n: "Warivo", img: "/brands/warivo.png" }, { n: "Punjab National Bank", c: "#A20A3A" },
  { n: "ICICI Lombard", c: "#B0282E" }, { n: "Vedanta", c: "#0067B1" }, { n: "Samsung", img: "/brands/samsung.png" }, { n: "LIC", img: "/brands/lic.png" },
];
const GOVT: Brand[] = [
  { n: "FCI", c: "#1B5E20", sub: "Food Corporation of India" }, { n: "UFTI", c: "#2E7D32", sub: "Uttarakhand Forest Training Institute" },
  { n: "Social Welfare", c: "#6A1B9A", sub: "Directorate, Uttarakhand" }, { n: "DRDO", c: "#0D47A1", sub: "Defence R&D Organisation" },
  { n: "Air Force", img: "/brands/w_iaf.png", sub: "Bawali" }, { n: "NHAI", img: "/brands/nhai.png", sub: "National Highways Authority" },
];

function BrandTile({ b }: { b: Brand }) {
  return (
    <div className="flex w-[124px] shrink-0 flex-col items-center gap-2 text-center">
      <div data-keep className="grid h-[104px] w-[104px] place-items-center rounded-full bg-white shadow-[0_10px_30px_rgba(20,18,16,0.12)] ring-1 ring-black/5">
        {b.img ? (
          <img src={b.img} alt={b.n} loading="lazy" className="max-h-[58px] max-w-[70px] object-contain" />
        ) : (
          <span className="px-2 text-[14px] leading-[1.05] font-black tracking-tight uppercase" style={{ color: b.c }}>{b.n}</span>
        )}
      </div>
      <p className="text-[11.5px] leading-tight font-bold">{b.n}{b.sub ? <span className="block text-[10px] font-semibold text-black/45">{b.sub}</span> : null}</p>
    </div>
  );
}

export function TrustedBy() {
  return (
    <section className="pp-section overflow-hidden pt-14">
      <div className="pp-container mx-auto px-5 text-center">
        <p className="text-[15px] font-extrabold">✦ Trusted By ✦</p>
        <h2 className="pp-trust-title font-logo mt-1 text-[clamp(30px,5.4vw,60px)] leading-[1]"><span className="text-[#F28534]">LEADING BRANDS</span> <span className="text-[#1B2A5B]">&amp; GOVERNMENT</span></h2>
        <p className="mt-2 text-[13px] text-black/55">Companies and departments we have printed and branded for.</p>
      </div>
      <div className="group mt-8 flex overflow-hidden">
        <div className="animate-marquee flex shrink-0 gap-6 pr-6 group-hover:[animation-play-state:paused]">
          {[...COMPANIES, ...COMPANIES].map((b, i) => <BrandTile key={i} b={b} />)}
        </div>
      </div>
      <p className="mt-8 text-center text-[11px] font-black tracking-[0.3em] text-[#B85C2F]">GOVERNMENT SECTOR</p>
      <div className="mx-auto mt-4 flex max-w-5xl flex-wrap justify-center gap-x-6 gap-y-5 px-5">
        {GOVT.map((b) => <BrandTile key={b.n} b={b} />)}
      </div>
    </section>
  );
}

// ---------------- Mobile app-style home ----------------
export function MobileHome({ categories, products }: { categories: any[]; products: ProductDTO[] }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setIdx((i) => (i + 1) % HERO_ROTATING_WORDS.length), 1700);
    return () => clearInterval(iv);
  }, []);
  const feat = products.filter((p) => p.featured);
  const list = feat.length >= 3 ? feat : products;
  const [big, s1, s2] = list;
  const trending = products.filter((p) => p.badge).slice(0, 10);
  const chip = "shrink-0 rounded-full px-4 py-2.5 text-[12.5px] font-bold";
  const Head = ({ t, href }: { t: string; href: string }) => (
    <div className="mt-6 mb-3 flex items-center justify-between">
      <h2 className="text-[20px] font-extrabold tracking-tight">{t}</h2>
      <Link href={href} className="flex items-center gap-1 text-[12.5px] font-semibold text-black/55">Shop all <ArrowRight size={14} /></Link>
    </div>
  );
  const Small = ({ p }: { p: ProductDTO }) => (
    <Link href={`/product/${p.id}`} className="flex flex-1 items-center gap-3 rounded-[20px] bg-white/85 p-2.5 shadow-[0_8px_24px_rgba(20,18,16,0.07)]">
      <span data-keep className="h-[70px] w-[70px] shrink-0 overflow-hidden rounded-[14px]"><img src={catImg(p.categorySlug)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /></span>
      <span className="min-w-0"><span className="line-clamp-2 text-[13px] leading-snug font-bold">{p.name}</span><span className="mt-0.5 block text-[14px] font-black">{formatINR(p.basePrice)}</span></span>
    </Link>
  );
  return (
    <div className="px-4 pt-[150px] pb-2 lg:hidden" style={{ background: "linear-gradient(175deg,#FFE9D2 0%,#F1F5F0 34%,#FAF7F1 62%)" }}>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        <Link href="/shop" className={`${chip} bg-[#141210] text-white`}>🏆 Best Sellers</Link>
        <Link href="/customize/polo" className={`${chip} bg-white/85`}>✦ Design Studio</Link>
        <Link href="/shop?cat=business" className={`${chip} bg-white/85`}>Business Printing</Link>
        <Link href="/shop?cat=bulk" className={`${chip} bg-white/85`}>Bulk Orders</Link>
      </div>

      <h1 className="mt-5 text-[40px] leading-[1] font-black tracking-[-0.035em]">
        Your idea.
        <span className="flex items-baseline gap-2">On
          <span className="relative inline-flex h-[1.2em] items-end overflow-hidden text-[0.58em]">
            <AnimatePresence mode="wait">
              <motion.span key={idx} initial={{ y: "80%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-80%", opacity: 0 }} transition={{ duration: 0.34 }} className="inline-block whitespace-nowrap text-[#F28534]">
                {HERO_ROTATING_WORDS[idx]}.
              </motion.span>
            </AnimatePresence>
          </span>
        </span>
      </h1>

      {big ? (
        <>
          {Head({ t: "Premium", href: "/shop" })}
          <div className="grid grid-cols-[1.05fr_1fr] gap-3">
            <Link href={`/product/${big.id}`} data-keep className="relative overflow-hidden rounded-[24px] shadow-[0_12px_30px_rgba(20,18,16,0.12)]">
              <img src={catImg(big.categorySlug)} alt={big.name} className="h-full min-h-[190px] w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 right-3 text-white"><span className="line-clamp-1 block text-[13px] font-bold">{big.name}</span><span className="text-[15px] font-black">{formatINR(big.basePrice)}</span></span>
            </Link>
            <div className="flex flex-col gap-3">{s1 ? Small({ p: s1 }) : null}{s2 ? Small({ p: s2 }) : null}</div>
          </div>
        </>
      ) : null}

      <h2 className="mt-6 mb-3 text-[20px] font-extrabold tracking-tight">Get inspired</h2>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="flex shrink-0 items-center gap-2 rounded-full bg-white/85 py-1.5 pr-4 pl-1.5 text-[12.5px] font-bold shadow-[0_4px_14px_rgba(20,18,16,0.05)]">
            <img src={catImg(c.slug)} alt="" loading="lazy" decoding="async" className="h-8 w-8 rounded-full object-cover" /> {c.name}
          </Link>
        ))}
      </div>

      {Head({ t: "Trending at Prabhat", href: "/shop" })}
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
        {trending.map((p) => (
          <Link key={p.id} href={`/product/${p.id}`} className="flex w-[250px] shrink-0 items-center gap-3 rounded-[22px] bg-white/85 p-2.5 shadow-[0_8px_24px_rgba(20,18,16,0.07)]">
            <span data-keep className="h-[84px] w-[84px] shrink-0 overflow-hidden rounded-[16px]"><img src={catImg(p.categorySlug)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /></span>
            <span className="min-w-0">
              <span className="text-[11px] font-bold text-[#0E7C66]">{p.categoryName}</span>
              <span className="line-clamp-2 block text-[14px] leading-snug font-bold">{p.name}</span>
              <span className="mt-0.5 block text-[15px] font-black">{formatINR(p.basePrice)} <span className="text-[10px] font-bold text-black/40">min {p.moq} {p.unitLabel}</span></span>
            </span>
          </Link>
        ))}
      </div>

      {Head({ t: "All categories", href: "/shop" })}
      <div className="grid grid-cols-2 gap-3">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} data-keep className="relative aspect-[4/3.3] overflow-hidden rounded-[20px]">
            <img src={catImg(c.slug)} alt={c.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
            <span className="absolute top-2 left-2 rounded-full bg-white px-2.5 py-1 text-[10px] font-black text-black">{c.moqLabel}</span>
            <span className="absolute bottom-2.5 left-3 text-[13.5px] font-black text-white">{c.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
