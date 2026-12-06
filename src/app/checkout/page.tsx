"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, BadgeCheck, Smartphone, Check, AlertCircle, Loader2, Wallet, Building2, MapPin } from "lucide-react";
import { useCart, useAuth, useToast, authFetch } from "@/lib/store";
import { formatINR } from "@/lib/catalog-data";
import { OrderCelebration, type CelebrationOrder } from "@/components/order-celebration";
import { colorName } from "@/lib/product-preview";

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const snapshot = useRef<typeof items>([]);
  useEffect(() => { if (items.length) snapshot.current = items; }, [items]);
  const { user, login, logout } = useAuth();
  const { push } = useToast();
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtp, setDemoOtp] = useState("");
  const [name, setName] = useState("");
  const [addr, setAddr] = useState({ line: "", city: "Haldwani", state: "Uttarakhand", pin: "", coupon: "" });
  const [method, setMethod] = useState<"UPI" | "Net Banking">("UPI");
  const [upi, setUpi] = useState("");
  const [netBank, setNetBank] = useState("HDFC");
  const [busy, setBusy] = useState<"" | "otp" | "verify" | "order">("");
  const [err, setErr] = useState("");
  const [celebrate, setCelebrate] = useState<CelebrationOrder | null>(null);

  useEffect(() => {
    if (user) { setPhone(user.phone); if (user.name) setName(user.name); }
  }, [user]);

  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  const discount = addr.coupon.trim().toUpperCase() === "PRABHAT100" && subtotal >= 499 ? 100 : 0;
  const total = Math.max(0, subtotal + shipping - discount);

  const sendOtp = async () => {
    setErr("");
    const clean = phone.replace(/\D/g, "");
    if (clean.length < 10) { setErr("Enter a valid 10-digit mobile number."); return; }
    setBusy("otp");
    try {
      const r = await fetch("/api/auth/send-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: clean }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Could not send OTP");
      setOtpSent(true); setDemoOtp(j.demoOtp); setOtp("");
      push({ title: `OTP sent to +91 ${clean.slice(-10)}`, desc: `Demo code: ${j.demoOtp}` });
    } catch (e: any) { setErr(e.message); } finally { setBusy(""); }
  };

  const verify = async () => {
    setErr("");
    if (otp.replace(/\D/g, "").length !== 4) { setErr("Enter the 4-digit OTP."); return; }
    setBusy("verify");
    try {
      const r = await fetch("/api/auth/verify-otp", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ phone: phone.replace(/\D/g, ""), code: otp, name }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Verification failed");
      login(j.user, j.token);
      setOtpSent(false);
      push({ title: "Phone verified ✓", desc: "Now add your address and place the order." });
    } catch (e: any) { setErr(e.message); } finally { setBusy(""); }
  };

  const placeOrder = async () => {
    setErr("");
    if (!user) { setErr("Please verify your phone number with OTP first (Step 1)."); return; }
    if (!name.trim()) { setErr("Please enter your name for the invoice."); return; }
    if (addr.line.trim().length < 5) { setErr("Please enter your full street address."); return; }
    if (!/^\d{6}$/.test(addr.pin.trim())) { setErr("PIN code must be 6 digits."); return; }
    if (method === "UPI" && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi.trim())) { setErr("Enter a valid UPI ID like name@okhdfc."); return; }

    setBusy("order");
    try {
      const r = await authFetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: user.phone, name: name.trim(), paymentMethod: method === "UPI" ? "UPI" : "NB",
          address: { line: addr.line.trim(), city: addr.city.trim(), state: addr.state.trim(), pin: addr.pin.trim(), coupon: addr.coupon.trim().toUpperCase() },
          items: snapshot.current.map((i) => ({ productId: i.productId, color: i.color, size: i.size, qty: i.qty, previewText: i.previewText, customizationId: i.customizationId })),
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Could not create order");
      const orderNumber: string = j.order.orderNumber;

      const upiLike = method === "UPI" ? upi.trim() : `netbank@${netBank.toLowerCase()}.bank`;
      const v = await fetch("/api/payment/verify", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, upiId: upiLike }),
      });
      const vj = await v.json();
      if (!v.ok) throw new Error(`Order ${orderNumber} created but payment failed: ${vj.error}`);
      const placed = j.order;
      setCelebrate({
        orderNumber, total: placed.total, name,
        paymentLabel: method === "UPI" ? "Paid via UPI" : "Paid via Net Banking",
        items: (items.length ? items : snapshot.current).map(i => ({ key: i.key, name: i.name, color: i.color, categorySlug: i.categorySlug, varietySlug: i.varietySlug, qty: i.qty, unitLabel: i.unitLabel, previewText: i.previewText, artwork: i.artwork })),
      });
      clear();
    } catch (e: any) {
      setErr(String(e.message));
    } finally { setBusy(""); }
  };

  if (items.length === 0 && !celebrate) {
    return (
      <div className="mx-auto max-w-2xl px-5 pt-40 text-center">
        <p className="font-display text-3xl">Your cart is empty</p>
        <Link href="/shop" className="mt-4 inline-block rounded-full bg-black px-7 py-3 text-sm font-black text-white">SHOP NOW</Link>
      </div>
    );
  }

  const inputCls = "h-12 w-full rounded-2xl border border-black/15 bg-white px-4 text-sm font-bold outline-none transition focus:border-black";

  return (
    <div className="pp-page pp-container mx-auto px-5 pt-[150px] md:pt-[120px]">
      <h1 className="pp-page-title font-display text-[clamp(32px,5vw,54px)]">Secure <span className="italic text-[#B85C2F]">checkout</span></h1>

      {/* stepper */}
      <div className="mt-4 flex items-center gap-2 text-[11px] font-black">
        {["Verify phone", "Address", "Payment"].map((t, i) => {
          const done = i === 0 ? !!user : false;
          return (
            <div key={t} className="flex items-center gap-2">
              <span className={`grid h-7 w-7 place-items-center rounded-full ${done ? "bg-green-600 text-white" : "bg-[#141210] text-white"}`}>{done ? <Check size={14} /> : i + 1}</span>
              <span className="tracking-wider uppercase">{t}</span>
              {i < 2 ? <span className="mx-1 h-px w-6 bg-black/20" /> : null}
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4">
          {/* 1 — phone */}
          <section className={`rounded-[22px] border bg-white p-6 ${user ? "border-green-300" : "border-[#E9DFCC]"}`}>
            <p className="flex items-center gap-2 text-[12px] font-black tracking-[0.2em]"><Smartphone size={15} /> 1 • PHONE VERIFICATION</p>
            {user ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-green-50 px-4 py-3">
                <p className="flex items-center gap-2 text-sm font-black text-green-800"><Check size={16} /> Verified • +91 {user.phone}</p>
                <button onClick={() => { logout(); setOtpSent(false); }} className="text-[12px] font-black text-black/50 underline">Change number</button>
              </div>
            ) : (
              <div className="mt-3 grid gap-2.5">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name (for invoice)" className={inputCls} />
                <div className="flex gap-2">
                  <span className="grid h-12 place-items-center rounded-2xl bg-[#F1E9D7] px-3 text-sm font-black">+91</span>
                  <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile" inputMode="numeric" className={inputCls} />
                  <button onClick={sendOtp} disabled={busy === "otp"} className="h-12 shrink-0 rounded-2xl bg-[#141210] px-5 text-sm font-black text-white disabled:opacity-50">
                    {busy === "otp" ? <Loader2 size={16} className="animate-spin" /> : otpSent ? "Resend" : "Send OTP"}
                  </button>
                </div>
                {otpSent ? (
                  <div className="rounded-2xl border-2 border-[#F28534] bg-[#FFF8EE] p-3">
                    <p className="text-[12px] font-bold text-black/60">Enter the 4-digit code sent to +91 {phone}. <span className="rounded bg-black px-1.5 py-0.5 font-black text-white">Demo: {demoOtp}</span></p>
                    <div className="mt-2 flex gap-2">
                      <input
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        onKeyDown={(e) => e.key === "Enter" && verify()}
                        placeholder="• • • •"
                        inputMode="numeric"
                        autoFocus
                        className="h-12 flex-1 rounded-2xl border border-black/15 bg-white px-4 text-center text-lg font-black tracking-[0.6em] outline-none focus:border-black"
                      />
                      <button onClick={verify} disabled={busy === "verify"} className="h-12 shrink-0 rounded-2xl bg-[#F28534] px-6 text-sm font-black text-black disabled:opacity-50">
                        {busy === "verify" ? <Loader2 size={16} className="animate-spin" /> : "Verify"}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </section>

          {/* 2 — address */}
          <section className={`rounded-[22px] border border-[#E9DFCC] bg-white p-6 ${!user ? "opacity-60" : ""}`}>
            <p className="flex items-center gap-2 text-[12px] font-black tracking-[0.2em]"><MapPin size={15} /> 2 • DELIVERY ADDRESS</p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {user ? <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className={`${inputCls} sm:col-span-2`} /> : null}
              <input value={addr.line} onChange={(e) => setAddr({ ...addr, line: e.target.value })} placeholder="House no, street, landmark" className={`${inputCls} sm:col-span-2`} />
              <input value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} placeholder="City" className={inputCls} />
              <input value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} placeholder="State" className={inputCls} />
              <input value={addr.pin} onChange={(e) => setAddr({ ...addr, pin: e.target.value.replace(/\D/g, "").slice(0, 6) })} placeholder="6-digit PIN code" inputMode="numeric" className={inputCls} />
              <input value={addr.coupon} onChange={(e) => setAddr({ ...addr, coupon: e.target.value })} placeholder="Coupon (PRABHAT100)" className="h-12 rounded-2xl border-2 border-dashed border-[#B85C2F]/50 bg-[#FFF8EE] px-4 text-sm font-black tracking-widest uppercase outline-none" />
            </div>
          </section>

          {/* 3 — payment */}
          <section className={`rounded-[22px] border border-[#E9DFCC] bg-white p-6 ${!user ? "opacity-60" : ""}`}>
            <p className="flex items-center gap-2 text-[12px] font-black tracking-[0.2em]"><ShieldCheck size={15} /> 3 • PAYMENT</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {([["UPI", "UPI — GPay / PhonePe / Paytm / BHIM", <Wallet key="w" size={18} />], ["Net Banking", "Net Banking (HDFC/SBI/ICICI…)", <Building2 key="b" size={18} />]] as const).map(([k, l, icon]) => (
                <button key={k} onClick={() => setMethod(k)} className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left text-[13px] font-black transition ${method === k ? "border-[#141210] bg-[#141210] text-white" : "border-black/10 hover:border-black/40"}`}>
                  {icon} {l}
                  {method === k ? <Check size={16} className="ml-auto" /> : null}
                </button>
              ))}
            </div>
            {method === "UPI" ? (
              <div className="mt-3">
                <input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="yourname@okhdfc" className={inputCls} />
                <p className="mt-1.5 text-[11px] font-semibold text-black/45">We verify your UPI ID and record the transaction ID on your invoice. (Demo gateway — no real money moves.)</p>
              </div>
            ) : (
              <div className="mt-3">
                <label className="block text-[11px] font-black tracking-wider text-black/50">NET BANKING BANK</label>
                <select value={netBank} onChange={(e) => setNetBank(e.target.value)} className="mt-1 h-12 w-full rounded-2xl border border-black/15 bg-white px-4 text-sm font-bold outline-none">
                  {["HDFC", "SBI", "ICICI", "Axis", "Kotak", "IDFC", "Yes Bank", "PNB"].map((x) => <option key={x}>{x}</option>)}
                </select>
                <p className="mt-1.5 text-[11px] font-semibold text-black/45">You&apos;ll be redirected to the bank&apos;s secure page to authorise the payment. Demo gateway.</p>
              </div>
            )}
          </section>
        </div>

        {/* summary */}
        <div className="h-fit rounded-[24px] bg-[#141210] p-6 text-white lg:sticky lg:top-28">
          <p className="text-[11px] font-black tracking-[0.3em] text-[#F28534]">ORDER SUMMARY</p>
          <div className="mt-3 max-h-56 space-y-2 overflow-auto text-[13px] font-semibold text-white/70">
            {items.map((i) => (
              <p key={i.key} className="flex justify-between gap-2"><span className="truncate">{i.qty} × {i.name}{i.unitLabel === "set" ? ` (${i.qty * 100} cards)` : ""}</span><b className="shrink-0 text-white">{formatINR(i.qty * i.unitPrice)}</b></p>
            ))}
          </div>
          <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-sm">
            <p className="flex justify-between text-white/70">Subtotal <b className="text-white">{formatINR(subtotal)}</b></p>
            <p className="flex justify-between text-white/70">Shipping <b className="text-white">{shipping ? formatINR(shipping) : "FREE"}</b></p>
            {discount ? <p className="flex justify-between text-green-400">Coupon PRABHAT100 <b>−{formatINR(discount)}</b></p> : null}
            <p className="flex justify-between pt-1 text-lg font-black">Total <span>{formatINR(total)}</span></p>
          </div>

          {err ? (
            <div className="mt-4 flex gap-2 rounded-2xl bg-red-500/15 p-3 text-[13px] font-bold text-red-200">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> {err}
            </div>
          ) : null}

          <button onClick={placeOrder} disabled={busy === "order"} className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#F28534] text-[15px] font-black text-black transition hover:brightness-105 disabled:opacity-60">
            {busy === "order" ? <><Loader2 size={18} className="animate-spin" /> Verifying payment…</> : <><BadgeCheck size={18} /> PAY {formatINR(total)}</>}
          </button>
          <p className="mt-2 text-center text-[11px] text-white/45">Invoice generated instantly after order • MOQ checked</p>
        </div>
      </div>
      <div className="h-24" />
      <OrderCelebration order={celebrate} onClose={() => { setCelebrate(null); router.push("/"); }} />
    </div>
  );
}
