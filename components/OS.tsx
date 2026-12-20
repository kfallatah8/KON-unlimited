"use client";
import { useMemo, useRef, useState } from "react";
import type { DB, Client, Project, Asset, Stage } from "@/lib/store";
import { STAGES, PRICE, uid, RETAIL } from "@/lib/store";
import { SECTORS } from "@/lib/doctrine";
import type { Tab } from "./App";

type P = { db: DB; save: (fn: (d: DB) => DB | void) => void; go: (t: Tab, c?: string) => void; notify: (s: string) => void };
const sar = (n: number) => n.toLocaleString("ar-SA-u-nu-latn") + " ريال";
const days = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 864e5);
const cname = (db: DB, id?: string) => db.clients.find((c) => c.id === id)?.name || "بدون عميل";
const month = new Date().toISOString().slice(0, 7);

function Thumb({ a }: { a: Asset }) {
  return a.kind === "video"
    ? <video src={a.url} muted playsInline loop preload="metadata" style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", borderRadius: 10 }} />
    : <img src={a.url} alt={a.title} loading="lazy" style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", borderRadius: 10 }} />;
}

/* ───────── Today ───────── */
export function Today({ db, go }: P) {
  const gaps = useMemo(() => {
    const g: { t: string; d: string; act?: () => void }[] = [];
    db.projects.forEach((p) => {
      const d = days(p.due);
      if (d <= 3 && !["approved", "live"].includes(p.stage)) g.push({ t: `${p.title} يسلم خلال ${Math.max(d, 0)} يوم وهو في مرحلة ${STAGES.find((s) => s.id === p.stage)?.label}`, d: cname(db, p.clientId), act: () => go("projects") });
    });
    db.assets.filter((a) => a.status === "sent" && Date.now() - new Date(a.at).getTime() > 48 * 36e5).forEach((a) => g.push({ t: `${a.title} عند العميل من أكثر من يومين بدون رد`, d: cname(db, a.clientId), act: () => go("review") }));
    db.assets.filter((a) => a.status === "changes").forEach((a) => g.push({ t: `العميل طلب تعديل على ${a.title}`, d: a.comment || cname(db, a.clientId), act: () => go("review") }));
    db.clients.filter((c) => c.plan !== "payg" && c.credits < 100).forEach((c) => g.push({ t: `رصيد ${c.name} قارب ينتهي`, d: `المتبقي ${sar(c.credits)}`, act: () => go("billing") }));
    db.team.filter((m) => m.load > 80).forEach((m) => g.push({ t: `${m.name} محملة فوق طاقتها ${m.load}%`, d: m.role }));
    db.clients.filter((c) => !db.assets.some((a) => a.clientId === c.id && a.at.startsWith(month))).forEach((c) => g.push({ t: `${c.name} ما استلم أي محتوى هذا الشهر`, d: "فرصة تجديد أو خطر خسارة", act: () => go("studio", c.id) }));
    return g;
  }, [db, go]);
  const outputs = db.assets.filter((a) => a.at.startsWith(month));
  const value = outputs.reduce((s, a) => s + a.priceSar, 0);
  const mrr = db.clients.reduce((s, c) => s + c.retainer, 0);
  return (
    <>
      <div className="head"><div><h1>صباح الإنجاز</h1><p>كل ما يحتاج قرارك اليوم في مكان واحد</p></div>
        <button className="btn gold" onClick={() => go("studio")}>إعلان جديد</button></div>
      <div className="grid g4">
        <div className="card kpi"><div className="n">{db.projects.filter((p) => p.stage !== "live").length}</div><div className="l">مشاريع شغالة</div></div>
        <div className="card kpi"><div className="n">{db.assets.filter((a) => a.status === "sent").length}</div><div className="l">عند العميل للمراجعة</div></div>
        <div className="card kpi"><div className="n">{outputs.length}</div><div className="l">مخرجات هذا الشهر</div></div>
        <div className="card kpi"><div className="n">{sar(mrr + value)}</div><div className="l">دخل الشهر المتوقع</div></div>
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <div className="row between"><h3>ثغرات تحتاجك</h3><span className="tag gold">{gaps.length}</span></div>
          <div className="list" style={{ marginTop: 8 }}>
            {gaps.length === 0 && <p className="muted li">ما فيه شيء معلق. يوم هادئ</p>}
            {gaps.slice(0, 8).map((g, i) => (
              <div key={i} className="li"><div><div>{g.t}</div><div className="dim" style={{ fontSize: 13 }}>{g.d}</div></div>{g.act && <button className="btn sm" onClick={g.act}>افتح</button>}</div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3>طاقة الفريق</h3>
          <div className="list" style={{ marginTop: 8 }}>
            {db.team.map((m) => (
              <div key={m.id} className="li" style={{ display: "grid", gap: 6 }}>
                <div className="row between"><span>{m.name} <span className="dim" style={{ fontSize: 13 }}>{m.role}</span></span><span className="dim">{m.load}%</span></div>
                <div className="bar"><i style={{ width: `${m.load}%`, background: m.load > 80 ? "var(--red)" : undefined }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {!!db.assets.length && (
        <div className="card" style={{ marginTop: 14 }}>
          <div className="row between"><h3>آخر المخرجات</h3><button className="btn sm ghost" onClick={() => go("review")}>المراجعة</button></div>
          <div className="grid g4" style={{ marginTop: 10 }}>{db.assets.slice(0, 8).map((a) => <div key={a.id}><Thumb a={a} /><div className="dim" style={{ fontSize: 12, marginTop: 4 }}>{cname(db, a.clientId)}</div></div>)}</div>
        </div>
      )}
      <p className="dim" style={{ fontSize: 13, marginTop: 16 }}>جديد على النظام؟ <a href="#about" onClick={(e) => { e.preventDefault(); go("about"); }}>اقرأ كيف يشتغل وكم يكلف</a></p>
    </>
  );
}

/* ───────── Clients ───────── */
export function Clients({ db, save, go, notify }: P) {
  const [edit, setEdit] = useState<Client | null>(null);
  const logoIn = useRef<HTMLInputElement>(null);
  function blank(): Client { return { id: uid(), name: "", sector: "other", contact: "", retainer: 0, palette: ["#111111", "#c8a96a"], tone: "", rules: "", products: [], plan: "payg", credits: 0 }; }
  function commit() {
    if (!edit?.name.trim()) return;
    save((d) => { const i = d.clients.findIndex((c) => c.id === edit.id); if (i >= 0) d.clients[i] = edit; else d.clients.push(edit); });
    setEdit(null); notify("حفظت هوية العميل");
  }
  async function uploadLogo(f?: File) {
    if (!f || !edit) return;
    const fd = new FormData(); fd.append("file", f);
    const r = await fetch("/api/upload", { method: "POST", body: fd }); const j = await r.json();
    if (r.ok) setEdit({ ...edit, logo: j.url });
  }
  return (
    <>
      <div className="head"><div><h1>العملاء وهوياتهم</h1><p>هوية كل عميل محفوظة مرة واحدة ويستخدمها الاستوديو في كل إعلان</p></div>
        <button className="btn gold" onClick={() => setEdit(blank())}>عميل جديد</button></div>
      <div className="grid g3">
        {db.clients.map((c) => {
          const n = db.assets.filter((a) => a.clientId === c.id).length;
          return (
            <div className="card" key={c.id}>
              <div className="row between">
                <div className="row">{c.logo ? <img src={c.logo} alt="" style={{ width: 34, height: 34, objectFit: "contain", borderRadius: 8, background: "#fff1" }} /> : <span className="sw" style={{ width: 34, height: 34, background: c.palette[0] }} />}<b style={{ fontWeight: 500 }}>{c.name}</b></div>
                <span className="tag">{SECTORS[c.sector as keyof typeof SECTORS] || c.sector}</span>
              </div>
              <div className="pal" style={{ margin: "12px 0" }}>{c.palette.map((p) => <i key={p} className="sw" style={{ background: p }} />)}</div>
              <p className="muted" style={{ fontSize: 14 }}>{c.tone || "نبرة غير محددة"}</p>
              <div className="row between" style={{ marginTop: 12 }}><span className="dim" style={{ fontSize: 13 }}>{n} مخرج · اشتراك {sar(c.retainer)}</span></div>
              <div className="row wrap" style={{ marginTop: 10 }}>
                <button className="btn sm gold" onClick={() => go("studio", c.id)}>إعلان لهذا العميل</button>
                <button className="btn sm" onClick={() => setEdit(structuredClone(c))}>تعديل الهوية</button>
              </div>
            </div>
          );
        })}
      </div>
      {edit && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && setEdit(null)}>
          <div className="box" style={{ width: "min(640px,100%)" }}>
            <h2 style={{ marginBottom: 14 }}>{edit.name || "عميل جديد"}</h2>
            <div className="grid" style={{ gap: 12 }}>
              <div className="grid g2">
                <div className="field"><label>الاسم</label><input className="in" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></div>
                <div className="field"><label>القطاع</label><select className="in" value={edit.sector} onChange={(e) => setEdit({ ...edit, sector: e.target.value })}>{Object.entries(SECTORS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              </div>
              <div className="field"><label>ألوان الهوية (HEX مفصولة بمسافة)</label><input className="in" dir="ltr" value={edit.palette.join(" ")} onChange={(e) => setEdit({ ...edit, palette: e.target.value.split(/[\s,]+/).filter((x) => /^#?[0-9a-f]{3,8}$/i.test(x)).map((x) => x.startsWith("#") ? x : "#" + x) })} /></div>
              <div className="field"><label>النبرة</label><input className="in" value={edit.tone} onChange={(e) => setEdit({ ...edit, tone: e.target.value })} /></div>
              <div className="field"><label>قواعد الهوية (سطر لكل قاعدة)</label><textarea className="in" value={edit.rules} onChange={(e) => setEdit({ ...edit, rules: e.target.value })} /></div>
              <div className="grid g2">
                <div className="field"><label>الاشتراك الشهري مع الوكالة</label><input className="in" type="number" value={edit.retainer} onChange={(e) => setEdit({ ...edit, retainer: +e.target.value })} /></div>
                <div className="field"><label>طريقة الدفع للمخرجات</label><select className="in" value={edit.plan} onChange={(e) => setEdit({ ...edit, plan: e.target.value as Client["plan"] })}><option value="payg">لكل مخرج</option><option value="studio">باقة استوديو</option><option value="agency">باقة وكالة</option></select></div>
              </div>
              <div className="row wrap">
                <button className="btn" onClick={() => logoIn.current?.click()}>{edit.logo ? "غير الشعار" : "ارفع الشعار"}</button>
                {edit.logo && <img src={edit.logo} alt="" style={{ height: 36 }} />}
                <input ref={logoIn} hidden type="file" accept="image/png,image/webp,image/jpeg" onChange={(e) => uploadLogo(e.target.files?.[0])} />
              </div>
              <div className="row"><button className="btn gold" onClick={commit}>حفظ</button><button className="btn ghost" onClick={() => setEdit(null)}>إلغاء</button></div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ───────── Projects ───────── */
export function Projects({ db, save }: P) {
  const [nw, setNw] = useState<Partial<Project> | null>(null);
  const move = (id: string, dir: 1 | -1) => save((d) => {
    const p = d.projects.find((x) => x.id === id)!; const i = STAGES.findIndex((s) => s.id === p.stage);
    p.stage = STAGES[Math.min(STAGES.length - 1, Math.max(0, i + dir))].id as Stage;
  });
  return (
    <>
      <div className="head"><div><h1>المشاريع</h1><p>من البريف إلى النشر. كل بطاقة تعرف عميلها وموعدها ومسؤولها</p></div>
        <button className="btn gold" onClick={() => setNw({ clientId: db.clients[0]?.id, stage: "brief", due: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), owner: db.team[0]?.name, channel: "", notes: "" })}>مشروع جديد</button></div>
      <div className="kan">
        {STAGES.map((s) => {
          const items = db.projects.filter((p) => p.stage === s.id);
          return (
            <div className="col" key={s.id}>
              <h3>{s.label}<span>{items.length}</span></h3>
              {items.map((p) => {
                const d = days(p.due);
                return (
                  <div className="tile" key={p.id}>
                    <b>{p.title}</b>
                    <div className="dim" style={{ fontSize: 12.5 }}>{cname(db, p.clientId)} · {p.owner}</div>
                    <div className="row between" style={{ marginTop: 8 }}>
                      <span className={"tag" + (d <= 2 && !["approved", "live"].includes(p.stage) ? " red" : "")}>{d >= 0 ? `بعد ${d} يوم` : `متأخر ${-d}`}</span>
                      <span className="row" style={{ gap: 4 }}>
                        <button className="btn sm ghost" onClick={() => move(p.id, -1)} aria-label="رجوع">›</button>
                        <button className="btn sm" onClick={() => move(p.id, 1)} aria-label="تقديم">‹</button>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      {nw && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && setNw(null)}>
          <div className="box" style={{ width: "min(560px,100%)" }}>
            <h2 style={{ marginBottom: 12 }}>مشروع جديد</h2>
            <div className="grid" style={{ gap: 12 }}>
              <div className="field"><label>العنوان</label><input className="in" value={nw.title || ""} onChange={(e) => setNw({ ...nw, title: e.target.value })} /></div>
              <div className="grid g2">
                <div className="field"><label>العميل</label><select className="in" value={nw.clientId} onChange={(e) => setNw({ ...nw, clientId: e.target.value })}>{db.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div className="field"><label>الموعد</label><input className="in" type="date" value={nw.due} onChange={(e) => setNw({ ...nw, due: e.target.value })} /></div>
                <div className="field"><label>المسؤول</label><select className="in" value={nw.owner} onChange={(e) => setNw({ ...nw, owner: e.target.value })}>{db.team.map((m) => <option key={m.id}>{m.name}</option>)}</select></div>
                <div className="field"><label>القناة</label><input className="in" value={nw.channel} onChange={(e) => setNw({ ...nw, channel: e.target.value })} placeholder="سناب، تيك توك" /></div>
              </div>
              <div className="row"><button className="btn gold" disabled={!nw.title} onClick={() => { save((d) => { d.projects.push({ ...(nw as Project), id: uid() }); }); setNw(null); }}>إضافة</button><button className="btn ghost" onClick={() => setNw(null)}>إلغاء</button></div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ───────── Review ───────── */
export function Review({ db, save, notify }: P) {
  const [f, setF] = useState<string>("all");
  const list = db.assets.filter((a) => f === "all" || a.clientId === f);
  const set = (id: string, patch: Partial<Asset>) => save((d) => { Object.assign(d.assets.find((a) => a.id === id)!, patch); });
  function share(clientId?: string) {
    const items = db.assets.filter((a) => a.clientId === clientId && a.status === "draft");
    if (!items.length) return notify("ما فيه مسودات لهذا العميل");
    const msg = `السلام عليكم\nجهزنا لكم ${items.length} مخرجات للمراجعة:\n` + items.map((a, i) => `${i + 1}. ${a.title}\n${a.url}`).join("\n") + `\n\nردوا برقم المخرج مع (معتمد) أو ملاحظتكم`;
    navigator.clipboard.writeText(msg);
    items.forEach((a) => set(a.id, { status: "sent", at: a.at }));
    notify("نسخت رسالة المراجعة. الصقها في واتساب العميل");
  }
  const label: Record<Asset["status"], string> = { draft: "مسودة", sent: "عند العميل", approved: "معتمد", changes: "طلب تعديل" };
  return (
    <>
      <div className="head"><div><h1>المراجعة والاعتماد</h1><p>كل مخرج يمشي مسودة ثم عند العميل ثم معتمد. لا شيء ينشر بدون اعتماد</p></div>
        <div className="row wrap">
          <select className="in" style={{ width: "auto" }} value={f} onChange={(e) => setF(e.target.value)}><option value="all">كل العملاء</option>{db.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          {f !== "all" && <button className="btn gold" onClick={() => share(f)}>أرسل المسودات للعميل</button>}
        </div></div>
      {!list.length && <div className="card"><p className="muted">ما فيه مخرجات بعد. أي صورة أو فيديو يطلع من الاستوديو ينزل هنا تلقائيا</p></div>}
      <div className="grid g4">
        {list.map((a) => (
          <div className="card" key={a.id} style={{ padding: 10 }}>
            <Thumb a={a} />
            <div style={{ fontSize: 13.5, marginTop: 8 }}>{a.title}</div>
            <div className="row between" style={{ marginTop: 6 }}>
              <span className={"tag" + (a.status === "approved" ? " green" : a.status === "changes" ? " red" : a.status === "sent" ? " gold" : "")}>{label[a.status]}</span>
              <span className="dim" style={{ fontSize: 12 }}>{cname(db, a.clientId)}</span>
            </div>
            <div className="row wrap" style={{ marginTop: 8, gap: 6 }}>
              <button className="btn sm" onClick={() => set(a.id, { status: "approved" })}>معتمد</button>
              <button className="btn sm ghost" onClick={() => { const c = prompt("ملاحظة العميل"); if (c) set(a.id, { status: "changes", comment: c }); }}>تعديل</button>
              <a className="btn sm ghost" href={a.url} target="_blank" rel="noreferrer">فتح</a>
            </div>
            {a.comment && <p className="dim" style={{ fontSize: 12, marginTop: 6 }}>{a.comment}</p>}
          </div>
        ))}
      </div>
    </>
  );
}

/* ───────── Billing ───────── */
export function Billing({ db, save, notify }: P) {
  const rows = db.clients.map((c) => {
    const mine = db.assets.filter((a) => a.clientId === c.id && a.at.startsWith(month));
    const value = mine.reduce((s, a) => s + a.priceSar, 0);
    const cost = mine.reduce((s, a) => s + a.costUsd * 3.75, 0);
    return { c, n: mine.length, value, cost };
  });
  const total = rows.reduce((s, r) => s + r.value, 0), cost = rows.reduce((s, r) => s + r.cost, 0);
  return (
    <>
      <div className="head"><div><h1>الفوترة والرصيد</h1><p>اشتراك ثابت أو دفع لكل مخرج. كل مخرج مسجل باسم عميله وتكلفته</p></div></div>
      <div className="grid g4">
        <div className="card kpi"><div className="n">{sar(total)}</div><div className="l">قيمة مخرجات الشهر</div></div>
        <div className="card kpi"><div className="n">{sar(Math.round(cost))}</div><div className="l">تكلفة التوليد الفعلية</div></div>
        <div className="card kpi"><div className="n">{total ? Math.round((1 - cost / total) * 100) : 0}%</div><div className="l">هامش المخرجات</div></div>
        <div className="card kpi"><div className="n">{sar(db.clients.reduce((s, c) => s + c.retainer, 0))}</div><div className="l">اشتراكات الوكالة الشهرية</div></div>
      </div>
      <div className="card" style={{ marginTop: 14, overflowX: "auto" }}>
        <table className="t">
          <thead><tr><th>العميل</th><th>الطريقة</th><th>مخرجات الشهر</th><th>القيمة</th><th>الرصيد المسبق</th><th></th></tr></thead>
          <tbody>{rows.map(({ c, n, value }) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.plan === "payg" ? "لكل مخرج" : c.plan === "studio" ? "باقة استوديو" : "باقة وكالة"}</td>
              <td>{n}</td><td>{sar(value)}</td>
              <td>{c.plan === "payg" ? "—" : sar(c.credits)}</td>
              <td><button className="btn sm" onClick={() => { save((d) => { const x = d.clients.find((k) => k.id === c.id)!; x.credits += 500; }); notify("أضيف رصيد 500 ريال"); }}>شحن 500</button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>قائمة الأسعار المقترحة لكل مخرج</h3>
        <table className="t" style={{ marginTop: 8 }}>
          <tbody>
            <tr><td>صورة إعلان 2K</td><td>{sar(PRICE.still2k)}</td></tr>
            <tr><td>صورة إعلان 4K</td><td>{sar(PRICE.still4k)}</td></tr>
            <tr><td>فيديو سريع 8 ثوان 1080p مع صوت</td><td>{sar(PRICE.videoDraft)}</td></tr>
            <tr><td>فيديو حركة منتج 10 ثوان</td><td>{sar(PRICE.videoMotion)}</td></tr>
            <tr><td>فيديو سينمائي 4K 8 ثوان مع صوت</td><td>{sar(PRICE.videoCinema)}</td></tr>
            <tr><td>بطاقة إعلان بالنص العربي</td><td>مجانا مع أي صورة</td></tr>
          </tbody>
        </table>
        <p className="dim" style={{ fontSize: 13, marginTop: 8 }}>أسعار مقترحة للاعتماد. الفاتورة الضريبية والدفع الإلكتروني في المرحلة الثانية</p>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>صفحات العرض المرسلة للعلامات</h3>
        <p className="muted" style={{ fontSize: 13 }}>العميل يختار اللي يعجبه ويدفع عليه فقط: صورة {RETAIL.still} · فيديو {RETAIL.video} · أربع صور {RETAIL.pack4} · حملة {RETAIL.campaign} ريال. افتح الرابط وأنت داخل النظام لتفعيل التحميل بعد الدفع</p>
        {(((db as any).proofs || []) as { id: string; url: string; brand: string; mode: string; n: number; at: string }[]).length ? (
          <table className="t" style={{ marginTop: 8 }}>
            <thead><tr><th>العلامة</th><th>النوع</th><th>المخرجات</th><th>التاريخ</th><th></th></tr></thead>
            <tbody>{((db as any).proofs as { id: string; url: string; brand: string; mode: string; n: number; at: string }[]).map((p) => (
              <tr key={p.id}><td>{p.brand}</td><td>{p.mode === "gift" ? "هدية" : "دفع على المختار"}</td><td>{p.n}</td><td>{p.at.slice(0, 10)}</td>
                <td><a className="btn sm" href={p.url} target="_blank" rel="noreferrer">افتح</a></td></tr>
            ))}</tbody>
          </table>
        ) : <p className="dim" style={{ fontSize: 13, marginTop: 8 }}>ما أنشأت صفحة عرض بعد. من الاستوديو بعد التصوير اضغط أنشئ الرابط</p>}
      </div>
    </>
  );
}
