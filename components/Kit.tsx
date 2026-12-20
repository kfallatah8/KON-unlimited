"use client";
import { useState } from "react";
import type { DB } from "@/lib/store";
import { RETAIL, PRICE } from "@/lib/store";
import { nextSeasons, daysTo, PLAYBOOKS, SAUDI_AD_RULES, sar, num, type Season } from "@/lib/results";
import { SECTORS } from "@/lib/doctrine";
import type { Tab } from "./App";

type P = { db: DB; save: (fn: (d: DB) => DB | void) => void; go: (t: Tab, c?: string) => void; notify: (s: string) => void };

function ics(s: Season) {
  const d = s.date.replace(/-/g, "");
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KON//Marsam//AR", "BEGIN:VEVENT", `UID:${s.id}-${d}@kon-marsam`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${s.name}`, `DESCRIPTION:${s.angle}`, "BEGIN:VALARM", `TRIGGER:-P${s.lead}D`, "ACTION:DISPLAY", `DESCRIPTION:ابدأ إنتاج حملة ${s.name}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" })); a.download = `${s.id}.ics`; a.click();
}

export default function Kit({ db, go }: P) {
  const [sector, setSector] = useState<string>(db.clients[0]?.sector || "perfume");
  const pb = PLAYBOOKS[sector] || PLAYBOOKS.other;
  const seasons = nextSeasons(400);
  // break-even and budget planner
  const [aov, setAov] = useState(420), [margin, setMargin] = useState(60), [target, setTarget] = useState(100000), [convR, setConv] = useState(20), [cplIn, setCpl] = useState(25);
  const be = margin ? 100 / margin : 0;
  const orders = aov ? target / aov : 0, leads = convR ? orders / (convR / 100) : 0, budget = leads * cplIn;
  const maxCpl = aov * (margin / 100) * (convR / 100);
  const roasPlan = budget ? target / budget : 0;
  // quote builder
  const [q, setQ] = useState({ stills: 12, videos: 3, v4k: 1, reels: 4, mgmt: 3500 });
  const prod = q.stills * RETAIL.still + q.videos * RETAIL.video + q.v4k * RETAIL.video4k;
  const cost = (q.stills * 0.52 * 1.6) + (q.videos * 4.5 * 1.6) + (q.v4k * 18 * 1.6);
  const total = prod + q.mgmt + q.reels * 250;

  return (
    <>
      <div className="head"><div><h1>المعرفة والأدوات</h1><p>مواسم السوق السعودي وما ينجح لكل قطاع وحاسبات تخلي كل قرار مبني على رقم</p></div></div>

      <div className="card">
        <div className="row between wrap"><h3>تقويم المواسم</h3><span className="dim" style={{ fontSize: 12.5 }}>التواريخ الهجرية تقديرية حسب أم القرى وتتأكد برؤية الهلال</span></div>
        <div className="seasons" style={{ marginTop: 10 }}>
          {seasons.map((s) => {
            const d = daysTo(s.date), startBy = d - s.lead;
            const needs = db.clients.filter((c) => s.sectors.includes("all") || s.sectors.includes(c.sector));
            return (
              <div key={s.id} className={"season" + (startBy <= 0 ? " hot" : "")}>
                <div className="row between"><b>{s.name}</b><span className="tag">{d <= 0 ? "الآن" : `بعد ${d} يوم`}</span></div>
                <div className="dim" style={{ fontSize: 12.5 }}>{s.label}{s.approx ? " · تقريبي" : ""}</div>
                <p style={{ fontSize: 13.5, margin: "6px 0" }}>{s.angle}</p>
                <div className="dim" style={{ fontSize: 12.5 }}>{startBy <= 0 ? "وقت الإنتاج بدأ" : `ابدأ الإنتاج خلال ${startBy} يوم`} · {needs.length} عميل معني</div>
                <div className="row wrap" style={{ marginTop: 8, gap: 6 }}>
                  {needs.slice(0, 2).map((c) => <button key={c.id} className="btn sm" onClick={() => go("studio", c.id)}>{c.name}</button>)}
                  <button className="btn sm ghost" onClick={() => ics(s)}>للتقويم</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <div className="row between wrap"><h3>دليل القطاع</h3>
            <select className="in" style={{ width: "auto" }} value={sector} onChange={(e) => setSector(e.target.value)}>{Object.entries(SECTORS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <p style={{ marginTop: 10 }}><span className="dim">قس هذا: </span>{pb.measure}</p>
          <p className="dim" style={{ marginTop: 10, fontSize: 13 }}>صيغ مجربة</p>
          <div className="chips" style={{ marginTop: 4 }}>{pb.formats.map((x) => <span key={x} className="chip">{x}</span>)}</div>
          <p className="dim" style={{ marginTop: 10, fontSize: 13 }}>أخطاء تكلف</p>
          <ul style={{ paddingInlineStart: 18 }}>{pb.mistakes.map((x) => <li key={x} className="muted" style={{ fontSize: 14 }}>{x}</li>)}</ul>
          {!!pb.rules.length && <><p className="dim" style={{ marginTop: 10, fontSize: 13 }}>اشتراطات</p><ul style={{ paddingInlineStart: 18 }}>{pb.rules.map((x) => <li key={x} className="muted" style={{ fontSize: 14 }}>{x}</li>)}</ul></>}
        </div>
        <div className="card">
          <h3>قواعد الإعلان في السعودية</h3>
          <ul style={{ paddingInlineStart: 18, marginTop: 8 }}>{SAUDI_AD_RULES.map((x) => <li key={x} className="muted" style={{ fontSize: 14, marginBottom: 4 }}>{x}</li>)}</ul>
          <p className="dim" style={{ fontSize: 12.5, marginTop: 8 }}>ملخص إرشادي وليس استشارة نظامية. تأكد من آخر نسخة عند الجهة قبل حملة كبيرة</p>
        </div>
      </div>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>حاسبة التعادل والميزانية</h3>
          <p className="muted" style={{ fontSize: 13 }}>قبل أي حملة: كم لازم يرجع كل ريال وكم ميزانية نحتاج للهدف</p>
          <div className="grid g3" style={{ marginTop: 10 }}>
            {([["متوسط الطلب ريال", aov, setAov], ["الهامش %", margin, setMargin], ["هدف المبيعات ريال", target, setTarget], ["تحويل الرسالة لطلب %", convR, setConv], ["تكلفة الرسالة المتوقعة", cplIn, setCpl]] as const).map(([l, v, set]) => (
              <div key={l} className="field"><label>{l}</label><input className="in" type="number" inputMode="numeric" value={v} onChange={(e) => (set as (n: number) => void)(+e.target.value)} /></div>
            ))}
          </div>
          <div className="list" style={{ marginTop: 10 }}>
            <div className="li"><span>العائد اللي يغطي التكلفة فقط</span><b>{be.toFixed(1)}</b></div>
            <div className="li"><span>أعلى تكلفة رسالة مقبولة</span><b>{sar(maxCpl)}</b></div>
            <div className="li"><span>الطلبات والرسائل المطلوبة</span><b>{num(orders)} طلب · {num(leads)} رسالة</b></div>
            <div className="li"><span>الميزانية الإعلانية المطلوبة</span><b>{sar(budget)}</b></div>
            <div className="li"><span>العائد المتوقع للخطة</span><b className={roasPlan >= be ? "okc" : "badc"}>{roasPlan.toFixed(1)}</b></div>
          </div>
          {cplIn > maxCpl && <p className="err" style={{ fontSize: 13 }}>تكلفة الرسالة المتوقعة أعلى من المقبول. ارفع التحويل بعرض أوضح أو ارفع متوسط الطلب بباقة</p>}
        </div>
        <div className="card">
          <h3>حاسبة عرض السعر للعميل</h3>
          <p className="muted" style={{ fontSize: 13 }}>باقة شهرية مبنية على المخرجات وإدارة الحساب. الأسعار مقترحة</p>
          <div className="grid g3" style={{ marginTop: 10 }}>
            {([["صور إعلان", "stills"], ["فيديو قصير", "videos"], ["فيديو 4K", "v4k"], ["ريلز بصانع محتوى", "reels"], ["إدارة الحساب والإعلانات", "mgmt"]] as const).map(([l, k]) => (
              <div key={k} className="field"><label>{l}</label><input className="in" type="number" inputMode="numeric" value={q[k]} onChange={(e) => setQ({ ...q, [k]: +e.target.value })} /></div>
            ))}
          </div>
          <div className="list" style={{ marginTop: 10 }}>
            <div className="li"><span>المخرجات</span><b>{sar(prod)}</b></div>
            <div className="li"><span>الإجمالي الشهري للعميل</span><b>{sar(total)}</b></div>
            <div className="li"><span>تكلفة التوليد الفعلية تقريبا</span><b>{sar(cost)}</b></div>
          </div>
          <p className="dim" style={{ fontSize: 12.5, marginTop: 8 }}>سعر الوكالة الداخلي من مرسم: صورة {PRICE.still2k} · فيديو {PRICE.videoDraft} · 4K {PRICE.videoCinema} ريال</p>
        </div>
      </div>
    </>
  );
}
