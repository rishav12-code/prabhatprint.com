"use client";
import { loadCatalog } from "@/lib/catalog-client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ProductCard, type ProductDTO } from "@/components/product-ui";
import { Reveal } from "@/components/chrome";
import { catImg } from "@/lib/media";

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [cats, setCats] = useState<any[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [variety, setVariety] = useState("all");

  useEffect(() => {
    loadCatalog().then((j) => {
      setCats(j.categories ?? []);
      setProducts((j.products ?? []).filter((p: ProductDTO) => p.categorySlug === slug));
    }).catch(() => {});
  }, [slug]);

  const cat = cats.find((c) => c.slug === slug);
  const varieties = useMemo(() => cat?.varieties ?? [], [cat]);
  const list = variety === "all" ? products : products.filter((p) => p.varietySlug === variety);

  return (
    <div className="pp-page pp-container mx-auto px-5 pt-[150px] md:pt-[130px]">
      <p className="flex items-center gap-1.5 text-[12px] font-bold text-black/45">
        <Link href="/" className="hover:text-black">Home</Link> <ChevronRight size={13} />
        <Link href="/shop" className="hover:text-black">Shop</Link> <ChevronRight size={13} />
        <span className="text-black">{cat?.name ?? slug}</span>
      </p>

      <div className="pp-category-banner mt-4 grid gap-6 overflow-hidden rounded-[28px] border border-[#E9DFCC] bg-white p-6 md:grid-cols-[1fr_320px] md:p-10">
        <div>
          <span className="inline-block rounded-full bg-[#141210] px-3.5 py-1.5 text-[11px] font-black text-white">{cat?.moqLabel ?? ""} • enforced</span>
          <h1 className="pp-page-title mt-3 font-display text-[clamp(34px,5vw,60px)] leading-[1.0]">{cat?.name ?? "Loading…"}</h1>
          <p className="mt-2 max-w-lg text-[15px] text-black/55">{cat?.description ?? cat?.tagline ?? ""}</p>
          <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto">
            {[{ slug: "all", name: "All varieties" }, ...varieties].map((v: any) => (
              <button key={v.slug} onClick={() => setVariety(v.slug)} className={`shrink-0 rounded-full px-5 py-2.5 text-[13px] font-black ${variety === v.slug ? "bg-[#141210] text-white" : "bg-[#F1E9D7] hover:bg-[#E4D6B8]"}`}>
                {v.name}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[13px] font-semibold text-black/55">
            {varieties.map((v: any) => (
              <span key={v.slug}>• {v.name} — {v.description}</span>
            ))}
          </div>
        </div>
        <div data-keep className="relative aspect-[4/3] overflow-hidden rounded-[20px]">
          <img src={catImg(slug)} alt={cat?.name ?? slug} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          <p className="absolute bottom-4 left-4 text-[15px] font-black tracking-[0.16em] text-white uppercase">{cat?.name ?? slug}</p>
        </div>
      </div>

      {varieties.length > 0 && variety === "all" ? (
        varieties.map((v: any) => {
          const vp = products.filter((p) => p.varietySlug === v.slug);
          if (!vp.length) return null;
          return (
            <div key={v.slug} className="mt-10">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[11px] font-black tracking-[0.28em] text-[#B85C2F]">{cat?.name?.toUpperCase()}</p>
                  <h2 className="mt-1 text-[24px] font-black md:text-[30px]">{v.name}</h2>
                  <p className="text-sm text-black/50">{v.description} • {vp.length} products</p>
                </div>
                <button onClick={() => setVariety(v.slug)} className="hidden items-center gap-1 rounded-full border border-black/15 px-4 py-2 text-[12px] font-black md:flex">View <ArrowRight size={14} /></button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
                {vp.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
              </div>
            </div>
          );
        })
      ) : (
        <div className="pp-section-grid mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
      )}
      <div className="h-12" />
    </div>
  );
}
