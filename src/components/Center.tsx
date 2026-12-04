// «كُن» centered homepage (AR), 2026-12-04. One centered column, one story, one action.
// Journey: the question that is yours (hero) → the scene you live → how we see it → proof →
// what happens if you start → try it on your numbers → talent → who is behind it → questions
// before you book → the coal-to-diamond moment → the first session.
// Each chapter shows what matters; the rest sits behind «التفاصيل», never anything critical.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useContent } from '../content/useContent'
import type { CaseItem, IconId, Persona } from '../content/site'
import { startOnboarding } from '../state/store'
import { chipPain } from './Onboarding'
import { CountUp } from './Elevate'
import { Hl } from './SplitReveal'
import { Rich } from './Rich'
import { Tool } from './Tools'
import type { ToolId } from '../content/solutions'
import { MagneticButton } from './MagneticButton'
import { Icon } from './Icons'
import { isPostHogConfigured, posthog } from '../lib/posthog'

const pad = (n: number) => String(n).padStart(2, '0')
const track = (event: string, props: Record<string, unknown> = {}) => { if (isPostHogConfigured) posthog.capture(event, props) }
const BOOK = 'احجز جلستك المجانية'

/* ================= copy ================= */
const HERO = {
  kicker: 'KON Unlimited · تشغيل · تطوير أعمال · ابتكار',
  qs: [
    { who: 'لصاحب الشركة', q: 'مبيعاتك كل سنة أعلى…', q2: 'ليش ربحك ما يتحرك معها؟' },
    { who: 'للمطاعم والمقاهي', q: 'الصالة مليانة كل ليلة…', q2: 'وآخر الشهر الحساب ما يفرّح؟' },
    { who: 'لصاحب القرار', q: 'تاخذ يوم إجازة…', q2: 'وجوالك ما يسكت لحظة؟' },
    { who: 'للمدير', q: 'فريقك مشغول من الصبح لليل…', q2: 'طيب وين يروح الوقت؟' },
    { who: 'للمطوّر العقاري', q: 'مشروعك جاهز على الورق…', q2: 'ومحد يدفع قبل ما يشوف؟' },
    { who: 'للمستثمر', q: 'فلوسك تشتغل لك…', q2: 'ولا أنت اللي تشتغل لها؟' },
    { who: 'لرائد الأعمال', q: 'فكرتك واضحة في راسك…', q2: 'بس مين بيدفع فيها أول ريال؟' },
    { who: 'للي يفكّر يتوسّع', q: 'الفرع الثاني بيضاعف ربحك…', q2: 'ولا بيضاعف مشاكلك؟' },
  ],
  answer: 'كل سؤال منها له جواب، وغالبًا **الجواب موجود داخل شركتك**',
  lede: 'نقرأ عميلك وفريقك وأرقامك بعين أخصائي نفسي، وننزل معك الميدان لين يتحرك الربح',
  micro: '30 دقيقة · مجانًا · بدون أي التزام',
  secondary: 'شوف نتائجنا',
  pause: 'إيقاف تبديل الأسئلة',
  play: 'تشغيل تبديل الأسئلة',
}

const SCENE = {
  k: 'المشهد',
  title: ['تعرف هالمشهد؟'],
  lines: [
    'تصحى قبل الكل، وتفتح جوالك قبل عيونك',
    'طلبية متأخرة، موظف غايب، عميل زعلان، ورقم مبيعات أمس حلو…',
    'بس ما يشبه اللي في حسابك',
  ],
  turn: 'المشكلة مو إنك ما تشتغل كفاية',
  turn2: 'المشكلة إن فيه شي **ما أحد شافه للحين**',
  pick: 'قلنا وين تحس إنها تعلّق معك، ونبدأ من عندك',
}

const LENS = {
  k: 'طريقتنا',
  title: ['ورا كل رقم', 'قرار إنسان'],
  lede: 'عميل تردّد عند الكاشير، موظف تعب وما قال، مدير استعجل في قرار… الأرقام تقول لك **وش صار**، واحنا نكشف لك **ليش صار**',
  pillars: [
    { icon: 'mind', t: 'نقرأ الإنسان', q: 'العميل يقرر بمشاعره، وبعدين يبرّر بعقله', b: 'نشوف عميلك وفريقك **بعين أخصائي نفسي**: ليش يشتري، ليش يتردد، ليش ما يرجع، وليش الموظف يقاوم التغيير. ونعالج السبب، مو العَرَض' },
    { icon: 'field', t: 'ننزل الميدان', q: 'التقرير اللي ما يصير عادة، مكانه الدرج', b: 'ما نسلّمك ملف ونختفي، نبني معك، وندرّب فريقك، ونتابع لين يصير الجديد **عادة يومية** تكمل حتى بعد ما نطلع' },
    { icon: 'aligned', t: 'نربح لما تربح', q: 'لما تكون مصلحتنا من مصلحتك، تختفي نص الأسئلة', b: 'أتعابنا **مربوطة بالنتيجة**، ونكتب طريقة الربط معك بوضوح قبل لا نبدأ' },
  ],
  more: 'كيف نقرأ الإنسان',
}

const PROOF = {
  k: 'نتائجنا',
  title: ['أرقام من الميدان', 'مو من العروض'],
  lede: 'كل رقم هنا حقيقي، وكل مشروع مكتوب بحالته زي ما هي',
  more: 'القصة ورا كل رقم',
}

const PATH = {
  k: 'إذا بدأنا',
  title: ['من أول مكالمة', 'لين يتحرك الرقم'],
  steps: [
    { t: 'نسمعك', d: '30 دقيقة مجانية', b: 'تحكي لنا وين تحس إنها تعلّق، ونسأل الأسئلة اللي محد سألك إياها' },
    { t: 'نقرأ', d: 'ثمان زوايا', b: 'نشوف شركتك من الداخل: العميل، الفريق، التشغيل، الأرقام، وتطلع بخريطة مكتوبة وأهم 3 فرص' },
    { t: 'نشتغل معك', d: 'في الميدان', b: 'ننفّذ مع فريقك خطوة بخطوة، ونقيس كل شهر، لين يصير التغيير جزء من يومكم' },
  ],
  more: 'الخدمات اللي نشتغل فيها',
  services: [
    { icon: 'scan', t: 'التشخيص', b: 'نقرأ شركتك من ثمان زوايا، وتعرف بالضبط وين يتسرّب ربحك' },
    { icon: 'compass', t: 'الاستراتيجية', b: 'وجهة واضحة، وقائمة باللي لازم توقفه عشان توصل أسرع' },
    { icon: 'flow', t: 'العمليات', b: 'نشيل اللي يبطّئ فريقك، فينجز أكثر بتكلفة أقل' },
    { icon: 'mask', t: 'المتسوق الخفي', b: 'نجيك كعميل عادي، ونشوف اللي يشوفه عميلك فعلًا' },
    { icon: 'web', t: 'الحلول الرقمية', b: 'أداة مفصّلة على مقاس شغلك، وتبقى ملكك' },
    { icon: 'ai', t: 'الذكاء الاصطناعي', b: 'يشتغل شغل فريق كامل في التحليل والمتابعة، والقرار يبقى بيدك' },
  ],
}

const TRY = {
  k: 'جرّب بنفسك',
  title: ['وين يضيع ربحك؟', 'احسبها في دقيقة'],
  lede: 'ثلاث أسئلة يتجاهلها أغلب أصحاب الأعمال، وأرقامك **ما تطلع من جهازك**',
}

const TALENT = {
  k: 'المواهب',
  title: ['فيه ناس قادرين على أكثر', 'بس محد سألهم'],
  lede: 'الموهبة ما تبان في السيرة الذاتية، تبان في **طريقة التفكير**، واحنا نعرف نقراها',
  more: 'للمواهب وللشركات',
}

const FAQ = {
  k: 'قبل ما تحجز',
  title: ['أسئلة تدور في بالك'],
  items: [
    { q: 'الجلسة فعلًا مجانية؟', a: 'إيه، 30 دقيقة مع خبير أول من فريقنا، بدون أي التزام بعدها' },
    { q: 'وش أطلع فيه من الجلسة؟', a: 'قراءة لوضعك من ثمان زوايا، وأهم 3 فرص تقدر تبدأ فيها على طول، وخريطة طريق مبدئية مكتوبة' },
    { q: 'لازم أشتغل معكم بعدها؟', a: 'لا، الخريطة لك حتى لو ما اشتغلنا مع بعض' },
    { q: 'تشتغلون مع أي قطاع؟', a: 'اشتغلنا في 11 قطاع، من الاتصالات والعقار للضيافة والأغذية وسلاسل الإمداد، والمنطق واحد: الإنسان ورا كل رقم' },
    { q: 'مشروعي متعثّر والميزانية ما تسمح؟', a: 'عندنا مبادرة دعم مجاني للمشاريع المتعثّرة، تقدر تقدّم عليها تحت' },
  ],
}

const CREED = {
  l1: 'الضغط ما يكسرك…', l1b: 'يكشفك',
  l2: 'الألماس والفحم من عنصر واحد، والفرق ضغطٌ ووقت',
  l3: 'عطينا الحجر قيمة عالية، ونسينا نعطيها لأنفسنا',
  l4a: 'التغيير يبدأ', l4b: 'من الداخل',
}

/* ================= building blocks ================= */
function Chapter({ id, n, k, title, lede, children, wide }: { id: string; n: number; k: string; title: string[]; lede?: string; children?: ReactNode; wide?: boolean }) {
  return (
    <section id={id} className={`band cc${wide ? ' cc-wide' : ''}`} aria-labelledby={`${id}-t`}>
      <div className="wrap cc-wrap">
        <p className="cc-k" data-reveal><span dir="ltr">{pad(n)}</span>{k}</p>
        <h2 className="cc-h" id={`${id}-t`} data-reveal>{title.map((l, i) => <span key={l} className={i ? 'cc-h2' : ''}>{l}</span>)}</h2>
        {lede && <p className="cc-lede" data-reveal><Rich text={lede} /></p>}
        {children}
      </div>
    </section>
  )
}

/** Collapsible details: a centered pill; content animates open, is inert while closed. */
function Details({ label, name, children }: { label: string; name: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = body.current
    if (!el) return
    if (open) el.removeAttribute('inert'); else el.setAttribute('inert', '')
    if (open) el.querySelectorAll<HTMLElement>('[data-reveal]').forEach((x) => x.classList.add('is-in'))
  }, [open])
  return (
    <div className={`cc-det${open ? ' is-open' : ''}`}>
      <button type="button" className="cc-det-btn" aria-expanded={open} aria-controls={id} onClick={() => { setOpen(!open); track('home_details_toggled', { section: name, open: !open }) }}>
        <span>{open ? 'إخفاء التفاصيل' : label}</span><i aria-hidden="true" />
      </button>
      <div className="cc-det-body" id={id} ref={body}><div className="cc-det-inner">{children}</div></div>
    </div>
  )
}

function Next({ text }: { text: string }) {
  return (
    <div className="cc-next" data-reveal>
      <p>{text}</p>
      <MagneticButton href="#start">{BOOK}</MagneticButton>
    </div>
  )
}

/* ================= hero ================= */
function Hero({ ready }: { ready: boolean }) {
  const h = useContent().hero
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hold, setHold] = useState(false) // hover / focus inside the question
  const [reduced] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const running = !paused && !hold && !reduced
  useEffect(() => {
    if (!running) return
    const t = window.setInterval(() => { if (!document.hidden) setI((x) => (x + 1) % HERO.qs.length) }, 4200)
    return () => window.clearInterval(t)
  }, [running])
  const q = HERO.qs[i]
  return (
    <section id="top" className="hero cc-hero" aria-labelledby="hero-title">
      <h1 id="hero-title" className="sr-only">KON Unlimited · نرفع كفاءة مشروعك ونكشف وين يضيع ربحك</h1>
      <p className="cc-kicker hero-fade">{HERO.kicker}</p>
      <div className="cc-q" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
        <p className="cc-q-who hero-fade" key={`w${i}`}>{q.who}</p>
        <p className="cc-q-text" aria-live={running ? 'off' : 'polite'} key={i}>
          <span className="cc-q1">{q.q}</span>
          <span className="cc-q2">{q.q2}</span>
        </p>
        <div className="cc-q-nav hero-fade">
          <button type="button" className="cc-q-pause" onClick={() => { setPaused(!paused); track('hero_rotation_toggled', { paused: !paused }) }} aria-label={paused ? HERO.play : HERO.pause}>
            {paused ? <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" /></svg> : <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" /></svg>}
          </button>
          <div className="cc-dots" role="group" aria-label="الأسئلة">
            {HERO.qs.map((x, n) => (
              <button key={x.who} type="button" className={n === i ? 'is-on' : ''} aria-label={`${x.who}: ${x.q} ${x.q2}`} aria-current={n === i} onClick={() => { setI(n); track('hero_question_picked', { who: x.who }) }}><i /></button>
            ))}
          </div>
        </div>
      </div>
      <p className="cc-answer hero-fade"><Rich text={HERO.answer} /></p>
      <p className="cc-hero-lede hero-fade">{HERO.lede}</p>
      <div className="hero-ctas cc-ctas hero-fade">
        <MagneticButton href="#start">{BOOK}</MagneticButton>
        <MagneticButton href="#proof" variant="ghost">{HERO.secondary}</MagneticButton>
      </div>
      <p className="hero-micro hero-fade">{HERO.micro}</p>
      <ul className="proof hero-fade" aria-label="KON">
        {h.proof.map((p) => (
          <li key={p.l}><b dir="ltr"><CountUp value={p.n} play={ready} /></b><span>{p.l}</span><small>{p.s}</small></li>
        ))}
      </ul>
    </section>
  )
}

/* ================= chapters ================= */
function Scene() {
  const p = useContent().problem
  return (
    <Chapter id="story" n={1} k={SCENE.k} title={SCENE.title}>
      <div className="cc-scene">
        {SCENE.lines.map((l, i) => <p key={l} className={`cc-scene-l${i === 2 ? ' is-turn' : ''}`} data-reveal style={{ transitionDelay: `${i * 120}ms` }}>{l}</p>)}
      </div>
      <p className="cc-turn" data-reveal>{SCENE.turn}<br /><Rich text={SCENE.turn2} /></p>
      <p className="cc-pick" data-reveal>{SCENE.pick}</p>
      <div className="cc-paths">
        {p.paths.map((path) => (
          <div key={path.persona} className="cc-path glass" data-reveal>
            <button type="button" className="cc-path-head" onClick={() => { track('home_path_picked', { persona: path.persona }); startOnboarding({ persona: path.persona as Persona }) }}>
              <Icon id={path.persona === 'founder' ? 'seed' : path.persona === 'investor' ? 'compass' : 'company'} className="icon" /><span>{path.label}</span><i aria-hidden="true">←</i>
            </button>
            <div className="cc-chips">
              {path.q.map((q) => (
                <button key={q} type="button" className="chip" onClick={() => startOnboarding({ persona: path.persona as Persona, pains: [chipPain(q)].filter(Boolean) })}>{q}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Chapter>
  )
}

function Lens() {
  return (
    <Chapter id="approach" n={2} k={LENS.k} title={LENS.title} lede={LENS.lede}>
      <ol className="cc-pillars">
        {LENS.pillars.map((p, i) => (
          <li key={p.t} data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
            <Icon id={p.icon as IconId} className="icon icon-lg" />
            <h3>{p.t}</h3>
            <p className="cc-quote">«{p.q}»</p>
          </li>
        ))}
      </ol>
      <Details label={LENS.more} name="approach">
        <div className="cc-pillar-body">
          {LENS.pillars.map((p) => <p key={p.t}><b>{p.t}</b><Rich text={p.b} /></p>)}
        </div>
      </Details>
    </Chapter>
  )
}

function Case({ it }: { it: CaseItem }) {
  return (
    <article className="case glass case-big">
      <p className="case-meta"><span>{it.sector}</span><span>{it.tag}</span></p>
      {it.metric && <p className="case-metric"><b dir="ltr">{it.metric}</b><span>{it.metricLabel}</span></p>}
      <h3>{it.title}</h3>
      <p>{it.body}</p>
      {it.extra && <p className="case-extra"><bdi dir="ltr">{it.extra.split(' ')[0]}</bdi> {it.extra.split(' ').slice(1).join(' ')}</p>}
    </article>
  )
}

function Proof() {
  const w = useContent().work
  return (
    <Chapter id="proof" n={3} k={PROOF.k} title={PROOF.title} lede={PROOF.lede} wide>
      <ul className="cc-metrics">
        {w.featured.map((it, i) => (
          <li key={it.title} data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
            <b dir="ltr">{it.metric}</b><span>{it.metricLabel}</span><small>{it.sector}</small>
          </li>
        ))}
      </ul>
      <Details label={PROOF.more} name="proof">
        <div className="case-grid">{w.featured.map((it) => <Case key={it.title} it={it} />)}</div>
        <p className="cc-link"><a href="#/work" className="link-btn">{w.all} <span aria-hidden="true">←</span></a></p>
      </Details>
      <Next text="تبي رقم مثلها في شركتك؟" />
    </Chapter>
  )
}

function Path() {
  return (
    <Chapter id="services" n={4} k={PATH.k} title={PATH.title}>
      <ol className="cc-steps">
        {PATH.steps.map((s, i) => (
          <li key={s.t} data-reveal style={{ transitionDelay: `${i * 110}ms` }}>
            <span className="cc-step-n" dir="ltr">{i + 1}</span>
            <h3>{s.t}</h3>
            <span className="cc-step-d">{s.d}</span>
            <p>{s.b}</p>
          </li>
        ))}
      </ol>
      <Details label={PATH.more} name="services">
        <ul className="cc-svs">
          {PATH.services.map((s) => (
            <li key={s.t}><Icon id={s.icon as IconId} className="icon" /><h3>{s.t}</h3><p>{s.b}</p></li>
          ))}
        </ul>
      </Details>
    </Chapter>
  )
}

function Try() {
  const q = useContent().quick
  const [id, setId] = useState<ToolId | null>(null)
  return (
    <Chapter id="tools" n={5} k={TRY.k} title={TRY.title} lede={TRY.lede}>
      <div className="qt-picks cc-picks" role="tablist" aria-label={TRY.k} data-reveal>
        {q.items.map((it) => (
          <button key={it.id} type="button" role="tab" aria-selected={id === it.id} className={`qt-pick${id === it.id ? ' is-on' : ''}`} onClick={() => { setId(it.id as ToolId); track('home_tool_picked', { tool: it.id }) }}>
            <span className="qt-dot" aria-hidden="true" />
            <span className="qt-txt"><span className="qt-k">{it.k}</span><b>{it.q}</b></span>
          </button>
        ))}
      </div>
      {id ? (
        <div className="qt-panel glass cc-tool" role="tabpanel">
          <Tool key={id} id={id} lang="ar" report={() => {}} />
          <div className="qt-foot">
            <button type="button" className="btn btn-primary" onClick={() => startOnboarding({ persona: 'business' })}><span>{q.cta}</span></button>
            <a href="#/solutions" className="link-btn">{q.all} <span aria-hidden="true">←</span></a>
          </div>
        </div>
      ) : <p className="cc-hint" data-reveal>اختر سؤال، وتنفتح لك الحاسبة</p>}
    </Chapter>
  )
}

function Talent() {
  const m = useContent().more
  return (
    <Chapter id="talent" n={6} k={TALENT.k} title={TALENT.title} lede={TALENT.lede}>
      <Details label={TALENT.more} name="talent">
        <div className="cc-duo">
          {m.items.map((it) => (
            <a key={it.side} href={it.href} className="cc-duo-a glass" onClick={() => { (window as unknown as { __konTalentSide?: string }).__konTalentSide = it.side }}>
              <span className="more-k">{it.k}</span>
              <b>{it.title}</b>
              <span className="cc-duo-p"><Rich text={it.body} /></span>
              <span className="cc-duo-cta">{it.cta} <i aria-hidden="true">←</i></span>
            </a>
          ))}
        </div>
      </Details>
    </Chapter>
  )
}

function Founder() {
  const f = useContent().founder
  const [intro, roles, ...rest] = f.paragraphs
  const cut = intro.search(/[،,.]\s/)
  const since = cut > 0 ? intro.slice(cut + 2) : intro
  return (
    <section id="founder" className="band cc" aria-labelledby="founder-t">
      <div className="wrap cc-wrap">
        <div className="fd-card cc-fd" data-reveal>
          <p className="cc-k"><span dir="ltr">07</span>{f.eyebrow}</p>
          <h2 className="cc-fd-name" id="founder-t">أنا خالد</h2>
          <p className="cc-fd-roles">{roles}</p>
          <p className="founder-punch"><Hl text={f.punch} /></p>
          <Details label="كلمة خالد كاملة" name="founder">
            <div className="cc-fd-body">
              <p><Rich text={since} /></p>
              {rest.map((p) => <p key={p}><Rich text={p} /></p>)}
            </div>
          </Details>
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <Chapter id="faq" n={8} k={FAQ.k} title={FAQ.title}>
      <div className="cc-faq">
        {FAQ.items.map((x) => (
          <details key={x.q} className="cc-faq-i" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) track('home_faq_opened', { q: x.q }) }}>
            <summary><span>{x.q}</span><i aria-hidden="true" /></summary>
            <p>{x.a}</p>
          </details>
        ))}
      </div>
    </Chapter>
  )
}

function Creed() {
  const t = CREED
  return (
    <section id="interlude" className="band cc-creed" aria-label={`${t.l4a} ${t.l4b}`}>
      <div className="wrap narrow center">
        <p className="cc-creed-1" data-reveal>{t.l1}<br /><em>{t.l1b}</em></p>
        <p className="cc-creed-2" data-reveal>{t.l2}</p>
        <p className="cc-creed-2" data-reveal>{t.l3}</p>
        <p className="cc-creed-3" data-reveal>{t.l4a} <em>{t.l4b}</em></p>
      </div>
    </section>
  )
}

export function CenterHome({ ready, tail }: { ready: boolean; tail: ReactNode }) {
  return (
    <>
      <Hero ready={ready} />
      <Scene />
      <Lens />
      <Proof />
      <Path />
      <Try />
      <Talent />
      <Founder />
      <Faq />
      <Creed />
      {tail}
    </>
  )
}
