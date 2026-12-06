"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Modal } from "./modal";
import { ProductConfigurator } from "./product-configurator";
import type { ProductDTO } from "./product-ui";

export function openQuickView(product: ProductDTO) {
  window.dispatchEvent(new CustomEvent("prabhat:quick-view", { detail: product }));
}

export function QuickView() {
  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const handler = (e: Event) => {
      const p = (e as CustomEvent<ProductDTO>).detail;
      if (!p?.id) return;
      setProduct(p); setOpen(true);
    };
    window.addEventListener("prabhat:quick-view", handler);
    return () => window.removeEventListener("prabhat:quick-view", handler);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  return <Modal open={open} onClose={() => setOpen(false)} variant="sheet" label={`Quick view — ${product?.name ?? "Product"}`} className="quick-view">{product && <ProductConfigurator key={product.id} product={product} compact onAdded={() => setOpen(false)} />}</Modal>;
}
