/* «مرسم كُن» results engine: what the agency achieved for each client, what is leaking, what to do next.
   Pure functions over the agency DB, so the same rules run in the dashboard, the report and (phase 2) the server. */
import type { DB, Client, Result } from "./store";

export const TZ = "Asia/Riyadh";
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });
export const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
export const daysTo = (iso: string) => Math.ceil((new Date(iso + "T00:00:00+03:00").getTime() - Date.now()) / 864e5);
export const thisMonth = () => today().slice(0, 7);
export const sar = (n: number) => Math.round(n).toLocaleString("ar-SA-u-nu-latn") + " ريال";
export const num = (n: number) => Math.round(n).toLocaleString("ar-SA-u-nu-latn");

export const GOAL_LABEL: Record<NonNullable<Client["goal"]>["kind"], { label: string; unit: string }> = {
  sales: { label: "مبيعات", unit: "ريال مبيعات" },
  leads: { label: "عملاء محتملون", unit: "رسالة واستفسار" },
  bookings: { label: "حجوزات وزيارات", unit: "حجز" },
  awareness: { label: "وصول", unit: "وصول" },
};

export type Agg = { spend: number; reach: number; clicks: number; leads: number; orders: number; revenue: number; n: number };
export function agg(rs: Result[]): Agg {
  return rs.reduce((a, r) => ({ spend: a.spend + r.spend, reach: a.reach + r.reach, clicks: a.clicks + r.clicks, leads: a.leads + r.leads, orders: a.orders + r.orders, revenue: a.revenue + r.revenue, n: a.n + 1 }),
    { spend: 0, reach: 0, clicks: 0, leads: 0, orders: 0, revenue: 0, n: 0 });
}
export const roas = (a: Agg) => (a.spend ? a.revenue / a.spend : 0);
export const cpl = (a: Agg) => (a.leads ? a.spend / a.leads : 0);
export const cpo = (a: Agg) => (a.orders ? a.spend / a.orders : 0);
export const ctr = (a: Agg) => (a.reach ? (a.clicks / a.reach) * 100 : 0);
export const conv = (a: Agg) => (a.leads ? (a.orders / a.leads) * 100 : 0);
/** Revenue per riyal of ad spend that only just pays back product cost: 1 / gross margin. */
export const breakEven = (c?: Client) => (c?.goal?.margin ? 100 / c.goal.margin : 0);

export const inLastDays = (rs: Result[], d: number) => rs.filter((r) => daysSince(r.date) < d);
export const resultsOf = (db: DB, clientId: string) => (db.results || []).filter((r) => r.clientId === clientId);

/** Progress on the client's own goal this month, from logged results only (never typed by hand). */
export function goalProgress(db: DB, c: Client) {
  if (!c.goal) return null;
  const a = agg(resultsOf(db, c.id).filter((r) => r.date.startsWith(thisMonth())));
  const got = c.goal.kind === "sales" ? a.revenue : c.goal.kind === "leads" ? a.leads : c.goal.kind === "bookings" ? a.orders : a.reach;
  const day = Number(today().slice(8, 10)), dim = new Date(Number(today().slice(0, 4)), Number(today().slice(5, 7)), 0).getDate();
  const pace = c.goal.target ? (got / c.goal.target) / (day / dim) : 0; // 1 = on track
  return { got, target: c.goal.target, pct: c.goal.target ? (got / c.goal.target) * 100 : 0, pace };
}

/** What wins for this client and sector: grouped by persuasion mechanism and by concept. */
export function winners(db: DB, opts: { clientId?: string; sector?: string }) {
  let rs = db.results || [];
  if (opts.clientId) rs = rs.filter((r) => r.clientId === opts.clientId);
  else if (opts.sector) { const ids = new Set(db.clients.filter((c) => c.sector === opts.sector).map((c) => c.id)); rs = rs.filter((r) => ids.has(r.clientId)); }
  const by = (key: "mechanism" | "concept" | "channel") => {
    const m = new Map<string, Result[]>();
    rs.forEach((r) => { const k = r[key] || "غير محدد"; m.set(k, [...(m.get(k) || []), r]); });
    return [...m.entries()].map(([k, list]) => { const a = agg(list); return { k, a, roas: roas(a), cpl: cpl(a), cpo: cpo(a) }; })
      .sort((x, y) => (y.roas - x.roas) || (x.cpl - y.cpl));
  };
  return { mechanism: by("mechanism"), concept: by("concept"), channel: by("channel") };
}

/** One line the studio's creative director reads before building concepts for this client. */
export function learningNote(db: DB, clientId?: string) {
  if (!clientId) return "";
  const c = db.clients.find((x) => x.id === clientId);
  const w = winners(db, { clientId });
  if (!w.mechanism.length) return "";
  const best = w.mechanism[0], worst = w.mechanism[w.mechanism.length - 1];
  const be = breakEven(c);
  return `PAST RESULTS FOR THIS CLIENT (measured, use them): best persuasion mechanism so far "${best.k}" with ROAS ${best.roas.toFixed(1)}${be ? ` (break-even ${be.toFixed(1)})` : ""} and cost per lead ${Math.round(best.cpl)} SAR; best concept "${w.concept[0]?.k}"; best channel "${w.channel[0]?.k}".` +
    (w.mechanism.length > 1 ? ` Weakest mechanism "${worst.k}" ROAS ${worst.roas.toFixed(1)}: avoid repeating it as is.` : "") +
    ` Make one of the 3 concepts a fresh evolution of the winner, and at least one a genuinely new test.`;
}

/* ───────── client health ───────── */
export function health(db: DB, c: Client) {
  const mine = db.assets.filter((a) => a.clientId === c.id);
  const month = mine.filter((a) => a.at.startsWith(thisMonth()));
  const decided = mine.filter((a) => a.status === "approved" || a.status === "changes");
  const approval = decided.length ? mine.filter((a) => a.status === "approved").length / decided.length : 0.7;
  const rs = inLastDays(resultsOf(db, c.id), 30), a = agg(rs), be = breakEven(c);
  const gp = goalProgress(db, c);
  let s = 0;
  s += month.length ? 25 : mine.length ? 10 : 0; // delivery
  s += 20 * approval; // quality as the client sees it
  s += rs.length ? 15 : 0; // results are measured
  s += !a.spend ? 8 : be ? Math.min(25, (roas(a) / be) * 12.5) : 12; // money back vs break-even
  s += gp ? Math.min(15, gp.pace * 15) : 5; // pace to goal
  const score = Math.round(Math.min(100, s));
  return { score, risk: score < 45 ? "عالي" : score < 70 ? "متوسط" : "منخفض", roas: roas(a), be, approval };
}

/* ───────── gap radar ───────── */
export type Gap = { key: string; sev: 1 | 2 | 3; who: "owner" | "am" | "creative"; t: string; why: string; money: number; fix: string; go: string; msg?: string };
const ROLE_AR = { owner: "المالك", am: "مدير الحساب", creative: "الإبداع" } as const;
export const roleAr = (r: Gap["who"]) => ROLE_AR[r];

export function gaps(db: DB, snooze: Record<string, number> = {}): Gap[] {
  const G: Gap[] = []; const add = (g: Gap) => { if (!(snooze[g.key] > Date.now())) G.push(g); };
  const name = (id?: string) => db.clients.find((c) => c.id === id)?.name || "";
  db.projects.forEach((p) => {
    const d = daysTo(p.due);
    if (d <= 3 && !["approved", "live"].includes(p.stage)) add({ key: "due:" + p.id, sev: d <= 1 ? 3 : 2, who: "am", t: `${p.title} يسلم خلال ${Math.max(d, 0)} يوم ولسا ما اعتمد`, why: "التأخير أول سبب لعدم التجديد حتى لو الشغل ممتاز", money: db.clients.find((c) => c.id === p.clientId)?.retainer || 0, fix: "افتح الاستوديو", go: "studio:" + p.clientId });
  });
  db.assets.filter((a) => a.status === "sent" && daysSince(a.at) >= 2).forEach((a) => add({ key: "sent:" + a.id, sev: 2, who: "am", t: `${a.title} عند ${name(a.clientId)} من ${daysSince(a.at)} أيام بدون رد`, why: "كل يوم انتظار يؤخر النشر ويضيع موسم أو عرض", money: a.priceSar, fix: "رسالة تذكير", go: "review", msg: `هلا ${name(a.clientId)} جهزنا ${a.title} وننتظر رأيكم عشان ننشره في وقته` }));
  db.assets.filter((a) => a.status === "changes").forEach((a) => add({ key: "chg:" + a.id, sev: 2, who: "creative", t: `تعديل مطلوب على ${a.title}`, why: a.comment ? `ملاحظة العميل: ${a.comment}` : "تعديل مفتوح يعني مخرج ما يحسب", money: a.priceSar, fix: "عدل في الاستوديو", go: "studio:" + a.clientId }));
  // results gaps: published work with nothing measured is invisible value
  db.assets.filter((a) => a.status === "approved" && daysSince(a.at) >= 7 && !(db.results || []).some((r) => r.assetId === a.id || (r.clientId === a.clientId && r.date >= a.at.slice(0, 10))))
    .forEach((a) => add({ key: "nores:" + a.id, sev: 2, who: "am", t: `${a.title} معتمد من ${daysSince(a.at)} يوم وما سجلنا نتيجته`, why: "اللي ما ينقاس ما ينحسب عند التجديد ونخسر الدليل", money: 0, fix: "سجل النتيجة", go: "results:" + a.clientId }));
  db.clients.forEach((c) => {
    const rs = inLastDays(resultsOf(db, c.id), 30), a = agg(rs), be = breakEven(c);
    if (!c.goal) add({ key: "goal:" + c.id, sev: 2, who: "owner", t: `${c.name} بدون هدف شهري متفق عليه`, why: "بدون هدف ما نقدر نثبت قيمتنا والعميل يقيسنا بعدد البوستات", money: c.retainer, fix: "حدد الهدف", go: "clients:" + c.id });
    if (a.spend > 0 && be && roas(a) < be) add({ key: "be:" + c.id, sev: 3, who: "owner", t: `إعلانات ${c.name} تحت نقطة التعادل`, why: `كل ريال إعلان رجع ${roas(a).toFixed(1)} والتعادل ${be.toFixed(1)} يعني العميل يخسر وسيوقف`, money: Math.round(a.spend - a.revenue / be), fix: "شوف الفائز وأعد التوجيه", go: "results:" + c.id });
    const gp = goalProgress(db, c);
    if (gp && gp.pace < 0.7 && Number(today().slice(8, 10)) >= 8) add({ key: "pace:" + c.id, sev: 2, who: "am", t: `${c.name} متأخر عن هدفه ${Math.round(gp.pct)}% من الشهر`, why: "التعديل في منتصف الشهر أرخص من تبرير النتيجة في آخره", money: 0, fix: "خطة تعويض", go: "results:" + c.id });
    if (!db.assets.some((x) => x.clientId === c.id && x.at.startsWith(thisMonth())) && Number(today().slice(8, 10)) >= 5) add({ key: "idle:" + c.id, sev: 2, who: "am", t: `${c.name} ما استلم أي محتوى هذا الشهر`, why: "العميل الصامت يقرر عدم التجديد قبل ما يقول", money: c.retainer, fix: "إعلان لهذا العميل", go: "studio:" + c.id });
    if (c.plan !== "payg" && c.credits < 100) add({ key: "cred:" + c.id, sev: 1, who: "owner", t: `رصيد ${c.name} قارب ينتهي`, why: "توقف الإنتاج بسبب الرصيد يكسر الإيقاع", money: 0, fix: "الفوترة", go: "billing" });
    const h = health(db, c);
    if (h.score < 45) add({ key: "health:" + c.id, sev: 3, who: "owner", t: `${c.name} في خطر خسارة (${h.score}%)`, why: "اجتمع التأخير وضعف النتيجة أو غيابها. مكالمة من المالك هذا الأسبوع", money: c.retainer * 3, fix: "افتح ملف النتائج", go: "results:" + c.id });
  });
  db.team.filter((m) => m.load > 85).forEach((m) => add({ key: "load:" + m.id, sev: 1, who: "owner", t: `${m.name} محملة ${m.load}%`, why: "الحمل الزائد أول ما يظهر في الجودة والمواعيد", money: 0, fix: "المشاريع", go: "projects" }));
  return G.sort((a, b) => b.sev - a.sev || b.money - a.money);
}
export const agencyHealth = (G: Gap[]) => Math.max(0, 100 - G.reduce((s, g) => s + (g.sev === 3 ? 9 : g.sev === 2 ? 4 : 1), 0));

/* ───────── missed opportunities: revenue from clients you already have ───────── */
export type Opp = { key: string; t: string; d: string; value: number; msg: string; go: string };
export function opportunities(db: DB, snooze: Record<string, number> = {}): Opp[] {
  const O: Opp[] = []; const add = (o: Opp) => { if (!(snooze[o.key] > Date.now())) O.push(o); };
  db.clients.forEach((c) => {
    const rs = inLastDays(resultsOf(db, c.id), 30), a = agg(rs), be = breakEven(c);
    const w = winners(db, { clientId: c.id });
    if (be && a.spend && roas(a) >= be * 1.6) add({ key: "scale:" + c.id, t: `${c.name} جاهز لرفع الميزانية`, d: `العائد ${roas(a).toFixed(1)} أعلى من التعادل ${be.toFixed(1)} بوضوح. زيادة 30% على الفكرة الفائزة «${w.concept[0]?.k}»`, value: Math.round(a.spend * 0.3 * 0.15), msg: `هلا ${c.name} آخر 30 يوم كل ريال إعلان رجع ${roas(a).toFixed(1)} ريال. نقترح نرفع الميزانية 30% على «${w.concept[0]?.k}» ونكمل نقيس أسبوعيا`, go: "results:" + c.id });
    if (w.concept[0] && !db.assets.some((x) => x.clientId === c.id && x.concept === w.concept[0].k && daysSince(x.at) < 14) && w.concept[0].a.n >= 2)
      add({ key: "reuse:" + c.id, t: `الفكرة الفائزة «${w.concept[0].k}» ما انتجنا منها جديد من أسبوعين`, d: "الفائز يتعب بعد 2 إلى 3 أسابيع. نسخة جديدة بنفس الآلية تحافظ على العائد", value: 0, msg: "", go: "studio:" + c.id });
    const mine = db.assets.filter((x) => x.clientId === c.id);
    if (c.plan === "payg" && mine.filter((x) => daysSince(x.at) < 30).reduce((s, x) => s + x.priceSar, 0) > 700) add({ key: "plan:" + c.id, t: `${c.name} يدفع لكل مخرج أكثر من باقة الاستوديو`, d: "تحويله لباقة يثبت الدخل ويوفر عليه", value: 990, msg: `هلا ${c.name} لاحظنا إن صرفكم على المخرجات هالشهر تعدى باقة الاستوديو. نقترح نحولكم عليها وتوفرون وتضمنون الإيقاع الشهري`, go: "billing" });
    const s = nextSeasons(45).find((x) => x.id !== "pay" && (x.sectors.includes(c.sector) || x.sectors.includes("all")));
    if (s && !db.projects.some((p) => p.clientId === c.id && p.title.includes(s.name))) add({ key: "season:" + c.id + s.id, t: `${s.name} بعد ${daysTo(s.date)} يوم و${c.name} بدون حملة`, d: s.angle, value: Math.round(c.retainer * 0.35), msg: `هلا ${c.name} ${s.name} يبدأ ${s.label}. جهزنا فكرة: ${s.angle}. نبدأ الإنتاج هالأسبوع عشان نلحق الحجز الإعلاني`, go: "studio:" + c.id });
    if (!c.goal && mine.length) add({ key: "report:" + c.id, t: `أرسل لـ ${c.name} تقرير النتائج`, d: "التقرير الشهري أقوى حجة للتجديد وزيادة الاشتراك", value: 0, msg: "", go: "results:" + c.id });
  });
  return O;
}

/* ───────── Saudi marketing calendar (Islamic dates are Umm al-Qura estimates; confirm by moon sighting) ───────── */
export type Season = { id: string; name: string; date: string; end?: string; approx?: boolean; label: string; sectors: string[]; angle: string; lead: number };
const SEASONS: Season[] = [
  { id: "pay", name: "يوم الرواتب", date: "", label: "يوم 27 من كل شهر", sectors: ["all"], angle: "عرض أو إطلاق صغير يوم 27 و28 لما ترتفع القوة الشرائية", lead: 5 },
  { id: "found27", name: "يوم التأسيس", date: "2027-02-22", label: "22 فبراير", sectors: ["all"], angle: "الأصالة والجذور بدون كليشيهات: خامات وأزياء وقهوة سعودية بذوق", lead: 25 },
  { id: "ram27", name: "رمضان", date: "2027-02-08", end: "2027-03-09", approx: true, label: "تقريبا 8 فبراير", sectors: ["all"], angle: "الحجز الإعلاني يبدأ قبل رمضان بثلاث أسابيع. المحتوى بعد الإفطار وقبل السحور والعطور والحلويات والمقاهي في الذروة", lead: 30 },
  { id: "eidf27", name: "عيد الفطر", date: "2027-03-09", approx: true, label: "تقريبا 9 مارس", sectors: ["perfume", "fashion", "jewelry", "beauty", "restaurant", "cafe", "food"], angle: "هدايا العيد وإطلالة العيد. آخر عشر أيام رمضان هي ذروة الشراء", lead: 21 },
  { id: "mom27", name: "يوم الأم", date: "2027-03-21", label: "21 مارس", sectors: ["perfume", "jewelry", "beauty", "fashion"], angle: "هدية تعبر بدون كلام. العطر والمجوهرات في المقدمة", lead: 14 },
  { id: "eida27", name: "عيد الأضحى", date: "2027-05-16", approx: true, label: "تقريبا 16 مايو", sectors: ["perfume", "fashion", "jewelry", "restaurant", "food"], angle: "لمة العائلة والضيافة والإطلالة", lead: 21 },
  { id: "summer27", name: "موسم الصيف والإجازة", date: "2027-06-20", label: "من أواخر يونيو", sectors: ["cafe", "restaurant", "fashion", "beauty", "tech"], angle: "السفر والطلعات والمشروبات الباردة والعناية بالشمس", lead: 21 },
  { id: "school27", name: "العودة للمدارس", date: "2027-08-22", approx: true, label: "أواخر أغسطس", sectors: ["tech", "fashion", "food", "home"], angle: "تجهيز البيت والأطفال والروتين الجديد", lead: 21 },
  { id: "nd27", name: "اليوم الوطني", date: "2027-09-23", label: "23 سبتمبر", sectors: ["all"], angle: "فخر هادئ وحقيقي. أخضر بذوق وتجنب الشعارات الجاهزة", lead: 25 },
  { id: "riyadh27", name: "موسم الرياض والشتاء", date: "2027-10-15", approx: true, label: "من منتصف أكتوبر", sectors: ["cafe", "restaurant", "perfume", "fashion"], angle: "الطلعات والبر والمشروبات الحارة والعطور الثقيلة", lead: 21 },
  { id: "wf27", name: "الجمعة البيضاء", date: "2027-11-26", label: "أواخر نوفمبر", sectors: ["all"], angle: "عرض واضح لمدة محددة. القيمة قبل الخصم", lead: 21 },
  { id: "wed27", name: "موسم الأعراس والشبكة", date: "2027-06-01", approx: true, label: "بعد العيد وفي الإجازة", sectors: ["jewelry", "perfume", "beauty", "fashion"], angle: "الشبكة وإطلالة العروس وهدايا المعرس", lead: 30 },
];
export function nextSeasons(withinDays = 400) {
  const t = today();
  const pay = (() => { const d = new Date(); let y = d.getFullYear(), m = d.getMonth() + 1; if (Number(t.slice(8, 10)) > 27) { m++; if (m > 12) { m = 1; y++; } } return `${y}-${String(m).padStart(2, "0")}-27`; })();
  return SEASONS.map((s) => (s.id === "pay" ? { ...s, date: pay } : s))
    .filter((s) => (s.end || s.date) >= t && daysTo(s.date) <= withinDays)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/* ───────── sector playbooks: what to make, what to measure, what to avoid ───────── */
export const PLAYBOOKS: Record<string, { measure: string; formats: string[]; mistakes: string[]; rules: string[] }> = {
  perfume: { measure: "طلبات المتجر والعينات المطلوبة ورسائل السؤال عن الثبات", formats: ["تشويق 3 أيام ثم كشف", "النوتات كمواد وحركة", "UGC قبل لا تطلع", "هدية في علبتها"], mistakes: ["وصف الرائحة بكلام عام", "ذهب لامع وزخارف مزدحمة", "نسيان طريقة التجربة: عينة أو فرع"], rules: ["لا ادعاءات ثبات أرقام بدون دليل"] },
  jewelry: { measure: "رسائل السؤال عن السعر وحجوزات زيارة المعرض والطلبات", formats: ["ماكرو للحجر والترصيع", "على العارضة بالمكان الصحيح", "علبة الهدية تنفتح", "كتالوج موحد لكل قطعة"], mistakes: ["لمعان مصطنع يخلي القطعة تبان مزيفة", "مقاس غير حقيقي على الجسم", "إخفاء العيار والوزن"], rules: ["العيار والوزن الحقيقي في الوصف", "دمغة المعادن الثمينة حسب الأنظمة"] },
  cafe: { measure: "زيارات الفرع وطلبات التطبيقات والحجوزات", formats: ["أول رشفة", "صوت التحضير ASMR", "الحارة والناس", "منيو الموسم"], mistakes: ["صور مخزون غير حقيقية للمكان", "نشر بدون موقع وساعات العمل"], rules: [] },
  restaurant: { measure: "الطلبات والحجوزات وقيمة الفاتورة", formats: ["سحب الجبن والبخار", "سفرة العائلة من فوق", "الشيف والمطبخ", "عرض الغداء"], mistakes: ["إضاءة مسطحة تقتل الشهية", "صور ما تطابق الطبق الحقيقي"], rules: ["السعرات الحرارية في المنيو حسب اشتراطات الغذاء والدواء"] },
  beauty: { measure: "الحجوزات والطلبات ونسبة العودة", formats: ["القوام قريب", "روتين حقيقي", "شرح المكون", "تجربة عميلة بموافقتها"], mistakes: ["وعود طبية", "بشرة مفلترة"], rules: ["لا ادعاءات علاجية بدون تسجيل الغذاء والدواء"] },
  fashion: { measure: "زيارات المتجر والطلبات والمقاسات المرتجعة", formats: ["حركة القماش", "تفصيل التطريز", "إطلالة كاملة", "خلف الكواليس"], mistakes: ["تجاهل الاحتشام", "ألوان مختلفة عن الحقيقة ترفع المرتجعات"], rules: [] },
  other: { measure: "النتيجة اللي يدفع عليها العميل: مبيعات أو رسائل أو حجوزات", formats: ["البطل", "التفصيل", "الاستخدام", "الدليل الاجتماعي"], mistakes: ["قياس الإعجابات بدل المبيعات"], rules: [] },
};
export const SAUDI_AD_RULES = [
  "المؤثر اللي ينشر إعلان مدفوع يحتاج رخصة موثوق من الهيئة العامة للإعلام المرئي والمسموع. تحقق قبل التعاقد",
  "الإعلان لازم يكون واضح إنه إعلان. اكتب إعلان أو شراكة مدفوعة",
  "منتجات التجميل والمكملات والأغذية لا ادعاءات علاجية أو صحية بدون تسجيل الغذاء والدواء",
  "الخصومات والعروض تخضع لنظام التخفيضات من وزارة التجارة. السعر قبل وبعد وتاريخ العرض واضحين",
  "صور الأشخاص والعملاء بموافقة مكتوبة. نظام حماية البيانات الشخصية يشمل الصور",
  "الفاتورة الإلكترونية من زاتكا لكل عميل. اشتراك الوكالة وقيمة المخرجات تظهر بالضريبة",
];
