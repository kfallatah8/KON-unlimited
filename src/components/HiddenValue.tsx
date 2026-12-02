// Test home: khalid's «مو كل قيمة تبان من أول نظرة» copy (2026-12-01) set in the KON Glass design.
// Arabic only; the English site keeps the current home.
// Round 2 (khalid: layout, hierarchy and spacing were weak): one editorial system for every chapter.
//   Chapter = label (number from the site-wide .band counter) → headline → one lead line → supporting text.
//   Desktop: the heading column (5/12) stays pinned while the content column (7/12) scrolls; wide
//   chapters stack the heading over a full-width piece. Cards only where something is interactive.
import { useEffect, useState, type ReactNode } from 'react'
import { SplitReveal } from './SplitReveal'
import { MagneticButton } from './MagneticButton'
import { Icon } from './Icons'
import type { IconId } from '../content/site'

export const HV_CTA = 'قدّم ملفك للدراسة الأولية'

const ROT = [
  'بيانات ما انربطت ببعض',
  'عميل وقف قبل قرار الشراء',
  'أصل يستاهل استخدام أذكى',
  'فرصة يغيّر توقيتها حساب العائد',
  'فريق يحتاج الدور اللي يكمله',
  'فكرة تستنى نموذج عمل يناسب السوق',
]

const pad = (n: number) => String(n).padStart(2, '0')

function Chapter({ id, label, title, lead, wide, children }: { id: string; label: string; title: string[]; lead?: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`band hv${wide ? ' hv-wide' : ''}`} aria-labelledby={`${id}-t`}>
      <div className="wrap hv-ch">
        <header className="hv-head">
          <p className="eyebrow" data-reveal><span className="eyebrow-text">{label}</span></p>
          <SplitReveal as="h2" id={`${id}-t`} className="display hv-h" text={title} />
          {lead && <p className="hv-lead" data-reveal>{lead}</p>}
        </header>
        <div className="hv-body">{children}</div>
      </div>
    </section>
  )
}

const K = ({ children }: { children: ReactNode }) => <strong className="kw">{children}</strong>
const Quote = ({ children }: { children: ReactNode }) => <p className="hv-quote" data-reveal>{children}</p>

export function HVHero() {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => { if (!document.hidden) setI((x) => (x + 1) % ROT.length) }, 3600)
    return () => clearInterval(t)
  }, [])
  return (
    <section id="top" className="hero hv-hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="hv-brand hero-fade">كُن لحلول الأعمال</p>
        <p className="hv-kick hero-fade">تطوير أعمال<i />استثمار<i />تشغيل<i />ابتكار</p>
        <h1 id="hero-title" className="hero-title hero-statement">
          {['مو كل قيمة', 'تبان من أول نظرة'].map((l, k) => <span key={l} className="hs-line" style={{ transitionDelay: `${0.15 + k * 0.22}s` }}>{l}</span>)}
        </h1>
        <div className="hv-rot hero-fade">
          <span className="hv-rot-k">يمكن تكون في</span>
          <span className="hv-rot-l" key={i} aria-hidden="true">{ROT[i]}</span>
          <span className="sr-only">{ROT.map((x) => `يمكن تكون في ${x}`).join('، ')}</span>
          <span className="hv-rot-bar" aria-hidden="true">{ROT.map((x, j) => <b key={x} className={j === i ? 'is-on' : ''} />)}</span>
        </div>
        <p className="hv-hero-lede hero-fade">نقرأ الرقم مع الإنسان والسوق والتوقيت، عشان تاخذ قرارك على صورة كاملة.</p>
        <div className="hero-ctas hero-fade"><MagneticButton href="#start">{HV_CTA}</MagneticButton></div>
      </div>
      <a href="#result" className="scroll-cue"><b className="breath-ring" aria-hidden="true" /><span>انزل</span><i aria-hidden="true" /></a>
    </section>
  )
}

/* 01 */
export function HVResult() {
  const rows = [
    ['المبيعات زادت', 'بس الربح ما تحرك'],
    ['الطلبات توصل', 'بس كثير منها ما يكمل'],
    ['الفريق يشتغل', 'بس أثر الجهد مو واضح'],
    ['أو فيه فرصة استثمارية', 'بس الخيارات كثيرة والصورة ناقصة'],
  ]
  return (
    <Chapter id="result" wide label="النتيجة" title={['اللي تشوفه نتيجة', 'وراها تفاصيل صنعتها']}>
      <ul className="hv-surface">
        {rows.map(([a, b]) => (
          <li key={a} data-reveal><span className="hv-s-top">{a}</span><span className="hv-s-under">{b}</span></li>
        ))}
      </ul>
      <p className="hv-text-lg hv-narrow" data-reveal>ما يكفي نعرف إيش صار. لازم نفهم <K>ليش صار، وإيش نقدر نغيّر</K>.</p>
    </Chapter>
  )
}

/* 02 */
const STAGES = [
  ['الإعلان', 'وصل للشخص الصح؟'],
  ['الطلب', 'كم واحد مهتم فعلًا؟'],
  ['التواصل', 'كم انتظر العميل؟'],
  ['العرض', 'انعرض عليه الخيار المناسب؟'],
  ['المتابعة', 'عرف الفريق ليش ما قرر؟'],
]

export function HVJourney() {
  const [cut, setCut] = useState(2)
  return (
    <Chapter id="journey" wide label="من أول خطوة إلى النتيجة" title={['العميل ما يختفي فجأة']} lead="مثال: شركة عقارية تصرف على التسويق.">
      <div className="hv-stagebox glass" data-reveal>
        <p className="hv-sb-k">وين تتوقع يوقف المسار؟</p>
        <div className="hv-tabs" role="tablist" aria-label="مراحل الرحلة">
          {STAGES.map(([t], k) => (
            <button key={t} type="button" role="tab" aria-selected={k === cut} className={`${k === cut ? 'is-on' : ''}${k > cut ? ' is-after' : ''}`} onClick={() => setCut(k)}>
              <i aria-hidden="true" /><span>{t}</span>
            </button>
          ))}
        </div>
        <div className="hv-sb-q" role="tabpanel" key={cut}>
          <span className="hv-sb-n">{STAGES[cut][0]}</span>
          <p>{STAGES[cut][1]}</p>
          <span className="hv-sb-flag">{cut < 4 ? `لو وقف هنا، يتأثر كل اللي بعده` : 'هنا يوقف قبل القرار مباشرة'}</span>
        </div>
      </div>
      <p className="hv-text-lg hv-narrow" data-reveal>عدد الطلبات ما يكشف وين تنقطع الرحلة. <K>ربط المراحل ببعض يكشف السبب</K>.</p>
      <Quote>قبل ما تزيد الصرف، اعرف <K>وين يوقف المسار</K></Quote>
    </Chapter>
  )
}

/* 03 */
export function HVContext() {
  const kinds: [string, string][] = [['solid', 'واضح من البيانات'], ['ring', 'يحتاج اختبار'], ['dash', 'معلومة ناقصة'], ['turn', 'قرار ممكن يتغير']]
  return (
    <Chapter id="read" wide label="قراءة الصورة" title={['كل رقم له سياق']}>
      <dl className="hv-rows" data-reveal>
        <div><dt>في الشركة</dt><dd>الحملات، والمبيعات، والتكاليف، والفريق</dd></div>
        <div><dt>في العقار</dt><dd>الموقع، والطلب، والإشغال، والتشغيل</dd></div>
        <div><dt>في الاستثمار</dt><dd>العائد مقابل التكلفة والمخاطر والتوقيت</dd></div>
      </dl>
      <div className="hv-two">
      <div className="hv-stack">
      <p className="hv-text-lg" data-reveal>نربط كل معلومة بالسوق والعميل، ونفرق بين:</p>
      <p className="hv-text" data-reveal>ما نحتاج كل البيانات، نحتاج اللي يوضح القرار. <K>وما نطلب بيانات شخصية</K>.</p>
      </div>
      <ul className="hv-kinds" data-reveal>
        {kinds.map(([k, t]) => <li key={k}><i className={`hv-k hv-k-${k}`} aria-hidden="true" /><span>{t}</span></li>)}
      </ul>
      </div>
    </Chapter>
  )
}

/* 04 */
const QS = ['فيه طلب واضح؟', 'الاستخدام يناسب الموقع؟', 'العائد يستاهل المخاطرة؟', 'وإذا قل الطلب أو زادت التكاليف؟', 'فيه تشغيل واقعي وخطة خروج؟']

export function HVInvest() {
  return (
    <Chapter id="invest" wide label="فرصة الاستثمار" title={['مو كل فرصة مناسبة', 'لمجرد إنها متاحة']} lead="كل خيار له سوقه وتكلفته ومخاطره.">
      <div className="hv-two">
      <div className="hv-stack">
      <p className="hv-text-lg" data-reveal>ندرس الفرصة، ونقارن البدائل، ونختار أفضل استخدام للأصل.</p>
      <Quote>الفرصة الجيدة مو أعلى رقم. هي <K>المفهومة، في وقتها، والقابلة للتنفيذ</K></Quote>
      </div>
      <div className="hv-stack">
      <p className="hv-pre" data-reveal>ما نسأل <b>«كم بيطلع؟»</b> بس. نسأل:</p>
      <ol className="hv-index" data-reveal>
        {QS.map((q, k) => <li key={q}><b>{pad(k + 1)}</b><span>{q}</span></li>)}
      </ol>
      </div>
      </div>
    </Chapter>
  )
}

/* 04b · for investors and funds (khalid 2026-12-01): KON discovers, shapes and proves opportunities before they reach the investor */
const MANDATES: { k: string; who: string; need: string; give: string }[] = [
  { k: 'دخل ثابت ومخاطرة أقل', who: 'صناديق الدخل والعقار المدرّ', need: 'عائد يوصل كل سنة بدون مفاجآت', give: 'أصول عليها طلب مثبت أو عقود طويلة. الاستقرار قبل حجم العائد' },
  { k: 'نمو أعلى', who: 'رأس المال الجريء والنمو', need: 'فكرة تكبر وتتكرر في أكثر من مدينة', give: 'نماذج عمل تسد فجوة واضحة، ومجرّبة قبل ما تكبر' },
  { k: 'قطاع محدد', who: 'فنادق، منتجعات، سكني، تجاري، إدارة أملاك', need: 'فرص تطابق استراتيجيتك بس', give: 'اللي يطابق معاييرك، ومعه قراءة كاملة للموقع والتشغيل' },
  { k: 'صفقة عندك', who: 'فرصة وصلتك وتبي رأي ثاني', need: 'تعرف هل تستاهل قبل ما تلتزم', give: 'نقرأ المخاطر والعائد الواقعي، وكيف ترتفع قيمتها' },
]
const SCOUT = [
  ['نكتشف', 'أصول ما أخذت فرصتها، من الميدان ومن شبكتنا'],
  ['نقرأ المكان', 'مين يحتاجه؟ وإيش الفجوة والتوقيت؟'],
  ['نصمم نموذج العمل', 'الاستخدام الأعلى عائدًا والأقل مخاطرة، ومعه فريق التشغيل'],
  ['نثبت الطلب قبل العرض', 'اتفاق مبدئي أو شريك تشغيل أو عملاء جاهزين'],
  ['نطابقها معك', 'بحسب هدفك وقطاعك والمخاطرة اللي تقبلها'],
]
const FILE: [string, string][] = [
  ['الأصل', 'مبنى قديم شبه فاضي'],
  ['القراءة', 'جنبه جامعة، والسكن القريب قليل'],
  ['النموذج', 'سكن طالبات بإدارة كاملة، ومساحات تجارية'],
  ['الإثبات', 'اتفاق مبدئي مع الجامعة قبل أي استثمار'],
  ['يناسب', 'مستثمر يبي دخل مستقر طول السنة'],
]

export function HVInvestors() {
  const [m, setM] = useState(0)
  const cur = MANDATES[m]
  return (
    <Chapter id="investors" wide label="للمستثمرين وصناديق الاستثمار" title={['نكتشف الفرصة', 'قبل ما تنعرض على الكل']} lead="أصول ما أحد قرأها صح، وفجوات ما انتبه لها أحد. نلاقيها، ونبنيها، ونوصلها للمستثمر المناسب.">
      <div className="hv-stagebox glass" data-reveal>
        <p className="hv-sb-k">إيش اللي يهمك كمستثمر؟</p>
        <div className="hv-tabs hv-tabs-4" role="tablist" aria-label="نوع المستثمر">
          {MANDATES.map((x, k) => (
            <button key={x.k} type="button" role="tab" aria-selected={k === m} className={k === m ? 'is-on' : ''} onClick={() => setM(k)}>
              <i aria-hidden="true" /><span>{x.k}</span>
            </button>
          ))}
        </div>
        <div className="hv-sb-q hv-mandate" role="tabpanel" key={m}>
          <span className="hv-sb-n">{cur.who}</span>
          <p>{cur.need}</p>
          <span className="hv-mandate-give"><b>إيش نجيب لك</b>{cur.give}</span>
        </div>
      </div>
      <div className="hv-two">
        <div>
          <p className="hv-pre hv-pre-first" data-reveal>كيف توصلك الفرصة من كُن</p>
          <ol className="hv-index hv-scout" data-reveal>
            {SCOUT.map(([t, b], k) => <li key={t}><b>{pad(k + 1)}</b><span><strong>{t}</strong>{b}</span></li>)}
          </ol>
        </div>
        <div>
          <p className="hv-pre hv-pre-first" data-reveal>شكل ملف الفرصة <small>مثال للتوضيح</small></p>
          <dl className="hv-file glass" data-reveal>
            {FILE.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
          </dl>
        </div>
      </div>
      <div className="hv-two">
        <p className="hv-text-lg" data-reveal>نحسب على الحالة المحافظة. <K>نوعد بالواقعي، ونشتغل على الأفضل</K>.</p>
        <p className="hv-text-lg hv-soft" data-reveal>وعندك صفقة؟ نكون عينك الثانية قبل ما تلتزم.</p>
      </div>
      <Quote>الفرصة توصلك و<K>جواب أسئلتك معها</K></Quote>
      <a href="#start" className="hv-go hv-go-lg" data-reveal>{HV_CTA} <span aria-hidden="true">←</span></a>
    </Chapter>
  )
}

/* 05 */
const LENSES: [string, string, IconId][] = [
  ['الإنسان', 'إيش يحتاج العميل والموظف؟', 'mask'],
  ['الرقم', 'وين يتغير الأداء؟', 'calc'],
  ['السوق', 'إيش يطلب الناس؟', 'compass'],
  ['التوقيت', 'إيش اللي تغير، وهل فتح فرصة؟', 'session'],
  ['التشغيل', 'يقدر الفريق ينفذ ويستمر؟', 'flow'],
]

export function HVWay() {
  return (
    <Chapter id="approach" wide label="طريقة كُن" title={['نقرأ الإنسان والرقم والسوق', 'في نفس الوقت']}>
      <ol className="hv-lenses" data-reveal>
        {LENSES.map(([t, b, ic]) => (
          <li key={t}><Icon id={ic} className="icon" /><h3>{t}</h3><p>{b}</p></li>
        ))}
      </ol>
      <div className="hv-two">
        <p className="hv-text-lg" data-reveal>بعدها نرتب الخيارات بالقيمة والتكلفة والمخاطرة.</p>
        <Quote>مو المهم توصيات أكثر. المهم <K>القرار اللي يستاهل يتحول لعمل</K></Quote>
      </div>
    </Chapter>
  )
}

/* 06 */
const STEPS = [
  ['نفهم الهدف', 'إيش النتيجة اللي تهمك؟'],
  ['نراجع الوضع', 'المعلومات والسوق والتشغيل'],
  ['نحدد الأولوية', 'وين الفرصة، وإيش يحتاج اختبار'],
  ['نبني طريقة العمل', 'النطاق والمدة ومسؤولية كل طرف'],
  ['نتابع الأثر', 'إيش تغير بعد التطبيق'],
]

export function HVProcess() {
  return (
    <Chapter id="process" wide label="من الإمكان إلى الأثر" title={['نفهم، نختار', 'ونشتغل على اللي يستاهل']}>
      <ol className="hv-proc" data-reveal>
        {STEPS.map(([t, b], k) => <li key={t}><b>{pad(k + 1)}</b><h3>{t}</h3><p>{b}</p></li>)}
      </ol>
      <p className="hv-text hv-narrow" data-reveal><K>شكل التعاون يتحدد حسب المسألة</K>: دراسة، أو تطوير مستمر، أو تشغيل، أو حل رقمي.</p>
    </Chapter>
  )
}

/* 07 */
function MeasureFig() {
  // Concept only, no numbers: time runs right to left (RTL), the line climbs after the start.
  const X = (v: number) => 480 - v * 450
  const Y = (v: number) => 236 - v * 210
  const act: [number, number][] = [[0, .3], [.12, .31], [.24, .29], [.36, .3], [.5, .35], [.62, .45], [.74, .56], [.86, .64], [1, .74]]
  const d = act.map(([x, y], k) => `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('')
  const thr = .42
  const area = `M${X(.58)} ${Y(thr)} ` + act.filter(([x]) => x >= .62).map(([x, y]) => `L${X(x).toFixed(1)} ${Y(Math.max(thr, y)).toFixed(1)}`).join(' ') + ` L${X(1)} ${Y(thr)} Z`
  return (
    <svg viewBox="0 0 500 280" className="hv-fig" role="img" aria-label="خط البداية، والحد المتفق عليه، والربح الإضافي بعد التنفيذ">
      <defs><linearGradient id="hvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8f5ea" stopOpacity=".38" /><stop offset="1" stopColor="#a8f5ea" stopOpacity=".04" /></linearGradient></defs>
      <line x1={X(0)} x2={X(1)} y1={Y(0)} y2={Y(0)} stroke="rgba(168,245,234,.18)" />
      <line x1={X(.5)} x2={X(.5)} y1="14" y2={Y(0)} stroke="rgba(168,245,234,.35)" strokeDasharray="3 5" />
      <text x={X(.5) - 8} y="24" textAnchor="start" fill="#a1bbb6">بداية التنفيذ</text>
      <path d={area} fill="url(#hvg)" />
      <line x1={X(0)} x2={X(1)} y1={Y(.3)} y2={Y(.3)} stroke="#a1bbb6" strokeWidth="1.5" />
      <line x1={X(.5)} x2={X(1)} y1={Y(thr)} y2={Y(thr)} stroke="#5fe3d2" strokeWidth="1.5" strokeDasharray="6 5" />
      <path d={d} fill="none" stroke="#a8f5ea" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={X(1)} cy={Y(.74)} r="6" fill="#a8f5ea" />
      <text x={X(0)} y={Y(.3) + 24} fill="#a1bbb6" textAnchor="start">خط البداية</text>
      <text x={X(1)} y={Y(thr) + 24} fill="#5fe3d2" textAnchor="end">الحد المتفق عليه</text>
      <text x={X(.8)} y={Y(.455)} fill="#ffffff" textAnchor="middle" fontWeight="600">الربح الإضافي</text>
      <text x={X(.25)} y={Y(0) + 26} fill="#a1bbb6" textAnchor="middle">قبل</text>
      <text x={X(.75)} y={Y(0) + 26} fill="#a1bbb6" textAnchor="middle">بعد</text>
    </svg>
  )
}

export function HVPartner() {
  return (
    <Chapter id="partner" wide label="شراكة نتيجتها قابلة للقياس" title={['نتفق على القياس', 'قبل ما يبدأ الشغل']} lead={<>أحيانًا يرتبط جزء من أتعابنا <K>بالربح الإضافي الفعلي</K>.</>}>
      <div className="hv-two hv-two-fig">
      <div className="glass hv-figbox" data-reveal><MeasureFig /></div>
      <div className="hv-stack">
      <p className="hv-pre" data-reveal>قبل ما نبدأ نتفق على:</p>
      <ol className="hv-chips" data-reveal>{['خط البداية', 'المؤشر', 'النتيجة المقصودة', 'طريقة حسابها', 'مسؤولية كل طرف'].map((x, k) => <li key={x}><b>{k + 1}</b>{x}</li>)}</ol>
      <p className="hv-text" data-reveal>المقابل ينحسب بعد ما يتحقق الربح، وفوق حد نتفق عليه. ويناسب الحالات اللي بياناتها واضحة وأثرها ينقاس.</p>
      </div>
      </div>
      <Quote>الشراكة الواضحة تعرف من البداية <K>إيش يقاس، وكيف، ومتى</K></Quote>
    </Chapter>
  )
}

/* 08 */
const FIELDS: [string, string, IconId][] = [
  ['تطوير أداء الشركات', 'المبيعات والتكاليف والعمليات وتجربة العميل', 'scan'],
  ['تطوير مستمر للشركة', 'فريق تطوير خارجي، باشتراك ونطاق متفق عليه', 'flow'],
  ['التسويق والمبيعات', 'رحلة العميل من الإعلان إلى الشراء', 'bag'],
  ['الاستثمار والعقار', 'نكتشف الفرص، وندرسها، ونطابقها مع المستثمر المناسب', 'house'],
  ['تطوير المشاريع ونماذج العمل', 'نموذج عمل يناسب السوق قبل التوسع', 'compass'],
  ['الحلول الرقمية والتشغيلية', 'مواقع وأنظمة وأتمتة، لما تكون هي الحل', 'web'],
  ['استقطاب المواهب والكفاءات', 'الكفاءة اللي تكمّل فريقك', 'talent'],
]

export function HVFields() {
  return (
    <Chapter id="fields" wide label="مجالات كُن" title={['حلول مختلفة', 'تجمعها قراءة واحدة للصورة']}>
      <ol className="hv-fields">
        {FIELDS.map(([t, b, ic], k) => {
          const talent = ic === 'talent'
          return (
            <li key={t} id={talent ? 'talent-field' : undefined} data-reveal>
              <b>{pad(k + 1)}</b>
              <h3><Icon id={ic} className="icon" />{t}</h3>
              <p>{b}</p>
              {talent && <a href="#/talent" className="hv-go" aria-label="صفحة المواهب">المواهب <span aria-hidden="true">←</span></a>}
            </li>
          )
        })}
      </ol>
      <Quote>ما نبدأ من خدمة جاهزة. <K>نبدأ من حالتك، وبعدها يتحدد الحل</K></Quote>
    </Chapter>
  )
}

/** Lines for the coal → diamond interlude (replaces its text on this test home). */
export const HV_INTERLUDE = {
  press: 'مو كل قيمة تبان…',
  reveal: 'من شكلها الأول',
  fact: { kick: 'بس الضغط لحاله', key: 'ما يصنع ألماس', q: 'إيش الفرق؟', a1: 'نفهم إيش بين أيدينا', a2: 'وإيش ممكن يتغير' },
  value: { kick: 'التحدي مو شيء نتحمله وخلاص…', lead: 'هو سؤال', key: 'يستحق الفهم' },
  within: { lead: 'عشان تظهر', key: 'قيمته', label: 'الفحم والألماس' },
}

/* 09 */
export function HVCoal() {
  return (
    <Chapter id="coal" wide label="الفحم والألماس" title={['مو كل قيمة تبان', 'من شكلها الأول']} lead="المظهر ما يحكي كل شيء عن الإمكان.">
      <div className="hv-two">
      <div className="hv-stack">
      <p className="hv-text-lg" data-reveal>بس الضغط لحاله ما يصنع ألماس. الفرق إننا نفهم <K>إيش بين أيدينا، وإيش ممكن يتغير</K>.</p>
      <dl className="hv-rows hv-rows-tight" data-reveal>
        <div><dt>في شركة</dt><dd>فريق يحتاج طريقة شغل تساعده</dd></div>
        <div><dt>وفي استثمار</dt><dd>أصل ينتظر استخدامًا أنسب</dd></div>
        <div><dt>وفي مشروع</dt><dd>فكرة تحتاج نموذجًا أقرب للسوق</dd></div>
      </dl>
      </div>
      <div className="hv-stack">
      <p className="hv-pre" data-reveal>التحدي سؤال يستحق الفهم:</p>
      <ol className="hv-index hv-index-big" data-reveal>
        {['إيش اللي يستنزف القيمة؟', 'إيش الإمكان اللي ما أخذ فرصته؟', 'وإيش الخطوة اللي ممكن تغيّر النتيجة؟'].map((q, k) => <li key={q}><b>{pad(k + 1)}</b><span>{q}</span></li>)}
      </ol>
      </div>
      </div>
    </Chapter>
  )
}

/* 10 */
const WORK = [
  { n: 'Telkomsel', en: true, tag: 'خبرة مهنية', b: 'استراتيجية دخول السوق السعودي لشركة اتصالات إندونيسية' },
  { n: 'Games Club', en: true, tag: 'منجز', b: 'تطوير التشغيل وتجربة الضيف والتدريب والشراكات' },
  { n: 'روسيلا', en: false, tag: 'بقيادة المؤسس', b: 'علامة عصائر من الفكرة إلى البيع' },
  { n: 'فرص عقارية واستثمارية', en: false, tag: 'مستمر', b: 'دراسة الخيارات، وتصور التشغيل، والمساهمة في التنفيذ' },
]

export function HVWork() {
  return (
    <Chapter id="work" wide label="من أعمال كُن" title={['كل مشروع بدأ بسؤال مختلف']}>
      <div className="hv-work">
        {WORK.map((w, k) => (
          <article key={w.n} className="glass" data-reveal>
            <p className="hv-w-top"><b>{pad(k + 1)}</b><span>{w.tag}</span></p>
            <h3 dir={w.en ? 'ltr' : undefined} className={w.en ? 'hv-en' : undefined}>{w.n}</h3>
            <p>{w.b}</p>
          </article>
        ))}
      </div>
      <div className="hv-work-foot" data-reveal>
        <p className="hv-text">كل مشروع بسياقه: البداية، والعمل، والنتيجة.</p>
        <a href="#/work" className="hv-go">كل الأعمال <span aria-hidden="true">←</span></a>
      </div>
    </Chapter>
  )
}

/* 12 */
const PARTIES = ['المستثمر', 'المالك', 'المشغّل', 'العميل', 'الفريق', 'المجتمع']
const CHECKS = ['نظامي وسليم؟', 'العائد يناسب المخاطرة؟', 'يصمد لو تغيرت الظروف؟', 'فيه خطة تشغيل وخروج؟', 'ينسجم مع السوق والتوقيت؟', 'يقوّي الشركة بدل ما تعتمد على شخص واحد؟']

export function HVPrinciples() {
  return (
    <Chapter id="principles" wide label="مبادئنا" title={['القيمة اللي تستمر', 'لازم تكون واضحة لأكثر من طرف']} lead="نشوف أثر القرار على كل الأطراف.">
      <ul className="hv-parties" data-reveal aria-label="الأطراف">{PARTIES.map((p) => <li key={p}>{p}</li>)}</ul>
      <div className="hv-two">
      <div className="hv-stack">
      <p className="hv-pre" data-reveal>ونسأل:</p>
      <ul className="hv-checks" data-reveal>{CHECKS.map((c) => <li key={c}><Icon id="check" className="icon" /><span>{c}</span></li>)}</ul>
      </div>
      <Quote>النمو اللي يكسر الإنسان أو يهز المشروع <K>مو النمو اللي نبحث عنه</K></Quote>
      </div>
    </Chapter>
  )
}

/* 13 */
export function HVFounder() {
  return (
    <section id="founder" className="band hv hv-founder" aria-labelledby="hv13">
      <div className="wrap">
        <div className="hv-fd glass" data-reveal>
          <p className="eyebrow"><span className="eyebrow-text">عن كُن</span></p>
          <h2 id="hv13" className="hv-fd-belief">نؤمن إن كل إنسان ومشروع عنده <em>إمكانات تستحق تنفهم</em></h2>
          <div className="hv-fd-grid">
            <p className="hv-fd-name">أنا خالد</p>
            <div>
              <p className="hv-text-lg">جمعت بين فهم طريقة تفكير الناس، وريادة الأعمال، وتطوير الأعمال.</p>
              <p className="hv-text-lg">ومن هنا بدأت كُن: <K>نرفع الوعي، ونبني علاقات حقيقية، ونطلق الإمكانات</K>.</p>
            </div>
          </div>
          <ul className="hv-creed">
            <li>نؤمن إن المشكلة ممكن تكون بداية حل</li>
            <li>وإن الأفكار تحتاج اختبارًا</li>
            <li>وإن القيمة ما تثبت بالكلام، <K>تظهر في أثر العمل</K></li>
          </ul>
        </div>
      </div>
    </section>
  )
}

/* 14 */
export function HVClose() {
  return (
    <section id="closing" className="band hv hv-close" aria-labelledby="hv14">
      <div className="wrap">
        <p className="eyebrow" data-reveal><span className="eyebrow-text">الخاتمة</span></p>
        <SplitReveal as="h2" id="hv14" className="display hv-h" text={['يمكن كنت تشوف', 'النتيجة وبس']} />
        <div className="hv-close-grid">
          <p className="hv-lead" data-reveal>وراها إنسان، وسوق، وتوقيت، وقرارات.</p>
          <p className="hv-text-lg" data-reveal>لما تقرأ الصورة كاملة، تشوف إن الإمكان كان موجود من البداية. اللي يتغير هو <K>طريقة النظر، وطريقة العمل</K>.</p>
        </div>
      </div>
    </section>
  )
}

/** Intake criteria shown on the start card. */
export const HV_OFFER = {
  eyebrow: 'الدراسة الأولية',
  title: HV_CTA,
  includes: ['معلومات كافية عن الحالة', 'مسألة واضحة', 'استعداد للتغيير وقياس أثره'],
  value: 'نراجع الحالات اللي تتوفر فيها هذي الشروط',
}
