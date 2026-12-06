"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Expand, Loader2, Maximize2, Minimize2, Minus, Plus, ShieldCheck, ShoppingCart, Star, Truck, Type, Upload, X } from "lucide-react";
import type { ProductDTO } from "./product-ui";
import { LiveProduct } from "./live-product";
import { Modal } from "./modal";
import { artworkForSurface, colorName, quickDesign, quantityTiers, readArtwork, type PreviewSelection } from "@/lib/product-preview";
import { authFetch, useCart } from "@/lib/store";
import { formatINR, qtyPrice } from "@/lib/catalog-data";

export function ProductConfigurator({ product: p, compact = false, onAdded }: { product: ProductDTO; compact?: boolean; onAdded?: () => void }) {
  const { add, triggerFly } = useCart();
  const [selection, setSelection] = useState<PreviewSelection>({ color: p.colors[0] || "#FFFFFF", size: p.sizes[0] || "Standard", text: "", artwork: "", qty: p.moq });
  const [quantityInput, setQuantityInput] = useState(String(p.moq));
  const [view, setView] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [backPrint, setBackPrint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setSelection(old => {
      const nextQty = Math.min(2000, Math.max(p.moq, old.qty));
      const nextColor = p.colors.includes(old.color) ? old.color : p.colors[0] || "#FFFFFF";
      const nextSize = p.sizes.includes(old.size) ? old.size : p.sizes[0] || "Standard";
      return nextQty === old.qty && nextColor === old.color && nextSize === old.size ? old : { ...old, qty: nextQty, color: nextColor, size: nextSize };
    });
    setQuantityInput(old => String(Math.min(2000, Math.max(p.moq, Number(old) || p.moq))));
  }, [p.moq, p.colors, p.sizes]);
  const file = useRef<HTMLInputElement>(null);
  const cache = useRef<{ key: string; id: number } | null>(null);
  const reduced = useReducedMotion();
  const views = ["Front", "Back", "Angle"];
  const { color, size, qty, text, artwork } = selection;
  const { unit, total } = qtyPrice(p.basePrice, qty, p.moq);
  const tiers = quantityTiers(p.basePrice, p.moq);
  const activeTier = tiers.findIndex(t => qty >= t.min && qty <= t.max);
  const nextTier = tiers.find(t => t.min > qty);
  const discount = p.mrp > unit ? Math.round((1 - unit / p.mrp) * 100) : 0;
  const [autoContrast, setAutoContrast] = useState(true);
  const [printArtwork, setPrintArtwork] = useState("");
  const [autoAdjusted, setAutoAdjusted] = useState(false);
  useEffect(() => {
    let alive = true;
    if (!artwork) { setPrintArtwork(""); setAutoAdjusted(false); return; }
    artworkForSurface(artwork, color, autoContrast).then(r => { if (alive) { setPrintArtwork(r.src); setAutoAdjusted(r.adjusted); } }).catch(() => {});
    return () => { alive = false; };
  }, [artwork, color, autoContrast]);
  const isSet = p.unitLabel === "set";
  const unitNoun = isSet ? "set" : "piece";
  const quantityLabel = (n: number) => `${n} ${isSet ? (n === 1 ? "set" : "sets") : (n === 1 ? "pc" : "pcs")}`;
  const setQty = (n: number) => {
    const safe = Math.max(p.moq, Math.min(2000, Math.floor(Number.isFinite(n) ? n : p.moq)));
    setSelection(s => ({ ...s, qty: safe })); setQuantityInput(String(safe)); setError("");
  };
  const change = (patch: Partial<PreviewSelection>) => { setSelection(s => ({ ...s, ...patch })); setAdded(false); };

  const upload = async (f?: File) => {
    if (!f) return;
    setError("");
    try { change({ artwork: await readArtwork(f) }); }
    catch (e) { setError(e instanceof Error ? e.message : "Upload failed. Please try again."); }
  };

  const handleAdd = async (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    setBusy(true); setError("");
    try {
      let customizationId: number | null = null;
      if (artwork || text.trim()) {
        const key = JSON.stringify(selection);
        if (cache.current?.key === key) customizationId = cache.current.id;
        else {
          const response = await authFetch("/api/customizations", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: p.id, previewText: text, color, size, qty, imageUrl: artwork, designJson: quickDesign(selection, p.categorySlug) }),
          });
          const j = await response.json();
          if (!response.ok) throw new Error(j.error || "Design could not be saved. Please try again.");
          customizationId = j.item.id;
          cache.current = { key, id: j.item.id };
        }
      }
      add({ productId: p.id, name: p.name, categorySlug: p.categorySlug, varietySlug: p.varietySlug, color, size, qty, moq: p.moq, unitLabel: p.unitLabel, basePrice: p.basePrice, previewText: text, artwork, customizationId });
      triggerFly(x, y);
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1800);
      onAdded?.();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not add this design. Please retry."); }
    finally { setBusy(false); }
  };

  const studioDraft = () => {
    try { sessionStorage.setItem(`pp_draft_${p.id}`, JSON.stringify({ ...selection, productId: p.id, designJson: quickDesign(selection, p.categorySlug) })); } catch {}
  };
  const face = (s: "front" | "back") => <LiveProduct category={p.categorySlug} variety={p.varietySlug} color={color} text={s === "back" && !backPrint ? "" : text} artwork={s === "back" && !backPrint ? "" : printArtwork} size={size} side={s} showPrint={s === "front" || backPrint} />;
  const live = (mini = false, chosenColor = color) => <LiveProduct category={p.categorySlug} variety={p.varietySlug} color={chosenColor} text={view === 1 && !backPrint ? "" : text} artwork={view === 1 && !backPrint ? "" : printArtwork} size={mini ? undefined : size} side={view === 1 ? "back" : "front"} showPrint={view !== 1 || backPrint} mini={mini} />;
  const addButton = (extra = "") => <motion.button type="button" disabled={busy} onClick={handleAdd} className={`pill-add-button ${added ? "added" : ""} ${extra}`} whileTap={reduced ? undefined : { scale: .96 }} aria-label="Add selected product to cart">
    {busy ? <Loader2 size={16} className="animate-spin" /> : added ? <Check size={16} /> : <ShoppingCart size={16} />}
    {busy ? "Saving…" : added ? "Added!" : "Add to cart"}
  </motion.button>;

  return <>
    <div className={`product-config ${compact ? "is-quick" : ""}`}>
      <div className="config-gallery">
        <div className="gallery-eyebrow"><span>Made for your ideas</span><span>Live design preview</span></div>
        <div className="gallery-stage">
          <motion.div className={`gallery-stage-inner flip-card ${view === 2 ? "is-angle" : ""}`} animate={{ rotateY: view === 1 ? 180 : view === 2 ? -18 : 0, rotateX: view === 2 ? 5 : 0 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 18, mass: .9 }}>
            <div className="flip-face flip-front">{face("front")}</div>
            <div className="flip-face flip-back">{face("back")}</div>
          </motion.div>
          <button className="gallery-arrow gallery-prev" aria-label="Previous preview" onClick={() => setView((view + 2) % 3)}><ChevronLeft size={18} /></button>
          <button className="gallery-arrow gallery-next" aria-label="Next preview" onClick={() => setView((view + 1) % 3)}><ChevronRight size={18} /></button>
          {!compact && <button className="gallery-expand" onClick={() => setExpanded(true)} aria-label="Expand live preview"><Expand size={16} /></button>}
          {compact && <button type="button" className="gallery-fullscreen" onClick={() => setFullscreen(true)} aria-label="View product in full screen"><Maximize2 size={15} /></button>}
        </div>
        <div className="gallery-thumbnails">
          {views.map((v, i) => <button key={v} className={`gallery-thumbnail ${view === i ? "active" : ""}`} onClick={() => setView(i)} aria-label={`Show ${v.toLowerCase()} preview`} aria-pressed={view === i}>
            <div><LiveProduct category={p.categorySlug} variety={p.varietySlug} color={color} side={i === 1 ? "back" : "front"} mini /></div>{v}
          </button>)}
        </div>
        {compact && <div className="gallery-dots"><span className="gallery-dots-track">{views.map((_, i) => <i key={i} className={view === i ? "active" : ""} />)}</span><span className="gallery-dots-rating"><Star size={12} fill="currentColor" /> {(p.rating / 10).toFixed(1)} ({p.reviewsCount > 999 ? `${Math.floor(p.reviewsCount / 1000)}k` : p.reviewsCount})</span></div>}
        {view === 1 && <label className="back-print-toggle"><input type="checkbox" checked={backPrint} onChange={e => setBackPrint(e.target.checked)} /> Also print this design on the back</label>}
        <p className="gallery-note">Digital mockup · final print proof is confirmed before production.</p>
      </div>

      <div className="config-options">
        <div className="config-kicker"><Link href={`/category/${p.categorySlug}`}>{p.categoryName}</Link><span>/</span><span>{p.varietyName}</span></div>
        {compact ? <h2 className="config-title">{p.name}</h2> : <h1>{p.name}</h1>}
        <div className="config-rating"><span className="config-stars">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} fill={i < 4 ? "currentColor" : "none"} />)}</span><span>{(p.rating / 10).toFixed(1)} ({p.reviewsCount.toLocaleString("en-IN")} reviews)</span></div>
        <div className="config-price-row"><motion.span key={total} className="config-total" initial={{ opacity: .55, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .2 }}>{formatINR(total)}</motion.span>{p.mrp > unit && <s className="config-mrp">{formatINR(p.mrp * qty)}</s>}{discount > 0 && <span className="config-saving">SAVE {discount}%</span>}</div>
        <p className="config-price-caption">For {quantityLabel(qty)} · {formatINR(unit)} per {unitNoun}{isSet ? ` · ${qty * 100} cards` : ""}</p>

        <section className="config-panel" aria-label="Product options">
          <div className="config-panel-heading"><span>Select Colour</span><span className="config-color-label">{colorName(color)}</span></div>
          <div className="config-colors">{p.colors.map(c => <button key={c} className={`config-color ${color === c ? "active" : ""}`} aria-label={`Select ${colorName(c)}`} aria-pressed={color === c} onClick={() => change({ color: c })}>
            <span className="config-color-surface"><LiveProduct category={p.categorySlug} variety={p.varietySlug} color={c} mini />{color === c && <span className="config-color-check"><Check size={9} strokeWidth={3} /></span>}</span><span>{colorName(c)}</span>
          </button>)}</div>
          <div className="config-sizes"><span>Select size</span>{p.sizes.map(s => <button key={s} className={`config-size ${size === s ? "active" : ""}`} aria-label={`Size ${s}`} aria-pressed={size === s} onClick={() => change({ size: s })}>{s}</button>)}</div>
        </section>

        <section className="config-panel" aria-label="Quantity pricing">
          <div className="config-panel-heading"><span>Quantity</span><span className="qty-heading-badge">{quantityLabel(qty)}</span></div>
          <div className="quantity-row">
            <div className="quantity-control">
              <button type="button" disabled={qty <= p.moq} onClick={() => setQty(qty - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
              <input type="number" aria-label="Quantity" min={p.moq} max={2000} value={quantityInput} onChange={e => { setQuantityInput(e.target.value); const n = Number(e.target.value); if (Number.isInteger(n) && n >= p.moq && n <= 2000) change({ qty: n }); }} onBlur={() => setQty(Number(quantityInput))} />
              <button type="button" disabled={qty >= 2000} onClick={() => setQty(qty + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
            </div>
            <div className="quantity-price"><strong>{formatINR(unit)}</strong> per {unitNoun}<b>{formatINR(total)} total{isSet ? ` · ${qty * 100} cards` : ""}</b></div>
          </div>
          <p className="tier-caption">QUANTITY-WISE PRICE LIST</p>
          <div className="quantity-tiers">{tiers.map((t, i) => <button key={t.min} className={`quantity-tier ${activeTier === i ? "active" : ""}`} onClick={() => setQty(t.min)} aria-label={`Order ${t.min} ${p.unitLabel} at ${t.unit} rupees each`} aria-pressed={activeTier === i}>
            <span>{i === tiers.length - 1 ? `${t.min}+` : t.min === t.max ? t.min : `${t.min}–${t.max}`} {isSet ? "sets" : "pcs"}</span><strong>{formatINR(t.unit)}</strong><small>{t.discount ? `${Math.round(t.discount * 100)}% less` : "Base"}</small>
          </button>)}</div>
          {nextTier ? <div className="quantity-upsell"><span>Add <b>{nextTier.min - qty} more</b> {isSet ? "set(s)" : "piece(s)"} → pay <b>{formatINR(nextTier.unit)}/{isSet ? "set" : "pc"}</b></span><button type="button" onClick={() => setQty(nextTier.min)}>Make it {nextTier.min}</button></div> : <div className="quantity-upsell"><span><Check size={12} className="mr-1 inline" /> Best quantity price unlocked</span><b>Save 18%</b></div>}
        </section>

        <Link href={`/customize/${p.id}`} onClick={studioDraft} className="config-design-cta"><strong>Design your {p.categoryName === "T-Shirts" ? "T-Shirt" : p.categoryName}</strong><span>Upload logo & preview instantly</span></Link>
        <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => { upload(e.target.files?.[0]); e.currentTarget.value = ""; }} />
        <button type="button" className="config-upload" onClick={() => file.current?.click()}><Upload size={15} />{artwork ? "Replace your uploaded logo" : "Just upload your logo"}</button>
        <label className="config-text-control"><Type size={14} color="#9b9b93" /><input aria-label="Text on product" placeholder="Or add your name / text here…" maxLength={40} value={text} onChange={e => change({ text: e.target.value })} /></label>
        {artwork && <>
          <div className="config-proof"><Check size={13} /> Logo added to your preview <button aria-label="Remove uploaded logo" onClick={() => change({ artwork: "" })} className="ml-auto"><X size={13} /></button></div>
          <label className="config-proof config-auto-toggle"><input type="checkbox" checked={autoContrast} onChange={e => setAutoContrast(e.target.checked)} /> Auto-match logo colour to the product {autoAdjusted && <b>· re-inked for visibility</b>}</label>
        </>}
        {error && <p role="alert" className="config-error">{error}</p>}
        {compact && <Link href={`/product/${p.id}`} className="config-details-link">View full product details <ArrowRight size={11} className="inline" /></Link>}
        <div className="config-guarantees"><span><ShieldCheck size={12} /> Artwork checked</span><span><Truck size={12} /> Shipping at checkout</span><span>Minimum {quantityLabel(p.moq)}</span></div>
      </div>
    </div>

    {compact && <div className="quick-view-dock">
      <div className="quick-view-footer">
        <div className="quick-view-footer-price">
          <p className="quick-view-footer-qty">{isSet ? `${qty} set × 100 cards` : `${size} · ${quantityLabel(qty)}`}{discount > 0 && <b className="quick-view-footer-off">{discount}% OFF</b>}</p>
          <p className="quick-view-footer-total">{formatINR(total)}{p.mrp > unit && <s>{formatINR(p.mrp * qty)}</s>}</p>
        </div>
        {addButton("config-inline-add")}
      </div>
      <div className="variant-strip" role="group" aria-label="Pick a colour to preview">
        {p.colors.map(c => (
          <button key={c} type="button" className={`variant-circle ${color === c ? "active" : ""}`} onClick={() => change({ color: c })} aria-label={`Preview ${colorName(c)}`} aria-pressed={color === c}>
            <LiveProduct category={p.categorySlug} variety={p.varietySlug} color={c} mini />
          </button>
        ))}
      </div>
    </div>}

    {!compact && <div className="product-buy-dock" data-testid="product-buy-dock"><motion.div className="product-buy-pill" initial={{ opacity: 0, y: 24, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", damping: 27, stiffness: 240 }}>
      <div className="buy-dock-thumb"><LiveProduct category={p.categorySlug} variety={p.varietySlug} color={color} text={text} artwork={printArtwork} /></div>
      <div className="buy-dock-meta"><p className="buy-dock-name"><b>{colorName(color)} · {quantityLabel(qty)}</b> · {p.name}</p><p className="buy-dock-price">{formatINR(total)}{p.mrp > unit && <s>{formatINR(p.mrp * qty)}</s>}{discount > 0 && <small>{discount}% OFF</small>}</p></div>
      {addButton()}
    </motion.div></div>}

    {compact && <Modal open={fullscreen} onClose={() => setFullscreen(false)} label="Full screen product preview" className="fullscreen-preview">
      <div className="fullscreen-stage">
        <motion.div className="gallery-stage-inner flip-card" animate={{ rotateY: view === 1 ? 180 : 0 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 18 }}>
          <div className="flip-face flip-front">{face("front")}</div><div className="flip-face flip-back">{face("back")}</div>
        </motion.div>
        <button className="gallery-arrow gallery-prev" aria-label="Previous preview" onClick={() => setView(view === 1 ? 0 : 1)}><ChevronLeft size={20} /></button>
        <button className="gallery-arrow gallery-next" aria-label="Next preview" onClick={() => setView(view === 1 ? 0 : 1)}><ChevronRight size={20} /></button>
      </div>
      <div className="fullscreen-bar">
        <span>{p.name} · {colorName(color)} · {size} · {view === 1 ? "Back" : "Front"}</span>
        <div className="fullscreen-colors">{p.colors.map(c => <button key={c} type="button" className={`variant-circle small ${color === c ? "active" : ""}`} onClick={() => change({ color: c })} aria-label={`Preview ${colorName(c)}`}><LiveProduct category={p.categorySlug} variety={p.varietySlug} color={c} mini /></button>)}</div>
        <button type="button" className="fullscreen-exit" onClick={() => setFullscreen(false)}><Minimize2 size={14} /> Exit full screen</button>
      </div>
    </Modal>}
    {!compact && <Modal open={expanded} onClose={() => setExpanded(false)} label="Expanded live product preview" className="expanded-preview"><div className="expanded-preview-stage">{live()}</div><p className="expanded-preview-caption">{p.name} · {colorName(color)} · {size} · {views[view]}</p></Modal>}
  </>;
}
