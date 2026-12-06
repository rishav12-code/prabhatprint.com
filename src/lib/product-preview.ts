import { qtyPrice } from "./catalog-data";

export type PreviewSelection = {
  color: string;
  size: string;
  text: string;
  artwork: string;
  qty: number;
};

export function colorName(hex: string) {
  const names: Record<string, string> = {
    "#FFFFFF": "White", "#0F0F0F": "Black", "#141210": "Black", "#C96F3B": "Clay", "#B85C2F": "Terracotta",
    "#7A8B6F": "Sage", "#D9CFC0": "Sand", "#1E3A5F": "Navy", "#FF8A1E": "Orange", "#2B3A4A": "Slate",
    "#F3EDE1": "Cream", "#EDE5D6": "Oat", "#FFF6E8": "Ivory", "#C9A87A": "Kraft", "#C0C0C0": "Silver",
    "#B91C1C": "Red", "#E96D9E": "Pink", "#7A2E1F": "Maroon", "#F7F1E6": "Natural", "#FFF9EF": "Ivory", "#FFFDF5": "Ivory",
    "#C9A227": "Gold", "#6B3F1D": "Walnut", "#FFD66B": "Gold", "#1E2A3A": "Midnight", "#2B2118": "Espresso",
    "#0B6B4F": "Forest", "#4A5A6A": "Slate", "#5B21B6": "Purple", "#EAE6FF": "Pearl", "#FFF6C9": "Lemon",
    "#E8F4FF": "Clear", "#B98D55": "Kraft",
  };
  return names[hex.toUpperCase()] ?? hex;
}

export function contrastInk(hex: string) {
  const c = hex.replace("#", "");
  if (c.length !== 6) return "#232323";
  const rgb = [0, 2, 4].map((n) => parseInt(c.slice(n, n + 2), 16));
  return rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 > 145 ? "#252322" : "#FFFFFF";
}

export function quantityTiers(basePrice: number, moq: number) {
  const limits = [1, 2, 5, 10, 20].map((m) => m * moq).filter((v) => v <= 2000);
  return limits.map((min, i) => ({
    min, max: limits[i + 1] ? limits[i + 1] - 1 : 2000,
    ...qtyPrice(basePrice, min, moq),
  }));
}

/** Transparent artwork stays transparent. Resize large uploads before saving or storing them. */
export async function readArtwork(file: File): Promise<string> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Please choose a PNG, JPG or WebP image.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Please use an image smaller than 8 MB.");
  const url = await new Promise<string>((resolve, reject) => {
    const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.onerror = () => reject(new Error("Image could not be read.")); r.readAsDataURL(file);
  });
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error("Image could not be opened.")); img.src = url;
  });
  const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/webp", 0.9);
}

export function quickDesign(selection: PreviewSelection, category: string) {
  const elements: Record<string, unknown>[] = [];
  const base = { side: "front", x: 50, y: 50 };
  if (selection.artwork) elements.push({ ...base, id: "uploaded-logo", type: "image", src: selection.artwork, w: 70 });
  if (selection.text.trim()) elements.push({ ...base, id: "custom-text", type: "text", text: selection.text, color: contrastInk(selection.color), font: "Plus Jakarta Sans", size: 10, bold: true, y: selection.artwork ? 78 : 50 });
  return { version: 2, category, color: selection.color, size: selection.size, elements };
}

/* ---- Auto-contrast print environment ----
   Flat logos keep their shape but swap to a colour that stays visible on the chosen product,
   exactly like a one-colour print. Photos and detailed artwork are left untouched. */

type ArtworkAnalysis = { light: boolean; flat: boolean; pixels: number };
const analysisCache = new Map<string, ArtworkAnalysis>();
const recolourCache = new Map<string, string>();

async function toCanvas(src: string) {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error("Artwork could not be read.")); img.src = src;
  });
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width; canvas.height = image.naturalHeight || image.height;
  if (!canvas.width || !canvas.height) throw new Error("Artwork is empty.");
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0);
  return canvas;
}

export function productLuminance(hex: string) {
  const c = hex.replace("#", "");
  if (c.length !== 6) return 1;
  const [r, g, b] = [0, 2, 4].map(n => parseInt(c.slice(n, n + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Inspects opaque pixels: how bright the artwork is and whether it is a flat one-colour mark. */
export async function analyseArtwork(src: string): Promise<ArtworkAnalysis> {
  const cached = analysisCache.get(src);
  if (cached) return cached;
  const canvas = await toCanvas(src);
  const { data } = canvas.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, canvas.width, canvas.height);
  let pixels = 0, sum = 0;
  const buckets = new Map<number, number>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const l = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    sum += l; pixels++;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  // A flat print-ready mark is dominated by a handful of colours; photos have many.
  const ranked = [...buckets.values()].sort((a, b) => b - a);
  let kept = 0, clusters = 0;
  for (const count of ranked) { kept += count; clusters++; if (kept / pixels >= 0.97) break; }
  const mean = pixels ? sum / pixels : 1;
  const result = { light: mean > 0.6, flat: clusters <= 4, pixels };
  analysisCache.set(src, result);
  return result;
}

/** Returns a one-colour silhouette of the artwork in `ink`, keeping its transparency and edges. */
export async function recolourArtwork(src: string, ink: string) {
  const key = `${ink}|${src.slice(-64)}`;
  const cached = recolourCache.get(key);
  if (cached) return cached;
  const canvas = await toCanvas(src);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const target = ink.replace("#", "");
  const [r, g, b] = [0, 2, 4].map(n => parseInt(target.slice(n, n + 2), 16));
  for (let i = 0; i < image.data.length; i += 4) {
    if (image.data[i + 3] < 8) { image.data[i + 3] = 0; continue; }
    image.data[i] = r; image.data[i + 1] = g; image.data[i + 2] = b;
  }
  ctx.putImageData(image, 0, 0);
  const out = canvas.toDataURL("image/png");
  recolourCache.set(key, out);
  return out;
}

/**
 * Chooses the artwork that will actually be printed: if a flat logo would disappear
 * against the product colour it is re-inked to the contrasting colour.
 */
export async function artworkForSurface(src: string | undefined, productColour: string, autoContrast = true) {
  if (!src) return { src: "", adjusted: false };
  if (!autoContrast) return { src, adjusted: false };
  try {
    const info = await analyseArtwork(src);
    if (!info.pixels || !info.flat) return { src, adjusted: false };
    // Flat marks always take the product's contrast ink — black on light, white on dark —
    // so the logo flips colour together with the product theme, exactly like the text does.
    const ink = productLuminance(productColour) > 0.5 ? "#141414" : "#FFFFFF";
    return { src: await recolourArtwork(src, ink), adjusted: true };
  } catch {
    return { src, adjusted: false };
  }
}
