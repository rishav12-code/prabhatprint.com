"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { qtyPrice } from "./catalog-data";

export type CartItem = {
  key: string;
  productId: number;
  name: string;
  categorySlug: string;
  varietySlug?: string;
  artwork?: string;
  image?: string;
  color: string;
  size: string;
  qty: number;
  moq: number;
  unitLabel: string;
  unitPrice: number;
  previewText?: string;
  customizationId?: number | null;
  basePrice?: number;
};

type CartCtx = {
  items: CartItem[];
  add: (item: Omit<CartItem, "key" | "unitPrice"> & { basePrice: number }, opts?: { silent?: boolean }) => void;
  updateQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  lastAddedAt: number;
  lastAddedItem: CartItem | null;
  bounceCart: boolean;
  flyFrom: { x: number; y: number; toX: number; toY: number; id: number } | null;
  triggerFly: (x: number, y: number) => void;
};

const Ctx = createContext<CartCtx | null>(null);

function calcUnit(base: number, qty: number, moq: number) {
  return qtyPrice(base, qty, moq).unit;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [lastAddedAt, setLastAddedAt] = useState(0);
  const [lastAddedItem, setLastAddedItem] = useState<CartItem | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [bounceCart, setBounceCart] = useState(false);
  const [flyFrom, setFlyFrom] = useState<CartCtx["flyFrom"]>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("pp_cart_v1");
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved)) setItems(saved.filter((x: CartItem) => Number.isInteger(x.productId) && Number.isFinite(x.qty) && x.qty >= x.moq).map((x: CartItem) => ({ ...x, qty: Math.min(2000, Math.max(x.moq, Math.floor(x.qty))) })));
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("pp_cart_v1", JSON.stringify(items));
    } catch {}
  }, [items, hydrated]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const triggerFly = useCallback((x: number, y: number) => {
    timers.current.forEach(clearTimeout); timers.current = [];
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]"));
    const target = targets.find(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight; });
    const r = target?.getBoundingClientRect();
    setFlyFrom({ id: Date.now(), x: Math.max(0, x - 31), y: Math.max(0, y - 31), toX: r ? r.left + r.width / 2 - 31 : window.innerWidth - 80, toY: r ? r.top + r.height / 2 - 31 : 35 });
    setBounceCart(false);
    timers.current.push(setTimeout(() => setBounceCart(true), 500));
    timers.current.push(setTimeout(() => { setBounceCart(false); setFlyFrom(null); }, 1100));
  }, []);

  const add: CartCtx["add"] = useCallback((item, opts) => {
    item = { ...item, qty: Math.min(2000, Math.max(item.moq, Math.floor(Number.isFinite(item.qty) ? item.qty : item.moq))) };
    const key = `${item.productId}__${item.color}__${item.size}__${item.previewText ?? ""}__${item.customizationId ?? ""}`;
    setLastAddedItem({ ...item, key, unitPrice: calcUnit(item.basePrice, item.qty, item.moq) });
    setItems((prev) => {
      const found = prev.find((p) => p.key === key);
      if (found) {
        const nq = Math.min(2000, found.qty + item.qty);
        const unit = calcUnit(item.basePrice, nq, item.moq);
        return prev.map((p) => (p.key === key ? { ...p, qty: nq, unitPrice: unit, basePrice: item.basePrice } : p));
      }
      const unit = calcUnit(item.basePrice, item.qty, item.moq);
      return [...prev, { ...item, key, unitPrice: unit } as CartItem];
    });
    if (!opts?.silent) {
      setLastAddedAt(Date.now());
      // Arrival bounce is coordinated with the thumbnail flight in triggerFly.
    }
  }, []);

  const updateQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      prev.map((p) => {
        if (p.key !== key) return p;
        const safe = Math.max(p.moq, Math.min(2000, Math.floor(Number.isFinite(qty) ? qty : p.moq)));
        const unit = p.basePrice ? calcUnit(p.basePrice, safe, p.moq) : p.unitPrice;
        return { ...p, qty: safe, unitPrice: unit };
      })
    );
  }, []);

  const remove = useCallback((key: string) => {
    setItems((prev) => prev.filter((p) => p.key !== key));
  }, []);

  const clear = useCallback(() => { setItems([]); setLastAddedItem(null); setLastAddedAt(0); }, []);

  const { count, subtotal } = useMemo(() => {
    return {
      count: items.reduce((a, b) => a + b.qty, 0),
      subtotal: items.reduce((a, b) => a + b.qty * b.unitPrice, 0),
    };
  }, [items]);

  const value = useMemo(
    () => ({ items, add, updateQty, remove, clear, count, subtotal, lastAddedAt, lastAddedItem, bounceCart, flyFrom, triggerFly }),
    [items, add, updateQty, remove, clear, count, subtotal, lastAddedAt, lastAddedItem, bounceCart, flyFrom, triggerFly]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart outside provider");
  return v;
}

// ---------- auth ----------
export type SessionUser = { id: number; phone: string; name: string };
type User = SessionUser | null;

export function getToken() {
  try { return localStorage.getItem("pp_token") ?? ""; } catch { return ""; }
}

/** fetch that always carries the session token (works inside iframes where cookies are blocked) */
export function authFetch(input: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const t = getToken();
  if (t) headers.set("x-pp-token", t);
  return fetch(input, { ...init, headers, credentials: "include", cache: "no-store" });
}

const AuthCtx = createContext<{
  user: User;
  ready: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  login: (u: SessionUser, token: string) => void;
} | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [ready, setReady] = useState(false);
  const refresh = useCallback(async () => {
    try {
      const r = await authFetch("/api/auth/me");
      const j = await r.json();
      setUser(j.user ?? null);
    } catch {
      setUser(null);
    } finally { setReady(true); }
  }, []);
  const login = useCallback((u: SessionUser, token: string) => {
    try { localStorage.setItem("pp_token", token); } catch {}
    setUser(u);
    setReady(true);
  }, []);
  const logout = useCallback(async () => {
    await authFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    try { localStorage.removeItem("pp_token"); } catch {}
    setUser(null);
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return <AuthCtx.Provider value={{ user, ready, refresh, logout, login }}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const v = useContext(AuthCtx);
  if (!v) throw new Error("useAuth outside provider");
  return v;
}

// ---------- toast ----------
type Toast = { id: number; title: string; desc?: string };
const ToastCtx = createContext<{ push: (t: Omit<Toast, "id">) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { ...t, id }]);
    setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed top-24 left-1/2 z-[120] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4 lg:top-28">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="animate-pop-in pointer-events-auto w-full rounded-2xl border border-white/10 bg-[#141210] px-4 py-3 text-cream shadow-2xl"
            style={{ color: "#FAF7F1" }}
          >
            <p className="text-sm font-bold">{t.title}</p>
            {t.desc ? <p className="mt-0.5 text-xs opacity-70">{t.desc}</p> : null}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const v = useContext(ToastCtx);
  if (!v) throw new Error("toast outside");
  return v;
}

export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".reveal"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    // also observe future nodes
    const mo = new MutationObserver(() => {
      document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => io.observe(el));
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}
