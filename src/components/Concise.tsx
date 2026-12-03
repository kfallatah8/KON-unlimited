// «المحطات» test home (AR only), round 3. The live story re-cut as a journey of collapsible stations:
// every station is one tappable row (number, title, the one line that matters). Skimmers read the six
// rows and already have the whole story; deep readers open any station and get all of it.
// Journey: recognise the problem → how we think → proof → what we do → try it on your numbers →
// talent → who is behind it → the coal-to-diamond moment → the first session.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useContent } from '../content/useContent'
import type { CaseItem } from '../content/site'
import { startOnboarding } from '../state/store'
import { SplitReveal, Hl } from './SplitReveal'
import { Rich } from './Rich'
import { Tool } from './Tools'
import type { ToolId } from '../content/solutions'
import { MagneticButton } from './MagneticButton'
import { Icon } from './Icons'
import { isPostHogConfigured, posthog } from '../lib/posthog'

const pad = (n: number) => String(n).padStart(2, '0')
const track = (event: string, props: Record<string, unknown>) => { if (isPostHogConfigured) posthog.capture(event, props) }

/* ---------- copy: white Saudi dialect, one idea per line, no full stops ---------- */
const CZ = {
  index: {
    eyebrow: 'القصة كاملة',
    title: 'كل اللي تحتاج تعرفه عنّا، في ست محطات',
    hint: 'اقرأ العناوين وتعرف القصة، وافتح أي محطة تبي تفاصيلها',
  },
  approach: {
    k: 'طريقتنا',
    title: 'ليش الأرقام تتحرك معنا؟',
    line: 'نبدأ من الإنسان، ننزل الميدان، ونربح لما تربح',
    pillars: [
      { icon: 'mind', t: 'نبدأ من الإنسان', q: 'العميل يقرر بمشاعره، وبعدين يبرّر بعقله', b: 'ورا كل رقم قرار إنسان: عميل تردّد، أو موظف تعب، أو مدير استعجل، نقرأ هذا القرار **بعين أخصائي نفسي**، ونعالج السبب مو العَرَض' },
      { icon: 'field', t: 'ننزل الميدان', q: 'التقرير اللي ما يصير عادة، مكانه الدرج', b: 'ما نسلّمك تقرير ونختفي، نبني معك، وندرّب فريقك، ونتابع لين يصير الجديد **عادة يومية** تكمل حتى بعد ما نطلع' },
      { icon: 'aligned', t: 'نربح لما تربح', q: 'لما تكون مصلحتنا من مصلحتك، تختفي نص الأسئلة', b: 'أتعابنا **مربوطة بالنتيجة**، ونكتب طريقة الربط معك بوضوح قبل لا نبدأ' },
    ],
    next: 'تبي نقرأ شركتك بهالطريقة؟',
  },
  work: {
    k: 'نتائجنا',
    title: 'أرقام من الميدان، مو من العروض',
    line: 'إيرادات 14 مليون ريال، ومشروع تضاعف دخله في شهر واحد',
    lede: 'كل رقم هنا حقيقي، وكل مشروع مكتوب بحالته زي ما هي',
    next: 'تبي رقم مثلها في شركتك؟',
  },
  services: {
    k: 'خدماتنا',
    title: 'ست خدمات، وهدف واحد: تشغيل يربح',
    line: 'من أول تشخيص، لين يشتغل فريقك بدوننا',
    items: [
      { t: 'التشخيص', b: 'نقرأ شركتك من ثمان زوايا، وتعرف بالضبط وين يتسرّب ربحك' },
      { t: 'الاستراتيجية', b: 'وجهة واضحة، وقائمة باللي لازم توقفه عشان توصل أسرع' },
      { t: 'العمليات', b: 'نشيل اللي يبطّئ فريقك، فينجز أكثر بتكلفة أقل' },
      { t: 'المتسوق الخفي', b: 'نجيك كعميل عادي، ونشوف اللي يشوفه عميلك فعلًا' },
      { t: 'الحلول الرقمية', b: 'أداة مفصّلة على مقاس شغلك، وتبقى ملكك' },
      { t: 'الذكاء الاصطناعي', b: 'يشتغل شغل فريق كامل في التحليل والمتابعة، والقرار يبقى بيدك' },
    ],
    icons: ['scan', 'compass', 'flow', 'mask', 'web', 'ai'],
    next: 'ما تدري أي خدمة تحتاج؟ هذا بالضبط شغل الجلسة الأولى',
  },
  tools: {
    k: 'احسبها بنفسك',
    title: 'وين يضيع ربحك؟ احسبها في دقيقة',
    line: 'ثلاث أسئلة مجانية، وأرقامك ما تطلع من جهازك',
  },
  talent: {
    k: 'المواهب',
    title: 'نكتشف الموهبة من طريقة تفكيرها',
    line: 'للموهبة اللي محد سألها، وللشركة اللي تدوّر العقلية الصح',
  },
  founder: {
    k: 'المؤسس',
    title: 'أنا خالد',
    line: 'أخصائي نفسي ورائد أعمال، وأكثر من 4,200 ساعة استشارية',
  },
  creed: {
    l1: 'الضغط ما يكسرك…', l1b: 'يكشفك',
    l2: 'الألماس والفحم من عنصر واحد، والفرق ضغطٌ ووقت',
    l3: 'عطينا الحجر قيمة عالية، ونسينا نعطيها لأنفسنا',
    l4a: 'التغيير يبدأ', l4b: 'من الداخل',
  },
  book: 'احجز جلستك المجانية',
}

/* ---------- a station: the whole section collapses into one row ---------- */
function Station({ id, n, k, title, line, open, onToggle, children }: {
  id: string; n: number; k: string; title: string; line: string; open: boolean; onToggle: (id: string) => void; children: ReactNode
}) {
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = body.current
    if (!el) return
    // closed stations are out of the tab order and hidden from screen readers
    if (open) el.removeAttribute('inert'); else el.setAttribute('inert', '')
    if (open) el.querySelectorAll<HTMLElement>('[data-reveal]').forEach((x) => x.classList.add('is-in'))
  }, [open])
  return (
    <section id={id} className={`cz-st${open ? ' is-open' : ''}`} aria-labelledby={`${id}-h`}>
      <h2 className="cz-st-h" id={`${id}-h`}>
        <button type="button" className="cz-st-btn" aria-expanded={open} aria-controls={`${id}-body`} onClick={() => onToggle(id)}>
          <span className="cz-st-n" dir="ltr">{pad(n)}</span>
          <span className="cz-st-txt">
            <span className="cz-st-k">{k}</span>
            <span className="cz-st-t">{title}</span>
            <span className="cz-st-line">{line}</span>
          </span>
          <span className="cz-st-ico" aria-hidden="true"><i /><i /></span>
        </button>
      </h2>
      <div className="cz-st-body" id={`${id}-body`} role="region" aria-labelledby={`${id}-h`} ref={body}>
        <div className="cz-st-inner">{children}</div>
      </div>
    </section>
  )
}

function Next({ text }: { text: string }) {
  return (
    <div className="cz-next">
      <p>{text}</p>
      <a href="#start" className="btn btn-primary"><span>{CZ.book}</span></a>
    </div>
  )
}

function Case({ it }: { it: CaseItem }) {
  return (
    <article className="case glass case-big" data-reveal>
      <p className="case-meta"><span>{it.sector}</span><span>{it.tag}</span></p>
      {it.metric && <p className="case-metric"><b dir="ltr">{it.metric}</b><span>{it.metricLabel}</span></p>}
      <h3>{it.title}</h3>
      <p>{it.body}</p>
      {it.extra && <p className="case-extra"><bdi dir="ltr">{it.extra.split(' ')[0]}</bdi> {it.extra.split(' ').slice(1).join(' ')}</p>}
    </article>
  )
}

function ApproachBody() {
  const a = CZ.approach
  return (
    <>
      <ol className="cz-pillars">
        {a.pillars.map((p, i) => (
          <li key={p.t} className="glass" data-reveal>
            <span className="cz-n" dir="ltr">{pad(i + 1)}</span>
            <Icon id={p.icon as never} className="icon icon-lg" />
            <h3>{p.t}</h3>
            <p className="cz-q">«{p.q}»</p>
            <p className="cz-b"><Rich text={p.b} /></p>
          </li>
        ))}
      </ol>
      <Next text={a.next} />
    </>
  )
}

function WorkBody() {
  const w = useContent().work
  return (
    <>
      <p className="cz-lede">{CZ.work.lede}</p>
      <div className="case-grid">{w.featured.map((it) => <Case key={it.title} it={it} />)}</div>
      <p className="cz-more"><a href="#/work" className="link-btn">{w.all} <span aria-hidden="true">←</span></a></p>
      <Next text={CZ.work.next} />
    </>
  )
}

function ServicesBody() {
  const s = CZ.services
  return (
    <>
      <ol className="cz-svs">
        {s.items.map((it, i) => (
          <li key={it.t} className="cz-sv" data-reveal>
            <Icon id={s.icons[i] as never} className="icon cz-sv-ico" />
            <h3><span dir="ltr">{pad(i + 1)}</span>{it.t}</h3>
            <p>{it.b}</p>
          </li>
        ))}
      </ol>
      <Next text={s.next} />
    </>
  )
}

function ToolsBody() {
  const q = useContent().quick
  const [id, setId] = useState<ToolId>(q.items[0].id as ToolId)
  return (
    <>
      <div className="qt-picks cz-picks" role="tablist" aria-label={CZ.tools.k}>
        {q.items.map((it) => (
          <button key={it.id} type="button" role="tab" aria-selected={id === it.id} className={`qt-pick${id === it.id ? ' is-on' : ''}`} onClick={() => { setId(it.id as ToolId); track('concise_tool_picked', { tool: it.id }) }}>
            <span className="qt-dot" aria-hidden="true" />
            <span className="qt-txt"><span className="qt-k">{it.k}</span><b>{it.q}</b></span>
          </button>
        ))}
      </div>
      <div className="qt-panel glass cz-tool" role="tabpanel">
        <Tool key={id} id={id} lang="ar" report={() => {}} />
        <div className="qt-foot">
          <button type="button" className="btn btn-primary" onClick={() => startOnboarding({ persona: 'business' })}><span>{q.cta}</span></button>
          <a href="#/solutions" className="link-btn">{q.all} <span aria-hidden="true">←</span></a>
        </div>
      </div>
    </>
  )
}

function TalentBody() {
  const m = useContent().more
  return (
    <>
      <p className="cz-lede"><Rich text={m.lede ?? ''} /></p>
      <div className="cz-duo">
        {m.items.map((it) => (
          <a key={it.side} href={it.href} className="cz-duo-link glass" onClick={() => { (window as unknown as { __konTalentSide?: string }).__konTalentSide = it.side }}>
            <span className="more-k">{it.k}</span>
            <b>{it.title}</b>
            <span className="cz-detail"><Rich text={it.body} /></span>
            <span className="cz-duo-cta">{it.cta} <i aria-hidden="true">←</i></span>
          </a>
        ))}
      </div>
    </>
  )
}

function FounderBody() {
  const f = useContent().founder
  const [intro, roles, ...rest] = f.paragraphs
  const cut = intro.search(/[،,.]\s/)
  const since = cut > 0 ? intro.slice(cut + 2) : intro
  return (
    <div className="fd-card cz-fd">
      <p className="cz-fd-lead"><Rich text={since} /></p>
      <p className="cz-fd-roles">{roles}</p>
      {rest.map((p) => <p key={p} className="cz-fd-p"><Rich text={p} /></p>)}
      <span className="fd-rule" aria-hidden="true" />
      <p className="founder-punch"><Hl text={f.punch} /></p>
      <MagneticButton href="#start">{f.cta}</MagneticButton>
    </div>
  )
}

function Creed() {
  const t = CZ.creed
  return (
    <section id="interlude" className="band cz-creed" aria-label={`${t.l4a} ${t.l4b}`}>
      <div className="wrap narrow center">
        <p className="cz-creed-1" data-reveal>{t.l1}<br /><em>{t.l1b}</em></p>
        <p className="cz-creed-2" data-reveal>{t.l2}</p>
        <p className="cz-creed-2" data-reveal>{t.l3}</p>
        <p className="cz-creed-3" data-reveal>{t.l4a} <em>{t.l4b}</em></p>
      </div>
    </section>
  )
}

const STATIONS = ['approach', 'work', 'services', 'tools', 'more', 'founder'] as const

export function ConciseHome({ hero, problem, tail }: { hero: ReactNode; problem: ReactNode; tail: ReactNode }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set())
  const toggle = (id: string) => setOpen((s) => {
    const n = new Set(s)
    const willOpen = !n.has(id)
    if (willOpen) n.add(id); else n.delete(id)
    track('concise_station_toggled', { station: id, open: willOpen })
    return n
  })
  // a nav link or a shared #anchor opens its station
  useEffect(() => {
    const go = () => {
      const id = location.hash.slice(1)
      if ((STATIONS as readonly string[]).includes(id)) {
        setOpen((s) => new Set(s).add(id))
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
      }
    }
    go()
    // in-page links glide without changing the hash, so catch the click too
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]')
      const id = a?.getAttribute('href')?.slice(1) ?? ''
      if ((STATIONS as readonly string[]).includes(id)) setOpen((s) => new Set(s).add(id))
    }
    window.addEventListener('hashchange', go)
    document.addEventListener('click', onClick, true)
    return () => { window.removeEventListener('hashchange', go); document.removeEventListener('click', onClick, true) }
  }, [])
  const st = (id: string) => ({ id, open: open.has(id), onToggle: toggle })
  const allOpen = open.size === STATIONS.length
  return (
    <>
      {hero}
      {problem}
      <div className="band cz-journey">
        <div className="wrap cz-list">
          <header className="cz-list-head">
            <p className="eyebrow centered" data-reveal>{CZ.index.eyebrow}</p>
            <SplitReveal as="p" className="display cz-list-title" text={CZ.index.title} />
            <p className="cz-list-hint" data-reveal>{CZ.index.hint}</p>
            <button type="button" className="cz-all" onClick={() => {
              setOpen(allOpen ? new Set() : new Set(STATIONS))
              track('concise_open_all', { open: !allOpen })
            }}>{allOpen ? 'اقفل الكل' : 'افتح الكل'}</button>
          </header>
          <Station {...st('approach')} n={1} k={CZ.approach.k} title={CZ.approach.title} line={CZ.approach.line}><ApproachBody /></Station>
          <Station {...st('work')} n={2} k={CZ.work.k} title={CZ.work.title} line={CZ.work.line}><WorkBody /></Station>
          <Station {...st('services')} n={3} k={CZ.services.k} title={CZ.services.title} line={CZ.services.line}><ServicesBody /></Station>
          <Station {...st('tools')} n={4} k={CZ.tools.k} title={CZ.tools.title} line={CZ.tools.line}><ToolsBody /></Station>
          <Station {...st('more')} n={5} k={CZ.talent.k} title={CZ.talent.title} line={CZ.talent.line}><TalentBody /></Station>
          <Station {...st('founder')} n={6} k={CZ.founder.k} title={CZ.founder.title} line={CZ.founder.line}><FounderBody /></Station>
        </div>
      </div>
      <Creed />
      {tail}
    </>
  )
}
