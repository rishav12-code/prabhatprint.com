"use client";
import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import type { Product } from "@/db/schema";

type Editable = Pick<Product, "id" | "name" | "basePrice" | "mrp" | "moq" | "unitLabel" | "badge" | "active" | "featured">;
export function AdminProductEditor({ p, category, minimum, onSave }: { p: Editable; category: string; minimum: number; onSave: (id: number, patch: Record<string, unknown>) => Promise<boolean> }) {
  const [form, setForm] = useState({ basePrice: String(p.basePrice), mrp: String(p.mrp), moq: String(p.moq), badge: p.badge });
  const [busy, setBusy] = useState(false);
  useEffect(() => { setForm({ basePrice: String(p.basePrice), mrp: String(p.mrp), moq: String(p.moq), badge: p.badge }); }, [p.basePrice, p.mrp, p.moq, p.badge]);
  const dirty = Number(form.basePrice) !== p.basePrice || Number(form.mrp) !== p.mrp || Number(form.moq) !== p.moq || form.badge !== p.badge;
  const save = async (patch: Record<string, unknown>) => {
    setBusy(true);
    try { return await onSave(p.id, patch); } finally { setBusy(false); }
  };
  return <form onSubmit={async e => { e.preventDefault(); await save({ basePrice: Number(form.basePrice), mrp: Number(form.mrp), moq: Number(form.moq), badge: form.badge }); }} className={`admin-card rounded-[20px] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,.04)] ${p.active ? "" : "opacity-70"}`}>
    <div className="flex items-start justify-between gap-2"><div><p className="text-[14px] font-semibold">{p.name}</p><p className="text-[11.5px] text-black/45">{category} · min {p.moq} {p.unitLabel}</p></div><button type="button" disabled={busy} onClick={() => save({ active: !p.active })} className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ${p.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>{p.active ? "LIVE" : "HIDDEN"}</button></div>
    <div className="mt-3 grid grid-cols-4 gap-2">
      {([['basePrice', 'PRICE'], ['mrp', 'MRP'], ['moq', 'MOQ'], ['badge', 'BADGE']] as const).map(([key, label]) => <label key={key} className="text-[10px] font-semibold text-black/50">{label}<input aria-label={`${label} for ${p.name}`} type={key === "badge" ? "text" : "number"} required={key !== "badge"} step={key === "badge" ? undefined : 1} min={key === "moq" ? minimum : key === "badge" ? undefined : 1} max={key === "moq" ? 2000 : undefined} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-black/10 bg-[#F6F5F2] px-3 text-[13px] font-semibold outline-none focus:border-[#F28534]" /></label>)}
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><button type="button" disabled={busy} onClick={() => save({ featured: !p.featured })} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${p.featured ? "bg-[#FFF0DE] text-[#9f5c14]" : "bg-[#F1EEE8] text-black/60"}`}>{p.featured ? "★ Featured" : "☆ Make featured"}</button><button type="submit" disabled={busy || !dirty} className="flex h-8 items-center gap-1.5 rounded-lg bg-[#242424] px-3 text-[11px] font-semibold text-white disabled:opacity-35">{busy ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save changes</button></div>
  </form>;
}
