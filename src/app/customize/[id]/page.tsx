"use client";
import { loadCatalog } from "@/lib/catalog-client";

import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Shirt, Type, Users, Image as ImageIcon, Shapes, LayoutTemplate, Ruler, Save, Undo2, Redo2, Eye, Tag, Rotate3d,
  Minimize2, Upload, Smartphone, Trash2, Minus, Plus, X, Copy, ShoppingBag, Check, ChevronRight, Bold, Italic, Loader2, MessageCircle,
} from "lucide-react";
import { LogoMark } from "@/components/brand";
import { AREA, Mockup, type Side } from "@/components/studio-mockups";
import { AdaptiveArtwork } from "@/components/live-product";
import { TEE_CUT, POLO_FRONT } from "@/lib/media";
import { QtyStepper, PriceBreakup, isLight, type ProductDTO } from "@/components/product-ui";
import { useCart, useToast, authFetch } from "@/lib/store";
import { formatINR, qtyPrice } from "@/lib/catalog-data";

type El = {
  id: string; type: "text" | "image"; side: Side; x: number; y: number;
  text?: string; font?: string; color?: string; size?: number; bold?: boolean; italic?: boolean;
  src?: string; w?: number; rot?: number;
};
type Tool = "color" | "text" | "names" | "uploads" | "graphics" | "template" | "size";

const FONTS = [
  { f: "Plus Jakarta Sans", l: "Jakarta" },
  { f: "Bebas Neue", l: "Bebas" },
  { f: "Fraunces", l: "Fraunces" },
  { f: "Pacifico", l: "Pacifico" },
  { f: "Great Vibes", l: "Script" },
  { f: "Courier New", l: "Mono" },
];
const INKS = ["#141210", "#FFFFFF", "#B85C2F", "#F28534", "#1E3A5F", "#0B6B4F", "#B91C1C", "#C9A227", "#6D28D9", "#EC4899"];
const GRAPHICS = ["★", "♥", "✦", "☀", "✿", "⚡", "☕", "♛", "✈", "⛰", "☘", "✓", "❖", "♫", "⚽", "✌"];
const COLOR_NAMES: Record<string, string> = {
  "#FFFFFF": "White", "#0F0F0F": "Black", "#141210": "Jet Black", "#C96F3B": "Clay", "#B85C2F": "Terracotta", "#7A8B6F": "Sage",
  "#D9CFC0": "Sand", "#1E3A5F": "Navy", "#FF8A1E": "Orange", "#2B3A4A": "Slate", "#F3EDE1": "Cream", "#EDE5D6": "Oat", "#C0C0C0": "Steel",
};

const uid = () => Math.random().toString(36).slice(2, 9);

const TOOLS: { k: Tool; l: string; icon: React.ReactNode }[] = [
  { k: "color", l: "Material colour", icon: <Shirt size={20} /> },
  { k: "text", l: "Text", icon: <Type size={20} /> },
  { k: "names", l: "Names", icon: <Users size={20} /> },
  { k: "uploads", l: "Uploads", icon: <ImageIcon size={20} /> },
  { k: "graphics", l: "Graphics", icon: <Shapes size={20} /> },
  { k: "template", l: "Template", icon: <LayoutTemplate size={20} /> },
  { k: "size", l: "Size & Qty", icon: <Ruler size={20} /> },
];

async function compressImage(file: File): Promise<string> {
  const data: string = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file); });
  const img: HTMLImageElement = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = data; });
  const max = 900;
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return file.type === "image/png" ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.86);
}

export default function StudioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { add, triggerFly } = useCart();
  const { push } = useToast();

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [pid, setPid] = useState(id);
  const p = useMemo(() => products.find((x) => String(x.id) === String(pid)) ?? products.find((x) => x.categorySlug === "tshirts") ?? products[0] ?? null, [products, pid]);

  const [color, setColor] = useState("#FFFFFF");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [side, setSide] = useState<Side>("front");
  const [tool, setTool] = useState<Tool>("uploads");
  const [panelOpen, setPanelOpen] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [preview, setPreview] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [uploads, setUploads] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [specsOpen, setSpecsOpen] = useState(false);
  // 3D viewer
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const [spin, setSpin] = useState(true);
  const spinRef = useRef(false);
  spinRef.current = spin;
  const dragRef = useRef(false);
  const autoRotate = useRef(0.35);
  useEffect(() => {
    if (!spin || !preview) return;
    let raf = 0;
    const step = () => {
      if (!dragRef.current) {
        setRot((r) => ({ ...r, y: (r.y + autoRotate.current) % 360 }));
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [spin, preview]);

  const start3d = (e: React.PointerEvent) => {
    dragRef.current = true;
    const sx = e.clientX, sy = e.clientY, oy = rot.y, ox = rot.x;
    const move = (ev: PointerEvent) => setRot({ y: oy + (ev.clientX - sx) * 0.6, x: Math.max(-30, Math.min(30, ox - (ev.clientY - sy) * 0.4)) });
    const up = () => { dragRef.current = false; window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  // elements + history
  const [els, setEls] = useState<El[]>([]);
  const elsRef = useRef<El[]>([]);
  elsRef.current = els;
  const hist = useRef<El[][]>([[]]);
  const hi = useRef(0);
  const [, setTick] = useState(0);
  const commit = useCallback((next: El[]) => {
    hist.current = hist.current.slice(0, hi.current + 1);
    hist.current.push(next);
    if (hist.current.length > 60) hist.current.shift();
    hi.current = hist.current.length - 1;
    setEls(next); setSavedId(null); setTick((t) => t + 1);
  }, []);
  const undo = useCallback(() => { if (hi.current > 0) { hi.current--; setEls(hist.current[hi.current]); setTick((t) => t + 1); } }, []);
  const redo = useCallback(() => { if (hi.current < hist.current.length - 1) { hi.current++; setEls(hist.current[hi.current]); setTick((t) => t + 1); } }, []);

  const areaRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const phoneFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadCatalog().then((j) => setProducts(j.products ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (products.length && p && !products.some((item) => String(item.id) === pid)) setPid(String(p.id));
  }, [products, p, pid]);

  useEffect(() => {
    if (!p) return;
    setColor(p.colors[0] ?? "#FFFFFF");
    setSize(p.sizes[0] ?? "Standard");
    setQty(p.moq);
    setSavedId(null);
    try {
      const raw = sessionStorage.getItem(`pp_draft_${p.id}`);
      if (raw) {
        const draft = JSON.parse(raw);
        if (p.colors.includes(draft.color)) setColor(draft.color);
        if (p.sizes.includes(draft.size)) setSize(draft.size);
        if (Number.isInteger(draft.qty)) setQty(Math.min(2000, Math.max(p.moq, draft.qty)));
        if (Array.isArray(draft.designJson?.elements)) {
          commit(draft.designJson.elements);
          if (draft.artwork) setUploads([draft.artwork]);
        }
        sessionStorage.removeItem(`pp_draft_${p.id}`);
      }
    } catch {}
  }, [p, commit]);
  useEffect(() => { setSavedId(null); }, [color, size, qty]);

  // lock page scroll while in studio
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const sel = els.find((e) => e.id === selected) ?? null;
  const defaultInk = isLight(color) ? "#141210" : "#FFFFFF";

  const update = (idv: string, patch: Partial<El>) => commit(elsRef.current.map((e) => (e.id === idv ? { ...e, ...patch } : e)));
  const remove = (idv: string) => { commit(elsRef.current.filter((e) => e.id !== idv)); setSelected(null); };
  const duplicate = (idv: string) => {
    const e = elsRef.current.find((x) => x.id === idv); if (!e) return;
    const n = { ...e, id: uid(), x: Math.min(95, e.x + 6), y: Math.min(95, e.y + 6) };
    commit([...elsRef.current, n]); setSelected(n.id);
  };
  const addText = (text: string, opts: Partial<El> = {}) => {
    const e: El = { id: uid(), type: "text", side, x: 50, y: 50, text, font: "Plus Jakarta Sans", color: defaultInk, size: 5, bold: true, ...opts };
    commit([...elsRef.current, e]); setSelected(e.id); setTool("text"); setPanelOpen(true);
  };
  const addImage = (src: string) => {
    const e: El = { id: uid(), type: "image", side, x: 50, y: 50, src, w: 26 };
    commit([...elsRef.current, e]); setSelected(e.id); setTool("uploads");
  };
  const onFile = async (f?: File | null) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { push({ title: "Please upload an image (PNG / JPG)" }); return; }
    try {
      const src = await compressImage(f);
      setUploads((u) => [src, ...u].slice(0, 12));
      addImage(src);
      push({ title: "Design uploaded ✓", desc: "Drag it to position • pull a corner handle to resize" });
    } catch { push({ title: "Could not read that image" }); }
  };

  // keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
      else if ((e.key === "Delete" || e.key === "Backspace") && selected) { e.preventDefault(); remove(selected); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, undo, redo]);

  // drag
  const startDrag = (e: React.PointerEvent, el: El) => {
    e.stopPropagation();
    setSelected(el.id);
    if (el.type === "text") setTool("text"); else setTool("uploads");
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sx = e.clientX, sy = e.clientY, ox = el.x, oy = el.y;
    let moved = false;
    const move = (ev: PointerEvent) => {
      moved = true;
      const nx = Math.max(0, Math.min(100, ox + ((ev.clientX - sx) / rect.width) * 100));
      const ny = Math.max(0, Math.min(100, oy + ((ev.clientY - sy) / rect.height) * 100));
      setEls((cur) => cur.map((x) => (x.id === el.id ? { ...x, x: nx, y: ny } : x)));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      if (moved) commit(elsRef.current);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const startResize = (e: React.PointerEvent, el: El) => {
    e.stopPropagation(); e.preventDefault();
    const box = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    const d0 = Math.max(8, Math.hypot(e.clientX - cx, e.clientY - cy));
    const base = el.type === "image" ? el.w ?? 26 : el.size ?? 5;
    const move = (ev: PointerEvent) => {
      const k = Math.hypot(ev.clientX - cx, ev.clientY - cy) / d0;
      setEls((cur) => cur.map((x) => (x.id !== el.id ? x : el.type === "image" ? { ...x, w: Math.max(4, Math.min(160, base * k)) } : { ...x, size: Math.max(1.2, Math.min(70, base * k)) })));
    };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); commit(elsRef.current); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const applyTemplate = (k: string) => {
    const ink = defaultInk;
    const others = elsRef.current.filter((e) => e.side !== side);
    const mk = (o: Partial<El>): El => ({ id: uid(), type: "text", side, x: 50, y: 50, font: "Plus Jakarta Sans", color: ink, size: 5, bold: true, ...o } as El);
    let t: El[] = [];
    if (k === "team") t = [mk({ text: "SHARMA", y: 18, size: 6, font: "Bebas Neue" }), mk({ text: "07", y: 58, size: 22, font: "Bebas Neue" })];
    if (k === "brand") t = [mk({ text: "YOUR BRAND", y: 42, size: 7, font: "Bebas Neue" }), mk({ text: "EST. 2026 • HALDWANI", y: 62, size: 2.4, bold: false })];
    if (k === "bday") t = [mk({ text: "Happy Birthday", y: 38, size: 6, font: "Pacifico", bold: false, color: "#B85C2F" }), mk({ text: "AARAV", y: 64, size: 8, font: "Bebas Neue" })];
    if (k === "quote") t = [mk({ text: "YOUR IDEAS.", y: 40, size: 6.5 }), mk({ text: "OUR PRINTS.", y: 60, size: 6.5, color: "#B85C2F" })];
    commit([...others, ...t]); setSelected(null);
  };

  const saveDesign = async (silent = false): Promise<number | null> => {
    if (!p) return null;
    if (savedId) return savedId;
    setSaving(true);
    try {
      const firstText = els.find((e) => e.type === "text")?.text ?? (els.some((e) => e.type === "image") ? "Uploaded artwork" : "");
      const r = await authFetch("/api/customizations", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: p.id, previewText: firstText, color, size, qty,
          imageUrl: els.find((e) => e.type === "image")?.src ?? "",
          designJson: { version: 2, category: p.categorySlug, elements: els, color, size },
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Save failed");
      setSavedId(j.item.id);
      if (!silent) push({ title: `Design #${j.item.id} saved ✓`, desc: "Find it in My Account → My Designs" });
      return j.item.id as number;
    } catch (e: any) {
      push({ title: "Could not save design", desc: String(e.message) });
      return null;
    } finally { setSaving(false); }
  };

  const addToCart = async (ev: React.MouseEvent) => {
    if (!p) return;
    if (qty < p.moq) { push({ title: `Minimum ${p.moq} ${p.unitLabel} required` }); setTool("size"); return; }
    if (els.length === 0) { push({ title: "Add a design first", desc: "Upload artwork or add text to the print area" }); return; }
    const x = ev.clientX, y = ev.clientY;
    const cid = await saveDesign(true);
    if (!cid) return;
    const firstText = els.find((e) => e.type === "text")?.text ?? "Custom artwork";
    add({ productId: p.id, name: `${p.name} (Custom)`, categorySlug: p.categorySlug, varietySlug: p.varietySlug, artwork: els.find(e => e.type === "image")?.src, color, size, qty, moq: p.moq, unitLabel: p.unitLabel, basePrice: p.basePrice, previewText: firstText.slice(0, 30), customizationId: cid });
    triggerFly(x, y);

  };

  if (!p) {
    return (
      <div className="fixed inset-0 z-[95] grid place-items-center bg-[#F4F2EE]">
        <div className="text-center"><Loader2 className="mx-auto animate-spin" /><p className="mt-2 text-sm font-bold text-black/50">Opening design studio…</p></div>
      </div>
    );
  }

  const area = AREA[p.categorySlug] ?? AREA.tshirts;
  const { total } = qtyPrice(p.basePrice, qty, p.moq);
  const sideEls = els.filter((e) => e.side === side);

  // ---------- stage ----------
  const Stage = ({ s, interactive, guides }: { s: Side; interactive: boolean; guides: boolean }) => {
    const list = els.filter((e) => e.side === s);
    return (
      <div data-keep className="relative h-full w-full" style={{ containerType: "inline-size" }}>
        <Mockup cat={p.categorySlug} color={color} side={s} variety={p.varietySlug} />
        <div
          ref={interactive ? areaRef : undefined}
         
          className={`absolute ${area.round ? "rounded-full" : ""} ${guides ? "" : "overflow-hidden"}`}
          style={{ left: `${area.l}%`, top: `${area.t}%`, width: `${area.w}%`, height: `${area.h}%`, outline: guides ? "1.5px dashed rgba(37,99,235,.75)" : undefined, outlineOffset: 0, containerType: "size" }}
          onPointerDown={(e) => { if (interactive && e.target === e.currentTarget) setSelected(null); }}
          onDragOver={(e) => { if (interactive) e.preventDefault(); }}
          onDrop={(e) => { if (!interactive) return; e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}
        >
          {list.map((el) => (
            <div
              key={el.id}
              onPointerDown={interactive ? (e) => startDrag(e, el) : undefined}
              className={`absolute select-none ${interactive ? "cursor-move touch-none" : ""}`}
              style={{
                left: `${el.x}%`, top: `${el.y}%`, width: "max-content", transform: `translate(-50%,-50%) rotate(${el.rot ?? 0}deg)`,
                outline: interactive && selected === el.id ? "2px solid #2563EB" : undefined, outlineOffset: 4, borderRadius: 2,
              }}
            >
              {el.type === "text" ? (
                <span style={{ display: "block", whiteSpace: "pre", lineHeight: 1.05, textAlign: "center", fontFamily: el.font, color: el.color, fontSize: `${el.size}cqw`, fontWeight: el.bold ? 800 : 400, fontStyle: el.italic ? "italic" : "normal" }}>
                  {el.text}
                </span>
              ) : (
                <span style={{ width: `${el.w}cqw`, display: "block", pointerEvents: "none" }}><AdaptiveArtwork src={el.src} color={color} className="is-studio" /></span>
              )}
              {interactive && selected === el.id
                ? (["nw", "ne", "sw", "se"] as const).map((hd) => (
                    <span
                      key={hd}
                      onPointerDown={(e) => startResize(e, el)}
                      className="absolute h-4 w-4 touch-none rounded-full border-2 border-[#2563EB] bg-white shadow"
                      style={{ [hd[0] === "n" ? "top" : "bottom"]: -12, [hd[1] === "w" ? "left" : "right"]: -12, cursor: hd === "nw" || hd === "se" ? "nwse-resize" : "nesw-resize" }}
                    />
                  ))
                : null}
            </div>
          ))}
          {interactive && guides && list.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center">
              <button onClick={() => fileRef.current?.click()} className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-bold text-black shadow-md hover:shadow-lg">
                <Upload size={16} /> Upload design
              </button>
              <p className="text-[11px] font-semibold" style={{ color: isLight(color) ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.8)" }}>or drag and drop here</p>
              <button onClick={() => addText("YOUR TEXT")} className="mt-1 text-[11px] font-black underline" style={{ color: isLight(color) ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.85)" }}>+ Add text</button>
            </div>
          ) : null}
        </div>
        {guides ? (
          <>
            <div className="absolute flex gap-1.5" style={{ top: `${area.t - 5.5}%`, right: `${100 - area.l - area.w}%` }}>
              <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">Safety Area</span>
              <span className="rounded-full border border-sky-300 bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-800">Bleed</span>
            </div>
            {/* vertical ruler */}
            <div className="absolute flex items-center" style={{ left: `${area.l - 4}%`, top: `${area.t}%`, height: `${area.h * 0.75}%` }}>
              <div className="relative h-full w-px bg-black/60">
                <span className="absolute -top-px -left-1.5 h-px w-3 bg-black/60" />
                <span className="absolute -bottom-px -left-1.5 h-px w-3 bg-black/60" />
              </div>
              <span className="absolute top-1/2 -left-12 w-12 -translate-y-1/2 text-right text-[10px] font-semibold text-black/60">{area.cm[1]}</span>
            </div>
            {/* horizontal ruler */}
            <div className="absolute" style={{ left: `${area.l}%`, top: `${area.t + area.h + 3}%`, width: `${area.w}%` }}>
              <div className="relative h-px w-full bg-black/60">
                <span className="absolute -top-1.5 left-0 h-3 w-px bg-black/60" />
                <span className="absolute -top-1.5 right-0 h-3 w-px bg-black/60" />
              </div>
              <p className="mt-1 text-center text-[10px] font-semibold text-black/60">{area.cm[0]}</p>
            </div>
          </>
        ) : null}
      </div>
    );
  };

  // ---------- panel content ----------
  const btnPrimary = "flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#F28534] text-[14px] font-bold text-black hover:brightness-105";
  const btnOutline = "flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-black/20 bg-white text-[14px] font-bold hover:border-black";

  const TextControls = sel && sel.type === "text" ? (
    <div className="mt-4 rounded-2xl border border-black/10 bg-[#FAFAF8] p-3">
      <p className="text-[11px] font-black tracking-wider text-black/50">SELECTED TEXT</p>
      <textarea value={sel.text} onChange={(e) => update(sel.id, { text: e.target.value.slice(0, 60) })} rows={2} className="mt-1.5 w-full resize-none rounded-xl border border-black/15 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-black" />
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {FONTS.map((f) => (
          <button key={f.f} onClick={() => update(sel.id, { font: f.f })} className={`h-9 rounded-lg text-[13px] ${sel.font === f.f ? "bg-[#141210] text-white" : "border border-black/10 bg-white"}`} style={{ fontFamily: f.f }}>{f.l}</button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {INKS.map((c) => (
          <button key={c} data-keep onClick={() => update(sel.id, { color: c })} className="h-7 w-7 rounded-full" style={{ background: c, border: "1.5px solid rgba(0,0,0,.2)", boxShadow: sel.color === c ? "0 0 0 2px #fff, 0 0 0 4px #2563EB" : undefined }} />
        ))}
      </div>
      <label className="mt-3 block text-[11px] font-bold text-black/60">Size
        <input type="range" min={1.5} max={26} step={0.5} value={sel.size} onChange={(e) => setEls((cur) => cur.map((x) => (x.id === sel.id ? { ...x, size: Number(e.target.value) } : x)))} onPointerUp={() => commit(elsRef.current)} className="w-full accent-[#F28534]" />
      </label>
      <label className="block text-[11px] font-bold text-black/60">Rotate {sel.rot ?? 0}°
        <input type="range" min={-45} max={45} value={sel.rot ?? 0} onChange={(e) => setEls((cur) => cur.map((x) => (x.id === sel.id ? { ...x, rot: Number(e.target.value) } : x)))} onPointerUp={() => commit(elsRef.current)} className="w-full accent-[#F28534]" />
      </label>
      <div className="mt-2 flex gap-1.5">
        <button onClick={() => update(sel.id, { bold: !sel.bold })} className={`grid h-9 w-9 place-items-center rounded-lg ${sel.bold ? "bg-[#141210] text-white" : "border border-black/10 bg-white"}`}><Bold size={15} /></button>
        <button onClick={() => update(sel.id, { italic: !sel.italic })} className={`grid h-9 w-9 place-items-center rounded-lg ${sel.italic ? "bg-[#141210] text-white" : "border border-black/10 bg-white"}`}><Italic size={15} /></button>
        <button onClick={() => update(sel.id, { x: 50 })} className="h-9 flex-1 rounded-lg border border-black/10 bg-white text-[12px] font-bold">Centre</button>
        <button onClick={() => duplicate(sel.id)} className="grid h-9 w-9 place-items-center rounded-lg border border-black/10 bg-white"><Copy size={15} /></button>
        <button onClick={() => remove(sel.id)} className="grid h-9 w-9 place-items-center rounded-lg bg-red-50 text-red-600"><Trash2 size={15} /></button>
      </div>
    </div>
  ) : null;

  const ImageControls = sel && sel.type === "image" ? (
    <div className="mt-4 rounded-2xl border border-black/10 bg-[#FAFAF8] p-3">
      <p className="text-[11px] font-black tracking-wider text-black/50">SELECTED IMAGE</p>
      <p className="mt-2 rounded-xl bg-[#EEF4FF] px-3 py-2 text-[11.5px] font-semibold text-[#1D4ED8]">Drag the round corner handles to resize • drag the image to move it anywhere in the print area.</p>
      <label className="block text-[11px] font-bold text-black/60">Rotate {sel.rot ?? 0}°
        <input type="range" min={-45} max={45} value={sel.rot ?? 0} onChange={(e) => setEls((cur) => cur.map((x) => (x.id === sel.id ? { ...x, rot: Number(e.target.value) } : x)))} onPointerUp={() => commit(elsRef.current)} className="w-full accent-[#F28534]" />
      </label>
      <div className="mt-2 flex gap-1.5">
        <button onClick={() => update(sel.id, { x: 50, y: 50 })} className="h-9 flex-1 rounded-lg border border-black/10 bg-white text-[12px] font-bold">Centre</button>
        <button onClick={() => duplicate(sel.id)} className="grid h-9 w-9 place-items-center rounded-lg border border-black/10 bg-white"><Copy size={15} /></button>
        <button onClick={() => remove(sel.id)} className="grid h-9 w-9 place-items-center rounded-lg bg-red-50 text-red-600"><Trash2 size={15} /></button>
      </div>
    </div>
  ) : null;

  const panel: Record<Tool, { title: string; body: React.ReactNode }> = {
    color: {
      title: "Material colour",
      body: (
        <>
          <p className="text-[13px] text-black/55">Pick the base colour. The preview updates instantly — exactly what we print on.</p>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {p.colors.map((c) => (
              <button key={c} onClick={() => setColor(c)} className="flex flex-col items-center gap-1.5">
                <span data-keep className="relative grid h-12 w-12 place-items-center rounded-full" style={{ background: c, border: "1.5px solid rgba(0,0,0,.18)", boxShadow: color === c ? "0 0 0 2px #fff, 0 0 0 4px #F28534" : undefined }}>
                  {color === c ? <Check size={16} color={isLight(c) ? "#000" : "#fff"} /> : null}
                </span>
                <span className="text-[11px] font-semibold text-black/60">{COLOR_NAMES[c.toUpperCase()] ?? c}</span>
              </button>
            ))}
          </div>
        </>
      ),
    },
    text: {
      title: "Text",
      body: (
        <>
          <p className="text-[13px] text-black/55">Add text, then drag it on the product to position it.</p>
          <button onClick={() => addText("YOUR TEXT")} className={`${btnPrimary} mt-4`}><Plus size={16} /> Add text box</button>
          <div className="mt-3 grid gap-2">
            <button onClick={() => addText("Heading", { size: 8, font: "Bebas Neue" })} className="rounded-xl border border-black/10 bg-white px-4 py-3 text-left text-[22px] hover:border-black" style={{ fontFamily: "Bebas Neue" }}>Add a heading</button>
            <button onClick={() => addText("Subheading", { size: 4.5 })} className="rounded-xl border border-black/10 bg-white px-4 py-3 text-left text-[16px] font-bold hover:border-black">Add a subheading</button>
            <button onClick={() => addText("Small body text", { size: 2.6, bold: false })} className="rounded-xl border border-black/10 bg-white px-4 py-3 text-left text-[13px] hover:border-black">Add body text</button>
          </div>
          {TextControls}
        </>
      ),
    },
    names: {
      title: "Make each one unique!",
      body: (
        <>
          <p className="text-[13px] text-black/55">Pick a placeholder and adjust its style, colour and position. Mention individual names in order notes — we print each piece separately.</p>
          <div className="mt-4 flex flex-col gap-2.5">
            {[
              { t: "Name", d: "Give everyone their own personal item", demo: "RILEY", o: { text: "NAME", size: 6, font: "Bebas Neue", y: 22 } },
              { t: "Role/job title", d: "Ideal for your staff, colleagues and personnel", demo: "EVENT\nSUPPORT", o: { text: "EVENT SUPPORT", size: 4.5, y: 40 } },
              { t: "Number", d: "Give your sports team the pro look it deserves", demo: "02", o: { text: "02", size: 20, font: "Bebas Neue", y: 60 } },
              { t: "Add your own placeholder", d: "Use this for phone numbers, emails and more", demo: "Anything\nyou want!", o: { text: "Anything you want!", size: 3.5, y: 50 } },
            ].map((c) => (
              <button key={c.t} onClick={() => addText(c.o.text, c.o as Partial<El>)} className="flex overflow-hidden rounded-xl border border-black/12 bg-white text-left transition hover:border-black hover:shadow-md">
                <span className="grid w-24 shrink-0 place-items-center bg-[#141210] p-2 text-center text-[13px] leading-tight font-black whitespace-pre text-white" style={{ fontFamily: c.t === "Number" ? "Bebas Neue" : undefined, fontSize: c.t === "Number" ? 30 : undefined }}>{c.demo}</span>
                <span className="p-3">
                  <span className="block text-[14px] font-bold">{c.t}</span>
                  <span className="block text-[12px] text-black/55">{c.d}</span>
                </span>
              </button>
            ))}
          </div>
          <Link href="/about" className="mt-4 flex items-center gap-1 text-[13px] font-bold">How to use placeholders <ChevronRight size={15} /></Link>
          {TextControls}
        </>
      ),
    },
    uploads: {
      title: "Uploads",
      body: (
        <>
          <button onClick={() => fileRef.current?.click()} className={btnPrimary}><Upload size={16} /> Upload from this device</button>
          <button onClick={() => phoneFileRef.current?.click()} className={`${btnOutline} mt-2`}><Smartphone size={16} /> Upload from phone / camera</button>
          <button onClick={() => setSpecsOpen((v) => !v)} className="mt-4 flex w-full items-center justify-between border-y border-black/10 py-3 text-[14px] font-bold">
            <span className="flex items-center gap-2"><LayoutTemplate size={16} /> Specs and templates</span>
            <ChevronRight size={16} className={`transition ${specsOpen ? "rotate-90" : ""}`} />
          </button>
          {specsOpen ? (
            <div className="mt-2 space-y-1 rounded-xl bg-[#FAFAF8] p-3 text-[12px] text-black/65">
              <p><b>Print area:</b> {area.cm[0]} × {area.cm[1]}</p>
              <p><b>Best file:</b> PNG with transparent background, 300 DPI</p>
              <p><b>Safety area:</b> keep text inside the dashed box</p>
              <p><b>Formats:</b> PNG, JPG, WEBP (max 10 MB)</p>
            </div>
          ) : null}
          {uploads.length ? (
            <>
              <p className="mt-4 text-[11px] font-black tracking-wider text-black/50">YOUR UPLOADS — tap to add again</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {uploads.map((u, i) => (
                  <button key={i} onClick={() => addImage(u)} className="aspect-square overflow-hidden rounded-xl border border-black/10 bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:14px_14px] hover:border-black">
                    <img src={u} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-6 text-center text-[12px] text-black/45">Your uploaded logos and photos will appear here.</p>
          )}
          {ImageControls}
        </>
      ),
    },
    graphics: {
      title: "Graphics",
      body: (
        <>
          <p className="text-[13px] text-black/55">Tap a graphic to add it. Change its colour from the Text panel.</p>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {GRAPHICS.map((g) => (
              <button key={g} onClick={() => addText(g, { size: 12, bold: false })} className="grid aspect-square place-items-center rounded-xl border border-black/10 bg-white text-[28px] hover:border-black hover:shadow-md">{g}</button>
            ))}
          </div>
          {TextControls}
        </>
      ),
    },
    template: {
      title: "Templates",
      body: (
        <>
          <p className="text-[13px] text-black/55">Start from a ready layout, then edit any text. Applies to the {side} side.</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {[
              { k: "team", t: "Team jersey", demo: <><span className="text-[11px]">SHARMA</span><span className="text-[30px] leading-none">07</span></> },
              { k: "brand", t: "Brand / logo", demo: <><span className="text-[18px] leading-none">YOUR BRAND</span><span className="text-[7px] tracking-widest">EST. 2026</span></> },
              { k: "bday", t: "Birthday", demo: <><span className="text-[13px] text-[#F28534]" style={{ fontFamily: "Pacifico" }}>Happy Bday</span><span className="text-[18px]">AARAV</span></> },
              { k: "quote", t: "Minimal quote", demo: <><span className="text-[12px]">YOUR IDEAS.</span><span className="text-[12px] text-[#F28534]">OUR PRINTS.</span></> },
            ].map((c) => (
              <button key={c.k} onClick={() => applyTemplate(c.k)} className="overflow-hidden rounded-xl border border-black/10 bg-white text-left hover:border-black hover:shadow-md">
                <span className="flex aspect-[4/3] flex-col items-center justify-center bg-[#141210] font-black text-white" style={{ fontFamily: "Bebas Neue" }}>{c.demo}</span>
                <span className="block px-3 py-2 text-[12px] font-bold">{c.t}</span>
              </button>
            ))}
          </div>
        </>
      ),
    },
    size: {
      title: "Size & quantity",
      body: (
        <>
          <p className="text-[11px] font-black tracking-wider text-black/50">SIZE</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {p.sizes.map((s) => (
              <button key={s} onClick={() => setSize(s)} className={`rounded-lg px-4 py-2 text-[13px] font-bold ${size === s ? "bg-[#141210] text-white" : "border border-black/15 bg-white hover:border-black"}`}>{s}</button>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[11px] font-black tracking-wider text-black/50">QUANTITY</p>
            <span className="rounded-full bg-[#FFF3E2] px-2.5 py-1 text-[11px] font-black text-[#8A4A00]">MOQ {p.moq} {p.unitLabel}</span>
          </div>
          <div className="mt-2"><QtyStepper qty={qty} moq={p.moq} setQty={setQty} /></div>
          <div className="mt-3"><PriceBreakup base={p.basePrice} qty={qty} moq={p.moq} unitLabel={p.unitLabel} /></div>
          <button onClick={addToCart} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#141210] text-[14px] font-bold text-white"><ShoppingBag size={16} /> Add to cart • {formatINR(total)}</button>
        </>
      ),
    },
  };

  const cur = panel[tool];

  return (
    <div className="fixed inset-0 z-[95] flex flex-col bg-[#F4F2EE] text-[#141210]">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.currentTarget.value = ""; }} />
      <input ref={phoneFileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.currentTarget.value = ""; }} />

      {/* ---------- top bar ---------- */}
      <header className="pp-studio-toolbar flex h-16 shrink-0 items-center gap-2 border-b border-black/10 bg-white px-3 md:gap-4 md:px-5">
        <Link href="/" className="shrink-0" title="Back to store"><LogoMark size={38} /></Link>
        <select value={pid} onChange={(e) => { setPid(e.target.value); setEls([]); hist.current = [[]]; hi.current = 0; setSelected(null); }} className="h-10 max-w-[150px] truncate rounded-lg bg-transparent px-2 text-[14px] font-bold outline-none hover:bg-black/5 md:max-w-[260px]">
          {products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <span className="hidden h-8 w-px bg-black/10 md:block" />
        <button onClick={() => saveDesign()} disabled={saving} title="Save design" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-black/5 disabled:opacity-40">
          {saving ? <Loader2 size={19} className="animate-spin" /> : savedId ? <Check size={19} className="text-green-600" /> : <Save size={19} />}
        </button>
        <button onClick={undo} disabled={hi.current === 0} title="Undo (Ctrl+Z)" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-black/5 disabled:opacity-30"><Undo2 size={19} /></button>
        <button onClick={redo} disabled={hi.current >= hist.current.length - 1} title="Redo (Ctrl+Y)" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-black/5 disabled:opacity-30"><Redo2 size={19} /></button>

        <div className="ml-auto flex items-center gap-1 md:gap-3">
          <button onClick={() => { setPreview(true); setSelected(null); }} className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-[14px] font-semibold hover:bg-black/5 sm:flex"><Rotate3d size={18} /> 3D Preview</button>
          <span className="hidden items-center gap-1.5 text-[14px] font-semibold sm:flex"><Tag size={17} /> {formatINR(total)}</span>
          <button onClick={addToCart} className="flex h-10 items-center gap-1.5 rounded-lg bg-[#F28534] px-4 text-[14px] font-bold text-black hover:brightness-105">
            <ShoppingBag size={16} /> <span className="hidden sm:inline">Add to cart</span><span className="sm:hidden">{formatINR(total)}</span>
          </button>
          <Link href={`/product/${p.id}`} title="Close studio" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-black/5"><X size={19} /></Link>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        {/* ---------- icon rail ---------- */}
        <nav className="pp-studio-rail no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-t border-black/10 bg-white px-2 py-1.5 md:w-[84px] md:flex-col md:overflow-y-auto md:border-t-0 md:border-r md:px-1.5 md:py-3">
          {TOOLS.map((t) => (
            <button
              key={t.k}
              onClick={() => { if (tool === t.k) setPanelOpen((v) => !v); else { setTool(t.k); setPanelOpen(true); } }}
              className="flex min-w-[68px] flex-col items-center gap-1 rounded-xl px-1 py-2 text-[11px] leading-tight font-semibold text-black/70"
            >
              <span className={`grid h-9 w-9 place-items-center rounded-xl transition ${tool === t.k && panelOpen ? "bg-[#FFE3CC] text-[#B85C2F]" : ""}`}>{t.icon}</span>
              <span className="text-center">{t.l}</span>
            </button>
          ))}
        </nav>

        {/* ---------- panel ---------- */}
        {panelOpen ? (
          <aside className="pp-studio-panel max-h-[42vh] shrink-0 overflow-y-auto border-t border-black/10 bg-[#F4F2EE] p-3 md:max-h-none md:w-[360px] md:border-t-0 md:p-4">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-start justify-between gap-2">
                <h2 className="text-[20px] font-bold leading-tight">{cur.title}</h2>
                <button onClick={() => setPanelOpen(false)} title="Collapse" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg hover:bg-black/5"><Minimize2 size={17} /></button>
              </div>
              {cur.body}
            </div>
          </aside>
        ) : null}

        {/* ---------- canvas ---------- */}
        <main className="relative flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden bg-[#DCDAD6]" onPointerDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <div className="aspect-square" style={{ width: "min(90%, calc(100vh - 235px), 780px)", transform: `scale(${zoom})`, transition: "transform .25s ease" }}>
            {Stage({ s: side, interactive: true, guides: true })}
          </div>

          {/* side toggle on mobile */}
          <div className="absolute top-3 left-3 flex rounded-full bg-white p-1 shadow md:hidden">
            {(["front", "back"] as Side[]).map((s) => (
              <button key={s} onClick={() => { setSide(s); setSelected(null); }} className={`rounded-full px-4 py-1.5 text-[12px] font-bold capitalize ${side === s ? "bg-[#141210] text-white" : ""}`}>{s}</button>
            ))}
          </div>

          {/* zoom */}
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl bg-white px-2 py-1.5 shadow-lg">
            <button onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(1)))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-black/5"><Minus size={16} /></button>
            <span className="w-12 text-center text-[13px] font-bold tabular-nums">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.1).toFixed(1)))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-black/5"><Plus size={16} /></button>
            <span className="mx-1 h-5 w-px bg-black/10" />
            <button onClick={() => { setPreview(true); setSelected(null); }} className="flex h-8 items-center gap-1.5 rounded-lg bg-[#141210] px-3 text-[12px] font-bold text-white" title="Live 3D view"><Rotate3d size={15} /> 3D View</button>
          </div>

          {/* selected-element quick bar */}
          {sel ? (
            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-xl bg-white p-1 shadow-lg md:top-4 md:right-auto md:left-1/2 md:-translate-x-1/2">
              <span className="px-2 text-[12px] font-bold text-black/50">{sel.type === "text" ? "Text" : "Image"}</span>
              <button onClick={() => duplicate(sel.id)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-black/5" title="Duplicate"><Copy size={15} /></button>
              <button onClick={() => remove(sel.id)} className="grid h-8 w-8 place-items-center rounded-lg text-red-600 hover:bg-red-50" title="Delete"><Trash2 size={15} /></button>
            </div>
          ) : null}

          {/* help */}
          <button
           
            onClick={() => push({ title: "Free design help 🎨", desc: "Place your order with any rough design — our Haldwani studio designers will polish it and confirm before printing." })}
            className="absolute right-4 bottom-4 hidden items-center gap-1.5 rounded-full bg-[#F28534] px-4 py-2.5 text-[13px] font-bold text-black shadow-lg md:flex"
          >
            <MessageCircle size={16} /> Need design help?
          </button>

          <div className="absolute top-4 left-4 hidden rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-bold text-black/60 backdrop-blur md:block">
            {sideEls.length} layer{sideEls.length === 1 ? "" : "s"} on {side} • MOQ {p.moq} {p.unitLabel}
          </div>
        </main>

        {/* ---------- front/back thumbs ---------- */}
        <aside className="pp-studio-views hidden w-[118px] shrink-0 flex-col items-center justify-center gap-4 bg-[#DCDAD6] pr-3 md:flex">
          {(["front", "back"] as Side[]).map((s) => (
            <button key={s} onClick={() => { setSide(s); setSelected(null); }} className="flex flex-col items-center gap-1.5">
              <span className={`block h-[86px] w-[86px] overflow-hidden rounded-lg bg-[#CFCDC8] p-1 transition ${side === s ? "ring-2 ring-[#2563EB]" : "opacity-80 hover:opacity-100"}`}>
                {Stage({ s, interactive: false, guides: false })}
              </span>
              <span className="text-[13px] font-semibold capitalize">{s}</span>
            </button>
          ))}
        </aside>
      </div>

      {/* ---------- live 3D viewer ---------- */}
      {preview ? (
        <div className="fixed inset-0 z-[96] flex flex-col bg-[#0c0b0a]/90 p-4 backdrop-blur-sm">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between text-white">
            <p className="text-[14px] font-bold">Live 3D view — {p.name} • {size}</p>
            <button onClick={() => setPreview(false)} className="grid h-10 w-10 place-items-center rounded-full bg-white/15"><X size={18} /></button>
          </div>
          <div className="flex min-h-0 flex-1 cursor-grab touch-none items-center justify-center active:cursor-grabbing" style={{ perspective: 1300 }} onPointerDown={start3d}>
            <div className="relative" style={{ width: "min(62vh, 84vw)", aspectRatio: "1", transformStyle: "preserve-3d", transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}>
              {p.categorySlug === "tshirts"
                ? [-9, -6, -3, 0, 3, 6, 9].map((z) => <img key={z} src={p.varietySlug === "polo" ? POLO_FRONT : TEE_CUT} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full" style={{ transform: `translateZ(${z}px)`, filter: "brightness(0.45)" }} />)
                : <div className="absolute rounded-[3%] bg-[#1b1917]" style={{ inset: "8% 12%" }} />}
              <div className="absolute inset-0" style={{ transform: "translateZ(11px)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>{Stage({ s: "front", interactive: false, guides: false })}</div>
              <div className="absolute inset-0" style={{ transform: "rotateY(180deg) translateZ(11px)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>{Stage({ s: "back", interactive: false, guides: false })}</div>
            </div>
          </div>
          <p className="text-center text-[12px] font-semibold text-white/55">Drag to rotate 360° • front and back designs shown exactly as placed</p>
          <div className="mx-auto mt-3 flex flex-wrap justify-center gap-2">
            <button onClick={() => setSpin((v) => !v)} className={`h-11 rounded-xl px-4 text-[13px] font-bold ${spin ? "bg-white text-black" : "border border-white/30 text-white"}`}>{spin ? "⏸ Pause spin" : "▶ Auto spin"}</button>
            <button onClick={() => { setSpin(false); setRot({ x: 0, y: 0 }); }} className="h-11 rounded-xl border border-white/30 px-4 text-[13px] font-bold text-white">Front</button>
            <button onClick={() => { setSpin(false); setRot({ x: 0, y: 180 }); }} className="h-11 rounded-xl border border-white/30 px-4 text-[13px] font-bold text-white">Back</button>
            <button onClick={() => setPreview(false)} className="h-11 rounded-xl border border-white/30 px-4 text-[13px] font-bold text-white">Keep editing</button>
            <button onClick={(e) => { setPreview(false); addToCart(e); }} className="flex h-11 items-center gap-2 rounded-xl bg-[#F28534] px-5 text-[13px] font-bold text-black"><ShoppingBag size={16} /> Add to cart</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
