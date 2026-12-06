import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TrustedBy } from "@/components/home-sections";

const PRODUCTS = ["T-Shirts", "Corporate Gifting", "Banners", "Standees", "Restaurant Menus", "Badges", "Photo Frames", "LED Signs", "Flex Printing", "Posters", "Stickers", "Labels"];

export default function AboutPage() {
  return (
    <div className="pp-page pt-[150px] md:pt-[120px]">
      <section className="pp-container pp-founder-grid mx-auto grid items-center gap-8 px-5 md:grid-cols-[0.82fr_1fr] md:gap-12">
        {/* photo placeholder — owner photo to be added */}
        <div className="relative aspect-[4/4.2] overflow-hidden rounded-[26px] border border-[#E9DFCC] bg-gradient-to-br from-[#F6EDDD] to-[#EADBC2] shadow-[0_24px_60px_rgba(20,18,16,0.12)]">
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div>
              <p className="text-[11px] font-black tracking-[0.3em] text-[#B85C2F]">FOUNDER &amp; CEO</p>
              <p className="pp-founder-placeholder font-display mt-2 text-[34px] leading-[1.05] md:text-[40px]">Chiranjeev<br />Kumar Yadav</p>
            </div>
          </div>
          <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[12px] font-bold shadow">
            <i className="h-1.5 w-1.5 rounded-full bg-[#F28534]" /> Building since 2017
          </span>
        </div>

        <div>
          <p className="text-[11px] font-black tracking-[0.3em] text-[#F28534]">MEET THE FOUNDER</p>
          <h1 className="pp-founder-title mt-2 text-[30px] leading-tight font-extrabold tracking-tight md:text-[38px]">Chiranjeev Kumar Yadav</h1>
          <p className="mt-1 text-[13px] text-black/50">Founder &amp; CEO, Prabhat Printing Zone · Haldwani, Uttarakhand</p>

          <div className="pp-founder-copy mt-5 space-y-3 text-[13.5px] leading-[1.75] text-black/70">
            <p>Hello! I&apos;m Chiranjeev Kumar Yadav, Founder &amp; CEO of Prabhat Printing Zone.</p>
            <p>I started Prabhat Printing Zone in 2017 with a simple vision — <b className="text-black">to make printing and branding easier, better, and accessible for every business.</b> What began as a small initiative has gradually grown into a business focused on building a trusted name in the printing, branding, and corporate gifting industry.</p>
            <p>Today, through Prabhat Printing Zone, we offer a wide range of products and customization solutions, including {PRODUCTS.slice(0, -1).join(", ")}, and {PRODUCTS[PRODUCTS.length - 1]}. Our goal is not just to create products, but to help businesses and brands build their own unique identity.</p>
            <p>For me, this business is much more than machines, printing, and orders. It represents the hard work of our team, the trust of our customers, and the passion to create something better every single day.</p>
            <p>Even today, our focus remains the same as it was when we started — <b className="text-black">delivering quality products, reliable service, fresh ideas, and easy customization.</b></p>
          </div>

          <p className="mt-5 border-l-[3px] border-[#F28534] pl-4 text-[15px] leading-relaxed font-semibold">
            We believe every brand has its own identity and story, and our job is to bring that identity to life through creativity and quality.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="flex h-12 items-center gap-2 rounded-full bg-[#F28534] px-7 text-[14px] font-bold text-black">Explore products <ArrowRight size={16} /></Link>
            <Link href="/track" className="flex h-12 items-center rounded-full border border-black/15 bg-white px-7 text-[14px] font-bold">Track an order</Link>
          </div>
        </div>
      </section>

      <section className="pp-container mx-auto mt-12 px-5">
        <div data-keep className="rounded-[26px] bg-[#141210] px-6 py-9 text-center text-white md:py-11">
          <p className="font-logo text-[26px] md:text-[34px]">PRABHAT PRINTING ZONE</p>
          <p className="mt-1 text-[14px] font-semibold text-[#F28534]">Your Ideas, Our Creativity, Your Brand Identity.</p>
          <p className="mt-2 text-[12.5px] text-white/55">Haldwani, Uttarakhand | Serving Businesses Across India</p>
        </div>
      </section>

      <TrustedBy />
      <div className="h-14" />
    </div>
  );
}
