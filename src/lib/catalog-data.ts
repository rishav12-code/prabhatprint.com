export type SeedVariety = { slug: string; name: string; description: string };
export type SeedProduct = {
  slug: string;
  name: string;
  description: string;
  basePrice: number;
  mrp: number;
  moq: number;
  unitLabel: string;
  colors: string[];
  sizes: string[];
  specs: Record<string, string>;
  badge: string;
  featured?: boolean;
};
export type SeedCategory = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  moqQty: number;
  moqLabel: string;
  sort: number;
  varieties: SeedVariety[];
  products: Record<string, SeedProduct[]>; // keyed by variety slug
};

export const MOQ_MAP: Record<string, { qty: number; label: string; unit: string; cardsPerSet?: number }> = {
  "tshirts": { qty: 2, label: "min 2 pcs", unit: "pcs" },
  "visiting-cards": { qty: 1, label: "min 1 set", unit: "set", cardsPerSet: 100 },
  "letterheads": { qty: 10, label: "min 10 pcs", unit: "pcs" },
  "stickers": { qty: 50, label: "min 50 pcs", unit: "pcs" },
  "posters": { qty: 2, label: "min 2 pcs", unit: "pcs" },
  "menus": { qty: 4, label: "min 4 pcs", unit: "pcs" },
  "frames": { qty: 1, label: "min 1 pc", unit: "pc" },
  "badges": { qty: 4, label: "min 4 pcs", unit: "pcs" },
  "photo-frames": { qty: 1, label: "min 1 pc", unit: "pc" },
  "keychains": { qty: 2, label: "min 2 pcs", unit: "pcs" },
  "mugs": { qty: 1, label: "min 1 pc", unit: "pc" },
  "knop": { qty: 1, label: "min 1 pc", unit: "pc" },
  "standee": { qty: 1, label: "min 1 pc", unit: "pc" },
  "pads": { qty: 1, label: "min 1 pc", unit: "pc" },
};

export function qtyPrice(base: number, qty: number, moq: number) {
  // tiered bulk discount — consistent everywhere
  let discount = 0;
  if (qty >= moq * 20) discount = 0.18;
  else if (qty >= moq * 10) discount = 0.14;
  else if (qty >= moq * 5) discount = 0.09;
  else if (qty >= moq * 2) discount = 0.05;
  const unit = Math.max(1, Math.round(base * (1 - discount)));
  return { unit, discount, total: unit * qty };
}

export function formatINR(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    slug: "tshirts",
    name: "T-Shirts",
    tagline: "Your logo, one signature polo",
    description: "One custom logo polo T-shirt with a collared neckline, button placket and live colour and artwork preview. Minimum order: 2 pieces.",
    moqQty: 2, moqLabel: "min 2 pcs", sort: 1,
    varieties: [
      { slug: "polo", name: "Polo T-Shirt", description: "Collared polo, custom logo" },
    ],
    products: {
      polo: [
        { slug: "polo-white-pique", name: "Custom Logo Polo T-Shirt", description: "Our custom logo polo: choose your colour and size, upload your logo, and preview it on the front or back. Polo fabric and print details are shown in the product specifications.", basePrice: 499, mrp: 799, moq: 2, unitLabel: "pcs", colors: ["#E96D9E", "#FFFFFF", "#0F0F0F", "#1E3A5F", "#7A8B6F"], sizes: ["S", "M", "L", "XL", "XXL"], specs: { Fabric: "Pique cotton", GSM: "220", Print: "Embroidery", Fit: "Regular" }, badge: "CUSTOMIZE", featured: true },
      ],
    },
  },
  {
    slug: "visiting-cards",
    name: "Visiting Cards",
    tagline: "First impressions",
    description: "350 GSM art board, matte / glossy / velvet. 1 set = 100 cards. Full-colour both sides.",
    moqQty: 1, moqLabel: "min 1 set", sort: 2,
    varieties: [
      { slug: "matte", name: "Standard Matte", description: "Soft matte laminate" },
      { slug: "glossy", name: "Glossy Premium", description: "High-shine UV" },
      { slug: "velvet", name: "Velvet Touch", description: "Suede-soft luxury" },
    ],
    products: {
      matte: [
        { slug: "vc-matte-classic", name: "Matte Card — Classic 350GSM", description: "3.5×2 inch matte laminated card. Full colour both sides. 1 set = 100 cards.", basePrice: 249, mrp: 399, moq: 1, unitLabel: "set", colors: ["#FFFFFF", "#F3EDE1", "#141210"], sizes: ["3.5×2 in", "3.5×2.2 in"], specs: { Paper: "350 GSM art board", Finish: "Matte lamination", Sides: "Both sides", "Cards/set": "100" }, badge: "BESTSELLER", featured: true },
        { slug: "vc-matte-rounded", name: "Matte Card — Rounded Corners", description: "Rounded-corner matte cards for a modern handshake. Same 350 GSM stock.", basePrice: 299, mrp: 449, moq: 1, unitLabel: "set", colors: ["#FFFFFF", "#EDE5D6", "#141210"], sizes: ["3.5×2 in"], specs: { Paper: "350 GSM", Finish: "Matte + round corner", Sides: "Both sides", "Cards/set": "100" }, badge: "" },
      ],
      glossy: [
        { slug: "vc-gloss-shine", name: "Glossy UV — High Shine", description: "Mirror-gloss UV coating that makes colours pop. Best for photos & logos.", basePrice: 279, mrp: 429, moq: 1, unitLabel: "set", colors: ["#FFFFFF", "#FFF6E8", "#141210"], sizes: ["3.5×2 in"], specs: { Paper: "350 GSM", Finish: "Gloss UV", Sides: "Front gloss", "Cards/set": "100" }, badge: "PREMIUM" },
        { slug: "vc-gloss-spot", name: "Spot UV — Premium Select", description: "Matte base with selective gloss on logo. Luxury contrast finish.", basePrice: 499, mrp: 799, moq: 1, unitLabel: "set", colors: ["#141210", "#FFFFFF"], sizes: ["3.5×2 in"], specs: { Paper: "400 GSM", Finish: "Spot UV", Sides: "Both sides", "Cards/set": "100" }, badge: "LIMITED" },
      ],
      velvet: [
        { slug: "vc-velvet-soft", name: "Velvet Touch — Suede", description: "Velvet lamination, suede-soft feel with gold-foil option.", basePrice: 599, mrp: 899, moq: 1, unitLabel: "set", colors: ["#141210", "#2B2118", "#FFFFFF"], sizes: ["3.5×2 in"], specs: { Paper: "400 GSM", Finish: "Velvet + foil option", Sides: "Both sides", "Cards/set": "100" }, badge: "LUXE" },
        { slug: "vc-velvet-foil", name: "Velvet + Gold Foil", description: "Black velvet card with gold foil stamping. Unmistakably premium.", basePrice: 799, mrp: 1199, moq: 1, unitLabel: "set", colors: ["#141210", "#1E2A3A"], sizes: ["3.5×2 in"], specs: { Paper: "400 GSM", Finish: "Velvet + gold foil", Sides: "Both sides", "Cards/set": "100" }, badge: "PREMIUM", featured: true },
      ],
    },
  },
  {
    slug: "letterheads",
    name: "Letterheads",
    tagline: "Executive stationery",
    description: "70–100 GSM maplitho / bond. Single-colour or full-colour letterheads, A4.",
    moqQty: 10, moqLabel: "min 10 pcs", sort: 3,
    varieties: [
      { slug: "standard-70", name: "Standard 70 GSM", description: "Everyday office pad" },
      { slug: "premium-100", name: "Premium 100 GSM", description: "Thicker, sharper" },
      { slug: "bond", name: "Executive Bond", description: "Watermark bond paper" },
    ],
    products: {
      "standard-70": [
        { slug: "lh-70-single", name: "Letterhead 70 GSM — Single Colour", description: "A4 single-colour letterhead on 70 GSM maplitho. Crisp logo + address block.", basePrice: 12, mrp: 20, moq: 10, unitLabel: "pcs", colors: ["#FFFFFF", "#FFF9EF"], sizes: ["A4"], specs: { Paper: "70 GSM maplitho", Print: "Single colour", Size: "A4" }, badge: "" },
        { slug: "lh-70-full", name: "Letterhead 70 GSM — Full Colour", description: "A4 full-colour letterhead. Photo-quality header, light layout.", basePrice: 15, mrp: 25, moq: 10, unitLabel: "pcs", colors: ["#FFFFFF", "#FFF9EF"], sizes: ["A4"], specs: { Paper: "70 GSM", Print: "CMYK full colour", Size: "A4" }, badge: "BESTSELLER" },
      ],
      "premium-100": [
        { slug: "lh-100-full", name: "Letterhead 100 GSM — Full Colour", description: "Premium 100 GSM, no show-through. Sharp text, rich letterhead colour bar.", basePrice: 19, mrp: 30, moq: 10, unitLabel: "pcs", colors: ["#FFFFFF", "#F7F1E6"], sizes: ["A4"], specs: { Paper: "100 GSM", Print: "Full colour", Size: "A4" }, badge: "PREMIUM", featured: true },
        { slug: "lh-100-pad", name: "Letterhead Pad — 50 Sheets", description: "Glued pad of 50 premium letterheads with board back. Desk-ready.", basePrice: 549, mrp: 799, moq: 10, unitLabel: "pcs", colors: ["#FFFFFF"], sizes: ["A4 pad"], specs: { Paper: "100 GSM × 50", Binding: "Pad glued", Size: "A4" }, badge: "" },
      ],
      bond: [
        { slug: "lh-bond-exec", name: "Executive Bond — Watermark", description: "100 GSM executive bond with watermark. For CA, legal & premium firms.", basePrice: 29, mrp: 45, moq: 10, unitLabel: "pcs", colors: ["#FFFFFF", "#FFFDF5"], sizes: ["A4"], specs: { Paper: "Executive bond", Print: "Full colour", Finish: "Watermark" }, badge: "LUXE" },
        { slug: "lh-bond-foil", name: "Executive Bond + Foil Logo", description: "Bond letterhead with gold-foil logo. Boardroom grade.", basePrice: 49, mrp: 79, moq: 10, unitLabel: "pcs", colors: ["#FFFFFF"], sizes: ["A4"], specs: { Paper: "Bond", Finish: "Gold foil", Print: "Full colour" }, badge: "LIMITED" },
      ],
    },
  },
  {
    slug: "stickers",
    name: "Stickers",
    tagline: "Vinyl that sticks",
    description: "Waterproof vinyl, transparent & paper stickers. Kiss-cut / die-cut.",
    moqQty: 50, moqLabel: "min 50 pcs", sort: 4,
    varieties: [
      { slug: "vinyl", name: "Vinyl Waterproof", description: "Outdoor-grade vinyl" },
      { slug: "transparent", name: "Transparent", description: "Clear BOPP" },
      { slug: "paper", name: "Paper / Label", description: "Chromo + kraft" },
    ],
    products: {
      vinyl: [
        { slug: "stk-vinyl-round", name: "Vinyl Stickers — Round 2in", description: "2-inch waterproof vinyl stickers, kiss-cut sheet. Dishwasher safe.", basePrice: 5, mrp: 9, moq: 50, unitLabel: "pcs", colors: ["#FFFFFF", "#FF8A1E", "#141210", "#1E3A5F"], sizes: ['2" round', '3" round', 'Custom'], specs: { Material: "Vinyl", Finish: "Gloss / Matte", Cut: "Kiss-cut" }, badge: "BESTSELLER", featured: true },
        { slug: "stk-vinyl-die", name: "Vinyl Stickers — Die Cut", description: "Custom-shape die-cut vinyl. Your logo shape, exact cut.", basePrice: 7, mrp: 12, moq: 50, unitLabel: "pcs", colors: ["#FFFFFF", "#FF8A1E", "#7A8B6F"], sizes: ["Custom"], specs: { Material: "Vinyl", Cut: "Die-cut", Finish: "Laminated" }, badge: "" },
      ],
      transparent: [
        { slug: "stk-trans-clear", name: "Transparent Stickers — Clear", description: "Clear BOPP with white-ink option. Premium glass & jar labels.", basePrice: 8, mrp: 14, moq: 50, unitLabel: "pcs", colors: ["#FFFFFF", "#E8F4FF"], sizes: ['2" round', "Custom"], specs: { Material: "BOPP clear", Ink: "White + CMYK", Finish: "Clear" }, badge: "PREMIUM" },
        { slug: "stk-trans-holo", name: "Holographic Stickers", description: "Rainbow holographic vinyl. Catches light, unmissable.", basePrice: 12, mrp: 20, moq: 50, unitLabel: "pcs", colors: ["#EAE6FF", "#FFFFFF"], sizes: ['2" round', "Custom"], specs: { Material: "Holographic", Finish: "Rainbow", Cut: "Kiss-cut" }, badge: "LIMITED" },
      ],
      paper: [
        { slug: "stk-paper-chromo", name: "Paper Labels — Chromo", description: "Gloss paper labels on sheet for packaging & jars.", basePrice: 3, mrp: 6, moq: 50, unitLabel: "pcs", colors: ["#FFFFFF", "#FFF6E8"], sizes: ["Sheet"], specs: { Material: "Chromo paper", Finish: "Gloss", Cut: "Sheet" }, badge: "" },
        { slug: "stk-paper-kraft", name: "Kraft Stickers — Eco", description: "Brown kraft stickers for artisan, bakery & eco brands.", basePrice: 4, mrp: 7, moq: 50, unitLabel: "pcs", colors: ["#C9A87A", "#B98D55"], sizes: ["Sheet", "Roll"], specs: { Material: "Kraft", Finish: "Matte", Cut: "Kiss-cut" }, badge: "ECO" },
      ],
    },
  },
  {
    slug: "posters",
    name: "Posters",
    tagline: "Big bold walls",
    description: "170–250 GSM glossy / matte posters. A3–A1, photo-grade printing.",
    moqQty: 2, moqLabel: "min 2 pcs", sort: 5,
    varieties: [
      { slug: "glossy", name: "Glossy Photo", description: "High-shine photo finish" },
      { slug: "matte", name: "Matte Art", description: "Zero-glare art paper" },
      { slug: "canvas", name: "Canvas", description: "Gallery canvas texture" },
    ],
    products: {
      glossy: [
        { slug: "pst-gloss-a3", name: "Glossy Poster — A3", description: "A3 glossy poster, 170 GSM. Vivid colour, sharp detail.", basePrice: 149, mrp: 249, moq: 2, unitLabel: "pcs", colors: ["#FFFFFF"], sizes: ["A3", "A2", "A1"], specs: { Paper: "170 GSM gloss", Print: "Photo-grade", Size: "A3+" }, badge: "BESTSELLER" },
        { slug: "pst-gloss-a2", name: "Glossy Poster — A2", description: "A2 statement poster for cafes, gyms & rooms.", basePrice: 249, mrp: 399, moq: 2, unitLabel: "pcs", colors: ["#FFFFFF"], sizes: ["A2", "A1"], specs: { Paper: "200 GSM gloss", Print: "Photo-grade", Size: "A2" }, badge: "" },
      ],
      matte: [
        { slug: "pst-matte-a3", name: "Matte Art Poster — A3", description: "Museum-matte 230 GSM. No reflection, rich blacks.", basePrice: 179, mrp: 299, moq: 2, unitLabel: "pcs", colors: ["#F7F1E6", "#FFFFFF"], sizes: ["A3", "A2"], specs: { Paper: "230 GSM matte", Finish: "Zero glare", Size: "A3" }, badge: "PREMIUM", featured: true },
        { slug: "pst-matte-set", name: "Matte Poster Set — 3×A4", description: "Set of 3 A4 art prints. Gallery wall in a box.", basePrice: 399, mrp: 649, moq: 2, unitLabel: "pcs", colors: ["#F7F1E6"], sizes: ["3×A4"], specs: { Paper: "230 GSM", Set: "3 prints", Finish: "Matte" }, badge: "" },
      ],
      canvas: [
        { slug: "pst-canvas-12", name: "Canvas Print — 12×18", description: "Gallery canvas with 1.5in wrap. Ready to hang.", basePrice: 799, mrp: 1299, moq: 2, unitLabel: "pcs", colors: ["#FFFFFF"], sizes: ['12×18"', '18×24"'], specs: { Material: "Canvas", Wrap: '1.5"', Finish: "Satin" }, badge: "LUXE" },
        { slug: "pst-canvas-18", name: "Canvas Print — 18×24", description: "Large canvas statement piece. Your photo, gallery finish.", basePrice: 1299, mrp: 1999, moq: 2, unitLabel: "pcs", colors: ["#FFFFFF"], sizes: ['18×24"'], specs: { Material: "Canvas", Wrap: '1.5"', Finish: "Satin" }, badge: "LIMITED" },
      ],
    },
  },
  {
    slug: "menus",
    name: "Menus",
    tagline: "Serve in style",
    description: "300–350 GSM menus, single / tri-fold & booklet. Wipeable lamination.",
    moqQty: 4, moqLabel: "min 4 pcs", sort: 6,
    varieties: [
      { slug: "single-fold", name: "Single Fold", description: "Classic bi-fold" },
      { slug: "tri-fold", name: "Tri-Fold", description: "Three-panel story" },
      { slug: "booklet", name: "Booklet", description: "Multi-page stitched" },
    ],
    products: {
      "single-fold": [
        { slug: "mnu-single-a4", name: "Bi-Fold Menu — A4", description: "A4 bi-fold on 300 GSM with matte wipeable lamination.", basePrice: 89, mrp: 149, moq: 4, unitLabel: "pcs", colors: ["#FFFFFF", "#141210", "#7A2E1F"], sizes: ["A4 fold", "A3 fold"], specs: { Paper: "300 GSM", Lamination: "Wipeable matte", Fold: "Bi-fold" }, badge: "BESTSELLER" },
        { slug: "mnu-single-luxe", name: "Bi-Fold Menu — Velvet Luxe", description: "Velvet-touch bi-fold with gold-foil logo. Fine-dine grade.", basePrice: 149, mrp: 249, moq: 4, unitLabel: "pcs", colors: ["#141210", "#1E2A3A"], sizes: ["A4 fold"], specs: { Paper: "350 GSM", Finish: "Velvet + foil", Fold: "Bi-fold" }, badge: "PREMIUM" },
      ],
      "tri-fold": [
        { slug: "mnu-tri-a4", name: "Tri-Fold Menu — A4", description: "A4 tri-fold, 6 panels for starters to desserts.", basePrice: 79, mrp: 129, moq: 4, unitLabel: "pcs", colors: ["#FFFFFF", "#FFF9EF"], sizes: ["A4"], specs: { Paper: "250 GSM", Fold: "Tri-fold", Lamination: "Matte" }, badge: "" },
        { slug: "mnu-tri-kraft", name: "Tri-Fold — Kraft Artisan", description: "Kraft tri-fold for cafes & bakeries. Rustic charm.", basePrice: 69, mrp: 119, moq: 4, unitLabel: "pcs", colors: ["#C9A87A"], sizes: ["A4"], specs: { Paper: "Kraft 250 GSM", Fold: "Tri-fold", Finish: "Uncoated" }, badge: "ECO" },
      ],
      booklet: [
        { slug: "mnu-book-8", name: "Booklet Menu — 8 Pages", description: "8-page stitched booklet, 170 GSM inside + 300 GSM cover.", basePrice: 199, mrp: 329, moq: 4, unitLabel: "pcs", colors: ["#FFFFFF", "#141210"], sizes: ["A5", "A4"], specs: { Pages: "8", Binding: "Centre-stitch", Cover: "300 GSM" }, badge: "PREMIUM", featured: true },
        { slug: "mnu-book-12", name: "Booklet Menu — 12 Pages", description: "12-page premium booklet for multi-cuisine restaurants.", basePrice: 279, mrp: 449, moq: 4, unitLabel: "pcs", colors: ["#FFFFFF"], sizes: ["A5", "A4"], specs: { Pages: "12", Binding: "Centre-stitch", Cover: "350 GSM" }, badge: "" },
      ],
    },
  },
  {
    slug: "frames",
    name: "Frames",
    tagline: "Certificate & art frames",
    description: "Wooden, metal & acrylic frames for certificates, art & degrees.",
    moqQty: 1, moqLabel: "min 1 pc", sort: 7,
    varieties: [
      { slug: "wooden", name: "Wooden", description: "Classic wood moulding" },
      { slug: "metal", name: "Metal", description: "Slim aluminium" },
      { slug: "acrylic", name: "Acrylic", description: "Glass-like frameless" },
    ],
    products: {
      wooden: [
        { slug: "frm-wood-a4", name: "Wooden Frame — A4", description: "A4 teak-finish wooden frame with acrylic front. Wall + table stand.", basePrice: 349, mrp: 599, moq: 1, unitLabel: "pc", colors: ["#6B3F1D", "#141210", "#D9CFC0"], sizes: ["A4", "A3"], specs: { Moulding: "Wood", Front: "Acrylic", Mount: "Wall + stand" }, badge: "BESTSELLER" },
        { slug: "frm-wood-a3", name: "Wooden Frame — A3", description: "Large A3 wooden frame for degrees & art.", basePrice: 549, mrp: 899, moq: 1, unitLabel: "pc", colors: ["#6B3F1D", "#141210"], sizes: ["A3"], specs: { Moulding: "Wood", Front: "Acrylic", Mount: "Wall" }, badge: "" },
      ],
      metal: [
        { slug: "frm-metal-black", name: "Metal Frame — Black Slim", description: "Slim black aluminium, gallery look.", basePrice: 399, mrp: 649, moq: 1, unitLabel: "pc", colors: ["#141210", "#C0C0C0"], sizes: ["A4", "A3"], specs: { Moulding: "Aluminium", Finish: "Matte black", Front: "Acrylic" }, badge: "PREMIUM" },
        { slug: "frm-metal-gold", name: "Metal Frame — Gold", description: "Brushed-gold aluminium for certificates.", basePrice: 499, mrp: 799, moq: 1, unitLabel: "pc", colors: ["#C9A227", "#141210"], sizes: ["A4"], specs: { Moulding: "Aluminium gold", Front: "Acrylic", Mount: "Wall" }, badge: "LUXE" },
      ],
      acrylic: [
        { slug: "frm-acrylic-float", name: "Acrylic Float — A4", description: "Frameless diamond-polished acrylic sandwich. Modern float effect.", basePrice: 599, mrp: 999, moq: 1, unitLabel: "pc", colors: ["#FFFFFF"], sizes: ["A4", "A3"], specs: { Material: "5mm acrylic", Finish: "Diamond polish", Mount: "Standoff" }, badge: "LIMITED", featured: true },
        { slug: "frm-acrylic-block", name: "Acrylic Block — 8×10", description: "Thick acrylic block, light-catching depth.", basePrice: 899, mrp: 1399, moq: 1, unitLabel: "pc", colors: ["#FFFFFF"], sizes: ['8×10"'], specs: { Material: "20mm acrylic", Finish: "Polished", Mount: "Table" }, badge: "" },
      ],
    },
  },
  {
    slug: "badges",
    name: "Badges",
    tagline: "Pin your identity",
    description: "Button pins, magnetic & epoxy badges. Full-colour, sharp print.",
    moqQty: 4, moqLabel: "min 4 pcs", sort: 8,
    varieties: [
      { slug: "button", name: "Button Pins", description: "Classic tin pin-back" },
      { slug: "magnetic", name: "Magnetic", description: "No-hole magnetic" },
      { slug: "epoxy", name: "Epoxy / Dome", description: "Glossy dome finish" },
    ],
    products: {
      button: [
        { slug: "bdg-button-58", name: "Button Badge — 58mm", description: "58mm button badge, pin-back. Events, colleges & fests.", basePrice: 35, mrp: 60, moq: 4, unitLabel: "pcs", colors: ["#FFFFFF", "#FF8A1E", "#141210", "#1E3A5F"], sizes: ["58mm", "44mm"], specs: { Size: "58mm", Back: "Pin", Finish: "Gloss" }, badge: "BESTSELLER" },
        { slug: "bdg-button-44", name: "Button Badge — 44mm", description: "Smaller 44mm badge for uniforms & bags.", basePrice: 29, mrp: 49, moq: 4, unitLabel: "pcs", colors: ["#FFFFFF", "#FF8A1E", "#7A8B6F"], sizes: ["44mm"], specs: { Size: "44mm", Back: "Pin", Finish: "Gloss" }, badge: "" },
      ],
      magnetic: [
        { slug: "bdg-mag-name", name: "Magnetic Name Badge", description: "Acrylic name badge with magnetic back. No pinholes on shirts.", basePrice: 119, mrp: 199, moq: 4, unitLabel: "pcs", colors: ["#FFFFFF", "#FFD66B", "#141210"], sizes: ["3×1 in"], specs: { Back: "Magnet", Material: "Acrylic", Print: "UV" }, badge: "PREMIUM", featured: true },
        { slug: "bdg-mag-round", name: "Magnetic Badge — Round", description: "Round magnetic badge for staff & events.", basePrice: 99, mrp: 169, moq: 4, unitLabel: "pcs", colors: ["#FFFFFF", "#141210"], sizes: ["58mm"], specs: { Back: "Magnet", Finish: "Gloss", Shape: "Round" }, badge: "" },
      ],
      epoxy: [
        { slug: "bdg-epoxy-logo", name: "Epoxy Dome Badge — Logo", description: "Domed epoxy over your logo. Premium 3D gloss.", basePrice: 149, mrp: 249, moq: 4, unitLabel: "pcs", colors: ["#FFD66B", "#FFFFFF"], sizes: ["Custom"], specs: { Finish: "Epoxy dome", Back: "Pin / magnet", Shape: "Custom" }, badge: "LUXE" },
        { slug: "bdg-epoxy-photo", name: "Epoxy Photo Badge", description: "Your photo under crystal dome. Farewell & fest favourite.", basePrice: 139, mrp: 229, moq: 4, unitLabel: "pcs", colors: ["#FFFFFF"], sizes: ["58mm"], specs: { Finish: "Epoxy", Print: "Photo", Back: "Pin" }, badge: "" },
      ],
    },
  },
  {
    slug: "photo-frames",
    name: "Photo Frames",
    tagline: "Memories, framed",
    description: "Table-top, wall & collage photo frames with your photo printed.",
    moqQty: 1, moqLabel: "min 1 pc", sort: 9,
    varieties: [
      { slug: "tabletop", name: "Table Top", description: "Desk standing frames" },
      { slug: "wall", name: "Wall Mount", description: "Hang-ready frames" },
      { slug: "collage", name: "Collage", description: "Multi-photo layouts" },
    ],
    products: {
      tabletop: [
        { slug: "pf-table-6x8", name: "Table Photo Frame — 6×8", description: "6×8 table frame with your photo printed on lustre paper.", basePrice: 299, mrp: 499, moq: 1, unitLabel: "pc", colors: ["#6B3F1D", "#141210", "#FFFFFF"], sizes: ['6×8"', '8×10"'], specs: { Print: "Lustre photo", Stand: "Table", Front: "Acrylic" }, badge: "BESTSELLER", featured: true },
        { slug: "pf-table-8x10", name: "Table Photo Frame — 8×10", description: "Large table frame, premium moulding.", basePrice: 449, mrp: 749, moq: 1, unitLabel: "pc", colors: ["#6B3F1D", "#141210"], sizes: ['8×10"'], specs: { Print: "Lustre", Stand: "Table", Front: "Glass option" }, badge: "" },
      ],
      wall: [
        { slug: "pf-wall-12x18", name: "Wall Photo Frame — 12×18", description: "12×18 wall frame, ready-to-hang with hooks.", basePrice: 699, mrp: 1099, moq: 1, unitLabel: "pc", colors: ["#141210", "#6B3F1D"], sizes: ['12×18"'], specs: { Print: "Photo-grade", Mount: "Wall hooks", Front: "Acrylic" }, badge: "PREMIUM" },
        { slug: "pf-wall-personal", name: "Personalised Name Frame", description: "Photo + names + date. Anniversary & wedding favourite.", basePrice: 799, mrp: 1299, moq: 1, unitLabel: "pc", colors: ["#F7F1E6", "#141210"], sizes: ['12×15"'], specs: { Print: "Custom layout", Mount: "Wall + stand", Finish: "Matte" }, badge: "LIMITED" },
      ],
      collage: [
        { slug: "pf-collage-9", name: "Collage Frame — 9 Photos", description: "9-photo collage in one frame. One glance, whole story.", basePrice: 899, mrp: 1499, moq: 1, unitLabel: "pc", colors: ["#141210", "#FFFFFF"], sizes: ['12×18"'], specs: { Photos: "9", Layout: "Grid", Print: "Lustre" }, badge: "TRENDING" },
        { slug: "pf-collage-heart", name: "Heart Collage Frame", description: "Heart-shaped photo arrangement. Gifting bestseller.", basePrice: 999, mrp: 1599, moq: 1, unitLabel: "pc", colors: ["#7A2E1F", "#141210"], sizes: ['15×15"'], specs: { Photos: "13", Layout: "Heart", Print: "Photo" }, badge: "" },
      ],
    },
  },
  {
    slug: "keychains",
    name: "Keychains",
    tagline: "Carry your brand",
    description: "Acrylic, metal & wooden keychains with UV print / engraving.",
    moqQty: 2, moqLabel: "min 2 pcs", sort: 10,
    varieties: [
      { slug: "acrylic-kc", name: "Acrylic", description: "Light + photo-grade" },
      { slug: "metal-kc", name: "Metal", description: "Engraved steel" },
      { slug: "wooden-kc", name: "Wooden", description: "Laser-engraved wood" },
    ],
    products: {
      "acrylic-kc": [
        { slug: "kc-acrylic-round", name: "Acrylic Keychain — Round", description: "Round acrylic with your photo / logo, both sides.", basePrice: 79, mrp: 149, moq: 2, unitLabel: "pcs", colors: ["#FFFFFF", "#FF8A1E", "#141210"], sizes: ["2 in"], specs: { Material: "Acrylic", Print: "Both sides", Ring: "Metal" }, badge: "BESTSELLER" },
        { slug: "kc-acrylic-custom", name: "Acrylic Keychain — Custom Shape", description: "Your logo shape laser-cut in acrylic.", basePrice: 99, mrp: 169, moq: 2, unitLabel: "pcs", colors: ["#FFFFFF", "#FFD66B"], sizes: ["Custom"], specs: { Material: "Acrylic", Cut: "Laser custom", Print: "UV" }, badge: "" },
      ],
      "metal-kc": [
        { slug: "kc-metal-steel", name: "Metal Keychain — Steel", description: "Brushed steel with laser engraving. Executive feel.", basePrice: 149, mrp: 249, moq: 2, unitLabel: "pcs", colors: ["#C0C0C0", "#141210"], sizes: ["Standard"], specs: { Material: "Steel", Finish: "Engraved", Ring: "Premium" }, badge: "PREMIUM", featured: true },
        { slug: "kc-metal-bottle", name: "Metal Bottle-Opener Keychain", description: "Opener + engraved plate. Functional branding.", basePrice: 129, mrp: 219, moq: 2, unitLabel: "pcs", colors: ["#C0C0C0", "#0F0F0F"], sizes: ["Standard"], specs: { Material: "Metal", Function: "Opener", Finish: "Engraved" }, badge: "" },
      ],
      "wooden-kc": [
        { slug: "kc-wood-round", name: "Wooden Keychain — Round", description: "Beech-wood round with engraved logo.", basePrice: 89, mrp: 159, moq: 2, unitLabel: "pcs", colors: ["#C9A87A", "#6B3F1D"], sizes: ["2 in"], specs: { Material: "Beech wood", Finish: "Engraved", Ring: "Metal" }, badge: "ECO" },
        { slug: "kc-wood-rect", name: "Wooden Keychain — Rectangle", description: "Rectangle wooden tag, double-side engraving.", basePrice: 95, mrp: 165, moq: 2, unitLabel: "pcs", colors: ["#C9A87A"], sizes: ["2 in"], specs: { Material: "Wood", Sides: "Both", Finish: "Oiled" }, badge: "" },
      ],
    },
  },
  {
    slug: "mugs",
    name: "Coffee Mugs",
    tagline: "Everyday keepsakes",
    description: "Ceramic white, magic black & steel mugs. Dishwasher-safe sublimation.",
    moqQty: 1, moqLabel: "min 1 pc", sort: 11,
    varieties: [
      { slug: "ceramic", name: "Ceramic White", description: "Classic 325ml / 11oz" },
      { slug: "magic", name: "Magic Black", description: "Heat-reveal magic" },
      { slug: "steel", name: "Steel Travel", description: "Insulated sippers" },
    ],
    products: {
      ceramic: [
        { slug: "mug-ceramic-white", name: "Ceramic Mug — White 325ml", description: "Gloss-white 325ml ceramic with wraparound photo print.", basePrice: 249, mrp: 399, moq: 1, unitLabel: "pc", colors: ["#FFFFFF", "#141210", "#B85C2F", "#1E3A5F"], sizes: ["325ml"], specs: { Material: "Ceramic", Capacity: "325ml", Print: "Sublimation wrap" }, badge: "BESTSELLER", featured: true },
        { slug: "mug-ceramic-two", name: "Ceramic Mug — Two-Tone", description: "Colour inside + handle. Red, black, blue options.", basePrice: 299, mrp: 449, moq: 1, unitLabel: "pc", colors: ["#B91C1C", "#141210", "#1E3A5F", "#FF8A1E"], sizes: ["325ml"], specs: { Material: "Ceramic", Style: "Two-tone", Print: "Photo" }, badge: "" },
      ],
      magic: [
        { slug: "mug-magic-black", name: "Magic Mug — Black Reveal", description: "Black mug reveals your photo with hot water. Gifting magic.", basePrice: 349, mrp: 549, moq: 1, unitLabel: "pc", colors: ["#0F0F0F"], sizes: ["325ml"], specs: { Material: "Ceramic magic", Reveal: "Heat", Print: "Hidden photo" }, badge: "TRENDING" },
        { slug: "mug-magic-heart", name: "Magic Mug — Heart Handle", description: "Heart-handle magic mug for anniversaries.", basePrice: 379, mrp: 599, moq: 1, unitLabel: "pc", colors: ["#B91C1C", "#0F0F0F"], sizes: ["325ml"], specs: { Handle: "Heart", Reveal: "Heat", Print: "Photo" }, badge: "LIMITED" },
      ],
      steel: [
        { slug: "mug-steel-sipper", name: "Steel Sipper — 750ml", description: "Insulated steel sipper with your logo. Gym + office.", basePrice: 499, mrp: 799, moq: 1, unitLabel: "pc", colors: ["#C0C0C0", "#141210", "#1E3A5F"], sizes: ["750ml"], specs: { Material: "Steel", Insulation: "Single wall", Print: "Laser / UV" }, badge: "PREMIUM" },
        { slug: "mug-steel-flask", name: "Steel Flask — 500ml", description: "Matte-finish flask with engraved name.", basePrice: 549, mrp: 899, moq: 1, unitLabel: "pc", colors: ["#141210", "#4A5A6A", "#7A2E1F"], sizes: ["500ml"], specs: { Material: "Steel", Finish: "Matte", Personalisation: "Engraving" }, badge: "" },
      ],
    },
  },
  {
    slug: "knop",
    name: "KNOP",
    tagline: "Desk calendars & notepads",
    description: "KNOP desk tent calendars + notepads. Spiral & tent formats with your branding all year.",
    moqQty: 1, moqLabel: "min 1 pc", sort: 12,
    varieties: [
      { slug: "desk", name: "Desk Tent", description: "Table tent calendar" },
      { slug: "spiral", name: "Spiral Desk", description: "Wiro-bound flip" },
      { slug: "notepad", name: "Notepad Combo", description: "Calendar + notes" },
    ],
    products: {
      desk: [
        { slug: "knop-tent-a5", name: "KNOP Tent — A5", description: "A5 tent calendar, 13 leaves, 300 GSM. Your brand on every month.", basePrice: 249, mrp: 399, moq: 1, unitLabel: "pc", colors: ["#FFFFFF", "#F7F1E6"], sizes: ["A5"], specs: { Leaves: "13", Paper: "300 GSM", Format: "Tent" }, badge: "BESTSELLER" },
        { slug: "knop-tent-photo", name: "KNOP Photo Tent — A5", description: "Your 12 photos, one per month. Personal + corporate gifting.", basePrice: 299, mrp: 499, moq: 1, unitLabel: "pc", colors: ["#FFFFFF"], sizes: ["A5"], specs: { Photos: "12", Paper: "250 GSM", Format: "Tent" }, badge: "TRENDING", featured: true },
      ],
      spiral: [
        { slug: "knop-spiral-a5", name: "KNOP Spiral — A5 Wiro", description: "Wiro-bound flip calendar with stand. Premium desk presence.", basePrice: 349, mrp: 549, moq: 1, unitLabel: "pc", colors: ["#FFFFFF", "#141210"], sizes: ["A5"], specs: { Binding: "Wiro", Leaves: "13", Stand: "Board" }, badge: "PREMIUM" },
        { slug: "knop-spiral-a6", name: "KNOP Spiral — A6 Mini", description: "Compact A6 wiro calendar for small desks.", basePrice: 199, mrp: 329, moq: 1, unitLabel: "pc", colors: ["#FFFFFF"], sizes: ["A6"], specs: { Binding: "Wiro", Size: "A6", Leaves: "13" }, badge: "" },
      ],
      notepad: [
        { slug: "knop-notepad-wiro", name: "KNOP Notepad — Wiro 100pg", description: "Wiro notepad + calendar base. Dated + notes combo.", basePrice: 299, mrp: 479, moq: 1, unitLabel: "pc", colors: ["#FFFDF5", "#FFFFFF"], sizes: ["A5"], specs: { Pages: "100", Ruling: "Ruled / plain", Base: "Calendar" }, badge: "" },
        { slug: "knop-notepad-cube", name: "KNOP Cube + Calendar", description: "Sticky cube + tent calendar gift set.", basePrice: 399, mrp: 649, moq: 1, unitLabel: "pc", colors: ["#FFF6C9", "#FFFFFF"], sizes: ["Combo"], specs: { Sheets: "400", Format: "Cube + tent", Print: "4 sides" }, badge: "GIFT" },
      ],
    },
  },
  {
    slug: "standee",
    name: "Rolling Standee",
    tagline: "Stand tall at events",
    description: "3×6 / 4×7 ft roll-up standees with aluminium base + carry bag. Event-ready.",
    moqQty: 1, moqLabel: "min 1 pc", sort: 13,
    varieties: [
      { slug: "standard-standee", name: "Standard 3×6", description: "Classic roll-up" },
      { slug: "premium-standee", name: "Premium 4×7", description: "Extra-wide impact" },
      { slug: "fabric-standee", name: "Fabric / Backdrop", description: "Wrinkle-free fabric" },
    ],
    products: {
      "standard-standee": [
        { slug: "std-3x6-eco", name: "Roll-Up Standee — 3×6 Eco", description: "3×6 ft eco-solvent print with aluminium stand + bag.", basePrice: 999, mrp: 1599, moq: 1, unitLabel: "pc", colors: ["#FFFFFF"], sizes: ['3×6 ft'], specs: { Print: "Eco-solvent", Stand: "Aluminium", Bag: "Included" }, badge: "BESTSELLER", featured: true },
        { slug: "std-3x6-prem", name: "Roll-Up Standee — 3×6 Premium", description: "Premium base + thicker media. Zero curl.", basePrice: 1399, mrp: 2199, moq: 1, unitLabel: "pc", colors: ["#FFFFFF"], sizes: ['3×6 ft'], specs: { Print: "Premium vinyl", Base: "Broad", Bag: "Padded" }, badge: "PREMIUM" },
      ],
      "premium-standee": [
        { slug: "std-4x7-wide", name: "Roll-Up Standee — 4×7 Wide", description: "Extra-wide 4×7 ft for expos & weddings.", basePrice: 1999, mrp: 2999, moq: 1, unitLabel: "pc", colors: ["#FFFFFF"], sizes: ['4×7 ft'], specs: { Print: "High-res", Stand: "Heavy-duty", Bag: "Padded" }, badge: "" },
        { slug: "std-double", name: "Double-Side Standee — 3×6", description: "Print on both sides. Mall + roadshow ready.", basePrice: 2199, mrp: 3299, moq: 1, unitLabel: "pc", colors: ["#FFFFFF"], sizes: ['3×6 ft'], specs: { Sides: "Both", Stand: "Double-base", Print: "Backlit option" }, badge: "LIMITED" },
      ],
      "fabric-standee": [
        { slug: "std-fabric-6x6", name: "Fabric Backdrop — 6×6", description: "Wrinkle-free fabric backdrop with frame. Photo-booth grade.", basePrice: 3499, mrp: 5299, moq: 1, unitLabel: "pc", colors: ["#FFFFFF", "#141210"], sizes: ['6×6 ft', '8×8 ft'], specs: { Material: "Poly-fabric", Frame: "Aluminium", Finish: "Wrinkle-free" }, badge: "EVENT" },
        { slug: "std-fabric-8x8", name: "Fabric Backdrop — 8×8", description: "Large 8×8 straight backdrop for stages.", basePrice: 4999, mrp: 7499, moq: 1, unitLabel: "pc", colors: ["#FFFFFF"], sizes: ['8×8 ft'], specs: { Material: "Fabric", Frame: "Heavy-duty", Bag: "Trolley" }, badge: "" },
      ],
    },
  },
  {
    slug: "pads",
    name: "Mouse & Table Pads",
    tagline: "Desk comfort, branded",
    description: "Anti-skid rubber-base mouse pads & full-desk table mats with stitched edges.",
    moqQty: 1, moqLabel: "min 1 pc", sort: 14,
    varieties: [
      { slug: "mouse", name: "Mouse Pads", description: "9×7.5in speed surface" },
      { slug: "desk", name: "Table / Desk Mats", description: "Full-desk coverage" },
      { slug: "gaming", name: "Extended Gaming", description: "XL stitched speed mat" },
    ],
    products: {
      mouse: [
        { slug: "pad-mouse-9", name: "Mouse Pad — 9×7.5", description: "3mm rubber-base mouse pad with your photo / logo.", basePrice: 149, mrp: 249, moq: 1, unitLabel: "pc", colors: ["#141210", "#1E3A5F", "#B85C2F", "#0B6B4F"], sizes: ['9×7.5"'], specs: { Base: "Rubber anti-skid", Thickness: "3mm", Surface: "Speed cloth" }, badge: "BESTSELLER" },
        { slug: "pad-mouse-round", name: "Mouse Pad — Round", description: "Round designer mouse pad.", basePrice: 179, mrp: 299, moq: 1, unitLabel: "pc", colors: ["#141210", "#7A2E1F"], sizes: ['8" round'], specs: { Shape: "Round", Base: "Rubber", Edge: "Stitched" }, badge: "" },
      ],
      desk: [
        { slug: "pad-desk-30", name: "Desk Mat — 30×12", description: "Full-desk vegan-leather mat with stitched edge. Office upgrade.", basePrice: 599, mrp: 999, moq: 1, unitLabel: "pc", colors: ["#2B2118", "#141210", "#4A5A6A"], sizes: ['30×12"'], specs: { Material: "Vegan leather", Edge: "Stitched", Base: "Anti-slip" }, badge: "PREMIUM", featured: true },
        { slug: "pad-desk-cal", name: "Desk Mat + Calendar", description: "Desk mat with printed yearly calendar. Corporate gifting hit.", basePrice: 499, mrp: 849, moq: 1, unitLabel: "pc", colors: ["#1E2A3A", "#141210"], sizes: ['32×14"'], specs: { Print: "Calendar", Material: "Cloth + rubber", Edge: "Stitched" }, badge: "" },
      ],
      gaming: [
        { slug: "pad-game-xl", name: "Extended Gaming Pad — XL", description: "36×14 XL speed mat for keyboard + mouse.", basePrice: 699, mrp: 1199, moq: 1, unitLabel: "pc", colors: ["#0F0F0F", "#1E3A5F", "#5B21B6"], sizes: ['36×14"'], specs: { Surface: "Speed", Thickness: "4mm", Edge: "Anti-fray stitch" }, badge: "GAMING" },
        { slug: "pad-game-rgb", name: "RGB Gaming Pad — XL", description: "XL mat with RGB edge glow. USB powered.", basePrice: 1199, mrp: 1999, moq: 1, unitLabel: "pc", colors: ["#0F0F0F"], sizes: ['32×12"'], specs: { Lighting: "RGB USB", Surface: "Speed", Thickness: "4mm" }, badge: "LIMITED" },
      ],
    },
  },
];

export const HERO_ROTATING_WORDS = [
  "T-Shirts",
  "Visiting Cards",
  "Coffee Mugs",
  "Photo Frames",
  "Stickers",
  "Posters",
  "Keychains",
  "Badges",
  "Menus",
  "Letterheads",
  "KNOP Calendars",
  "Rolling Standees",
  "Desk Pads",
  "Corporate Gifts",
];
