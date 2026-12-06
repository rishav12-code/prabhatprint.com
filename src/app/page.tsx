import { Fragment, type ReactNode } from "react";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { categories as categoryTable, varieties as varietyTable, products as productTable } from "@/db/schema";
import { Hero, CategoryGrid, Bestsellers, CustomizeCTA, PromiseSection, Reviews, TrustedBy, MobileHome } from "@/components/home-sections";
import { Hydrator } from "./hydrator";

// Next.js needs page.tsx to serve `/`. The homepage structure lives in index.html.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [template, cats, vars, prods] = await Promise.all([
    readFile(join(process.cwd(), "src/app/index.html"), "utf8"),
    db.select().from(categoryTable).orderBy(asc(categoryTable.sort)).catch(() => []),
    db.select().from(varietyTable).catch(() => []),
    db.select().from(productTable).catch(() => []),
  ]);

  const activeCategories = cats.filter((category) => category.active);
  const categories = activeCategories.map((category) => {
    const categoryProducts = prods.filter((product) => product.categoryId === category.id && product.active);
    return {
      ...category,
      productCount: `${categoryProducts.length} products`,
      varietyCount: vars.filter((variety) => variety.categoryId === category.id && categoryProducts.some((product) => product.varietyId === variety.id)).length,
      varieties: vars.filter((variety) => variety.categoryId === category.id && categoryProducts.some((product) => product.varietyId === variety.id)),
    };
  });
  const products = prods.filter((product) => product.active && activeCategories.some((category) => category.id === product.categoryId)).map((product) => {
    const category = activeCategories.find((item) => item.id === product.categoryId);
    const variety = vars.find((item) => item.id === product.varietyId);
    return {
      ...product,
      categorySlug: category?.slug ?? "",
      categoryName: category?.name ?? "",
      varietyName: variety?.name ?? "",
      varietySlug: variety?.slug ?? "",
    };
  });

  const sections: Record<string, ReactNode> = {
    "mobile-home": <MobileHome categories={categories} products={products} />,
    hero: <Hero />,
    "desktop-catalogue": <div className="hidden lg:block"><CategoryGrid categories={categories} /><Bestsellers products={products} /></div>,
    "trusted-by": <TrustedBy />,
    customize: <CustomizeCTA />,
    promise: <PromiseSection />,
    reviews: <Reviews />,
    "live-data": <Hydrator />,
  };

  const slots = [...template.matchAll(/<section data-home-slot="([a-z-]+)"><\/section>/g)].map((match) => match[1]);
  if (slots.length !== Object.keys(sections).length || slots.some((slot) => !(slot in sections))) {
    throw new Error("src/app/index.html has an invalid homepage section layout.");
  }

  return <>{slots.map((slot) => <Fragment key={slot}>{sections[slot]}</Fragment>)}</>;
}
