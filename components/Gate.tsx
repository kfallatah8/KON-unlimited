"use client";
import { useState } from "react";

export default function Gate() {
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await fetch("/api/auth", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
    if (r.ok) location.reload();
    else { setErr("الرمز غير صحيح"); setBusy(false); }
  }
  return (
    <main className="gate">
      <div className="gate-card">
        <div className="mark">كُن</div>
        <h1>مرسم كُن</h1>
        <p className="muted">نظام تشغيل الوكالة واستوديو الإعلان</p>
        <form onSubmit={go}>
          <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="الرمز" aria-label="رمز الدخول" autoFocus />
          <button className="btn gold" disabled={code.length < 6 || busy}>{busy ? "لحظة" : "ادخل"}</button>
        </form>
        {err && <p className="err">{err}</p>}
      </div>
    </main>
  );
}
