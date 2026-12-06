"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import { TEE_CUT, POLO_FRONT, POLO_BACK } from "@/lib/media";
import { artworkForSurface, contrastInk } from "@/lib/product-preview";

export type LiveProductProps = {
  category: string; color: string; text?: string; artwork?: string; size?: string;
  side?: "front" | "back"; variety?: string; mini?: boolean; showPrint?: boolean; className?: string;
};

/** Print-surface coordinates are shared by the storefront and customization studio. */
export const POLO_PRINT_AREA: { l: number; t: number; w: number; h: number; round?: boolean } = { l: 52, t: 32, w: 16, h: 17 };
export const PRINT_AREA: Record<string, { l: number; t: number; w: number; h: number; round?: boolean }> = {
  tshirts: { l: 34, t: 26, w: 32, h: 40 },
  mugs: { l: 23, t: 35, w: 41, h: 33 },
  "visiting-cards": { l: 17, t: 35, w: 66, h: 30 },
  letterheads: { l: 31, t: 19, w: 38, h: 61 },
  menus: { l: 30, t: 22, w: 40, h: 57 },
  posters: { l: 28, t: 16, w: 44, h: 68 },
  frames: { l: 31, t: 20, w: 38, h: 59 },
  "photo-frames": { l: 31, t: 20, w: 38, h: 59 },
  stickers: { l: 29, t: 29, w: 42, h: 42, round: true },
  badges: { l: 29, t: 29, w: 42, h: 42, round: true },
  keychains: { l: 35, t: 40, w: 30, h: 34 },
  knop: { l: 27, t: 31, w: 46, h: 25 },
  standee: { l: 37, t: 14, w: 26, h: 62 },
  pads: { l: 17, t: 35, w: 66, h: 30 },
};

/** Uploaded artwork is auto-re-inked so it stays visible on the chosen product colour. */
export function AdaptiveArtwork({ src, color, autoContrast = true, className }: { src?: string; color: string; autoContrast?: boolean; className?: string }) {
  const [state, setState] = useState({ src: src ?? "", adjusted: false });
  useEffect(() => {
    let alive = true;
    if (!src) { setState({ src: "", adjusted: false }); return; }
    artworkForSurface(src, color, autoContrast).then(result => { if (alive) setState(result); }).catch(() => {});
    return () => { alive = false; };
  }, [src, color, autoContrast]);
  if (!state.src) return null;
  return <img src={state.src} alt="Your uploaded design" data-adjusted={state.adjusted || undefined} draggable={false} className={`live-artwork ${className ?? ""}`} />;
}

export function ProductSurface({ category, color, side = "front", variety = "" }: Pick<LiveProductProps, "category" | "color" | "side" | "variety">) {
  const id = useId().replace(/:/g, "");
  const p = (left: number, top: number, width: number, height: number): CSSProperties => ({ position: "absolute", left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` });
  const shadow = "0 16px 28px rgba(33,27,19,.14)";
  const ink = contrastInk(color);
  const back = side === "back";
  if (back && category !== "tshirts") return <BackSurface category={category} color={color} ink={ink} p={p} shadow={shadow} />;
  if (category === "tshirts") {
    const polo = variety.toLowerCase().includes("polo");
    const channels = [0, 2, 4].map(n => parseInt(color.replace("#", "").slice(n, n + 2), 16) / 255);
    const lift = (1 - Math.max(...channels)) * .5;
    return (
      <svg viewBox="0 0 1000 1000" className="live-surface" data-polo-side={polo ? side : undefined} aria-hidden="true">
        <defs>
          <filter id={`tint-${id}`} colorInterpolationFilters="sRGB">
            <feComponentTransfer in="SourceGraphic" result="tinted">
              <feFuncR type="linear" slope={channels[0] + lift} intercept={-lift * .78} />
              <feFuncG type="linear" slope={channels[1] + lift} intercept={-lift * .78} />
              <feFuncB type="linear" slope={channels[2] + lift} intercept={-lift * .78} />
            </feComponentTransfer>
            <feComposite in="tinted" in2="SourceAlpha" operator="in" />
          </filter>
        </defs>
        <g filter={`url(#tint-${id})`} transform={back && !polo ? "translate(1000 0) scale(-1 1)" : undefined}>
          <image href={polo ? back ? POLO_BACK : POLO_FRONT : TEE_CUT} width="1000" height="1000" />
          {back && !polo && <path d="M372 92 Q500 40 628 92 L612 128 Q500 92 388 128 Z" fill={color} />}
          {back && !polo && <rect x="470" y="128" width="60" height="26" rx="4" fill={ink} opacity=".28" />}
        </g>
      </svg>
    );
  }
  if (category === "mugs") return (
    <div className="live-surface">
      <div style={{ ...p(59, 31, 26, 39), border: `11px solid ${color}`, borderRadius: "42%", boxShadow: "2px 8px 12px #0002, inset 0 2px 6px #0002" }} />
      <div style={{ ...p(15, 23, 58, 57), background: color, borderRadius: "9% 9% 24% 24% / 6% 6% 10% 10%", boxShadow: `${shadow}, inset 10px 0 20px #fff3, inset -18px 0 24px #0002` }} />
      <div style={{ ...p(15, 21, 58, 9), background: color, borderRadius: "50%", boxShadow: "inset 0 5px 9px #0004, 0 1px 1px #fff9" }} />
    </div>
  );
  if (category === "visiting-cards" || category === "pads") return (
    <div className="live-surface">
      {category === "visiting-cards" && [4, 3, 2, 1].map(i => <div key={i} style={{ ...p(11, 27 + i * .65, 78, 46), background: "#dedbd5", borderRadius: 8, border: "1px solid #c7c3bb" }} />)}
      <div style={{ ...p(11, 27, 78, 46), background: color, borderRadius: category === "pads" ? "7%" : "3%", border: category === "pads" ? "2px dashed #ffffff45" : "1px solid #0001", boxShadow: shadow }} />
      {category === "visiting-cards" && <div style={{ ...p(17, 62, 8, .7), background: ink, opacity: .7 }} />}
    </div>
  );
  if (category === "badges" || category === "stickers") return (
    <div className="live-surface">
      <div style={{ ...p(20, 20, 60, 60), borderRadius: "50%", background: color, border: category === "badges" ? "5px solid #d4d4d4" : "5px solid #fff", boxShadow: `${shadow}, inset -8px -12px 24px #0001, inset 5px 5px 10px #fff4` }} />
      {category === "stickers" && <div style={{ ...p(70, 63, 10, 12), borderRadius: "0 0 100% 0", background: "linear-gradient(140deg,#fff,#ddd)", boxShadow: "-2px -2px 4px #0002" }} />}
    </div>
  );
  if (category === "keychains") return (
    <div className="live-surface">
      <div style={{ ...p(41, 9, 18, 18), borderRadius: "50%", border: "6px solid #b4b7ba", boxShadow: "inset 1px 1px 3px #fff, 2px 3px 3px #0002" }} />
      <div style={{ ...p(46, 24, 8, 10), borderRadius: "40%", border: "4px solid #b4b7ba" }} />
      <div style={{ ...p(29, 32, 42, 48), borderRadius: "10%", background: color, border: "3px solid #ddd", boxShadow: shadow }} />
    </div>
  );
  if (category === "standee") return (
    <div className="live-surface">
      <div style={{ ...p(32, 8, 36, 77), background: color, boxShadow: shadow, border: "1px solid #0002" }} />
      <div style={{ ...p(29, 83, 42, 4), background: "linear-gradient(#f4f4f4,#888,#e1e1e1)", borderRadius: 5 }} />
      <div style={{ ...p(38, 87, 24, 2), background: "#777", borderRadius: 5 }} />
    </div>
  );
  if (category === "knop") return (
    <div className="live-surface">
      <div style={{ ...p(19, 68, 63, 10), background: "#c4b598", clipPath: "polygon(8% 0,94% 0,100% 100%,0 100%)" }} />
      <div style={{ ...p(21, 24, 58, 50), background: color, border: "1px solid #0002", boxShadow: shadow }} />
      <div style={{ ...p(25, 22, 50, 6), display: "flex", justifyContent: "space-around" }}>{Array.from({ length: 10 }).map((_, i) => <i key={i} style={{ width: "3%", height: "100%", background: "#555", borderRadius: 10 }} />)}</div>
      <div style={{ ...p(29, 61, 42, 9), display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: "3px" }}>{Array.from({ length: 21 }).map((_, i) => <span key={i} style={{ background: ink, opacity: .15, borderRadius: 1 }} />)}</div>
    </div>
  );
  const frame = category === "frames" || category === "photo-frames";
  return (
    <div className="live-surface">
      <div style={{ ...p(23, 10, 54, 78), background: frame ? color : "#ece9e2", boxShadow: shadow, border: frame ? "1px solid #0003" : "1px solid #ddd" }} />
      <div style={{ ...p(frame ? 28 : 24, frame ? 16 : 11, frame ? 44 : 52, frame ? 67 : 76), background: frame ? "#fffdf8" : color, boxShadow: frame ? "inset 0 2px 5px #0003" : "none" }} />
      {category === "letterheads" && <><div style={{ ...p(30, 17, 13, 1.2), background: ink }} /><div style={{ ...p(30, 76, 35, .6), background: ink, opacity: .15 }} /><div style={{ ...p(30, 79, 22, .6), background: ink, opacity: .15 }} /></>}
      {category === "menus" && <div style={{ ...p(48, 12, .3, 74), background: "#000", opacity: .07 }} />}
    </div>
  );
}

/** Reverse side of non-garment products: blank stock, hanger hardware, bindings, magnet backs etc. */
function BackSurface({ category, color, ink, p, shadow }: { category: string; color: string; ink: string; p: (l: number, t: number, w: number, h: number) => CSSProperties; shadow: string }) {
  const stock = "#f1efe9";
  if (category === "mugs") return <div className="live-surface">
    <div style={{ ...p(15, 31, 26, 39), border: `11px solid ${color}`, borderRadius: "42%", boxShadow: "-2px 8px 12px #0002, inset 0 2px 6px #0002" }} />
    <div style={{ ...p(27, 23, 58, 57), background: color, borderRadius: "9% 9% 24% 24% / 6% 6% 10% 10%", boxShadow: `${shadow}, inset -10px 0 20px #fff3, inset 18px 0 24px #0002` }} />
    <div style={{ ...p(27, 21, 58, 9), background: color, borderRadius: "50%", boxShadow: "inset 0 5px 9px #0004" }} />
    <div style={{ ...p(50, 48, 12, 2), background: ink, opacity: .25, borderRadius: 2 }} />
  </div>;
  if (category === "visiting-cards") return <div className="live-surface">
    <div style={{ ...p(11, 27, 78, 46), background: stock, borderRadius: "3%", border: "1px solid #0001", boxShadow: shadow }} />
    <div style={{ ...p(20, 42, 40, 1.4), background: "#8e8a82", opacity: .35 }} /><div style={{ ...p(20, 48, 52, 1.4), background: "#8e8a82", opacity: .35 }} /><div style={{ ...p(20, 54, 30, 1.4), background: "#8e8a82", opacity: .35 }} />
    <div style={{ ...p(66, 36, 18, 18), border: "2px solid #8e8a82", opacity: .35, borderRadius: 3 }} />
  </div>;
  if (category === "pads") return <div className="live-surface">
    <div style={{ ...p(11, 27, 78, 46), background: "#1d1c1a", borderRadius: "7%", boxShadow: shadow, backgroundImage: "repeating-linear-gradient(45deg,#2a2927 0 2px,transparent 2px 7px)" }} />
    <div style={{ ...p(42, 46, 16, 8), background: "#3a3936", borderRadius: 4 }} />
  </div>;
  if (category === "badges") return <div className="live-surface">
    <div style={{ ...p(20, 20, 60, 60), borderRadius: "50%", background: "linear-gradient(135deg,#e7e7e5,#bdbdbb)", border: "5px solid #d4d4d4", boxShadow: shadow }} />
    <div style={{ ...p(34, 47, 32, 4), background: "#8a8a88", borderRadius: 99 }} /><div style={{ ...p(46, 36, 8, 26), background: "#9c9c9a", borderRadius: 99, transform: "rotate(90deg)" }} />
  </div>;
  if (category === "stickers") return <div className="live-surface">
    <div style={{ ...p(20, 20, 60, 60), borderRadius: "50%", background: "#f5f2ea", border: "5px solid #fff", boxShadow: shadow, backgroundImage: "repeating-linear-gradient(0deg,#e8e4da 0 1px,transparent 1px 12px)" }} />
    <div style={{ ...p(50, 20, .4, 60), background: "#cbc6ba" }} />
  </div>;
  if (category === "keychains") return <div className="live-surface">
    <div style={{ ...p(41, 9, 18, 18), borderRadius: "50%", border: "6px solid #b4b7ba", boxShadow: "inset 1px 1px 3px #fff" }} />
    <div style={{ ...p(46, 24, 8, 10), borderRadius: "40%", border: "4px solid #b4b7ba" }} />
    <div style={{ ...p(29, 32, 42, 48), borderRadius: "10%", background: "linear-gradient(160deg,#dfdcd4,#c9c5bb)", border: "3px solid #ddd", boxShadow: shadow }} />
    <div style={{ ...p(37, 52, 26, 1.5), background: "#9a968e", opacity: .4 }} />
  </div>;
  if (category === "standee") return <div className="live-surface">
    <div style={{ ...p(32, 8, 36, 77), background: "#d9d7d1", boxShadow: shadow, border: "1px solid #0002" }} />
    <div style={{ ...p(48, 8, 4, 77), background: "linear-gradient(90deg,#8d8d8b,#c9c9c7,#8d8d8b)" }} />
    <div style={{ ...p(29, 83, 42, 4), background: "linear-gradient(#f4f4f4,#888,#e1e1e1)", borderRadius: 5 }} />
  </div>;
  if (category === "knop") return <div className="live-surface">
    <div style={{ ...p(19, 68, 63, 10), background: "#c4b598", clipPath: "polygon(8% 0,94% 0,100% 100%,0 100%)" }} />
    <div style={{ ...p(21, 24, 58, 50), background: "#d7cdb7", border: "1px solid #0002", boxShadow: shadow }} />
    <div style={{ ...p(25, 22, 50, 6), display: "flex", justifyContent: "space-around" }}>{Array.from({ length: 10 }).map((_, i) => <i key={i} style={{ width: "3%", height: "100%", background: "#555", borderRadius: 10 }} />)}</div>
    <div style={{ ...p(33, 48, 34, 3), background: "#a89a7d", borderRadius: 2 }} />
  </div>;
  const frame = category === "frames" || category === "photo-frames";
  if (frame) return <div className="live-surface">
    <div style={{ ...p(23, 10, 54, 78), background: "#6e5a44", boxShadow: shadow, border: "1px solid #0003" }} />
    <div style={{ ...p(30, 20, 40, 58), background: "#8b7557", border: "1px solid #0002" }} />
    <div style={{ ...p(44, 15, 12, 3), background: "#2a2a2a", borderRadius: 2 }} /><div style={{ ...p(34, 78, 32, 2.4), background: "#c9b890", opacity: .9 }} />
    {[0, 1, 2, 3].map(i => <div key={i} style={{ ...p(i < 2 ? 26 : 70, i % 2 ? 83 : 13, 4, 4), background: "#2a2a2a", borderRadius: 1 }} />)}
  </div>;
  // letterheads / menus / posters reverse: blank sheet with fold/ghost lines
  return <div className="live-surface">
    <div style={{ ...p(23, 10, 54, 78), background: stock, boxShadow: shadow, border: "1px solid #ddd" }} />
    {category === "menus" && <div style={{ ...p(50, 10, .4, 78), background: "#bbb" }} />}
    {category === "posters" && <div style={{ ...p(23, 48, 54, .6), background: "#c3bfb5", opacity: .5 }} />}
    <div style={{ ...p(34, 80, 32, 2), background: ink, opacity: .12 }} />
  </div>;
}

export function LiveProduct({ category, color, text = "", artwork, size, side = "front", variety, mini = false, showPrint = true, className = "" }: LiveProductProps) {
  const polo = category === "tshirts" && variety?.toLowerCase().includes("polo");
  const area = polo ? POLO_PRINT_AREA : PRINT_AREA[category] ?? PRINT_AREA.posters;
  const printColor = category === "frames" || category === "photo-frames" ? "#252322" : contrastInk(color);
  return (
    <div data-keep data-preview-category={category} data-preview-color={color} className={`live-product ${polo ? "live-product-polo" : ""} ${mini ? "live-product-mini" : ""} ${className}`}>
      <div className="live-product-canvas">
      <ProductSurface category={category} color={color} variety={variety} side={side} />
      {showPrint && !mini && <div className="live-print" style={{ left: `${area.l}%`, top: `${area.t}%`, width: `${area.w}%`, height: `${area.h}%`, borderRadius: area.round ? "50%" : undefined, color: printColor }}>
        {artwork ? <AdaptiveArtwork src={artwork} color={color} /> : !text ? <div className="live-logo-placeholder"><span>YOUR</span><strong>LOGO</strong><span>HERE</span></div> : null}
        {text ? <span className={`live-print-text ${artwork ? "with-artwork" : ""}`}>{text}</span> : null}
      </div>}
      </div>
      {size && !mini && <span className="live-size-label">{side === "back" ? "Back" : "Front"} · {size}</span>}
    </div>
  );
}
