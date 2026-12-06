"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, PenTool, LogOut, ArrowRight } from "lucide-react";
import { useAuth, useToast, authFetch } from "@/lib/store";
import { formatINR } from "@/lib/catalog-data";

export default function AccountPage() {
  const { user, login, logout } = useAuth();
  const { push } = useToast();
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [demo, setDemo] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [designs, setDesigns] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      authFetch(`/api/orders?phone=${user.phone}`).then((r) => r.json()).then((j) => setOrders(j.items ?? [])).catch(() => {});
      authFetch("/api/customizations?mine=1").then((r) => r.json()).then((j) => setDesigns(j.items ?? [])).catch(() => {});
    }
  }, [user]);

  const send = async () => {
    const r = await fetch("/api/auth/send-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }) });
    const j = await r.json();
    if (!r.ok) { push({ title: "Failed", desc: j.error }); return; }
    setSent(true); setDemo(j.demoOtp);
    push({ title: "OTP sent", desc: `Demo: ${j.demoOtp}` });
  };
  const verify = async () => {
    const r = await fetch("/api/auth/verify-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, code: otp, name }) });
    const j = await r.json();
    if (!r.ok) { push({ title: "Failed", desc: j.error }); return; }
    login(j.user, j.token);
    push({ title: "Signed in ✓" });
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 pt-[160px]">
        <div className="rounded-[28px] border border-[#E9DFCC] bg-white p-8">
          <p className="text-[11px] font-black tracking-[0.3em] text-[#B85C2F]">NAMASTE 🙏</p>
          <h1 className="pp-page-title mt-1 font-display text-[36px]">Sign in with OTP</h1>
          <p className="text-sm text-black/55">One code, zero passwords. Orders + designs sync to your number.</p>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="mt-4 h-12 w-full rounded-2xl border border-black/15 px-4 text-sm font-bold outline-none" />
          <div className="mt-2 flex gap-2">
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" className="h-12 flex-1 rounded-2xl border border-black/15 px-4 text-sm font-bold outline-none" />
            <button onClick={send} className="h-12 shrink-0 rounded-2xl bg-[#141210] px-5 text-sm font-black text-white">OTP</button>
          </div>
          {sent ? (
            <div className="mt-2 flex gap-2">
              <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder={`OTP (demo ${demo})`} className="h-12 flex-1 rounded-2xl border-2 border-[#FF8A1E] bg-[#FFF8EE] px-4 text-sm font-black tracking-[0.3em] outline-none" />
              <button onClick={verify} className="h-12 shrink-0 rounded-2xl bg-[#FF8A1E] px-5 text-sm font-black">Verify</button>
            </div>
          ) : null}
        </div>
        <div className="h-24" />
      </div>
    );
  }

  return (
    <div className="pp-page mx-auto max-w-5xl px-5 pt-[150px] md:pt-[130px]">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-[#141210] p-6 text-white">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#FF8A1E] text-xl font-black text-black">{(user.name || user.phone).slice(0, 1).toUpperCase()}</span>
          <div><p className="text-xl font-black">{user.name || "Maker"}</p><p className="text-sm text-white/55">+91 {user.phone}</p></div>
        </div>
        <button onClick={logout} className="flex items-center gap-1.5 rounded-full border border-white/20 px-5 py-2.5 text-[13px] font-black"><LogOut size={15} /> Logout</button>
      </div>

      <h2 className="mt-8 flex items-center gap-2 text-xl font-black"><Package size={19} /> My Orders ({orders.length})</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {orders.length === 0 ? <p className="rounded-2xl bg-white p-6 text-sm font-bold text-black/45">No orders yet. <Link href="/shop" className="underline">Start printing →</Link></p> : orders.map((o) => (
          <div key={o.id} className="rounded-[20px] border border-[#E9DFCC] bg-white p-5 hover:shadow-lg">
            <div className="flex justify-between"><b>{o.orderNumber}</b><span className="rounded-full bg-[#141210] px-2.5 py-1 text-[10px] font-black text-white uppercase">{o.status}</span></div>
            <p className="mt-1 text-[13px] text-black/55">{(o.items ?? []).length} items • {formatINR(o.total)} • {o.paymentStatus}</p>
            <div className="mt-3 flex gap-2">
              <Link href={`/track?q=${o.orderNumber}`} className="flex items-center gap-1 rounded-full border border-black/15 px-4 py-2 text-[12px] font-black">Track <ArrowRight size={13} /></Link>
              <Link href={`/invoice/${o.orderNumber}`} className="rounded-full bg-[#141210] px-4 py-2 text-[12px] font-black text-white">Invoice</Link>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-8 flex items-center gap-2 text-xl font-black"><PenTool size={19} /> My Designs ({designs.length})</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {designs.length === 0 ? <p className="rounded-2xl bg-white p-6 text-sm font-bold text-black/45 md:col-span-3">No saved designs. <Link href="/customize/polo" className="underline">Open studio →</Link></p> : designs.map((d) => (
          <div key={d.id} className="rounded-[20px] border border-[#E9DFCC] bg-white p-5">
            <p className="font-extrabold">“{d.previewText}”</p>
            <p className="text-[12px] text-black/50">Product #{d.productId} • {d.color} • {d.size} • Qty {d.qty}</p>
            <Link href={`/customize/${d.productId}`} className="mt-2 inline-block rounded-full bg-[#141210] px-4 py-2 text-[11px] font-black text-white">Re-edit →</Link>
          </div>
        ))}
      </div>
      <div className="h-24" />
    </div>
  );
}
