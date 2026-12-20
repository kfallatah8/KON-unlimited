"use client";
import { useEffect, useRef, useState } from "react";

/* End-card compositor. AI models break Arabic letters, so all text is set here
   with a real Arabic typeface, on top of the AI still, in the brand colors. */

const SIZES = { "4:5": [1080, 1350], "9:16": [1080, 1920], "1:1": [1080, 1080], "16:9": [1920, 1080] } as const;
type Size = keyof typeof SIZES;
type Layout = "veil" | "band" | "quiet";

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src;
  });
}
function lum(hex: string) {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/), lines: string[] = []; let line = "";
  for (const w of words) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  return lines;
}

export default function Compose({ image, headline, cta, palette, logo, onClose, onSaved }: {
  image: string; headline: string; cta: string; palette: string[]; logo?: string; onClose: () => void; onSaved: (url: string) => void;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<Size>("4:5");
  const [layout, setLayout] = useState<Layout>("veil");
  const [h, setH] = useState(headline.replace(/[،,.]/g, ""));
  const [sub, setSub] = useState("");
  const [c, setC] = useState(cta);
  const [color, setColor] = useState(palette[0] || "#0b0b0b");
  const [logoOn, setLogoOn] = useState(!!logo);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let dead = false;
    (async () => {
      const [W, H] = SIZES[size];
      const canvas = cv.current!; canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext("2d")!;
      const font = getComputedStyle(document.body).fontFamily;
      await document.fonts.ready;
      const img = await loadImg(image);
      if (dead) return;
      const bandH = layout === "band" ? Math.round(H * 0.24) : 0;
      const areaH = H - bandH;
      const s = Math.max(W / img.width, areaH / img.height);
      const iw = img.width * s, ih = img.height * s;
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, (W - iw) / 2, (areaH - ih) / 2, iw, ih);
      const light = lum(color) > 0.6;
      const ink = layout === "band" ? (light ? "#111" : "#f4eee2") : "#f6f1e6";
      if (layout === "veil") {
        const g = ctx.createLinearGradient(0, H * 0.45, 0, H);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.78)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      if (layout === "band") { ctx.fillStyle = color; ctx.fillRect(0, areaH, W, bandH); }
      ctx.direction = "rtl"; ctx.textAlign = "right"; ctx.fillStyle = ink;
      const pad = Math.round(W * 0.07);
      const hs = layout === "quiet" ? Math.round(W * 0.05) : Math.round(W * 0.072);
      ctx.font = `500 ${hs}px ${font}`;
      const lines = wrap(ctx, h, W - pad * 2);
      const subS = Math.round(hs * 0.48);
      const ctaS = Math.round(W * 0.03);
      const block = lines.length * hs * 1.3 + (sub ? subS * 1.8 : 0) + (c ? ctaS * 3.2 : 0);
      let y = layout === "band" ? areaH + (bandH - block) / 2 + hs : H - pad - block + hs;
      for (const l of lines) { ctx.fillText(l, W - pad, y); y += hs * 1.3; }
      if (sub) { ctx.font = `400 ${subS}px ${font}`; ctx.globalAlpha = .82; ctx.fillText(sub, W - pad, y + subS * 0.2); ctx.globalAlpha = 1; y += subS * 1.8; }
      if (c) {
        ctx.font = `500 ${ctaS}px ${font}`;
        const tw = ctx.measureText(c).width, bh = ctaS * 2.2, bw = tw + ctaS * 2.4;
        const x = W - pad - bw, top = y - ctaS * 0.4;
        ctx.beginPath(); ctx.roundRect(x, top, bw, bh, bh / 2);
        ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.globalAlpha = .9; ctx.stroke(); ctx.globalAlpha = 1;
        ctx.textAlign = "center"; ctx.fillText(c, x + bw / 2, top + bh * 0.66); ctx.textAlign = "right";
      }
      if (logoOn && logo) {
        try {
          const L = await loadImg(logo); if (dead) return;
          const lw = W * 0.16, lh = (L.height / L.width) * lw;
          ctx.drawImage(L, pad, pad, lw, Math.min(lh, W * 0.12));
        } catch {}
      }
    })().catch(() => {});
    return () => { dead = true; };
  }, [image, size, layout, h, sub, c, color, logoOn, logo]);

  async function download() {
    const a = document.createElement("a");
    a.href = cv.current!.toDataURL("image/png"); a.download = `kon-card-${size.replace(":", "x")}.png`; a.click();
  }
  async function keep() {
    setBusy(true);
    const blob: Blob = await new Promise((r) => cv.current!.toBlob((b) => r(b!), "image/jpeg", 0.94));
    const fd = new FormData(); fd.append("file", new File([blob], "card.jpg", { type: "image/jpeg" }));
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    const j = await r.json(); setBusy(false);
    if (r.ok) { onSaved(j.url); onClose(); }
  }

  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="box">
        <div className="row between" style={{ marginBottom: 14 }}><h2>بطاقة الإعلان بالنص</h2><button className="btn ghost sm" onClick={onClose}>إغلاق</button></div>
        <div className="compose">
          <canvas ref={cv} />
          <div className="grid" style={{ gap: 12, alignContent: "start" }}>
            <div className="field"><label>المقاس</label><div className="chips">{(Object.keys(SIZES) as Size[]).map((s) => <button key={s} className={"chip" + (size === s ? " on" : "")} onClick={() => setSize(s)}>{s}</button>)}</div></div>
            <div className="field"><label>التصميم</label><div className="chips">
              {([["veil", "ظل سينمائي"], ["band", "شريط الهوية"], ["quiet", "هادئ"]] as [Layout, string][]).map(([k, v]) => <button key={k} className={"chip" + (layout === k ? " on" : "")} onClick={() => setLayout(k)}>{v}</button>)}
            </div></div>
            <div className="field"><label>العنوان</label><input className="in" value={h} onChange={(e) => setH(e.target.value)} /></div>
            <div className="field"><label>سطر ثان (تاريخ الإطلاق أو العرض)</label><input className="in" value={sub} onChange={(e) => setSub(e.target.value)} placeholder="قريبا" /></div>
            <div className="field"><label>زر الدعوة</label><input className="in" value={c} onChange={(e) => setC(e.target.value)} /></div>
            <div className="field"><label>لون الشريط</label><div className="row wrap">{[...palette, "#0b0b0b", "#f3eee6"].map((p) => <button key={p} className="sw" style={{ background: p, outline: color === p ? "2px solid var(--gold)" : "none", cursor: "pointer" }} onClick={() => setColor(p)} aria-label={p} />)}</div></div>
            {logo && <label className="row" style={{ fontSize: 14 }}><input type="checkbox" checked={logoOn} onChange={(e) => setLogoOn(e.target.checked)} /> الشعار</label>}
            <div className="row wrap"><button className="btn gold" onClick={download}>تحميل PNG</button><button className="btn" disabled={busy} onClick={keep}>{busy ? "يحفظ" : "احفظ في المكتبة"}</button></div>
          </div>
        </div>
      </div>
    </div>
  );
}
