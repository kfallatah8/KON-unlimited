/* «منهج كُن»: القياس (ميزان كُن UNLIMIT)، أداة «قيّم عميل»، عقل المستهلك، نظرية الهالة، ادفع بالقيمة، فن العرض،
   المراجع، وسجل التحسين المشترك (db: method). البيانات في method.data.js (window.KONMETHOD). */
(function () {
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const keep = fn => { const y = scrollY; fn(); scrollTo(0, y); };
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const me = () => { const v = lsGet("kon-me", ""); return typeof v === "string" ? v : ""; };
const fmt = n => Math.round(n).toLocaleString("en-US");

const M = window.KONMETHOD;
const VIEWS = [["map", "الخريطة"], ["measure", "ميزان كُن"], ["tool", "قيّم عميل"], ["mind", "عقل المستهلك"], ["aura", "نظرية الهالة"], ["pay", "ادفع بالقيمة"], ["present", "فن العرض"], ["refs", "المراجع"], ["log", "سجل التحسين"]];
const defScores = () => Object.fromEntries(M.LENSES.map(l => [l.k, [5, 7]]));
const S = Object.assign({ v: "map", lf: "all", t: { p: "co", name: "", goal: "", nm: "", leak: "", sc: defScores() } }, lsGet("kon-method", {}));
if (!S.t.sc || Object.keys(S.t.sc).length !== M.LENSES.length) S.t.sc = defScores();
const LOG = { list: lsGet("kon-method-log", []), sub: false };
const save = () => lsSet("kon-method", { v: S.v, lf: S.lf, t: S.t });
const lensL = l => l.k === "I2" ? "I" : l.k;

/* ───────── السجل المشترك ───────── */
function subscribe() {
  const A = window.KONAPP?.S;
  if (LOG.sub || !A?.db) return;
  LOG.sub = true;
  A.db.collection("method").onSnapshot(snap => {
    LOG.list = snap.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => (b.at || 0) - (a.at || 0));
    if (A.tab === "method" && S.v === "log" && !document.activeElement?.closest?.(".ec-form")) keep(render);
  }, () => { LOG.sub = false; });
}
async function addLog(rec) {
  const A = window.KONAPP?.S, id = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  rec = Object.assign({ by: me() || "—", at: Date.now() }, rec);
  LOG.list = [Object.assign({ id }, rec)].concat(LOG.list);
  if (A?.db) { try { await A.db.collection("method").doc(id).set(rec); return true; } catch {} }
  lsSet("kon-method-log", LOG.list.slice(0, 300));
  return false;
}

/* ───────── الخريطة ───────── */
function vMap() {
  const I = M.IDEA;
  return `<div class="box ec-hero"><p class="ec-big">${esc(I.line)}</p></div>
  <h3>دورة كُن مع كل عميل</h3>
  <ol class="mt-cycle">${I.cycle.map(([k, t, d], i) => `<li><button class="mt-step" data-mv="${k === "onb" ? "mind" : k}"><span class="mt-n">${i + 1}</span><b>${esc(t)}</b><small>${esc(d)}</small></button></li>`).join("")}</ol>
  <div class="ec-3">${I.promise.map(([t, d]) => `<div class="tile"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join("")}</div>
  <p class="co-rule">${esc(I.rule)}</p>
  <p class="hint">${esc(M.VERSION)}. المنهج يكبر من «سجل التحسين».</p>`;
}

/* ───────── ميزان كُن ───────── */
function vMeasure() {
  const O = M.OKR;
  return `<div class="box ec-hero"><p class="ec-big">ميزان كُن يقيس أي عميل بسبع عدسات، ويطلع ثلاثة أرقام يفهمها صاحب القرار فوراً: <b>القيمة المخفية</b>، و<b>المال القريب</b>، و<b>كلفة الانتظار</b>.</p></div>
  <h3>العدسات السبع · UNLIMIT</h3>
  <p class="hint">${esc(M.LENS_NOTE)}</p>
  <div class="ec-grid">${M.LENSES.map(l => `<details class="mt-lens"><summary><span class="mt-k">${lensL(l)}</span> ${esc(l.n)} <small dir="ltr">${esc(l.en)}</small></summary>
    <p><b>${esc(l.q)}</b></p>
    <ul>${l.asks.map(a => `<li>${esc(a)}</li>`).join("")}</ul>
    <p><small>البيانات: ${esc(l.data)}</small></p>
    <table class="ec-t"><tbody><tr><th>10</th><td>${esc(l.ten)}</td></tr><tr><th>3</th><td>${esc(l.three)}</td></tr></tbody></table></details>`).join("")}</div>
  <h3>قاموس كُن</h3>
  <p class="hint">مصطلحات ومقاييس خاصة بكُن. نفس الأسماء في كل تقرير، فيتعلمها العميل ويتكلم بلغتنا.</p>
  <table class="ec-t mt-terms"><thead><tr><th>الرمز</th><th>الاسم</th><th>كيف نحسبه</th><th>لماذا</th></tr></thead><tbody>${M.TERMS.map(([k, ar, en, how, why]) => `<tr><th dir="ltr">${esc(k)}</th><td><b>${esc(ar)}</b><br><small dir="ltr">${esc(en)}</small></td><td>${esc(how)}</td><td>${esc(why)}</td></tr>`).join("")}</tbody></table>
  <details><summary>المصطلحات العامة التي تنطبق على الجميع <small>${M.UNIVERSAL.length}</small></summary>
    <table class="ec-t"><thead><tr><th>المصطلح</th><th>بالعربي</th><th>يجيب عن</th><th>لمن</th></tr></thead><tbody>${M.UNIVERSAL.map(([k, a, q, w]) => `<tr><th dir="ltr">${esc(k)}</th><td>${esc(a)}</td><td>${esc(q)}</td><td>${esc(w)}</td></tr>`).join("")}</tbody></table></details>
  <h3>OKR بطريقة كُن</h3>
  <ol class="ec-steps">${O.rules.map(r => `<li><p>${esc(r)}</p></li>`).join("")}</ol>
  <div class="box"><p><b>الهدف:</b> ${esc(O.example.o)}</p>
    <table class="ec-t"><tbody>${O.example.krs.map(([k, r, l]) => `<tr><th>${esc(k)}</th><td>${esc(r)}<br><small>${esc(l)}</small></td></tr>`).join("")}</tbody></table><p class="hint">${esc(O.example.note)}</p></div>
  <h3>ماذا نطلب من كل عميل</h3>
  <div class="ec-3">${M.PROFILES.map(p => `<div class="tl-card"><h4>${esc(p.n)}</h4><ul>${p.ask.map(a => `<li>${esc(a)}</li>`).join("")}</ul><small>التركيز: <span dir="ltr">${esc(p.focus)}</span></small><small>المخرج الغالب: ${esc(p.out)}</small></div>`).join("")}</div>
  <h3>قراءة 90 دقيقة</h3>
  <ol class="ec-steps">${M.READ90.map(([t, d]) => `<li><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join("")}</ol>
  <h3>العمود الفقري لأي مخرج</h3>
  <p class="hint">دراسة الحالة وخطة النمو والاستراتيجية وخطة الخروج كلها تمشي على نفس العمود. يتغير العمق والإضافات فقط.</p>
  <div class="ec-chain">${M.SPINE.map(([t]) => `<span>${esc(t)}</span>`).join("<i>←</i>")}</div>
  <table class="ec-t"><tbody>${M.SPINE.map(([t, d]) => `<tr><th>${esc(t)}</th><td>${esc(d)}</td></tr>`).join("")}</tbody></table>
  <details><summary>المخرجات الثمانية ومتى نختار كل واحد</summary><table class="ec-t"><thead><tr><th>المخرج</th><th>متى</th><th>يضيف على العمود</th></tr></thead><tbody>${M.OUTPUTS.map(o => `<tr><th>${esc(o.n)}</th><td>${esc(o.when)}</td><td>${esc(o.adds)}</td></tr>`).join("")}</tbody></table></details>
  <h3>كيف يتحسن المنهج</h3>
  <div class="ec-chain">${M.IMPROVE.map(([t]) => `<span>${esc(t)}</span>`).join("<i>←</i>")}<i>↻</i></div>
  <table class="ec-t"><tbody>${M.IMPROVE.map(([t, d]) => `<tr><th>${esc(t)}</th><td>${esc(d)}</td></tr>`).join("")}</tbody></table>
  <div class="tl-a"><button class="btn sm main" data-mv="tool">جرّب الميزان على عميل ←</button></div>`;
}

/* ───────── أداة قيّم عميل ───────── */
function calc() {
  const t = S.t, L = M.LENSES;
  const rows = L.map(l => { const [n, c] = t.sc[l.k] || [5, 7]; return { l, n: +n, c: Math.max(+c, +n), g: Math.max(+c, +n) - +n }; });
  const now = rows.reduce((a, r) => a + r.n, 0) / L.length * 10;
  const ceil = rows.reduce((a, r) => a + r.c, 0) / L.length * 10;
  const hv = ceil - now;
  const top = rows.slice().sort((a, b) => b.g - a.g || a.n - b.n).slice(0, 3);
  const nm = +String(t.nm).replace(/[^\d.]/g, "") || 0, leak = +String(t.leak).replace(/[^\d.]/g, "") || 0;
  const cow = nm / 90 + leak / 30;
  const wide = rows.filter(r => r.g >= 3).length;
  const pick = k => M.OUTPUTS.find(o => o.k === k);
  let main, why;
  const tk = top[0].l.k;
  if (t.p === "inv") { main = pick("exit"); why = "مستثمر: نبدأ بقراءة المحفظة أو الفرصة، ونمررها على «حصانة كُن»."; }
  else if (t.p === "ent") { main = pick("gtm"); why = "رائد أعمال: أول ما نحتاجه إثبات الطلب ودخول السوق."; }
  else if (wide >= 5) { main = pick("strategy"); why = "الفجوة موزعة على أغلب العدسات، فالحل اتجاه كامل لا إصلاح جزئي."; }
  else if (tk === "I") { main = pick("brand"); why = "أكبر قيمة مخفية في الصورة والتموضع."; }
  else if (tk === "U" || tk === "L") { main = pick("growth"); why = "أكبر قيمة مخفية في الطلب والتسربات: نمو سريع ممكن."; }
  else if (tk === "M" || tk === "I2") { main = pick("sustain"); why = "أكبر قيمة مخفية في التشغيل والإنسان: نبني الأساس قبل التوسع."; }
  else if (tk === "N") { main = pick("growth"); why = "أكبر قيمة مخفية في الأرقام: هامش ونقد وتسعير."; }
  else { main = pick("strategy"); why = "التوقيت والأرض: نافذة يجب أن نتحرك قبلها."; }
  const comp = [];
  const ig = rows.find(r => r.l.k === "I").g;
  if (ig >= 3 && main.k !== "brand" && main.k !== "case") comp.push(pick("case"));
  const n = rows.find(r => r.l.k === "N");
  if (t.p === "co" && n.n <= 4 && main.k !== "sustain") comp.push(pick("sustain"));
  const KR = { U: "رفع نسبة العملاء العائدين خلال 90 يوماً", N: "رفع هامش الربح الإجمالي على أهم 3 منتجات", L: "خفض نسبة التسرب LQ ورفع الرد خلال ساعة إلى 90%", I: "رفع قوة التسعير PP: رفع السعر 10% دون خسارة أكثر من 5% من العملاء", M: "رفع الاستقلال عن المالك OI في عينة أسبوعين", I2: "خفض فجوة الوضوح CG في الفريق إلى أقل من 15%", T: "شبك مقبسين جاهزين PR قبل إغلاق نافذة التوقيت TW" };
  return { rows, now, ceil, hv, top, nm, leak, cow, main, why, comp, krs: top.map(r => [r.l.n, KR[r.l.k]]) };
}
function toolText() {
  const t = S.t, R = calc(), P = M.PROFILES.find(p => p.k === t.p);
  return [`قراءة ميزان كُن: ${t.name || "عميل"} (${P.n})`,
    `الحاضر ${fmt(R.now)} · الممكن ${fmt(R.ceil)} · القيمة المخفية HV ${fmt(R.hv)} من 100`,
    R.nm || R.leak ? `المال القريب NM ${fmt(R.nm)} ريال · كلفة الانتظار CoW ${fmt(R.cow)} ريال يومياً` : "",
    "", "العدسات:", ...R.rows.map(r => `- ${lensL(r.l)} ${r.l.n}: الحاضر ${r.n} · الممكن ${r.c} · الفجوة ${r.g}`),
    "", `أكبر قيمة مخفية: ${R.top.map(r => r.l.n).join("، ")}`,
    `المخرج المقترح: ${R.main.n}. ${R.why}`, R.comp.length ? `ومعه: ${R.comp.map(c => c.n).join("، ")}` : "",
    "", `OKR مبدئي:`, `الهدف: ${t.goal || "(بلغة العميل)"}`, ...R.krs.map(([l, k]) => `- (${l}) ${k}: خط أساس، رقم، تاريخ، مالك`),
    "", `العمود الفقري: ${M.SPINE.map(s => s[0]).join(" ← ")}`].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
}
function vTool() {
  const t = S.t, R = calc();
  const dial = v => `<svg viewBox="0 0 120 120" class="mt-dial" aria-hidden="true"><circle cx="60" cy="60" r="50" class="mt-dt"/><circle cx="60" cy="60" r="50" class="mt-dv" style="stroke-dasharray:${(v / 100 * 314).toFixed(1)} 314"/></svg>`;
  return `<p class="hint">قيّم كل عدسة مرتين من 10: الحاضر، والممكن خلال 12 شهراً بما يملكه العميل فعلاً. الأداة تحسب القيمة المخفية، وتختار المخرج، وتكتب OKR مبدئي. كل شي يبقى في جهازك حتى تحفظه في السجل.</p>
  <div class="box ec-form">
    <div class="row">
      <div><label for="mt-p">نوع العميل</label><select id="mt-p" data-t="p">${M.PROFILES.map(p => `<option value="${p.k}" ${t.p === p.k ? "selected" : ""}>${esc(p.n)}</option>`).join("")}</select></div>
      <div><label for="mt-n">الاسم (داخلي)</label><input id="mt-n" data-t="name" value="${esc(t.name)}" placeholder="اسم الشركة أو المشروع"></div>
    </div>
    <label for="mt-g">هدف العميل بكلماته</label><input id="mt-g" data-t="goal" value="${esc(t.goal)}" placeholder="مثال: نكون الخيار الأول للعائلات في حي الشاطئ">
    <div class="row">
      <div><label for="mt-nm">المال القريب NM خلال 90 يوماً (ريال، تقديري)</label><input id="mt-nm" data-t="nm" inputmode="numeric" dir="ltr" value="${esc(t.nm)}"></div>
      <div><label for="mt-lk">التسرب الشهري (ريال، تقديري)</label><input id="mt-lk" data-t="leak" inputmode="numeric" dir="ltr" value="${esc(t.leak)}"></div>
    </div>
  </div>
  <div class="mt-sl">${R.rows.map(r => `<div class="mt-row"><div class="mt-rh"><span class="mt-k">${lensL(r.l)}</span><b>${esc(r.l.n)}</b><span class="tag ${r.g >= 4 ? "t-gem" : r.g >= 2 ? "t-mid" : "t-go"}">فجوة ${r.g}</span></div>
    <label>الحاضر <output>${r.n}</output><input type="range" min="0" max="10" step="1" value="${r.n}" data-sc="${r.l.k}" data-i="0" aria-label="${esc(r.l.n)} الحاضر"></label>
    <label>الممكن <output>${r.c}</output><input type="range" min="0" max="10" step="1" value="${r.c}" data-sc="${r.l.k}" data-i="1" aria-label="${esc(r.l.n)} الممكن"></label>
    <small>${esc(r.l.q)}</small></div>`).join("")}</div>
  <div class="box mt-out" aria-live="polite">
    <div class="mt-dials">
      <div>${dial(R.now)}<b>${fmt(R.now)}</b><small>الحاضر</small></div>
      <div>${dial(R.ceil)}<b>${fmt(R.ceil)}</b><small>الممكن</small></div>
      <div class="mt-hv">${dial(R.hv * 2)}<b>${fmt(R.hv)}</b><small>القيمة المخفية HV</small></div>
    </div>
    ${R.nm || R.leak ? `<div class="ec-3"><div class="tile"><span>المال القريب NM</span><b dir="ltr">${fmt(R.nm)} SAR</b></div><div class="tile"><span>كلفة الانتظار CoW</span><b dir="ltr">${fmt(R.cow)} SAR / يوم</b></div></div>` : ""}
    <h3>أكبر قيمة مخفية</h3>
    <div class="ec-chain">${R.top.map(r => `<span>${lensL(r.l)} · ${esc(r.l.n)} +${r.g}</span>`).join("")}</div>
    <h3>المخرج المقترح: ${esc(R.main.n)}</h3><p>${esc(R.why)}</p><p><small>يضيف على العمود: ${esc(R.main.adds)}</small></p>
    ${R.comp.length ? `<p>ومعه: ${R.comp.map(c => `<b>${esc(c.n)}</b>`).join("، ")}</p>` : ""}
    <h3>OKR مبدئي</h3><p><b>الهدف:</b> ${esc(t.goal || "(اكتبه بلغة العميل)")}</p>
    <ul>${R.krs.map(([l, k]) => `<li><b>${esc(l)}:</b> ${esc(k)}. <small>خط أساس، رقم، تاريخ، مالك.</small></li>`).join("")}</ul>
    <div class="btns"><button class="btn main sm" id="mt-copy">انسخ القراءة</button><button class="btn sm" id="mt-save">احفظها في سجل التحسين</button><button class="btn sm" id="mt-reset">ابدأ من جديد</button><span id="mt-msg" class="hint"></span></div>
  </div>
  <p class="hint">الأداة تساعد التفكير ولا تغني عنه. القرار النهائي للمسؤول بعد الاجتماع والبيانات.</p>`;
}

/* ───────── عقل المستهلك ───────── */
function vMind() {
  const X = M.MIND;
  return `<div class="box ec-hero"><p class="ec-big">${esc(X.line)}</p></div>
  <h3>سلّم القرار: ست درجات في عقل أي عميل</h3>
  <table class="ec-t"><thead><tr><th>الدرجة</th><th>السؤال</th><th>أمثلة</th></tr></thead><tbody>${X.ladder.map(([t, q, e]) => `<tr><th>${esc(t)}</th><td>${esc(q)}</td><td><small>${esc(e)}</small></td></tr>`).join("")}</tbody></table>
  <p class="co-rule">${esc(X.roles)}</p>
  <h3>عشر قواعد لأسئلة الأنبوردنج</h3>
  <div class="ec-grid">${X.rules.map(([t, d], i) => `<div class="tile"><span>${i + 1}</span><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join("")}</div>
  <h3>بنوك أسئلة جاهزة</h3>
  ${X.banks.map(b => `<details><summary>${esc(b.n)} <small>${b.qs.length} أسئلة</small></summary><ol>${b.qs.map(q => `<li>${esc(q)}</li>`).join("")}</ol><p><b>النتيجة للعميل:</b> ${esc(b.out)}</p></details>`).join("")}
  <h3>${esc(X.engine.n)}</h3>
  <ol class="ec-steps">${X.engine.steps.map(([t, d]) => `<li><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join("")}</ol>
  <p class="hint">${esc(X.engine.kpis)}</p>
  <h3>المبادئ التي نبني عليها</h3>
  <table class="ec-t"><tbody>${X.principles.map(([t, d, s]) => `<tr><th>${esc(t)}</th><td>${esc(d)}<br><small dir="ltr">${esc(s)}</small></td></tr>`).join("")}</tbody></table>
  <p class="co-rule">${esc(X.ethics)}</p>`;
}

/* ───────── نظرية الهالة ───────── */
function vAura() {
  const A = M.AURA, P = A.pilot;
  return `<div class="box ec-hero"><p class="ec-big">${esc(A.theory)}</p></div>
  <h3>لماذا الرائحة</h3>
  <div class="ec-3">${A.why.map(([t, d, s]) => `<div class="tile"><b>${esc(t)}</b><p>${esc(d)}</p><p><small dir="ltr">${esc(s)}</small></p></div>`).join("")}</div>
  <p class="co-rule">${esc(A.rules)}</p>
  <h3>من الشعور إلى العائلة العطرية</h3>
  <table class="ec-t"><tbody>${A.map.map(([f, s]) => `<tr><th>${esc(f)}</th><td>${esc(s)}</td></tr>`).join("")}</tbody></table>
  <p class="hint">خريطة بداية. خبير العطور عند الشريك يختار العطر النهائي.</p>
  <h3>منهج الهالة: ست خطوات</h3>
  <ol class="ec-steps">${A.steps.map(([t, d]) => `<li><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join("")}</ol>
  <div class="warn">${esc(A.fabric)}</div>
  <h3>${esc(P.n)}</h3>
  <div class="ec-3"><div class="tile"><span>من</span><p>${esc(P.who)}</p></div><div class="tile"><span>خط الأساس</span><p>${esc(P.base)}</p></div><div class="tile"><span>النجاح</span><p>${esc(P.win)}</p></div></div>
  <p><b>نقيس:</b></p><ul>${P.measure.map(m => `<li>${esc(m)}</li>`).join("")}</ul>
  <table class="ec-t"><thead><tr><th>الطرف</th><th>يكسب</th></tr></thead><tbody>${P.six.map(([p, w]) => `<tr><th>${esc(p)}</th><td>${esc(w)}</td></tr>`).join("")}</tbody></table>
  <p>${esc(P.money)}</p>
  <p class="co-rule">${esc(P.gate)}</p>
  <h3>كيف نسأل المحل</h3>
  <ul>${A.ask.map(a => `<li>${esc(a)}</li>`).join("")}</ul>
  <h3>${esc(A.places.n)}</h3><p>${esc(A.places.line)}</p>
  <table class="ec-t"><tbody>${A.places.list.map(([p, w]) => `<tr><th>${esc(p)}</th><td>${esc(w)}</td></tr>`).join("")}</tbody></table>`;
}

/* ───────── ادفع بالقيمة ───────── */
function vPay() {
  const P = M.PAY;
  return `<div class="box ec-hero"><p class="ec-big">${esc(P.line)}</p></div>
  <div class="ec-grid">${P.why.map(([t, d]) => `<div class="tile"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join("")}</div>
  <h3>طريقتان</h3>
  <div class="ec-3">${P.ways.map(([t, w, h]) => `<div class="tl-card"><h4>${esc(t)}</h4><p><small>${esc(w)}</small></p><p><b>${esc(h)}</b></p></div>`).join("")}</div>
  <h3>معايير القبول</h3><ul class="ec-check">${P.criteria.map(c => `<li>✓ ${esc(c)}</li>`).join("")}</ul>
  <h3>الرحلة</h3>
  <div class="ec-chain">${P.flow.map(([t]) => `<span>${esc(t)}</span>`).join("<i>←</i>")}</div>
  <table class="ec-t"><tbody>${P.flow.map(([t, d]) => `<tr><th>${esc(t)}</th><td>${esc(d)}</td></tr>`).join("")}</tbody></table>
  <h3>ورقة التأمل: أسئلة تساعد العميل يقدّر القيمة</h3><ol>${P.reflect.map(q => `<li>${esc(q)}</li>`).join("")}</ol>
  <h3>ماذا نقول وماذا لا نقول</h3>
  <table class="ec-t"><tbody>${P.say.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table>
  <h3>${esc(P.cost.n)}</h3>
  <div class="ec-grid">${P.cost.ideas.map(([t, d]) => `<div class="tl-card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("")}</div>
  <details><summary>ما تقوله الأبحاث بصدق</summary><p>${esc(P.honest)}</p></details>
  <details><summary>للفريق فقط</summary><p>${esc(P.internal)}</p><p>${esc(P.legal)}</p></details>
  <div class="tl-a">${P.links.map(([t, u]) => `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join("")}</div>`;
}

/* ───────── فن العرض ───────── */
function vPresent() {
  const P = M.PRESENT;
  return `<div class="box ec-hero"><p class="ec-big">${esc(P.line)}</p></div>
  <h3>طبقات العرض السبع</h3>
  <p class="hint">كل طبقة درجة واحدة. المجموع من 7 هو جودة العرض PQ في قاموس كُن.</p>
  <table class="ec-t"><thead><tr><th>الطبقة</th><th>السؤال</th><th>كيف</th></tr></thead><tbody>${P.layers.map(([t, q, h]) => `<tr><th>${esc(t)}</th><td>${esc(q)}</td><td><small>${esc(h)}</small></td></tr>`).join("")}</tbody></table>
  <h3>حركات إعادة التأطير</h3>
  <table class="ec-t"><thead><tr><th>من</th><th>إلى</th><th>الأثر</th></tr></thead><tbody>${P.moves.map(([a, b, c]) => `<tr><td>${esc(a)}</td><th>${esc(b)}</th><td><small>${esc(c)}</small></td></tr>`).join("")}</tbody></table>
  <h3>البوابة: خمسة أسئلة قبل أن يخرج أي شيء</h3>
  <ol class="ec-steps">${P.gate.map(g => `<li><p>${esc(g)}</p></li>`).join("")}</ol>
  <div class="warn">${esc(P.slop)}</div>
  <h3>${esc(P.collab.n)}</h3>
  <ul>${P.collab.parts.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
  <p class="co-rule">${esc(P.collab.color)}</p>
  <table class="ec-t"><tbody>${P.words.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table>`;
}

function vRefs() {
  return `<p class="hint">المنهج مبني على أبحاث وكتب معروفة. أسماء كُن والعدسات والقاموس من صنعنا، والأفكار تحتها لها أصول.</p>
  <table class="ec-t"><tbody>${M.REFS.map(([r, w, u]) => `<tr><th>${esc(w)}</th><td dir="ltr" style="text-align:left">${esc(r)} ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">↗</a>` : ""}</td></tr>`).join("")}</tbody></table>`;
}

function vLog() {
  const T = M.LOGTYPES, tn = k => (T.find(t => t[0] === k) || T[6])[1];
  const L = LOG.list.filter(x => S.lf === "all" || x.t === S.lf);
  const shared = !!window.KONAPP?.S?.db;
  return `<p class="hint">هنا يتحسن المنهج. سجّل كل قراءة عميل، وكل مقارنة بين توقعنا والنتيجة بعد 90 يوماً، وكل سؤال كشف شيئاً مهماً، وكل تجربة هالة أو دفع بالقيمة. ${shared ? "السجل مشترك مع الفريق." : "في هذي النسخة السجل محفوظ في جهازك فقط. في دليل الفريق يكون مشترك."}</p>
  <div class="box ec-form">
    <div class="row">
      <div><label for="ml-t">النوع</label><select id="ml-t">${T.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join("")}</select></div>
      <div><label for="ml-n">العنوان</label><input id="ml-n" placeholder="جملة واحدة"></div>
    </div>
    <label for="ml-d">التفاصيل: ماذا توقعنا، ماذا حدث، ماذا نغير</label><textarea id="ml-d" rows="3"></textarea>
    <button class="btn main" id="ml-add">أضف للسجل</button> <span id="ml-msg" class="hint"></span>
  </div>
  <div class="chips"><button class="chip ${S.lf === "all" ? "on" : ""}" data-lf="all">الكل ${LOG.list.length}</button>${T.map(([k, n]) => { const c = LOG.list.filter(x => x.t === k).length; return c ? `<button class="chip ${S.lf === k ? "on" : ""}" data-lf="${k}">${esc(n)} ${c}</button>` : ""; }).join("")}</div>
  ${L.length ? `<div class="ec-grid">${L.map(x => `<div class="tl-card"><h4>${esc(x.n)} <span class="tag">${esc(tn(x.t))}</span></h4>${x.d ? `<p class="ec-pre">${esc(x.d)}</p>` : ""}<small>${esc(x.by || "—")} · ${new Date(x.at || 0).toLocaleDateString("ar-SA-u-ca-gregory")}</small></div>`).join("")}</div>` : `<p class="hint">السجل فاضي. أول قراءة عميل تبدأ التحسين.</p>`}`;
}

function render() {
  subscribe();
  const body = { map: vMap, measure: vMeasure, tool: vTool, mind: vMind, aura: vAura, pay: vPay, present: vPresent, refs: vRefs, log: vLog }[S.v] || vMap;
  document.getElementById("main").innerHTML = `<section class="pg ec mt">
  <h2>منهج كُن</h2>
  <p class="hint">طريقتنا الخاصة في القياس، وفهم العميل، والهالة، والدفع بالقيمة، والعرض. نفس المنهج مع كل عميل، ويتحسن بعد كل عميل.</p>
  <div class="chips" role="tablist">${VIEWS.map(([k, n]) => `<button class="chip ${S.v === k ? "on" : ""}" data-mv="${k}" role="tab" aria-selected="${S.v === k}">${esc(n)}</button>`).join("")}</div>
  ${body()}
</section>`;
  wire();
}
function go(v) { S.v = v; save(); render(); scrollTo(0, 0); }
function wire() {
  $$("#main [data-mv]").forEach(b => b.addEventListener("click", () => go(b.dataset.mv)));
  $$("#main [data-goto]").forEach(b => b.addEventListener("click", () => { window.KONAPP?.setTab(b.dataset.goto); scrollTo(0, 0); }));
  $$("#main [data-lf]").forEach(b => b.addEventListener("click", () => keep(() => { S.lf = b.dataset.lf; save(); render(); })));
  $$("#main [data-t]").forEach(i => i.addEventListener("change", () => { S.t[i.dataset.t] = i.value; save(); keep(render); }));
  $$("#main [data-sc]").forEach(i => {
    i.addEventListener("input", () => { i.previousElementSibling.textContent = i.value; });
    i.addEventListener("change", () => {
      const k = i.dataset.sc, a = S.t.sc[k] || [5, 7];
      a[+i.dataset.i] = +i.value;
      if (a[1] < a[0]) a[+i.dataset.i ? 0 : 1] = +i.value;
      S.t.sc[k] = a; save();
      const id = i.getAttribute("aria-label");
      keep(render);
      $$("#main [data-sc]").find(x => x.getAttribute("aria-label") === id)?.focus();
    });
  });
  $("#mt-copy")?.addEventListener("click", async () => { let ok = false; try { await navigator.clipboard.writeText(toolText()); ok = true; } catch {} $("#mt-msg").textContent = ok ? "انسخ ✓" : "ما قدرت أنسخ"; });
  $("#mt-save")?.addEventListener("click", async () => { const sh = await addLog({ t: "client", n: `قراءة ميزان: ${S.t.name || "عميل"}`, d: toolText() }); $("#mt-msg").textContent = sh ? "انحفظت في السجل المشترك ✓" : "انحفظت في جهازك ✓"; });
  $("#mt-reset")?.addEventListener("click", () => { S.t = { p: "co", name: "", goal: "", nm: "", leak: "", sc: defScores() }; save(); keep(render); });
  $("#ml-add")?.addEventListener("click", async () => {
    const n = $("#ml-n").value.trim(), d = $("#ml-d").value.trim(), t = $("#ml-t").value;
    if (!n) { $("#ml-msg").textContent = "اكتب عنوان"; $("#ml-n").focus(); return; }
    await addLog({ t, n: n.slice(0, 160), d: d.slice(0, 4000) });
    keep(render);
  });
}
window.renderMethod = render;
})();
