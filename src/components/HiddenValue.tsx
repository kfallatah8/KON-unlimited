// Test home: khalid's «مو كل قيمة تبان من أول نظرة» copy (2026-12-01) set in the KON Glass design.
// Arabic only; the English site keeps the current home.
import { useEffect, useState } from 'react'
import { SplitReveal } from './SplitReveal'
import { Rich } from './Rich'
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

// The chapter number comes from the site-wide .band counter (01–14 in this order).
function Eyebrow({ t, center }: { n: string; t: string; center?: boolean }) {
  return <p className={`eyebrow${center ? ' centered' : ''}`} data-reveal><span className="eyebrow-text">{t}</span></p>
}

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
        <p className="eyebrow hero-fade"><span className="eyebrow-text">تطوير أعمال · استثمار · تشغيل · ابتكار</span></p>
        <h1 id="hero-title" className="hero-title hero-statement">
          {['مو كل قيمة', 'تبان من أول نظرة'].map((l, k) => <span key={l} className="hs-line" style={{ transitionDelay: `${0.15 + k * 0.22}s` }}>{l}</span>)}
        </h1>
        <div className="hero-ask hero-fade hv-maybe">
          <p className="ha-stage" key={i} aria-hidden="true">
            <span className="ha-who">يمكن تكون في</span>
            <span className="ha-q">{ROT[i]}</span>
          </p>
          <ol className="ha-dots" aria-hidden="true">{ROT.map((x, j) => <li key={x} className={j === i ? 'is-on' : ''} />)}</ol>
          <ul className="sr-only">{ROT.map((x) => <li key={x}>يمكن تكون في {x}</li>)}</ul>
        </div>
        <p className="hero-lede hero-fade">كُن تقرأ الأرقام مع <strong className="kw">الناس والسوق والتشغيل والتوقيت</strong>. عشان تتضح الإمكانات، ويصير القرار مبنيًا على صورة كاملة.</p>
        <div className="hero-ctas hero-fade"><MagneticButton href="#start">{HV_CTA}</MagneticButton></div>
      </div>
      <a href="#result" className="scroll-cue"><b className="breath-ring" aria-hidden="true" /><span>انزل</span><i aria-hidden="true" /></a>
    </section>
  )
}

export function HVResult() {
  const rows = [
    ['المبيعات زادت', 'بس الربح ما تحرك'],
    ['الطلبات توصل', 'بس كثير منها ما يكمل'],
    ['الفريق يشتغل', 'بس أثر الجهد مو واضح'],
    ['أو فيه فرصة استثمارية', 'بس الخيارات كثيرة والصورة ناقصة'],
  ]
  return (
    <section id="result" className="band hv" aria-labelledby="hv1">
      <div className="wrap hv-split">
        <div>
          <Eyebrow n="01" t="النتيجة" />
          <SplitReveal as="h2" id="hv1" className="display" text={['اللي ظاهر قدامك نتيجة', 'وراها تفاصيل صنعتها']} />
        </div>
        <div>
          <div className="hv-gaps glass" data-reveal>
            {rows.map(([a, b]) => <p key={a}><span>{a}،</span><em>{b}</em></p>)}
          </div>
          <p className="body-lg" data-reveal>في هذي الحالات، ما يكفي نعرف إيش صار. نحتاج نفهم <strong className="kw">إيش اللي أدى له، وإيش نقدر نغيّر</strong>.</p>
          <p className="body-lg hv-mute" data-reveal>أحيانًا تكون الفرصة في خطوة صغيرة داخل مسار طويل. وأحيانًا تحتاج نرجع للسوق أو نموذج العمل أو طريقة التشغيل.</p>
        </div>
      </div>
    </section>
  )
}

const STAGES = [
  ['الإعلان', 'هل رسالته واضحة؟ وهل وصل للشخص المناسب؟'],
  ['الطلب', 'كم واحد ترك بياناته؟ وكم واحد منهم مهتم فعلًا؟'],
  ['التواصل', 'كم انتظر العميل؟ وهل فهم الفريق احتياجه؟'],
  ['العرض', 'هل انعرض عليه العقار أو الخدمة المناسبة له؟'],
  ['المتابعة', 'إذا ما قرر، هل عرف الفريق السبب؟ وهل رجع له في الوقت المناسب؟'],
]

export function HVJourney() {
  const [cut, setCut] = useState(2)
  return (
    <section id="journey" className="band hv" aria-labelledby="hv2">
      <div className="wrap">
        <div className="narrow center sec-head">
          <Eyebrow n="02" t="من أول خطوة إلى النتيجة" center />
          <SplitReveal as="h2" id="hv2" className="display" text="العميل ما يختفي فجأة" />
          <p className="body-lg" data-reveal>خلّينا ناخذ شركة عقارية تستثمر في التسويق.</p>
        </div>
        <ol className="hv-steps" data-reveal>
          {['يطلع الإعلان', 'يوصل للعميل', 'يترك بياناته', 'يتواصل معاه فريق المبيعات', 'ينعرض عليه خيار', 'وبعدها يقرر'].map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="hv-note center" data-reveal>كل مرحلة تأثر على اللي بعدها، اضغط على أي مرحلة وشوف وين ممكن يوقف المسار</p>
        <div className="hv-route" data-reveal>
          {STAGES.map(([t, q], k) => (
            <button key={t} type="button" className={`hv-stage glass${k === cut ? ' is-cut' : ''}${k > cut ? ' is-after' : ''}`} onClick={() => setCut(k)} aria-pressed={k === cut}>
              <span className="hv-sn" dir="ltr">{k + 1}</span>
              <b>{t}</b>
              <span>{q}</span>
              <i>هنا ممكن يوقف المسار</i>
            </button>
          ))}
        </div>
        <div className="hv-split hv-mt">
          <p className="body-lg" data-reveal>لو قيّمنا الحملة بعدد الطلبات بس، ما حنعرف فين تنقطع الرحلة. لكن لما نربط الإعلان بالطلب والتواصل والعرض والبيع، <strong className="kw">يبدأ السبب يبان</strong>.</p>
          <ul className="hv-maybes" data-reveal>
            <li>يمكن المشكلة في الاستهداف</li><li>يمكن في طريقة التواصل</li><li>ويمكن في أكثر من مرحلة مع بعض</li>
          </ul>
        </div>
        <p className="hv-punch" data-reveal>قبل ما تزيد الصرف، اعرف <strong className="kw">فين يوقف المسار</strong></p>
      </div>
    </section>
  )
}

export function HVContext() {
  const kinds: [string, string][] = [['solid', 'شيء توضحه البيانات'], ['ring', 'احتمال يحتاج إلى اختبار'], ['dash', 'معلومة ناقصة لازم تتوفر'], ['turn', 'قرار ممكن يتغير بناءً على النتيجة']]
  return (
    <section id="read" className="band hv" aria-labelledby="hv3">
      <div className="wrap hv-split">
        <div>
          <Eyebrow n="03" t="قراءة الصورة" />
          <SplitReveal as="h2" id="hv3" className="display" text="كل رقم له سياق" />
          <dl className="hv-ctx" data-reveal>
            <div><dt>في الشركة</dt><dd>ممكن نقرأ بيانات الحملات والمبيعات والتكاليف والإيرادات وأداء الفريق.</dd></div>
            <div><dt>في العقار</dt><dd>ممكن نقرأ الموقع والطلب والإشغال والاستخدامات والتشغيل.</dd></div>
            <div><dt>في الاستثمار</dt><dd>ممكن نقارن العائد المتوقع بالتكلفة والمخاطر والبدائل والتوقيت.</dd></div>
          </dl>
        </div>
        <div>
          <p className="body-lg" data-reveal>نراجع المعلومات المرتبطة بالسؤال، ونربطها بالسوق والعميل وطريقة العمل. بعدها نفرق بين:</p>
          <ul className="hv-kinds">
            {kinds.map(([k, t]) => <li key={k} className="glass" data-reveal><i className={`hv-k hv-k-${k}`} aria-hidden="true" />{t}</li>)}
          </ul>
          <p className="body-lg hv-mute" data-reveal>ما نحتاج كل البيانات. نحتاج المعلومات اللي تساعدنا نشوف القرار بوضوح. ونركز على مؤشرات العمل؛ <strong className="kw">ما نطلب بيانات شخصية ما لها داعي</strong>.</p>
        </div>
      </div>
    </section>
  )
}

const QS = ['هل فيه طلب واضح؟', 'هل الاستخدام يناسب الموقع والناس؟', 'هل العائد يستاهل التكلفة والمخاطر؟', 'إيش يصير لو قل الطلب أو زادت التكاليف؟', 'هل فيه طريقة تشغيل واقعية وخطة خروج واضحة؟']

export function HVInvest() {
  return (
    <section id="invest" className="band hv" aria-labelledby="hv4">
      <div className="wrap hv-split">
        <div>
          <Eyebrow n="04" t="فرصة الاستثمار" />
          <SplitReveal as="h2" id="hv4" className="display" text={['مو كل فرصة مناسبة', 'لمجرد إنها متاحة']} />
          <p className="body-lg" data-reveal>قدام المستثمر أكثر من خيار. وكل خيار له سوقه وتكلفته ومخاطره وطريقة تشغيله.</p>
          <p className="body-lg hv-mute" data-reveal>كُن تساعد على دراسة الفرص، ومقارنة البدائل، وفهم أفضل استخدام للأصل. وننظر إلى احتياج السوق، وحالة الموقع، والتوقيت، والأنظمة، وطريقة تحقيق العائد.</p>
        </div>
        <div>
          <div className="hv-qbox glass" data-reveal>
            <p className="hv-qhead">ما نوقف عند: «كم ممكن يطلع؟»<br /><span>نسأل كمان:</span></p>
            <ul className="hv-qs">{QS.map((q) => <li key={q}>{q}</li>)}</ul>
          </div>
          <p className="hv-punch" data-reveal>الفرصة الجيدة مو أعلى رقم في أفضل احتمال. هي خيار <strong className="kw">مفهوم، ومناسب للتوقيت، وقابل للتنفيذ</strong></p>
        </div>
      </div>
    </section>
  )
}

const LENSES: [string, string, IconId][] = [
  ['الإنسان', 'إيش يحتاج العميل؟ وإيش يساعد الموظف يقدم أفضل ما عنده؟', 'mask'],
  ['الرقم', 'فين يتغير الأداء؟ وإيش المؤشر اللي يوضح الفرق؟', 'calc'],
  ['السوق', 'إيش اللي يطلبه الناس؟ وإيش البدائل الموجودة؟', 'compass'],
  ['التوقيت', 'إيش اللي تغير؟ وهل التغيير يفتح فرصة أو يرفع المخاطر؟', 'session'],
  ['التشغيل', 'هل يقدر الفريق ينفذ؟ وهل يستمر التحسين بعد انتهاء المشروع؟', 'flow'],
]

export function HVWay() {
  return (
    <section id="approach" className="band hv" aria-labelledby="hv5">
      <div className="wrap">
        <div className="narrow center sec-head">
          <Eyebrow n="05" t="طريقة كُن" center />
          <SplitReveal as="h2" id="hv5" className="display" text={['نقرأ الإنسان والرقم والسوق', 'في نفس الوقت']} />
        </div>
        <ol className="hv-lenses">
          {LENSES.map(([t, b, ic], k) => (
            <li key={t} className="glass" data-reveal style={{ transitionDelay: `${k * 80}ms` }}>
              <Icon id={ic} className="icon icon-lg" />
              <h3>{t}</h3>
              <p>{b}</p>
            </li>
          ))}
        </ol>
        <div className="narrow center hv-mt">
          <p className="body-lg" data-reveal>بعدها نرتب الخيارات بحسب قيمتها وتكلفتها ومخاطرها وقدرة الفريق على تنفيذها.</p>
          <p className="hv-punch center" data-reveal>مو المهم نطلع بتوصيات أكثر. المهم نعرف <strong className="kw">أي قرار يستاهل يتحول إلى عمل</strong></p>
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  ['نفهم الهدف', 'إيش النتيجة اللي تهمك؟ وإيش القرار اللي تحتاج تحسمه؟'],
  ['نراجع الوضع', 'نقرأ المعلومات والسوق والعميل والتشغيل، بحسب طبيعة الحالة.'],
  ['نحدد الأولوية', 'نوضح فين توجد فرصة أو فجوة، وإيش يحتاج اختبار قبل القرار.'],
  ['نبني طريقة العمل', 'نتفق على النطاق والمخرجات والمدة ومسؤولية كل طرف.'],
  ['نتابع الأثر', 'نراجع المؤشرات وخط البداية، ونشوف إيش تغير بعد التطبيق.'],
]

export function HVProcess() {
  return (
    <section id="process" className="band hv" aria-labelledby="hv6">
      <div className="wrap">
        <div className="narrow center sec-head">
          <Eyebrow n="06" t="من الإمكان إلى أثر" center />
          <SplitReveal as="h2" id="hv6" className="display" text={['نفهم، نختار', 'ونشتغل على اللي يستاهل']} />
        </div>
        <ol className="hv-proc" data-reveal>
          {STEPS.map(([t, b], k) => <li key={t}><span dir="ltr">{k + 1}</span><h3>{t}</h3><p>{b}</p></li>)}
        </ol>
        <p className="body-lg center hv-mute hv-mt" data-reveal style={{ marginInline: 'auto' }}>بعض الأعمال تبدأ بدراسة واضحة. وبعضها يحتاج تطويرًا مستمرًا أو تشغيلًا أو حلًا رقميًا. شكل التعاون يتحدد من طبيعة المسألة.</p>
      </div>
    </section>
  )
}

function MeasureFig() {
  // Concept only, no numbers: time runs right to left (RTL), line climbs after the start.
  const X = (v: number) => 470 - v * 440
  const Y = (v: number) => 230 - v * 200
  const act: [number, number][] = [[0, .3], [.12, .31], [.24, .29], [.36, .3], [.5, .36], [.62, .45], [.74, .56], [.86, .63], [1, .7]]
  const d = act.map(([x, y], k) => `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('')
  const thr = .42
  const area = `M${X(.55)} ${Y(thr)} ` + act.filter(([x]) => x >= .55).map(([x, y]) => `L${X(x).toFixed(1)} ${Y(Math.max(thr, y)).toFixed(1)}`).join(' ') + ` L${X(1)} ${Y(thr)} Z`
  return (
    <svg viewBox="0 0 500 270" className="hv-fig" role="img" aria-label="خط البداية، والحد المتفق عليه، والربح الإضافي بعد التنفيذ">
      <line x1={X(0)} x2={X(1)} y1={Y(0)} y2={Y(0)} stroke="rgba(168,245,234,.18)" />
      <line x1={X(.5)} x2={X(.5)} y1="18" y2={Y(0)} stroke="rgba(168,245,234,.35)" strokeDasharray="3 5" />
      <text x={X(.5) - 6} y="28" textAnchor="start" fill="#a1bbb6">بداية التنفيذ</text>
      <path d={area} fill="rgba(168,245,234,.16)" />
      <line x1={X(0)} x2={X(1)} y1={Y(.3)} y2={Y(.3)} stroke="#a1bbb6" strokeWidth="1.5" />
      <line x1={X(.5)} x2={X(1)} y1={Y(thr)} y2={Y(thr)} stroke="#5fe3d2" strokeWidth="1.5" strokeDasharray="6 5" />
      <path d={d} fill="none" stroke="#a8f5ea" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx={X(1)} cy={Y(.7)} r="5" fill="#a8f5ea" />
      <text x={X(0)} y={Y(.3) + 22} fill="#a1bbb6" textAnchor="start">خط البداية</text>
      <text x={X(1)} y={Y(thr) + 22} fill="#5fe3d2" textAnchor="end">الحد المتفق عليه</text>
      <text x={X(.86)} y={Y(.56) + 4} fill="#eaf4f1" textAnchor="middle">الربح الإضافي</text>
      <text x={X(.25)} y={Y(0) + 24} fill="#a1bbb6" textAnchor="middle">قبل</text>
      <text x={X(.78)} y={Y(0) + 24} fill="#a1bbb6" textAnchor="middle">بعد</text>
    </svg>
  )
}

export function HVPartner() {
  return (
    <section id="partner" className="band hv" aria-labelledby="hv7">
      <div className="wrap hv-split">
        <div>
          <Eyebrow n="07" t="شراكة نتيجتها قابلة للقياس" />
          <SplitReveal as="h2" id="hv7" className="display" text={['نتفق على القياس', 'قبل ما يبدأ الشغل']} />
          <p className="body-lg" data-reveal>في بعض الحالات، ممكن يكون جزء من الأتعاب مرتبطًا <strong className="kw">بتحسن فعلي في الأداء أو الربح الإضافي</strong>.</p>
          <p className="body-lg hv-mute" data-reveal>قبل التنفيذ، نتفق على:</p>
          <ul className="hv-chips" data-reveal>{['خط البداية', 'المؤشر', 'النتيجة المقصودة', 'طريقة حسابها', 'مسؤولية كل طرف'].map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="body-lg hv-mute" data-reveal>وإذا كان فيه مقابل على الربح الإضافي، نتفق على طريقة احتسابه بعد تحققه، وعلى الحد اللي يبدأ بعده. ما يُحسب المقابل على توقع أو رقم ما نقدر نربطه بالشغل المتفق عليه.</p>
          <p className="body-lg hv-mute" data-reveal>هذا النموذج يناسب الحالات اللي فيها بيانات واضحة، وقدرة على تطبيق التغيير، وإمكانية لقياس أثره. وإذا ما توفرت هذي الشروط، نحدد طريقة تعاون مختلفة.</p>
        </div>
        <div>
          <div className="glass hv-figbox" data-reveal><MeasureFig /></div>
          <p className="hv-punch" data-reveal>الشراكة الواضحة تعرف من البداية <strong className="kw">إيش يقاس، وكيف، ومتى</strong></p>
        </div>
      </div>
    </section>
  )
}

const FIELDS: [string, string, IconId][] = [
  ['تطوير أداء الشركات', 'نراجع المبيعات والتكاليف والعمليات وتجربة العميل، ونحدد فرص التحسين ومؤشرات متابعتها.', 'scan'],
  ['تطوير مستمر للشركة', 'تعمل كُن كفريق تطوير خارجي يساعد على ترتيب الأولويات ومتابعة المبادرات وتحسين مؤشرات الأداء، ضمن اشتراك ونطاق متفق عليه.', 'flow'],
  ['التسويق والمبيعات', 'نقرأ رحلة العميل من الإعلان إلى الشراء، ونحدد فين تتعطل الخطوات، وإيش اللي يحتاج يتغير.', 'bag'],
  ['الاستثمار والعقار', 'ندرس السوق والفرص والجدوى ونسب الإشغال وبدائل استخدام الأصول، ونبني صورة تساعد على مقارنة الخيارات.', 'house'],
  ['تطوير المشاريع ونماذج العمل', 'نساعد على فهم العميل والسوق، وبناء نموذج عمل، وتحديد إيش يحتاج المشروع قبل التوسع أو التشغيل.', 'compass'],
  ['الحلول الرقمية والتشغيلية', 'نطور مواقع وأنظمة وأدوات وأتمتة، أو نحسن طريقة العمل، لما تكون هي الاستجابة المناسبة للاحتياج.', 'web'],
]

export function HVFields() {
  return (
    <section id="fields" className="band hv" aria-labelledby="hv8">
      <div className="wrap">
        <div className="narrow center sec-head">
          <Eyebrow n="08" t="مجالات كُن" center />
          <SplitReveal as="h2" id="hv8" className="display" text={['حلول مختلفة', 'تجمعها قراءة واحدة للصورة']} />
        </div>
        <div className="hv-fields">
          {FIELDS.map(([t, b, ic], k) => (
            <article key={t} className="glass" data-reveal style={{ transitionDelay: `${(k % 3) * 80}ms` }}>
              <Icon id={ic} className="icon icon-lg" /><h3>{t}</h3><p>{b}</p>
            </article>
          ))}
          <article className="glass hv-wide" data-reveal>
            <Icon id="talent" className="icon icon-lg" />
            <h3>استقطاب المواهب والكفاءات</h3>
            <p>نفهم الدور والفجوة داخل الفريق، ونستقطب كفاءات تناسب احتياجك وتكمل فريقك. نراعي المهارات وطبيعة العمل وكيف يتكامل الموظف مع بقية الفريق.</p>
            <a href="#/talent" className="link-btn">المواهب <span aria-hidden="true">←</span></a>
          </article>
        </div>
        <p className="hv-punch center" data-reveal>كُن ما تبدأ من خدمة جاهزة وتحاول تناسبها على الجميع. <strong className="kw">تبدأ من الحالة، وبعدها يتحدد الحل</strong></p>
      </div>
    </section>
  )
}

/** Lines for the coal → diamond interlude (replaces its text on this test home). */
export const HV_INTERLUDE = {
  press: 'مو كل قيمة تبان…',
  reveal: 'من شكلها الأول',
  fact: { kick: 'بس الضغط لحاله', key: 'ما يصنع ألماس', q: 'اللي يفرق؟', a1: 'نفهم إيش بين أيدينا', a2: 'وإيش ممكن يتغير' },
  value: { kick: 'التحدي مو شيء نتحمله وخلاص…', lead: 'هو سؤال', key: 'يستحق الفهم' },
  within: { lead: 'عشان تظهر', key: 'قيمته', label: 'الفحم والألماس' },
}

export function HVCoal() {
  return (
    <section id="coal" className="band hv" aria-labelledby="hv9">
      <div className="wrap hv-split">
        <div>
          <Eyebrow n="09" t="الفحم والألماس" />
          <SplitReveal as="h2" id="hv9" className="display" text={['مو كل قيمة تبان', 'من شكلها الأول']} />
          <p className="body-lg" data-reveal>نحب صورة الفحم والألماس، لأنها تذكرنا إن المظهر ما يحكي كل شيء عن الإمكان.</p>
          <p className="body-lg hv-mute" data-reveal>بس الضغط لحاله ما يصنع ألماس، ومو كل تحدٍّ يتحول لفرصة من نفسه.</p>
          <p className="body-lg hv-mute" data-reveal>اللي يفرق هو إننا نفهم <strong className="kw">إيش بين أيدينا</strong>، وإيش الظروف اللي تأثر عليه، وإيش ممكن يتغير عشان تظهر قيمته.</p>
        </div>
        <div>
          <ul className="hv-where">
            <li className="glass" data-reveal><b>في شركة،</b> يمكن تكون القيمة في فريق يحتاج طريقة شغل تساعده.</li>
            <li className="glass" data-reveal><b>وفي استثمار،</b> يمكن تكون في أصل ينتظر استخدامًا أنسب.</li>
            <li className="glass" data-reveal><b>وفي مشروع،</b> يمكن تكون في فكرة تحتاج نموذجًا أقرب للسوق.</li>
          </ul>
          <p className="body-lg" data-reveal>ما نشوف التحدي شيء لازم نتحمله وخلاص. نشوفه سؤال يستحق الفهم:</p>
          <ol className="hv-three" data-reveal>
            <li>إيش اللي يستنزف القيمة؟</li>
            <li>إيش الإمكان اللي ما أخذ فرصته؟</li>
            <li>وإيش الخطوة اللي ممكن تغيّر النتيجة؟</li>
          </ol>
        </div>
      </div>
    </section>
  )
}

const WORK = [
  { n: 'Telkomsel', en: true, tag: 'خبرة مهنية', b: 'تطوير أعمال وبناء استراتيجية دخول السوق السعودي لشركة الاتصالات الإندونيسية.' },
  { n: 'Games Club', en: true, tag: 'منجز', b: 'تطوير جوانب من التشغيل وتجربة الضيف، شملت القائمة والتدريب وإجراءات العمل والشراكات.' },
  { n: 'روسيلا', en: false, tag: 'بقيادة المؤسس', b: 'بناء علامة عصائر من الفكرة إلى المنتج والتشغيل والبيع.' },
  { n: 'فرص عقارية واستثمارية', en: false, tag: 'مستمر', b: 'دراسة خيارات، وتطوير تصورات تشغيلية واستثمارية، والمساهمة في تنفيذ بعض الفرص.' },
]

export function HVWork() {
  return (
    <section id="work" className="band hv" aria-labelledby="hv10">
      <div className="wrap">
        <div className="narrow center sec-head">
          <Eyebrow n="10" t="من أعمال كُن" center />
          <SplitReveal as="h2" id="hv10" className="display" text="كل مشروع بدأ بسؤال مختلف" />
        </div>
        <div className="hv-work">
          {WORK.map((w) => (
            <article key={w.n} className="case glass" data-reveal>
              <p className="case-meta"><span>{w.tag}</span></p>
              <h3 dir={w.en ? 'ltr' : undefined} className={w.en ? 'hv-en' : undefined}>{w.n}</h3>
              <p>{w.b}</p>
            </article>
          ))}
        </div>
        <p className="body-lg center hv-mute hv-mt" data-reveal style={{ marginInline: 'auto' }}>كل مشروع يُعرض بسياقه: نقطة البداية، والعمل اللي تم، والنتيجة، والفترة اللي تحققت فيها.</p>
        <p className="center" data-reveal><a href="#/work" className="link-btn">كل الأعمال <span aria-hidden="true">←</span></a></p>
      </div>
    </section>
  )
}

const PARTIES = ['المستثمر', 'المالك', 'المشغّل', 'العميل', 'الفريق', 'المجتمع']
const CHECKS = ['هل العمل سليم ومسموح؟', 'هل العائد يناسب مستوى المخاطرة؟', 'هل يصمد لو قل الطلب أو زادت التكاليف؟', 'هل فيه خطة تشغيل وخروج؟', 'هل ينسجم مع السوق والتوقيت؟', 'وهل يساعد الشركة تصير أقوى وأقل اعتمادًا على شخص واحد؟']

export function HVPrinciples() {
  return (
    <section id="principles" className="band hv" aria-labelledby="hv12">
      <div className="wrap hv-split">
        <div>
          <Eyebrow n="12" t="مبادئنا" />
          <SplitReveal as="h2" id="hv12" className="display" text={['القيمة اللي تستمر', 'لازم تكون واضحة لأكثر من طرف']} />
          <p className="body-lg" data-reveal>في كُن، ننظر إلى أثر القرار على:</p>
          <ul className="hv-chips hv-parties" data-reveal>{PARTIES.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
        <div>
          <p className="body-lg" data-reveal>ونسأل:</p>
          <ul className="hv-checks glass" data-reveal>{CHECKS.map((c) => <li key={c}><Icon id="check" className="icon li-check" />{c}</li>)}</ul>
          <p className="hv-punch" data-reveal>النمو اللي يضغط الإنسان، أو يعرّض المشروع لهشاشة أكبر، <strong className="kw">مو النمو اللي نبحث عنه</strong></p>
        </div>
      </div>
    </section>
  )
}

export function HVFounder() {
  return (
    <section id="founder" className="band founder" aria-labelledby="hv13">
      <div className="wrap">
        <div className="fd-card" data-reveal>
          <p className="eyebrow centered"><span className="eyebrow-text">عن كُن</span></p>
          <h2 id="hv13" className="display hv-fd-title">نؤمن إن كل إنسان ومشروع عنده إمكانات تستحق تُفهم</h2>
          <p className="fd-name">أنا خالد</p>
          <p className="fd-intro">جمعت تجربتي بين الاهتمام بطريقة تفكير الناس، وريادة الأعمال، وتطوير الأعمال، والعمل على مشاريع في مجالات مختلفة.</p>
          <p className="fd-intro">من هذي التجارب بدأت كُن: <strong className="kw">نرفع الوعي، ونبني علاقات حقيقية، ونساعد الناس والمشاريع يطلقوا إمكاناتهم</strong>.</p>
          <div className="hv-belief">
            <p>نؤمن إن المشكلة ممكن تكون بداية حل</p>
            <p>وإن الأفكار تحتاج اختبارًا</p>
            <p>وإن القيمة ما تثبت بالكلام؛ <strong className="kw">تظهر في أثر العمل</strong></p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HVClose() {
  return (
    <section id="closing" className="band hv" aria-labelledby="hv14">
      <div className="wrap narrow center">
        <Eyebrow n="14" t="الخاتمة" center />
        <SplitReveal as="h2" id="hv14" className="display" text="يمكن كنت تشوف النتيجة وبس" />
        <p className="body-lg center" data-reveal style={{ marginInline: 'auto' }}>لكن وراها إنسان، وسوق، وتوقيت، وطريقة تشغيل، وقرارات تتصل ببعض.</p>
        <p className="body-lg center hv-mute" data-reveal style={{ marginInline: 'auto' }}>ولما تنقري الصورة كاملة، ممكن يبان إن الإمكان كان موجودًا من البداية؛ <Rich text="اللي احتاج يتغير هو **طريقة النظر، أو طريقة العمل**" />.</p>
      </div>
    </section>
  )
}

/** Short intake criteria shown on the start card. */
export const HV_OFFER = {
  eyebrow: 'الدراسة الأولية',
  title: HV_CTA,
  includes: ['معلومات كافية عن الحالة', 'مسألة واضحة', 'استعداد للعمل على التغيير', 'وقياس أثره'],
  value: 'تراجع كُن الحالات اللي تتوفر فيها هذي الشروط',
}
