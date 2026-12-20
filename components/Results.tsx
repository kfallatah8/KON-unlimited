"use client";
import { useMemo, useState } from "react";
import type { DB, Result } from "@/lib/store";
import { uid } from "@/lib/store";
import { agg, roas, cpl, cpo, ctr, conv, breakEven, resultsOf, inLastDays, goalProgress, winners, health, sar, num, today, thisMonth, GOAL_LABEL } from "@/lib/results";
import { SECTORS } from "@/lib/doctrine";
import type { Tab } from "./App";

type P = { db: DB; save: (fn: (d: DB) => DB | void) => void; go: (t: Tab, c?: string) => void; notify: (s: string) => void; clientId?: string };
const MECH = ["رغبة حسية", "فضول", "مكانة", "طقس يومي", "انتماء", "دليل اجتماعي", "ندرة", "قيمة وعرض"];
const CH = ["سناب", "انستقرام", "تيك توك", "إكس", "قوقل", "يوتيوب", "واتساب", "المتجر"];
const f1 = (n: number) => (n ? n.toFixed(1) : "0");

export function Ring({ p, label, sub }: { p: number; label: string; sub?: string }) {
  const v = Math.max(0, Math.min(100, p));
  return (
    <div className="ringw">
      <div className="ring" style={{ ["--p" as string]: v }}><i>{Math.round(p)}%</i></div>
      <div><div style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>{sub && <div className="dim" style={{ fontSize: 12.5 }}>{sub}</div>}</div>
    </div>
  );
}

export default function Results({ db, save, go, notify, clientId: initial }: P) {
  const [cid, setCid] = useState(initial || db.clients[0]?.id || "");
  const [range, setRange] = useState<30 | 90 | 365>(30);
  const [entry, setEntry] = useState<Partial<Result> | null>(null);
  const [report, setReport] = useState(false);
  const c = db.clients.find((x) => x.id === cid);
  const all = useMemo(() => (c ? resultsOf(db, c.id) : []), [db, c]);
  const rs = inLastDays(all, range).sort((a, b) => b.date.localeCompare(a.date));
  const a = agg(rs), be = breakEven(c), gp = c ? goalProgress(db, c) : null, h = c ? health(db, c) : null;
  const w = c ? winners(db, { clientId: c.id }) : null;
  const sw = c ? winners(db, { sector: c.sector }) : null;
  const concepts = [...new Set(db.assets.filter((x) => x.clientId === cid && x.concept).map((x) => x.concept!))];

  function commit() {
    if (!entry || !c) return;
    const e: Result = { id: uid(), clientId: c.id, date: entry.date || today(), channel: entry.channel || "سناب", concept: entry.concept || "", mechanism: entry.mechanism || "",
      spend: +(entry.spend || 0), reach: +(entry.reach || 0), clicks: +(entry.clicks || 0), leads: +(entry.leads || 0), orders: +(entry.orders || 0), revenue: +(entry.revenue || 0), assetId: entry.assetId };
    save((d) => { d.results = [e, ...(d.results || [])]; });
    setEntry(null); notify("سجلت النتيجة. الأرقام والتعلم تحدثت");
  }

  if (!c) return <div className="card"><p className="muted">أضف عميلا أولا من شاشة العملاء</p></div>;
  const gl = c.goal ? GOAL_LABEL[c.goal.kind] : null;

  return (
    <>
      <div className="head">
        <div><h1>النتائج</h1><p>اللي يدفع عليه العميل فعلا: مبيعات ورسائل وحجوزات. كل رقم هنا من نتائج مسجلة وليس تقدير</p></div>
        <div className="row wrap">
          <select className="in" style={{ width: "auto" }} value={cid} onChange={(e) => setCid(e.target.value)}>{db.clients.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          <div className="chips">{([30, 90, 365] as const).map((r) => <button key={r} className={"chip" + (range === r ? " on" : "")} onClick={() => setRange(r)}>{r === 30 ? "30 يوم" : r === 90 ? "3 شهور" : "سنة"}</button>)}</div>
        </div>
      </div>

      <div className="grid g4">
        <div className="card kpi"><div className="n">{sar(a.revenue)}</div><div className="l">مبيعات من الإعلانات</div></div>
        <div className="card kpi"><div className={"n" + (be && a.spend ? (roas(a) >= be ? " ok" : " bad") : "")}>{f1(roas(a))}</div><div className="l">كل ريال إعلان رجع {be ? `· التعادل ${f1(be)}` : ""}</div></div>
        <div className="card kpi"><div className="n">{sar(cpl(a))}</div><div className="l">تكلفة الرسالة أو العميل المحتمل</div></div>
        <div className="card kpi"><div className="n">{num(a.orders)}</div><div className="l">طلبات وحجوزات · تحويل {f1(conv(a))}%</div></div>
      </div>

      <div className="grid g3" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>هدف {c.name} هذا الشهر</h3>
          {c.goal && gp ? (
            <div style={{ marginTop: 10 }}>
              <Ring p={gp.pct} label={`${num(gp.got)} من ${num(gp.target)} ${gl!.unit}`} sub={gp.pace >= 1 ? "ماشي على المسار" : gp.pace >= 0.7 ? "قريب من المسار" : "متأخر عن المسار"} />
              <p className="dim" style={{ fontSize: 13, marginTop: 10 }}>متوسط الطلب {sar(c.goal.aov)} · هامش {c.goal.margin}% · التعادل {f1(be)}</p>
            </div>
          ) : (
            <div style={{ marginTop: 8 }}><p className="muted" style={{ fontSize: 14 }}>بدون هدف ما نقدر نثبت قيمتنا. اتفق مع العميل على رقم واحد يدفع عليه</p>
              <button className="btn sm gold" style={{ marginTop: 8 }} onClick={() => go("clients", c.id)}>حدد الهدف</button></div>
          )}
        </div>
        <div className="card">
          <h3>صحة العلاقة</h3>
          {h && <div style={{ marginTop: 10 }}><Ring p={h.score} label={`خطر الخسارة ${h.risk}`} sub={`نسبة الاعتماد ${Math.round(h.approval * 100)}%`} />
            <p className="dim" style={{ fontSize: 13, marginTop: 10 }}>تحسب من الإيقاع الشهري والاعتماد ووجود نتائج والعائد مقابل التعادل والتقدم للهدف</p></div>}
        </div>
        <div className="card">
          <h3>ما ينجح لهذا العميل</h3>
          {w?.mechanism.length ? (
            <div className="list" style={{ marginTop: 6 }}>
              <div className="li"><span>أقوى أسلوب إقناع</span><b>{w.mechanism[0].k} · {f1(w.mechanism[0].roas)}</b></div>
              <div className="li"><span>أقوى فكرة</span><b>{w.concept[0]?.k}</b></div>
              <div className="li"><span>أقوى قناة</span><b>{w.channel[0]?.k} · {sar(w.channel[0]?.cpl || 0)} للرسالة</b></div>
              <p className="dim" style={{ fontSize: 12.5, marginTop: 6 }}>الاستوديو يقرأ هذا تلقائيا ويبني فكرة تطور الفائز وفكرة اختبار جديدة</p>
            </div>
          ) : <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>سجل أول نتيجة ويبدأ النظام يتعلم</p>}
        </div>
      </div>

      <div className="row between wrap" style={{ margin: "22px 0 10px" }}>
        <h2>سجل النتائج</h2>
        <div className="row wrap">
          <button className="btn" onClick={() => setReport(true)}>تقرير الشهر للعميل</button>
          <button className="btn gold" onClick={() => setEntry({ date: today(), channel: "سناب" })}>سجل نتيجة</button>
        </div>
      </div>
      <div className="card" style={{ overflowX: "auto" }}>
        {rs.length ? (
          <table className="t nw">
            <thead><tr><th>التاريخ</th><th>القناة</th><th>الفكرة</th><th>الأسلوب</th><th>الصرف</th><th>الوصول</th><th>رسائل</th><th>طلبات</th><th>مبيعات</th><th>العائد</th></tr></thead>
            <tbody>{rs.map((r) => { const x = agg([r]); return (
              <tr key={r.id}><td>{r.date}</td><td>{r.channel}</td><td>{r.concept}</td><td>{r.mechanism}</td><td>{num(r.spend)}</td><td>{num(r.reach)}</td><td>{num(r.leads)}</td><td>{num(r.orders)}</td><td>{num(r.revenue)}</td>
                <td className={be ? (roas(x) >= be ? "okc" : "badc") : ""}>{f1(roas(x))}</td></tr>); })}</tbody>
          </table>
        ) : <p className="muted">ما فيه نتائج في هذه الفترة. انسخ الأرقام من مدير الإعلانات في سناب أو ميتا أو تيك توك ومن المتجر</p>}
      </div>

      {w && w.mechanism.length > 1 && (
        <div className="grid g2" style={{ marginTop: 14 }}>
          <div className="card"><h3>أساليب الإقناع مرتبة بالعائد</h3>
            <div className="list" style={{ marginTop: 6 }}>{w.mechanism.map((m) => (
              <div key={m.k} className="li" style={{ display: "grid", gap: 4 }}>
                <div className="row between"><span>{m.k}</span><span className="dim">{f1(m.roas)} · {sar(m.cpl)} للرسالة</span></div>
                <div className="bar"><i style={{ width: `${Math.min(100, (m.roas / (w.mechanism[0].roas || 1)) * 100)}%`, background: be && m.roas < be ? "var(--red)" : undefined }} /></div>
              </div>))}</div>
          </div>
          <div className="card"><h3>في قطاع {SECTORS[c.sector as keyof typeof SECTORS] || c.sector} عندك</h3>
            <p className="muted" style={{ fontSize: 13 }}>تعلم من كل عملاء الوكالة في نفس القطاع بدون كشف أرقام عميل لعميل</p>
            <div className="list" style={{ marginTop: 6 }}>{sw!.mechanism.slice(0, 4).map((m) => <div key={m.k} className="li"><span>{m.k}</span><span className="dim">عائد {f1(m.roas)}</span></div>)}</div>
          </div>
        </div>
      )}

      {entry && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && setEntry(null)}>
          <div className="box" style={{ width: "min(620px,100%)" }}>
            <h2 style={{ marginBottom: 4 }}>سجل نتيجة لـ {c.name}</h2>
            <p className="dim" style={{ fontSize: 13, marginBottom: 12 }}>من مدير الإعلانات ومن المتجر أو واتساب الأعمال. دقيقة واحدة لكل إعلان أسبوعيا</p>
            <div className="grid" style={{ gap: 12 }}>
              <div className="grid g3">
                <div className="field"><label>التاريخ</label><input className="in" type="date" value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} /></div>
                <div className="field"><label>القناة</label><select className="in" value={entry.channel} onChange={(e) => setEntry({ ...entry, channel: e.target.value })}>{CH.map((x) => <option key={x}>{x}</option>)}</select></div>
                <div className="field"><label>أسلوب الإقناع</label><select className="in" value={entry.mechanism || ""} onChange={(e) => setEntry({ ...entry, mechanism: e.target.value })}><option value="">اختر</option>{MECH.map((x) => <option key={x}>{x}</option>)}</select></div>
              </div>
              <div className="field"><label>الفكرة</label><input className="in" list="concepts" value={entry.concept || ""} onChange={(e) => setEntry({ ...entry, concept: e.target.value })} placeholder="اسم الفكرة من الاستوديو" /><datalist id="concepts">{concepts.map((x) => <option key={x} value={x} />)}</datalist></div>
              <div className="grid g3">
                {([["spend", "الصرف الإعلاني ريال"], ["reach", "الوصول"], ["clicks", "النقرات"], ["leads", "رسائل واستفسارات"], ["orders", "طلبات أو حجوزات"], ["revenue", "المبيعات ريال"]] as const).map(([k, l]) => (
                  <div key={k} className="field"><label>{l}</label><input className="in" type="number" inputMode="numeric" value={(entry as any)[k] ?? ""} onChange={(e) => setEntry({ ...entry, [k]: e.target.value })} /></div>
                ))}
              </div>
              <div className="row"><button className="btn gold" onClick={commit}>حفظ</button><button className="btn ghost" onClick={() => setEntry(null)}>إلغاء</button></div>
            </div>
          </div>
        </div>
      )}

      {report && <Report db={db} clientId={c.id} onClose={() => setReport(false)} />}
    </>
  );
}

/* ───────── monthly client report: prints cleanly, KON can reuse it (anonymised) as proof ───────── */
export function Report({ db, clientId, onClose }: { db: DB; clientId: string; onClose: () => void }) {
  const c = db.clients.find((x) => x.id === clientId)!;
  const m = thisMonth();
  const rs = resultsOf(db, c.id).filter((r) => r.date.startsWith(m));
  const prevM = (() => { const d = new Date(m + "-01"); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 7); })();
  const prev = agg(resultsOf(db, c.id).filter((r) => r.date.startsWith(prevM)));
  const a = agg(rs), be = breakEven(c), gp = goalProgress(db, c), w = winners(db, { clientId: c.id });
  const outs = db.assets.filter((x) => x.clientId === c.id && x.at.startsWith(m));
  const delta = (x: number, y: number) => (y ? `${x >= y ? "+" : ""}${Math.round(((x - y) / y) * 100)}%` : "");
  const monthName = new Date(m + "-15").toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { month: "long", year: "numeric", timeZone: "Asia/Riyadh" });
  const next = [
    w.concept[0] ? `نطور الفكرة الفائزة «${w.concept[0].k}» بنسختين جديدتين قبل ما تتعب` : "نختبر فكرتين مختلفتين ونقيس أيها يبيع",
    be && a.spend && roas(a) >= be * 1.6 ? "نرفع الميزانية 30% على الفائز لأن العائد أعلى من التعادل بوضوح" : be && a.spend && roas(a) < be ? "نوقف الأضعف ونحول ميزانيته للفائز حتى نرجع فوق التعادل" : "نثبت الميزانية ونكمل القياس الأسبوعي",
    w.channel[0] ? `نركز على ${w.channel[0].k} لأنها الأقل تكلفة للرسالة` : "نحدد القناة الأقل تكلفة للرسالة",
  ];
  return (
    <div className="modal report-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="box report">
        <div className="row between noprint" style={{ marginBottom: 12 }}>
          <span className="dim" style={{ fontSize: 13 }}>اطبعه أو احفظه PDF من زر الطباعة</span>
          <div className="row"><button className="btn gold sm" onClick={() => window.print()}>طباعة أو PDF</button><button className="btn sm ghost" onClick={onClose}>إغلاق</button></div>
        </div>
        <header className="rh"><div><div className="dim" style={{ fontSize: 12 }}>تقرير النتائج الشهري</div><h1>{c.name}</h1><div className="muted">{monthName}</div></div><div className="rmark">{db.agency}</div></header>
        <section className="rk">
          <div><b>{sar(a.revenue)}</b><span>مبيعات من الإعلانات {delta(a.revenue, prev.revenue)}</span></div>
          <div><b>{f1(roas(a))}</b><span>كل ريال إعلان رجع{be ? ` · التعادل ${f1(be)}` : ""}</span></div>
          <div><b>{num(a.leads)}</b><span>رسائل واستفسارات {delta(a.leads, prev.leads)}</span></div>
          <div><b>{num(a.orders)}</b><span>طلبات وحجوزات {delta(a.orders, prev.orders)}</span></div>
        </section>
        {c.goal && gp && <p className="rgoal">الهدف المتفق عليه {num(gp.target)} {GOAL_LABEL[c.goal.kind].unit} · المحقق {num(gp.got)} ({Math.round(gp.pct)}%)</p>}
        <h3>ما صنعناه هذا الشهر</h3>
        <p className="muted">{outs.length} مخرج: {outs.filter((x) => x.kind === "still").length} صور و{outs.filter((x) => x.kind === "video").length} فيديو{outs.filter((x) => x.status === "approved").length ? ` · ${outs.filter((x) => x.status === "approved").length} معتمد` : ""}</p>
        <div className="rthumbs">{outs.filter((x) => x.kind !== "video").slice(0, 6).map((x) => <img key={x.id} src={x.url} alt="" />)}</div>
        <h3>ما تعلمناه</h3>
        <ul>
          {w.mechanism[0] && <li>أسلوب «{w.mechanism[0].k}» هو الأعلى عائدا ({f1(w.mechanism[0].roas)})</li>}
          {w.channel[0] && <li>{w.channel[0].k} أقل تكلفة للرسالة ({sar(w.channel[0].cpl)})</li>}
          {a.reach > 0 && <li>وصلنا {num(a.reach)} شخص بنسبة نقر {f1(ctr(a))}% وتكلفة الطلب {sar(cpo(a))}</li>}
          {!rs.length && <li>لم تسجل نتائج هذا الشهر بعد</li>}
        </ul>
        <h3>خطة الشهر القادم</h3>
        <ol>{next.map((x) => <li key={x}>{x}</li>)}</ol>
        <footer className="rf dim">الأرقام من مديري الإعلانات والمتجر كما سجلها فريق الحساب · أعد بواسطة مرسم كُن</footer>
      </div>
    </div>
  );
}
