"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DB, Asset } from "@/lib/store";
import { PRICE, uid } from "@/lib/store";
import type { Brief } from "@/lib/doctrine";
import { SECTORS, GOALS } from "@/lib/doctrine";
import Compose from "./Compose";
import { learningNote, winners } from "@/lib/results";
import type { Tab } from "./App";

type Props = { db: DB; save: (fn: (d: DB) => DB | void) => void; go: (t: Tab, c?: string) => void; notify: (s: string) => void; clientId?: string };
type Up = { url: string; type: string; preview: string };
type ShotState = { status: "idle" | "busy" | "done" | "error"; url?: string; err?: string; video?: { status: "busy" | "done" | "error"; url?: string; id?: string; tier?: string; err?: string } };

async function shrink(file: File): Promise<Blob> {
  if (file.type === "application/pdf") return file;
  const bmp = await createImageBitmap(file);
  const max = 2048, k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return await new Promise((r) => c.toBlob((b) => r(b!), "image/webp", 0.92));
}

async function upload(file: File): Promise<Up> {
  const blob = await shrink(file);
  const fd = new FormData();
  fd.append("file", new File([blob], file.name, { type: blob.type || file.type }));
  const r = await fetch("/api/upload", { method: "POST", body: fd });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "upload failed");
  return { url: j.url, type: j.type, preview: j.type === "application/pdf" ? "" : URL.createObjectURL(blob) };
}

const SAMPLE = "https://nz7sg5yuhjnbxhhw.public.blob.vercel-storage.com/inputs/samples/sample-rezy2O9jPR10PqbzubRg9W6MQ5z5ex.png";
const MECHS = ["رغبة حسية", "فضول", "مكانة", "طقس يومي", "انتماء", "دليل اجتماعي", "ندرة", "قيمة وعرض"];
const mechOf = (t: string) => MECHS.find((m) => t.includes(m)) || (/فضول|تشويق/.test(t) ? "فضول" : /مكانة|فخامة/.test(t) ? "مكانة" : /طقس|روتين/.test(t) ? "طقس يومي" : /انتماء/.test(t) ? "انتماء" : /ندرة|محدود/.test(t) ? "ندرة" : /حس|رغبة/.test(t) ? "رغبة حسية" : "");
const wearOf = (b: Brief) => (b.product.piece_type && b.product.piece_type !== "not_jewelry" ? `${b.product.piece_type}: ${b.product.wear_rule_en}` : "");
const JEWEL_SAMPLE_PROMPT = "Professional e-commerce product photo of a single pair of fine jewellery drop earrings: 18k yellow gold, each earring has a small round brilliant diamond stud at the top and a pear-shaped emerald (about 8mm) hanging below in a thin gold bezel, lying flat side by side on a seamless warm off-white background, soft even light, sharp macro detail, realistic metal reflections, no text, no props, no hands.";
const PIECE_AR: Record<string, string> = { earrings: "حلق", necklace: "عقد", pendant: "تعليقة", ring: "خاتم", bracelet: "إسوارة", bangle: "غوايش", watch: "ساعة", anklet: "خلخال", set: "طقم", brooch: "بروش", other_jewelry: "قطعة مجوهرات" };
const STEP = ["المادة", "قراءة المنتج", "الأفكار", "الإنتاج"];

export default function Studio({ db, save, notify, clientId: initialClient }: Props) {
  const [clientId, setClientId] = useState(initialClient || "");
  const client = db.clients.find((c) => c.id === clientId);
  const [product, setProduct] = useState<Up[]>([]);
  const [brandFiles, setBrandFiles] = useState<Up[]>([]);
  const [brandName, setBrandName] = useState("");
  const [sector, setSector] = useState<string>("perfume");
  const [goal, setGoal] = useState<string>("launch");
  const [notes, setNotes] = useState("");
  const [size, setSize] = useState<"2K" | "4K">("2K");
  const [uploading, setUploading] = useState(false);
  const [phase, setPhase] = useState<0 | 1 | 2 | 3>(0);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [pick, setPick] = useState(0);
  const [shots, setShots] = useState<Record<string, ShotState>>({});
  const [err, setErr] = useState("");
  const [compose, setCompose] = useState<{ url: string; headline: string; cta: string } | null>(null);
  const [spend, setSpend] = useState<{ spentUsd: number; capUsd: number } | null>(null);
  const [proof, setProof] = useState<{ mode: "paid" | "gift"; whatsapp: string; note: string; busy: boolean; url?: string; err?: string }>({ mode: "paid", whatsapp: "", note: "", busy: false });
  const [sampling, setSampling] = useState(false);
  const pIn = useRef<HTMLInputElement>(null), bIn = useRef<HTMLInputElement>(null);

  useEffect(() => { if (client) { setBrandName(client.name); setSector(client.sector in SECTORS ? client.sector : "other"); } }, [clientId]); // eslint-disable-line
  const refreshSpend = () => fetch("/api/usage").then((r) => r.ok && r.json()).then((j) => j && setSpend(j)).catch(() => {});
  useEffect(() => { refreshSpend(); }, []);

  async function addFiles(files: FileList | null, kind: "product" | "brand") {
    if (!files?.length) return;
    setUploading(true); setErr("");
    try {
      const ups = await Promise.all(Array.from(files).slice(0, 4).map(upload));
      (kind === "product" ? setProduct : setBrandFiles)((p) => [...p, ...ups].slice(0, 4));
    } catch (e: any) { setErr(e.message || "تعذر رفع الملف"); }
    setUploading(false);
  }

  const learned = learningNote(db, clientId);
  const brandText = client ? `Brand: ${client.name}\nPalette: ${client.palette.join(", ")}\nTone: ${client.tone}\nRules:\n${client.rules}${client.goal ? `\nClient goal: ${client.goal.kind}, average order ${client.goal.aov} SAR` : ""}${learned ? "\n" + learned : ""}` : "";
  const win = clientId ? winners(db, { clientId }) : null;

  async function run() {
    setErr(""); setPhase(1); setBrief(null); setShots({});
    const r = await fetch("/api/direct", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ product: product.map((p) => p.url), brand: brandFiles.map(({ url, type }) => ({ url, type })), brandName, sector, goal, notes, brandText }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(j.error || "تعذر الإكمال"); setPhase(0); return; }
    const b: Brief = j.brief;
    setBrief(b); setPick(b.recommended ?? 0); setPhase(2);
    shoot(b, b.recommended ?? 0);
  }

  function shoot(b: Brief, ci: number, only?: number) {
    setPhase(3);
    const c = b.concepts[ci];
    c.shots.forEach((s, si) => {
      if (only !== undefined && only !== si) return;
      const key = `${ci}-${si}`;
      setShots((p) => ({ ...p, [key]: { status: "busy" } }));
      fetch("/api/still", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ refs: product.map((p) => p.url), shot: s, aspect: s.aspect, size, lock: b.product.visual_lock_en, wear: wearOf(b), world: c.world_en, palette: b.brand.palette.map((p) => p.hex) }),
      }).then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "تعذر إنتاج الصورة");
        setShots((p) => ({ ...p, [key]: { status: "done", url: j.url } }));
        addAsset({ kind: "still", url: j.url, title: `${c.name_ar} · ${s.title}`, priceSar: size === "4K" ? PRICE.still4k : PRICE.still2k, costUsd: j.usd, concept: c.name_ar, mechanism: mechOf(c.mechanism_ar) });
        refreshSpend();
      }).catch((e) => setShots((p) => ({ ...p, [key]: { status: "error", err: e.message } })));
    });
  }

  function addAsset(a: Omit<Asset, "id" | "at" | "status" | "clientId">) {
    save((d) => { d.assets.unshift({ ...a, id: uid(), at: new Date().toISOString(), status: "draft", clientId: clientId || undefined }); });
  }

  async function animate(ci: number, si: number, tier: "draft" | "cinema" | "motion") {
    if (!brief) return;
    const key = `${ci}-${si}`, s = brief.concepts[ci].shots[si], st = shots[key];
    if (!st?.url) return;
    setShots((p) => ({ ...p, [key]: { ...p[key], video: { status: "busy", tier } } }));
    const r = await fetch("/api/video", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ image: st.url, shot: s, aspect: s.aspect, tier, lock: brief.product.visual_lock_en, wear: wearOf(brief) }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setShots((p) => ({ ...p, [key]: { ...p[key], video: { status: "error", err: j.error } } })); return; }
    poll(key, j.id, tier, `${brief.concepts[ci].name_ar} · ${s.title}`);
  }

  function poll(key: string, id: string, tier: string, title: string) {
    const t0 = Date.now();
    const tick = async () => {
      const r = await fetch("/api/job?id=" + id).then((x) => x.json()).catch(() => ({}));
      if (r.state === "done") {
        setShots((p) => ({ ...p, [key]: { ...p[key], video: { status: "done", url: r.url, tier } } }));
        addAsset({ kind: "video", url: r.url, title, concept: title.split(" · ")[0], priceSar: tier === "cinema" ? PRICE.videoCinema : tier === "motion" ? PRICE.videoMotion : PRICE.videoDraft, costUsd: r.usd || 0 });
        notify("الفيديو جاهز"); refreshSpend(); return;
      }
      if (r.state === "error" || Date.now() - t0 > 16 * 60e3) {
        setShots((p) => ({ ...p, [key]: { ...p[key], video: { status: "error", err: r.message === "رصيد التوليد انتهى" ? "رصيد التوليد انتهى. اشحن الرصيد" : "تعذر إنتاج الفيديو. جرب جودة أخرى" } } })); return;
      }
      setTimeout(tick, 6000);
    };
    setTimeout(tick, 8000);
  }

  async function makeProof() {
    if (!brief) return;
    const items: { kind: string; url: string; title: string }[] = [];
    brief.concepts.forEach((c, ci) => c.shots.forEach((sh, si) => {
      const st = shots[`${ci}-${si}`];
      if (st?.url) items.push({ kind: "still", url: st.url, title: `${c.name_ar} · ${sh.title}` });
      if (st?.video?.status === "done" && st.video.url) items.push({ kind: "video", url: st.video.url, title: `${c.name_ar} · ${sh.title}` });
    }));
    if (!items.length) { setProof((p) => ({ ...p, err: "صور لقطة واحدة على الأقل" })); return; }
    setProof((p) => ({ ...p, busy: true, err: "", url: undefined }));
    const r = await fetch("/api/proof", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ items, mode: proof.mode, whatsapp: proof.whatsapp, note: proof.note, brand: brandName || brief.product.name }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setProof((p) => ({ ...p, busy: false, err: j.error || "تعذر إنشاء الصفحة" })); return; }
    const url = location.origin + j.path;
    setProof((p) => ({ ...p, busy: false, url }));
    save((d) => { (d as any).proofs = [{ id: j.id, url, brand: brandName || brief.product.name, mode: proof.mode, n: items.length, at: new Date().toISOString() }, ...((d as any).proofs || [])]; });
    navigator.clipboard?.writeText(url).catch(() => {});
    notify("الرابط جاهز ونسخته");
  }

  async function jewelSample() {
    const cached = localStorage.getItem("marsam-jewel-sample");
    const set = (u: string) => { setProduct([{ url: u, type: "image/png", preview: u }]); setBrandName("LAYAN"); setSector("jewelry"); setGoal("launch"); setNotes("حلق ذهب أصفر عيار 18 بزمرد. مجموعة شبكة جديدة تنزل قبل موسم الأعراس"); };
    if (cached) return set(cached);
    setSampling(true); setErr("");
    const r = await fetch("/api/still", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sample: JEWEL_SAMPLE_PROMPT }) });
    const j = await r.json().catch(() => ({}));
    setSampling(false);
    if (!r.ok) { setErr(j.error || "تعذر تجهيز القطعة التجريبية"); return; }
    localStorage.setItem("marsam-jewel-sample", j.url); set(j.url);
  }

  const concept = brief?.concepts[pick];
  const canRun = product.length > 0 && !uploading && phase !== 1;
  const est = useMemo(() => (size === "4K" ? PRICE.still4k : PRICE.still2k) * 4, [size]);

  return (
    <>
      <div className="head">
        <div>
          <h1>استوديو الإعلان</h1>
          <p>صورة المنتج تكفي. النظام يقرأ المنتج والهوية ويبني ثلاث أفكار ويصورها بجودة إعلان</p>
        </div>
        {spend && <span className="tag">صرف اليوم {spend.spentUsd.toFixed(2)}$ من سقف {spend.capUsd}$</span>}
      </div>

      <div className="steps">{STEP.map((s, i) => <span key={s} className={phase === i ? "on" : phase > i ? "done" : ""}>{i + 1}. {s}</span>)}</div>

      <div className="grid g2">
        <div className="card grid" style={{ gap: 14 }}>
          <div className="field">
            <label>العميل (اختياري يسحب هويته المحفوظة)</label>
            <select className="in" value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="">بدون عميل</option>
              {db.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {win?.mechanism[0] && <p className="dim" style={{ fontSize: 12.5 }}>من نتائج {client?.name}: الأقوى «{win.mechanism[0].k}» بعائد {win.mechanism[0].roas.toFixed(1)} وأفضل فكرة «{win.concept[0]?.k}». المخرج سيبني عليها</p>}
          </div>
          <div>
            <div className={"drop" + (uploading ? " over" : "")} onClick={() => pIn.current?.click()}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files, "product"); }}>
              <b>صورة المنتج</b><div className="muted" style={{ fontSize: 13 }}>العبوة أو الكرتون أو المنتج نفسه. حتى 4 صور من زوايا مختلفة</div>
              <input ref={pIn} hidden type="file" accept="image/*" multiple onChange={(e) => addFiles(e.target.files, "product")} />
            </div>
            {!product.length && <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => { setProduct([{ url: SAMPLE, type: "image/png", preview: SAMPLE }]); setBrandName("AMBAR"); setSector("perfume"); setNotes("عود كمبودي وورد طائفي. الإطلاق الخميس القادم"); }}>ما عندك صورة؟ جرب بعطر تجريبي</button>}
            {!product.length && <button className="btn ghost sm" style={{ marginTop: 8, marginInlineStart: 6 }} disabled={sampling} onClick={jewelSample}>{sampling ? "يجهز القطعة" : "أو بحلق تجريبي"}</button>}
            {!!product.length && <div className="thumbs">{product.map((p) => <img key={p.url} src={p.preview || p.url} alt="" />)}<button className="btn ghost sm" onClick={() => setProduct([])}>مسح</button></div>}
          </div>
          <div>
            <div className="drop" style={{ padding: 16 }} onClick={() => bIn.current?.click()}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files, "brand"); }}>
              <b>ملف الهوية</b> <span className="muted" style={{ fontSize: 13 }}>اختياري: الشعار أو دليل الهوية PDF أو لقطة من حسابهم</span>
              <input ref={bIn} hidden type="file" accept="image/*,application/pdf" multiple onChange={(e) => addFiles(e.target.files, "brand")} />
            </div>
            {!!brandFiles.length && <div className="thumbs">{brandFiles.map((p) => p.preview ? <img key={p.url} src={p.preview} alt="" /> : <div key={p.url} className="pdf">PDF</div>)}<button className="btn ghost sm" onClick={() => setBrandFiles([])}>مسح</button></div>}
          </div>
        </div>

        <div className="card grid" style={{ gap: 14 }}>
          <div className="field"><label>القطاع</label>
            <div className="chips">{Object.entries(SECTORS).map(([k, v]) => <button key={k} className={"chip" + (sector === k ? " on" : "")} onClick={() => setSector(k)}>{v}</button>)}</div>
          </div>
          <div className="field"><label>الهدف</label>
            <div className="chips">{Object.entries(GOALS).map(([k, v]) => <button key={k} className={"chip" + (goal === k ? " on" : "")} onClick={() => setGoal(k)}>{v}</button>)}</div>
          </div>
          <div className="grid g2">
            <div className="field"><label>اسم البراند</label><input className="in" value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="يقرأه من الصورة لو تركته" /></div>
            <div className="field"><label>الجودة</label>
              <div className="chips">{(["2K", "4K"] as const).map((s) => <button key={s} className={"chip" + (size === s ? " on" : "")} onClick={() => setSize(s)}>{s}</button>)}</div>
            </div>
          </div>
          <div className="field"><label>ملاحظة (اختياري)</label><textarea className="in" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="مثال: مكونات العطر عود وورد طائفي. الإطلاق الخميس" /></div>
          <div className="row between wrap">
            <span className="muted" style={{ fontSize: 13 }}>أربع لقطات للفكرة الموصى بها ≈ {est} ريال بسعر البيع</span>
            <button className="btn gold" disabled={!canRun} onClick={run}>{phase === 1 ? "يقرأ المنتج" : "اصنع الإعلان"}</button>
          </div>
          {err && <div className="err">{err}</div>}
        </div>
      </div>

      {phase === 1 && (
        <div className="card" style={{ marginTop: 16, position: "relative", overflow: "hidden" }}>
          <div className="shimmer" />
          <h3>المخرج الإبداعي يقرأ المنتج</h3>
          <p className="muted">يحدد شكل العبوة والملصق بدقة ويستخرج ألوان الهوية ويبني ثلاث أفكار بعالم مختلف لكل فكرة. يأخذ عادة بين دقيقة ودقيقتين</p>
        </div>
      )}

      {brief && (
        <>
          <hr className="sep" />
          <div className="grid g3">
            <div className="card">
              <h3>المنتج كما قرأه النظام</h3>
              <p style={{ marginTop: 6 }}><b>{brief.product.name}</b> <span className="tag">{brief.product.category}</span>{brief.product.piece_type && brief.product.piece_type !== "not_jewelry" && <span className="tag gold" style={{ marginInlineStart: 6 }}>{PIECE_AR[brief.product.piece_type] || brief.product.piece_type}</span>}</p>
              <p className="muted" style={{ fontSize: 14 }}>{brief.product.description_ar}</p>
              {brief.product.visible_text && <p className="dim" style={{ fontSize: 12, marginTop: 6 }}>النص على العبوة: {brief.product.visible_text}</p>}
            </div>
            <div className="card">
              <h3>هوية البراند</h3>
              <div className="pal" style={{ margin: "8px 0" }}>{brief.brand.palette.map((p) => <span key={p.hex}><i className="sw" style={{ background: p.hex }} />{p.hex}</span>)}</div>
              <p className="muted" style={{ fontSize: 14 }}>{brief.brand.mood_ar}</p>
              <p className="dim" style={{ fontSize: 13 }}>النبرة: {brief.brand.tone_ar}</p>
            </div>
            <div className="card">
              <h3>من يشتري ولماذا</h3>
              <p className="muted" style={{ fontSize: 14, marginTop: 6 }}>{brief.audience_insight_ar}</p>
            </div>
          </div>

          <h2 style={{ margin: "22px 0 10px" }}>ثلاث أفكار</h2>
          <div className="grid g3">
            {brief.concepts.map((c, i) => (
              <div key={i} className={"concept" + (pick === i ? " on" : "")} onClick={() => setPick(i)}>
                <div className="row between"><h3>{c.name_ar}</h3>{brief.recommended === i && <span className="rec">الموصى بها</span>}</div>
                <p style={{ fontSize: 14, marginTop: 6 }}>{c.idea_ar}</p>
                <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>لماذا تنجح: {c.mechanism_ar}</p>
              </div>
            ))}
          </div>
          {brief.recommended === pick && <p className="dim" style={{ fontSize: 13, marginTop: 8 }}>{brief.recommended_why_ar}</p>}

          {concept && (
            <>
              <div className="row between wrap" style={{ margin: "22px 0 10px" }}>
                <h2>{concept.name_ar}</h2>
                {!concept.shots.some((_, si) => shots[`${pick}-${si}`]) && <button className="btn gold" onClick={() => shoot(brief, pick)}>صوّر هذه الفكرة</button>}
              </div>
              <div className="shots">
                {concept.shots.map((s, si) => {
                  const st = shots[`${pick}-${si}`];
                  return (
                    <div className="shot" key={si}>
                      <div className="frame" style={{ aspectRatio: s.aspect.replace(":", "/") }}>
                        {st?.video?.status === "done" ? <video src={st.video.url} controls playsInline loop autoPlay muted />
                          : st?.url ? <img src={st.url} alt={s.title} loading="lazy" />
                          : st?.status === "busy" ? <><div className="shimmer" /><span className="stage-note">يصور اللقطة</span></>
                          : st?.status === "error" ? <span className="stage-note err">{st.err}</span>
                          : <span className="stage-note">لم تصور بعد</span>}
                        {st?.video?.status === "busy" && <><div className="shimmer" /><span className="stage-note">يحرك اللقطة فيديو. من 2 إلى 6 دقائق</span></>}
                      </div>
                      <div className="body">
                        <div className="row between"><b style={{ fontWeight: 500 }}>{s.title}</b><span className="tag">{s.aspect}</span></div>
                        <p className="muted" style={{ fontSize: 13 }}>{s.purpose}</p>
                        {st?.video?.status === "error" && <p className="err" style={{ fontSize: 12 }}>{st.video.err}</p>}
                        <div className="acts">
                          {st?.status === "done" && !st.video && <>
                            <button className="btn sm" onClick={() => animate(pick, si, "draft")}>فيديو سريع</button>
                            <button className="btn sm" onClick={() => animate(pick, si, "cinema")}>فيديو 4K</button>
                            <button className="btn sm" onClick={() => animate(pick, si, "motion")}>حركة Kling</button>
                          </>}
                          {st?.url && <button className="btn sm" onClick={() => setCompose({ url: st.url!, headline: concept.headline_ar, cta: concept.cta_ar })}>بطاقة بالنص</button>}
                          {st?.url && <a className="btn sm" href={st.video?.url || st.url} target="_blank" rel="noreferrer" download>تحميل</a>}
                          {(st?.status === "error" || st?.status === "done") && <button className="btn sm ghost" onClick={() => shoot(brief, pick, si)}>لقطة أخرى</button>}
                          {!st && <button className="btn sm" onClick={() => shoot(brief, pick, si)}>صوّر</button>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid g2" style={{ marginTop: 16 }}>
                <div className="card">
                  <h3>النص الجاهز للنشر</h3>
                  <p style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{concept.caption_ar}</p>
                  <p className="muted" dir="ltr" style={{ marginTop: 8, textAlign: "left", fontSize: 14 }}>{concept.caption_en}</p>
                  <div className="row" style={{ marginTop: 10 }}>
                    <button className="btn sm" onClick={() => { navigator.clipboard.writeText(concept.caption_ar); notify("نسخت النص"); }}>نسخ</button>
                    <span className="tag gold">{concept.cta_ar}</span>
                  </div>
                </div>
                {concept.ugc_script_ar ? (
                  <div className="card"><h3>سكربت صانع المحتوى</h3><p style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{concept.ugc_script_ar}</p></div>
                ) : (
                  <div className="card"><h3>قواعد الهوية التي التزم بها</h3><ul style={{ marginTop: 8, paddingInlineStart: 18 }}>{brief.brand.rules_ar.map((r, i) => <li key={i} className="muted" style={{ fontSize: 14 }}>{r}</li>)}</ul></div>
                )}
              </div>
              <div className="card" style={{ marginTop: 16 }}>
                <div className="row between wrap">
                  <div>
                    <h3>صفحة عرض للعميل</h3>
                    <p className="muted" style={{ fontSize: 13 }}>رابط واحد فيه كل ما صورته. بالدفع يشوف نسخ بعلامة مائية ويختار اللي يعجبه. كهدية يحمّل مباشرة</p>
                  </div>
                  <div className="chips">
                    <button className={"chip" + (proof.mode === "paid" ? " on" : "")} onClick={() => setProof((p) => ({ ...p, mode: "paid" }))}>يدفع على اللي يعجبه</button>
                    <button className={"chip" + (proof.mode === "gift" ? " on" : "")} onClick={() => setProof((p) => ({ ...p, mode: "gift" }))}>هدية للتعارف</button>
                  </div>
                </div>
                <div className="grid g2" style={{ marginTop: 10 }}>
                  <div className="field"><label>واتساب الطلب (اختياري)</label><input className="in" dir="ltr" inputMode="tel" value={proof.whatsapp} onChange={(e) => setProof((p) => ({ ...p, whatsapp: e.target.value }))} placeholder="9665xxxxxxxx" /></div>
                  <div className="field"><label>كلمة للعميل (اختياري)</label><input className="in" value={proof.note} onChange={(e) => setProof((p) => ({ ...p, note: e.target.value }))} placeholder="مثال: جهزناها لموسم الأعراس" /></div>
                </div>
                <div className="row wrap" style={{ marginTop: 10, gap: 10 }}>
                  <button className="btn gold" disabled={proof.busy} onClick={makeProof}>{proof.busy ? "يجهز الصفحة" : "أنشئ الرابط"}</button>
                  {proof.url && <a href={proof.url} target="_blank" rel="noreferrer" dir="ltr">{proof.url}</a>}
                </div>
                {proof.err && <div className="err">{proof.err}</div>}
              </div>
            </>
          )}
        </>
      )}

      {compose && (
        <Compose image={compose.url} headline={compose.headline} cta={compose.cta}
          palette={brief?.brand.palette.map((p) => p.hex) || client?.palette || []}
          logo={client?.logo || brandFiles.find((b) => b.preview)?.url}
          onClose={() => setCompose(null)}
          onSaved={(url) => { addAsset({ kind: "card", url, title: "بطاقة إعلان بالنص", priceSar: 0, costUsd: 0 }); notify("حفظت البطاقة في مكتبة العميل"); }} />
      )}
    </>
  );
}
