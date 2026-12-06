"use client";
import { loadCatalog } from "@/lib/catalog-client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard, type ProductDTO } from "@/components/product-ui";
import { Reveal } from "@/components/chrome";

function ShopInner() {
  const sp = useSearchParams();
  const [cats, setCats] = useState<any[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cat, setCat] = useState(sp.get("cat") ?? "all");
  const [variety, setVariety] = useState("all");
  const [sort, setSort] = useState("pop");

  useEffect(() => { setQ(sp.get("q") ?? ""); setCat(sp.get("cat") ?? "all"); }, [sp]);

  useEffect(() => {
    loadCatalog().then((j) => {
      setCats(j.categories ?? []);
      setProducts(j.products ?? []);
    }).catch(() => {});
  }, []);

  const varieties = useMemo(() => {
    if (cat === "all" || cat === "business" || cat === "bulk") return [];
    const c = cats.find((x) => x.slug === cat);
    return c?.varieties ?? [];
  }, [cats, cat]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (cat === "business") list = list.filter((p) => ["visiting-cards", "letterheads", "menus", "standee"].includes(p.categorySlug));
    else if (cat === "bulk") list = list.filter((p) => p.moq >= 4);
    else if (cat !== "all") list = list.filter((p) => p.categorySlug === cat);
    if (variety !== "all") list = list.filter((p) => p.varietySlug === variety);
    if (q.trim()) {
      const s = q.toLowerCase();
      list = list.filter((p) => (p.name + " " + p.description + " " + p.categoryName).toLowerCase().includes(s));
    }
    if (sort === "low") list.sort((a, b) => a.basePrice - b.basePrice);
    if (sort === "high") list.sort((a, b) => b.basePrice - a.basePrice);
    if (sort === "pop") list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    return list;
  }, [products, cat, variety, q, sort]);

  return (
    <div className="pp-page pp-container mx-auto px-5 pt-[150px] md:pt-[130px]">
      <p className="text-[11px] font-black tracking-[0.3em] text-[#B85C2F]">THE PRINT SHELF</p>
      <h1 className="pp-page-title mt-2 font-display text-[clamp(32px,5vw,56px)]">Shop all <span className="italic text-[#B85C2F]">prints</span></h1>
      <p className="mt-1 text-black/55">{filtered.length} products • MOQ enforced • bulk savings auto-applied</p>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex h-12 flex-1 items-center gap-2 rounded-full border border-black/12 bg-white px-5">
          <Search size={17} className="opacity-50" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search T-shirts, mugs, cards, frames…" className="w-full bg-transparent text-sm font-semibold outline-none" />
        </div>
        <div className="flex gap-2">
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-12 rounded-full border border-black/12 bg-white px-4 text-sm font-bold outline-none">
            <option value="pop">Most popular</option>
            <option value="low">Price: low → high</option>
            <option value="high">Price: high → low</option>
          </select>
        </div>
      </div>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {[{ slug: "all", name: "All" }, { slug: "business", name: "Business Printing" }, { slug: "bulk", name: "Bulk Orders" }, ...cats].map((c: any) => (
          <button
            key={c.slug}
            onClick={() => { setCat(c.slug); setVariety("all"); }}
            className={`shrink-0 rounded-full px-5 py-2.5 text-[13px] font-black transition-all ${cat === c.slug ? "bg-[#141210] text-white" : "border border-black/12 bg-white hover:border-black"}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {varieties.length > 0 ? (
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
          {[{ slug: "all", name: "All varieties" }, ...varieties].map((v: any) => (
            <button
              key={v.slug}
              onClick={() => setVariety(v.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-bold ${variety === v.slug ? "bg-[#B85C2F] text-white" : "bg-[#EFE7D6] text-black/70"}`}
            >
              {v.name}
            </button>
          ))}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-[24px] border border-dashed border-black/20 bg-white p-12 text-center">
          <p className="font-display text-2xl">Nothing found for “{q}”</p>
          <p className="mt-1 text-sm text-black/50">Try “mug”, “card” or “tee”.</p>
          <button onClick={() => { setQ(""); setCat("all"); setVariety("all"); }} className="mt-4 rounded-full bg-[#141210] px-6 py-3 text-sm font-black text-white">Clear filters</button>
        </div>
      ) : (
        <div className="pp-section-grid mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {filtered.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
      )}
      <div className="h-10" />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="pt-40 text-center font-bold">Loading shelf…</div>}>
      <ShopInner />
    </Suspense>
  );
}
