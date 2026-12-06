"use client";
import { loadCatalog } from "@/lib/catalog-client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, ArrowLeft, RefreshCw } from "lucide-react";
import { ProductConfigurator } from "@/components/product-configurator";
import { ProductCard, type ProductDTO } from "@/components/product-ui";

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [all, setAll] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const j = await loadCatalog(retry > 0);
        if (controller.signal.aborted) return;
        setAll(j.products ?? []); setError("");
      } catch (e) { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Unable to load product."); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    };
    setLoading(true); load();
    const focus = () => { load(); };
    window.addEventListener("focus", focus);
    return () => { controller.abort(); window.removeEventListener("focus", focus); };
  }, [id, retry]);
  const p = all.find(x => String(x.id) === id);
  if (loading) return <div className="pdp-page"><div className="pdp-inner grid gap-8 lg:grid-cols-2" aria-busy="true" aria-label="Loading product"><div className="shimmer-line h-[460px] rounded-2xl" /><div className="space-y-5">{[68, 40, 160, 200].map((h, i) => <div key={i} className="shimmer-line rounded-xl" style={{ height: h }} />)}</div></div></div>;
  if (error || !p) return <div className="pdp-page"><div className="mx-auto max-w-xl rounded-2xl border border-black/10 p-10 text-center"><h1 className="text-xl font-semibold">{error || "This product isn't available right now."}</h1><button onClick={() => setRetry(v => v + 1)} className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm text-white"><RefreshCw size={14} /> Try again</button><Link className="mt-4 block text-sm underline" href="/shop">Back to shop</Link></div></div>;
  const related = all.filter(x => x.categorySlug === p.categorySlug && x.id !== p.id).slice(0, 4);
  return <div className="pdp-page"><div className="pdp-inner">
    <nav aria-label="Breadcrumb" className="pdp-breadcrumb"><Link href="/shop"><ArrowLeft size={11} className="mr-1 inline" /> Shop</Link><ChevronRight size={10} /><Link href={`/category/${p.categorySlug}`}>{p.categoryName}</Link><ChevronRight size={10} /><span>{p.varietyName}</span></nav>
    <ProductConfigurator key={p.id} product={p} />
    <details className="pdp-details"><summary>Product details & print specifications</summary><p>{p.description}</p><dl className="pdp-specs">{Object.entries(p.specs ?? {}).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}<div><dt>Minimum order</dt><dd>{p.moq} {p.unitLabel}{p.unitLabel === "set" ? " (100 cards per set)" : ""}</dd></div></dl></details>
    {!!related.length && <section className="mt-10"><div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold">You might also like</h2><Link href={`/category/${p.categorySlug}`} className="text-xs text-black/50">View all →</Link></div><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}</div></section>}
  </div></div>;
}
