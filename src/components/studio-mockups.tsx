import { ProductSurface, PRINT_AREA } from "./live-product";

export type Side = "front" | "back";
export type Area = { l: number; t: number; w: number; h: number; cm: [string, string]; round?: boolean };
const DIMENSIONS: Record<string, [string, string]> = {
  tshirts: ["30.48cm", "38cm"], mugs: ["20cm", "8.5cm"], "visiting-cards": ["8.9cm", "5.1cm"],
  letterheads: ["21cm", "29.7cm"], menus: ["21cm", "29.7cm"], posters: ["29.7cm", "42cm"],
  stickers: ["5cm", "5cm"], badges: ["5.8cm", "5.8cm"], frames: ["21cm", "29.7cm"], "photo-frames": ["15cm", "20cm"],
  keychains: ["5cm", "5cm"], knop: ["21cm", "14.8cm"], standee: ["91cm", "183cm"], pads: ["23cm", "19cm"],
};
export const AREA: Record<string, Area> = Object.fromEntries(Object.entries(PRINT_AREA).map(([key, a]) => [key, { ...a, cm: DIMENSIONS[key] ?? ["Custom", "Custom"] }]));
export function Mockup({ cat, color, side, variety }: { cat: string; color: string; side: Side; variety?: string }) {
  return <ProductSurface category={cat} color={color} side={side} variety={variety} />;
}
