"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard, ShoppingCart, Package, Users, Settings, Search, Bell, Plus, LogOut, Eye, Lock, Loader2,
  IndianRupee, TrendingUp, MapPin, Save, RefreshCw, FileText,
} from "lucide-react";
import { motion } from "framer-motion";
import { AdminProductEditor } from "@/components/admin-product-editor";
import { LogoLockup, LogoMark } from "@/components/brand";
import { formatINR } from "@/lib/catalog-data";

type Tab = "dashboard" | "orders" | "products" | "customers" | "settings";
let memoryToken = "";
const tok = () => { if (memoryToken) return memoryToken; try { return localStorage.getItem("pp_admin") ?? ""; } catch { return ""; } };
async function af(u: string, init: RequestInit = {}) {
  return fetch(u, { ...init, credentials: "include", cache: "no-store", headers: { "Content-Type": "application/json", "x-admin-token": tok(), ...init.headers } });
}
async function adminJSON(u: string, init: RequestInit = {}) {
  const r = await af(u, init);
  const j = await r.json().catch(() => ({ error: "Server returned an unexpected response. Please retry." }));
  if (!r.ok) throw new Error(r.status === 401 ? "Session expired — sign out and log in again." : j.error || "Change could not be saved.");
  return j;
}
function AnimatedValue({ value, currency = false }: { value: number; currency?: boolean }) {
  const [shown, setShown] = useState(0);
  const previous = useRef(0);
  useEffect(() => {
    const start = performance.now(), from = previous.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(value); previous.current = value; return; }
    let raf = 0;
    const tick = (time: number) => {
      const t = Math.min(1, (time - start) / 620);
      const next = Math.round(from + (value - from) * (1 - Math.pow(1 - t, 3)));
      setShown(next); previous.current = next;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className="tabular-nums">{currency ? formatINR(shown) : shown.toLocaleString("en-IN")}</span>;
}

const NAVS: { k: Tab; l: string; icon: React.ReactNode }[] = [
  { k: "dashboard", l: "Dashboard", icon: <LayoutDashboard size={17} /> },
  { k: "orders", l: "Orders", icon: <ShoppingCart size={17} /> },
  { k: "products", l: "Products", icon: <Package size={17} /> },
  { k: "customers", l: "Customers", icon: <Users size={17} /> },
  { k: "settings", l: "Settings", icon: <Settings size={17} /> },
];
const COLORS = ["#F28534", "#FFC233", "#141210", "#B9B4AA", "#0E7C66", "#6D28D9"];
const BADGE: Record<string, string> = {
  placed: "bg-amber-100 text-amber-800", confirmed: "bg-blue-100 text-blue-800", printing: "bg-violet-100 text-violet-800",
  shipped: "bg-cyan-100 text-cyan-800", delivered: "bg-green-100 text-green-800", cancelled: "bg-red-100 text-red-700",
};

function Spark({ data, color = "#F28534" }: { data: number[]; color?: string }) {
  const max = Math.max(1, ...data);
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * 100},${30 - (v / max) * 26}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" className="h-10 w-24" preserveAspectRatio="none">
      <polygon points={`0,32 ${pts} 100,32`} fill={color} opacity="0.18" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function AreaChart({ series, field }: { series: any[]; field: "revenue" | "orders" }) {
  const vals = series.map((s) => Number(s[field] ?? 0));
  const max = Math.max(1, ...vals);
  const X = (i: number) => 40 + (i / Math.max(1, vals.length - 1)) * 550;
  const Y = (v: number) => 190 - (v / max) * 160;
  const line = vals.map((v, i) => `${i ? "L" : "M"}${X(i)},${Y(v)}`).join(" ");
  const peak = vals.indexOf(Math.max(...vals));
  return (
    <svg viewBox="0 0 600 220" className="w-full">
      <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F28534" stopOpacity="0.35" /><stop offset="1" stopColor="#F28534" stopOpacity="0" /></linearGradient></defs>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}><line x1="40" x2="590" y1={Y(max * f)} y2={Y(max * f)} stroke="#000" strokeOpacity="0.07" /><text x="34" y={Y(max * f) + 3} textAnchor="end" fontSize="9" fill="#888">{field === "revenue" ? `₹${Math.round((max * f) / 100) / 10}k` : Math.round(max * f)}</text></g>
      ))}
      {vals.length > 1 ? <><path d={`${line} L${X(vals.length - 1)},190 L${X(0)},190 Z`} fill="url(#ag)" /><motion.path key={field} d={line} fill="none" stroke="#F28534" strokeWidth="2.5" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .75, ease: "easeOut" }} /></> : null}
      {vals[peak] > 0 ? <g><circle cx={X(peak)} cy={Y(vals[peak])} r="4.5" fill="#F28534" stroke="#fff" strokeWidth="2" /><rect x={X(peak) - 30} y={Y(vals[peak]) - 28} width="60" height="19" rx="6" fill="#141210" /><text x={X(peak)} y={Y(vals[peak]) - 15} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">{field === "revenue" ? formatINR(vals[peak]) : vals[peak]}</text></g> : null}
      {series.map((s, i) => (i % 2 === 0 ? <text key={i} x={X(i)} y="210" textAnchor="middle" fontSize="9" fill="#888">{s.d}</text> : null))}
    </svg>
  );
}

function Donut({ data, total }: { data: { name: string; value: number }[]; total: number }) {
  const C = 2 * Math.PI * 42;
  let off = 0;
  return (
    <svg viewBox="0 0 120 120" className="h-40 w-40 shrink-0">
      <circle cx="60" cy="60" r="42" fill="none" stroke="#EEE9DF" strokeWidth="16" />
      {data.map((d, i) => {
        const len = total ? (d.value / total) * C : 0;
        const el = <circle key={d.name} cx="60" cy="60" r="42" fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="16" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} transform="rotate(-90 60 60)" />;
        off += len;
        return el;
      })}
      <text x="60" y="58" textAnchor="middle" fontSize="13" fontWeight="800" fill="#141210">{formatINR(total)}</text>
      <text x="60" y="72" textAnchor="middle" fontSize="7" fill="#888">Total Sales</text>
    </svg>
  );
}

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [st, setSt] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [prods, setProds] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [q, setQ] = useState("");
  const [field, setField] = useState<"revenue" | "orders">("revenue");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [s, o, p, se] = await Promise.all([adminJSON("/api/admin/stats"), adminJSON("/api/admin/orders"), adminJSON("/api/admin/products"), adminJSON("/api/admin/settings")]);
      setSt(s); setOrders(o.items ?? []); setProds(p.items ?? []); setCats(p.categories ?? []); setSettings(se.settings ?? {});
      setErr("");
    } catch (e) { setErr(e instanceof Error ? e.message : "Dashboard couldn't be loaded. Please refresh."); }
    finally { setRefreshing(false); }
  }, []);
  useEffect(() => {
    adminJSON("/api/admin/login").then(j => { setAuthed(!!j.admin); if (j.admin) load(); }).catch(() => setAuthed(false));
  }, [load]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const r = await fetch("/api/admin/login", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Login failed");
      memoryToken = j.token;
      try { localStorage.setItem("pp_admin", j.token); } catch {}
      setAuthed(true); setPw(""); await load();
    } catch (e) { setErr(e instanceof Error ? e.message : "Login failed. Please retry."); }
    finally { setBusy(false); }
  };
  const logout = async () => {
    memoryToken = ""; try { localStorage.removeItem("pp_admin"); } catch {}
    await fetch("/api/admin/login", { method: "DELETE", credentials: "include" }).catch(() => {});
    setAuthed(false); setPw(""); setErr("");
  };
  const flash = (t: string) => { setNote(t); setTimeout(() => setNote(""), 2600); };
  const setOrder = async (id: number, patch: any) => {
    setErr("");
    try {
      const j = await adminJSON("/api/admin/orders", { method: "PATCH", body: JSON.stringify({ id, ...patch }) });
      setOrders(p => p.map(o => o.id === id ? j.order : o)); flash("Order updated ✓"); await load();
    } catch (e) { setErr(e instanceof Error ? e.message : "Order could not be updated."); }
  };
  const setProd = async (id: number, patch: any): Promise<boolean> => {
    setErr("");
    try {
      const j = await adminJSON("/api/admin/products", { method: "PATCH", body: JSON.stringify({ id, ...patch }) });
      setProds(p => p.map(x => x.id === id ? j.item : x)); flash("Saved — live on store ✓"); return true;
    } catch (e) { setErr(e instanceof Error ? e.message : "Product could not be saved."); return false; }
  };
  const saveSettings = async () => {
    setPublishing(true); setErr("");
    try { await adminJSON("/api/admin/settings", { method: "POST", body: JSON.stringify(settings) }); flash("Settings published ✓"); }
    catch (e) { setErr(e instanceof Error ? e.message : "Settings couldn't be saved."); }
    finally { setPublishing(false); }
  };
  const report = () => {
    const rows = [["Order", "Date", "Customer", "Phone", "City", "Items", "Total", "Status", "Payment", "Txn"]].concat(
      orders.map((o) => [o.orderNumber, new Date(o.createdAt).toLocaleString("en-IN"), o.name, o.phone, o.address?.city ?? "", (o.items ?? []).map((i: any) => `${i.qty}x ${i.name}`).join(" | "), o.total, o.status, o.paymentStatus, o.paymentId])
    );
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `prabhat-orders-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    flash("Report downloaded ✓");
  };

  const s = q.trim().toLowerCase();
  const fOrders = useMemo(() => (s ? orders.filter((o) => `${o.orderNumber} ${o.name} ${o.phone}`.toLowerCase().includes(s)) : orders), [orders, s]);
  const fProds = useMemo(() => (s ? prods.filter((p) => p.name.toLowerCase().includes(s)) : prods), [prods, s]);
  const fCust = useMemo(() => ((st?.customerList ?? []) as any[]).filter((c) => !s || `${c.name} ${c.phone}`.toLowerCase().includes(s)), [st, s]);

  if (authed === null) return <div data-keep className="grid min-h-screen place-items-center bg-[#0f0f10]"><Loader2 className="animate-spin text-white" /></div>;

  if (!authed) {
    return (
      <div data-keep className="grid min-h-screen place-items-center bg-[#0f0f10] px-5">
        <form onSubmit={login} className="w-full max-w-sm rounded-[26px] border border-white/10 bg-white/[0.05] p-8 text-white">
          <LogoLockup h={46} light />
          <h1 className="mt-6 flex items-center gap-2 text-[24px] font-extrabold"><Lock size={20} /> Admin login</h1>
          <p className="mt-1 text-[13px] text-white/50">Enter the admin password to manage your store.</p>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Admin password" autoFocus className="mt-4 h-12 w-full rounded-2xl border border-white/15 bg-black px-4 text-sm font-bold text-white outline-none focus:border-[#F28534]" />
          {err ? <p className="mt-2 text-[13px] font-bold text-red-300">{err}</p> : null}
          <button disabled={busy} className="mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-[#F28534] text-[14px] font-black text-black disabled:opacity-60">{busy ? <Loader2 size={17} className="animate-spin" /> : "Unlock dashboard"}</button>
          <a href="/" className="mt-3 block text-center text-[12px] font-bold text-white/40 underline">← Back to store</a>
        </form>
      </div>
    );
  }

  const series: any[] = st?.series ?? [];
  const catTotal = (st?.byCategory ?? []).reduce((a: number, c: any) => a + c.value, 0);
  const card = "admin-card rounded-[20px] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.04)]";
  const inp = "mt-1 h-10 w-full rounded-xl border border-black/10 bg-[#F6F5F2] px-3 text-[13px] font-bold outline-none focus:border-black";

  return (
    <div data-keep className="admin-shell min-h-screen bg-[#0f0f10] p-2 text-[#141210] md:grid md:grid-cols-[220px_1fr] md:gap-3 md:p-3">
      {/* sidebar */}
      <aside className="flex flex-col rounded-[22px] p-3 text-white md:sticky md:top-3 md:h-[calc(100vh-24px)]">
        <div className="px-2 py-2"><LogoLockup h={38} light /></div>
        <nav className="no-scrollbar mt-3 flex gap-1 overflow-x-auto md:mt-5 md:flex-col">
          {NAVS.map((n) => (
            <button key={n.k} onClick={() => { setTab(n.k); setErr(""); }} className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold transition ${tab === n.k ? "bg-[#F28534]/15 text-[#F9A45C]" : "text-white/60 hover:bg-white/5 hover:text-white"}`}>
              {n.icon} {n.l}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden rounded-2xl bg-white/[0.06] p-4 md:block">
          <LogoMark size={30} />
          <p className="mt-2 text-[13px] font-bold">Your store is live</p>
          <p className="mt-1 text-[11.5px] text-white/50">Every change here shows on the storefront instantly.</p>
          <a href="/" target="_blank" className="mt-3 flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#FFC233] text-[12.5px] font-bold text-black"><Eye size={14} /> View store</a>
        </div>
      </aside>

      <div className="min-w-0">
        {/* top bar */}
        <div className="flex flex-wrap items-center gap-2 px-1 py-2 text-white">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl bg-white/[0.08] px-3 md:max-w-sm">
            <Search size={15} className="opacity-60" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, orders, customers…" className="w-full bg-transparent text-[13px] outline-none placeholder:text-white/40" />
          </label>
          <span className="ml-auto hidden rounded-xl bg-white/[0.08] px-3 py-2.5 text-[12px] font-semibold text-white/70 sm:block">Last 14 days</span>
          <button onClick={load} disabled={refreshing} title="Refresh" className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.08]"><RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /></button>
          <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-white/[0.08]"><Bell size={15} />{orders.some((o) => o.status === "placed") ? <i className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#F28534]" /> : null}</span>
          <span className="flex items-center gap-2 rounded-xl bg-white/[0.08] py-1.5 pr-3 pl-1.5"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#F28534] text-[12px] font-black text-black">A</span><span className="text-[12px] leading-tight font-bold">Admin</span></span>
          <button onClick={logout} title="Logout" className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.08]"><LogOut size={15} /></button>
        </div>

        <main className="rounded-[24px] bg-[#F6F5F2] p-4 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[24px] font-extrabold tracking-tight capitalize">{tab === "dashboard" ? "Sales Dashboard" : tab}</h1>
              <p className="text-[12.5px] text-black/50">Track your business performance and manage the store in real time.</p>
            </div>
            <div className="flex items-center gap-2">
              {note ? <span role="status" className="admin-saved rounded-full bg-green-100 px-3 py-1.5 text-[12px] font-bold text-green-800">{note}</span> : null}
              <button onClick={report} className="flex h-10 items-center gap-2 rounded-xl bg-[#141210] px-4 text-[13px] font-bold text-[#FFC233]"><Plus size={15} /> Create Report</button>
            </div>
          </div>

          {err && <div role="alert" className="admin-error-banner">{err} <button onClick={load} className="ml-2 font-semibold underline">Retry</button></div>}
          <div key={tab} className="admin-panel-body">
          {tab === "dashboard" ? (
            <>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { l: "Total Revenue", v: <AnimatedValue value={st?.revenue ?? 0} currency />, icon: <IndianRupee size={16} />, d: series.map((x) => x.revenue), dark: true },
                  { l: "Total Orders", v: <AnimatedValue value={st?.orders ?? 0} />, icon: <ShoppingCart size={16} />, d: series.map((x) => x.orders) },
                  { l: "Customers", v: <AnimatedValue value={st?.customers ?? 0} />, icon: <Users size={16} />, d: series.map((x) => x.orders) },
                  { l: "Avg. Order Value", v: <AnimatedValue value={st?.avgOrder ?? 0} currency />, icon: <TrendingUp size={16} />, d: series.map((x) => (x.orders ? x.revenue / x.orders : 0)) },
                ].map((c) => (
                  <div key={c.l} className={`flex items-end justify-between rounded-[20px] p-5 ${c.dark ? "bg-[#141210] text-white" : "bg-white"}`}>
                    <div>
                      <span className={`grid h-9 w-9 place-items-center rounded-xl ${c.dark ? "bg-[#F28534] text-black" : "bg-[#FFF1E3] text-[#F28534]"}`}>{c.icon}</span>
                      <p className={`mt-3 text-[12px] font-semibold ${c.dark ? "text-white/60" : "text-black/50"}`}>{c.l}</p>
                      <p className="text-[26px] leading-tight font-extrabold tracking-tight">{c.v}</p>
                    </div>
                    <Spark data={c.d.length ? c.d : [0, 0]} color={c.dark ? "#FFC233" : "#F28534"} />
                  </div>
                ))}
              </div>

              <div className="mt-3 grid gap-3 xl:grid-cols-[1.7fr_1fr]">
                <div className={card}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div><p className="text-[15px] font-extrabold">Revenue Overview</p><p className="text-[11.5px] text-black/45">Daily revenue and orders — last 14 days</p></div>
                    <div className="flex rounded-full bg-[#F1EEE8] p-1 text-[12px] font-bold">
                      {(["revenue", "orders"] as const).map((f) => <button key={f} onClick={() => setField(f)} className={`rounded-full px-4 py-1.5 capitalize ${field === f ? "bg-[#141210] text-white" : "text-black/55"}`}>{f}</button>)}
                    </div>
                  </div>
                  <div className="mt-2"><AreaChart series={series} field={field} /></div>
                </div>
                <div className={card}>
                  <p className="text-[15px] font-extrabold">Sales by Category</p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <Donut data={st?.byCategory ?? []} total={catTotal} />
                    <div className="min-w-[130px] flex-1 space-y-2">
                      {(st?.byCategory ?? []).length === 0 ? <p className="text-[12.5px] text-black/45">No sales yet.</p> : null}
                      {(st?.byCategory ?? []).slice(0, 6).map((c: any, i: number) => (
                        <p key={c.name} className="flex items-center gap-2 text-[12.5px] font-semibold"><i className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} /> <span className="flex-1 truncate">{c.name}</span> <b>{catTotal ? Math.round((c.value / catTotal) * 100) : 0}%</b></p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 grid gap-3 xl:grid-cols-3">
                <div className={card}>
                  <p className="flex items-center justify-between text-[15px] font-extrabold">Top Selling Products <button onClick={() => setTab("products")} className="text-[12px] font-bold text-black/50">View All →</button></p>
                  <div className="mt-3 space-y-2.5">
                    {(st?.topProducts ?? []).length === 0 ? <p className="text-[12.5px] text-black/45">No sales yet.</p> : null}
                    {(st?.topProducts ?? []).map((p: any) => (
                      <div key={p.name} className="flex items-center gap-3 text-[12.5px]"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#FFF1E3] text-[#F28534]"><Package size={14} /></span><span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span><span className="text-black/50">{p.qty}</span><b>{formatINR(p.revenue)}</b></div>
                    ))}
                  </div>
                </div>
                <div className={card}>
                  <p className="flex items-center justify-between text-[15px] font-extrabold">Recent Orders <button onClick={() => setTab("orders")} className="text-[12px] font-bold text-black/50">View All →</button></p>
                  <div className="mt-3 space-y-2.5">
                    {(st?.recent ?? []).length === 0 ? <p className="text-[12.5px] text-black/45">No orders yet.</p> : null}
                    {(st?.recent ?? []).map((o: any) => (
                      <div key={o.id} className="flex items-center gap-3 text-[12.5px]"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#F1EEE8] text-[11px] font-black">{(o.name || "C").slice(0, 2).toUpperCase()}</span><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{o.name || o.phone}</span><span className="text-[10.5px] text-black/45">{o.orderNumber}</span></span><b>{formatINR(o.total)}</b><span className={`rounded-full px-2 py-1 text-[10px] font-bold capitalize ${BADGE[o.status] ?? "bg-gray-100"}`}>{o.status}</span></div>
                    ))}
                  </div>
                </div>
                <div className={card}>
                  <p className="flex items-center gap-2 text-[15px] font-extrabold"><MapPin size={15} /> Customers by Location</p>
                  <div className="mt-3 space-y-3">
                    {(st?.byCity ?? []).length === 0 ? <p className="text-[12.5px] text-black/45">No orders yet.</p> : null}
                    {(st?.byCity ?? []).map((c: any) => (
                      <div key={c.city} className="text-[12.5px]"><p className="flex justify-between font-semibold"><span>{c.city}</span><span className="text-black/50">{c.orders} orders • {formatINR(c.revenue)}</span></p><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F1EEE8]"><div className="h-full rounded-full bg-[#F28534]" style={{ width: `${Math.max(6, (c.revenue / Math.max(1, st.byCity[0].revenue)) * 100)}%` }} /></div></div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : null}

          {tab === "orders" ? (
            <div className="mt-5 space-y-3">
              {fOrders.length === 0 ? <p className={`${card} text-center text-[13px] text-black/50`}>No orders found.</p> : null}
              {fOrders.map((o) => (
                <div key={o.id} className={card}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div><b className="text-[15px]">{o.orderNumber}</b><p className="text-[12px] text-black/50">{o.name} • +91 {o.phone} • {new Date(o.createdAt).toLocaleString("en-IN")}</p></div>
                    <b className="text-[17px]">{formatINR(o.total)}</b>
                  </div>
                  <div className="mt-2 space-y-0.5 text-[12.5px] text-black/65">
                    {(o.items ?? []).map((it: any, k: number) => <p key={k}>• {it.qty} × {it.name} ({it.size}) — {formatINR(it.total)}{it.customizationId ? ` • Design #${it.customizationId}` : ""}</p>)}
                    <p className="text-black/45">Ship to: {o.address?.line}, {o.address?.city} {o.address?.pin}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <select value={o.status} onChange={(e) => setOrder(o.id, { status: e.target.value })} className="h-9 rounded-xl border border-black/10 bg-[#F6F5F2] px-3 text-[12px] font-bold capitalize outline-none">{["placed", "confirmed", "printing", "shipped", "delivered", "cancelled"].map((x) => <option key={x}>{x}</option>)}</select>
                    <select value={o.paymentStatus} onChange={(e) => setOrder(o.id, { paymentStatus: e.target.value })} className="h-9 rounded-xl border border-black/10 bg-[#F6F5F2] px-3 text-[12px] font-bold capitalize outline-none">{["pending", "paid", "failed", "refunded"].map((x) => <option key={x}>{x}</option>)}</select>
                    <a href={`/invoice/${o.orderNumber}`} target="_blank" className="flex h-9 items-center gap-1.5 rounded-xl bg-[#141210] px-3 text-[12px] font-bold text-white"><FileText size={13} /> Invoice</a>
                    <span className="ml-auto text-[11px] text-black/40">{o.paymentId || "No txn id"}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {tab === "products" ? (
            <div className="mt-5 grid gap-3 lg:grid-cols-2">
              {fProds.length === 0 && <p className="col-span-full rounded-2xl bg-white p-8 text-center text-sm text-black/50">No products match your search.</p>}
              {fProds.map(p => <AdminProductEditor key={p.id} p={p} category={cats.find(c => c.id === p.categoryId)?.name ?? ""} minimum={cats.find(c => c.id === p.categoryId)?.moqQty ?? 1} onSave={setProd} />)}
            </div>
          ) : null}

          {tab === "customers" ? (
            <div className={`${card} mt-5 overflow-x-auto`}>
              <table className="w-full min-w-[520px] text-left text-[13px]">
                <thead><tr className="text-[11px] text-black/45 uppercase"><th className="py-2">Customer</th><th>Phone</th><th>Orders</th><th>Spent</th><th>Last seen</th></tr></thead>
                <tbody>
                  {fCust.length === 0 ? <tr><td colSpan={5} className="py-6 text-center text-black/45">No customers yet.</td></tr> : null}
                  {fCust.map((c) => <tr key={c.phone} className="border-t border-black/5"><td className="py-2.5 font-bold">{c.name || "—"}</td><td>+91 {c.phone}</td><td>{c.orders}</td><td className="font-bold">{formatINR(c.spent)}</td><td className="text-black/50">{c.last ? new Date(c.last).toLocaleDateString("en-IN") : "—"}</td></tr>)}
                </tbody>
              </table>
            </div>
          ) : null}

          {tab === "settings" ? (
            <div className={`${card} mt-5 max-w-2xl`}>
              <p className="text-[15px] font-extrabold">Store & invoice details</p>
              <div className="mt-2 grid gap-3 text-[11px] font-black text-black/45 sm:grid-cols-2">
                {[["shopName", "SHOP NAME"], ["shopPhone", "SHOP PHONE"], ["shopEmail", "SHOP EMAIL"], ["gstin", "GSTIN"], ["shopAddress", "SHOP ADDRESS (INVOICE)"], ["announcement", "ANNOUNCEMENT BAR"], ["welcomeOffer", "WELCOME COUPON"]].map(([k, l]) => (
                  <label key={k} className={k === "shopAddress" || k === "announcement" ? "sm:col-span-2" : ""}>{l}<input value={String(settings[k] ?? "")} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} className={inp} /></label>
                ))}
              </div>
              <button onClick={saveSettings} disabled={publishing} className="mt-4 flex h-11 items-center gap-2 rounded-xl bg-[#141210] px-5 text-[13px] font-bold text-white">{publishing ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} {publishing ? "Publishing…" : "Publish to store"}</button>
            </div>
          ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}
