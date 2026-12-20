"use client";
import { useMemo, useState } from "react";
import { RETAIL, retailTotal } from "@/lib/store";

type Item = { i: number; kind: "still" | "video"; title: string; preview: string; original: string };
type S = { id: string; brand: string; mode: "paid" | "gift"; note?: string; whatsapp?: string; items: Item[]; liked: number[]; paid: number[] };

export default function ProofView({ initial, team }: { initial: S; team: boolean }) {
  const [s, setS] = useState<S>(initial);
  const [busy, setBusy] = useState<number | null>(null);
  const gift = s.mode === "gift";

  async function act(i: number, action: "like" | "paid", on: boolean) {
    setBusy(i);
    const r = await fetch("/api/proof", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: s.id, i, action, on }) });
    if (r.ok) setS(await r.json());
    setBusy(null);
  }

  const chosen = s.items.filter((x) => s.liked.includes(x.i) && !s.paid.includes(x.i));
  const nS = chosen.filter((x) => x.kind === "still").length, nV = chosen.filter((x) => x.kind === "video").length;
  const total = useMemo(() => retailTotal(nS, nV), [nS, nV]);
  const msg = `السلام عليكم\nاخترنا من صفحة كُن ${s.brand ? "لـ " + s.brand : ""}:\n${chosen.map((x) => `- ${x.title || (x.kind === "video" ? "فيديو" : "صورة")} (${x.i + 1})`).join("\n")}\nالإجمالي ${total} ريال\n${typeof window !== "undefined" ? window.location.origin : ""}/p/${s.id}`;
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(msg)}` : "";

  return (
    <div className="proof">
      <header className="ph">
        <div className="mark">كُن</div>
        <h1>{gift ? "هدية لـ " : "أعمال مقترحة لـ "}{s.brand || "علامتكم"}</h1>
        <p className="muted">{gift
          ? "صممناها لكم من صور منتجكم بدون أي التزام ولكم حرية استخدامها في حساباتكم"
          : "صممناها من صور منتجكم واختاروا اللي يعجبكم فقط وتدفعون عليه بس"}</p>
        {s.note && <p className="note">{s.note}</p>}
        {!gift && <p className="dim price-line">الصورة {RETAIL.still} ريال · الفيديو {RETAIL.video} ريال · أربع صور {RETAIL.pack4} ريال · حملة كاملة أربع صور وفيديوين {RETAIL.campaign} ريال</p>}
      </header>

      <div className="pgrid">
        {s.items.map((x) => {
          const liked = s.liked.includes(x.i), paid = s.paid.includes(x.i);
          return (
            <figure key={x.i} className={"pcard" + (liked ? " liked" : "")}>
              <div className="pmedia" onContextMenu={(e) => !paid && e.preventDefault()}>
                {x.kind === "video"
                  ? <video src={paid ? x.original : x.preview} playsInline muted loop autoPlay controls={paid} controlsList="nodownload" disablePictureInPicture />
                  : <img src={paid ? x.original : x.preview} alt={x.title} draggable={false} loading="lazy" />}
                {x.kind === "video" && !paid && <div className="wm" />}
                {x.kind === "video" && <span className="kind">فيديو</span>}
              </div>
              <figcaption>
                <span>{x.title || (x.kind === "video" ? "فيديو" : "صورة")}</span>
                <div className="row" style={{ gap: 6 }}>
                  {paid
                    ? <a className="btn sm gold" href={x.original} download target="_blank" rel="noreferrer">تحميل بجودة كاملة</a>
                    : <button className={"btn sm" + (liked ? " gold" : "")} disabled={busy === x.i} onClick={() => act(x.i, "like", !liked)}>{liked ? "مختارة" : "أعجبتني"}</button>}
                  {team && !gift && <button className="btn sm ghost" disabled={busy === x.i} onClick={() => act(x.i, "paid", !paid)}>{paid ? "إلغاء الدفع" : "تم الدفع"}</button>}
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {!gift && chosen.length > 0 && (
        <div className="pbar">
          <span>اخترتم {nS ? `${nS} صور` : ""}{nS && nV ? " و " : ""}{nV ? `${nV} فيديو` : ""} · الإجمالي <b>{total} ريال</b></span>
          {wa ? <a className="btn gold" href={wa} target="_blank" rel="noreferrer">أكمل الطلب عبر واتساب</a>
            : <button className="btn gold" onClick={() => navigator.clipboard.writeText(msg)}>انسخ طلبكم</button>}
        </div>
      )}
      <footer className="pf dim">كُن أنليميتيد · بعد الدفع تفتح الملفات بجودة كاملة وبدون علامة مائية</footer>
    </div>
  );
}
