/** All imagery — real product photography (editorial, warm cream palette). */

export const HERO_IMG = "/images/hero.jpg";
export const STUDIO_TEE = "/images/studio-tee.jpg";
export const TEE_CUT = "/images/tee-cut.png";
export const POLO_FRONT = "/images/polo-front-cut.png";
export const POLO_BACK = "/images/polo-back-cut.png";

export const CAT_IMG: Record<string, string> = {
  tshirts: "/images/polo-front.jpg",
  "visiting-cards": "https://images.pexels.com/photos/5706020/pexels-photo-5706020.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  letterheads: "https://images.pexels.com/photos/6956344/pexels-photo-6956344.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  stickers: "https://images.pexels.com/photos/14956248/pexels-photo-14956248.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  posters: "https://images.pexels.com/photos/28450852/pexels-photo-28450852.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  menus: "https://images.pexels.com/photos/32490896/pexels-photo-32490896.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  frames: "https://images.pexels.com/photos/8490193/pexels-photo-8490193.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  badges: "https://images.pexels.com/photos/33305426/pexels-photo-33305426.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  "photo-frames": "https://images.pexels.com/photos/8490193/pexels-photo-8490193.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  keychains: "https://images.pexels.com/photos/7630510/pexels-photo-7630510.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  mugs: "https://images.pexels.com/photos/6312177/pexels-photo-6312177.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  knop: "https://images.pexels.com/photos/29509484/pexels-photo-29509484.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
  standee: "/images/standee.jpg",
  pads: "https://images.pexels.com/photos/7538509/pexels-photo-7538509.jpeg?auto=compress&cs=tinysrgb&dpr=1&h=640&w=720",
};

export const POPUP_IMGS = [
  "https://images.pexels.com/photos/20458071/pexels-photo-20458071.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=200&w=320",
  "https://images.pexels.com/photos/6160892/pexels-photo-6160892.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=200&w=320",
  "https://images.pexels.com/photos/17132207/pexels-photo-17132207.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=200&w=320",
];

export function catImg(slug: string) {
  return CAT_IMG[slug] ?? CAT_IMG.tshirts;
}
