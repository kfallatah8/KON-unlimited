// «الصفحة المختصرة» test home (AR only): the same live story, cut to one highlight per chapter.
// Skimmers read the headline + gist + the short strip; deep readers open «اقرأ أكثر» per chapter,
// or switch the whole page to «القصة كاملة» from the reading switch under the opening.
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useContent } from '../content/useContent'
import type { CaseItem } from '../content/site'
import { startOnboarding } from '../state/store'
import { Icon } from './Icons'
import { SplitReveal, Hl } from './SplitReveal'
import { Rich } from './Rich'
import { Tool } from './Tools'
import type { ToolId } from '../content/solutions'
import { MagneticButton } from './MagneticButton'
import { isPostHogConfigured, posthog } from '../lib/posthog'

const pad = (n: number) => String(n).padStart(2, '0')
const track = (event: string, props: Record<string, unknown>) => { if (isPostHogConfigured) posthog.capture(event, props) }

/* ---------- copy (white Saudi dialect, one idea per line) ---------- */
const CZ = {
  mode: {
    q: 'كيف تحب تقرأ؟',
    short: 'الخلاصة',
    shortHint: 'دقيقة وحدة',
    full: 'القصة كاملة',
    fullHint: '5 دقائق',
  },
  more: 'اقرأ أكثر',
  less: 'اختصر',
  approach: {
    gist: 'نقرأ **الإنسان** قبل الرقم، وننزل معك **الميدان** لين يشتغل، و**نربح لما تربح**',
    rows: [
      { k: 'نبدأ من الإنسان', line: 'العميل يقرر بمشاعره، وبعدها يبرّر قراره بعقله' },
      { k: 'ننزل الميدان', line: 'التقرير اللي ما يتحوّل لعادة، مكانه الدرج' },
      { k: 'نربح لما تربح', line: 'لما تكون مصلحتنا من مصلحتك، تختفي نص الأسئلة' },
    ],
    fold: 'كيف نشتغل بالتفصيل',
  },
  creed: {
    l1: 'الضغط ما يكسرك…', l1b: 'يكشفك',
    l2: 'الألماس والفحم من عنصر واحد، والفرق ضغطٌ ووقت',
    l3: 'عطينا الحجر قيمة عالية، ونسينا نعطيها لأنفسنا',
    l4a: 'التغيير يبدأ', l4b: 'من الداخل',
  },
  work: {
    gist: 'كل رقم هنا **حقيقي**، وكل مشروع مكتوب بحالته الفعلية',
    strip: [
      { n: '14M', l: 'ريال إيرادات', s: 'Telkomsel' },
      { n: '+161%', l: 'نمو في 30 يوم', s: 'Games Club' },
      { n: '4K', l: 'ريال يوميًا', s: 'روسـيـلا' },
      { n: '1.4M', l: 'ريال صفقة عقارية', s: 'مستثمر خاص' },
    ],
    fold: 'القصة خلف كل رقم',
  },
  services: {
    gist: 'تبدأ بتشخيص يوريك **وين يضيع ربحك**، وتنتهي بتشغيل **يكمل حتى بعد ما نطلع**',
    fold: 'وش تسوي كل خدمة',
  },
  tools: {
    gist: 'ثلاث أسئلة يتجاهلها أغلب أصحاب الأعمال، وأرقامك **ما تطلع من جهازك**',
    pick: 'اختر سؤال، والحاسبة تنفتح لك',
  },
  founder: {
    gist: 'أخصائي نفسي، ورائد أعمال، ومطوّر أعمال، وأكثر من **4,200 ساعة استشارية**',
    fold: 'كلمة خالد كاملة',
  },
}

/* ---------- reading mode: one switch opens or closes every chapter ---------- */
const Mode = createContext<{ all: boolean; epoch: number }>({ all: false, epoch: 0 })

function Fold({ label, name, children, open: openProp, onToggle }: { label: string; name: string; children: ReactNode; open?: boolean; onToggle?: (o: boolean) => void }) {
  const mode = useContext(Mode)
  const [own, setOwn] = useState(false)
  const open = openProp ?? own
  const id = useId()
  const body = useRef<HTMLDivElement>(null)
  const set = (o: boolean) => { if (onToggle) onToggle(o); else setOwn(o) }
  // the page-wide switch wins whenever it is flipped
  useEffect(() => { if (mode.epoch) set(mode.all) }, [mode.all, mode.epoch]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (open) body.current?.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-in'))
  }, [open])
  return (
    <div className={`cz-fold${open ? ' is-open' : ''}`}>
      <button type="button" className="cz-fold-btn" aria-expanded={open} aria-controls={id} onClick={() => {
        const next = !open
        set(next)
        track('concise_fold_toggled', { chapter: name, open: next })
        // when closing a long chapter, keep the reader where the chapter starts
        if (!next) body.current?.closest('section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }}>
        <span>{open ? CZ.less : label}</span><i aria-hidden="true" />
      </button>
      <div className="cz-fold-body" id={id} ref={body} hidden={!open}>{children}</div>
    </div>
  )
}

function Chapter({ id, eyebrow, title, gist, children }: { id: string; eyebrow: string; title: string; gist: string; children: ReactNode }) {
  return (
    <section id={id} className="band cz" aria-labelledby={`${id}-title`}>
      <div className="wrap cz-wrap">
        <header className="cz-head">
          <p className="eyebrow centered" data-reveal>{eyebrow}</p>
          <SplitReveal as="h2" id={`${id}-title`} className="display cz-h" text={title} />
          <p className="cz-gist" data-reveal><Rich text={gist} /></p>
        </header>
        {children}
      </div>
    </section>
  )
}

function ReadingSwitch({ all, set }: { all: boolean; set: (v: boolean) => void }) {
  return (
    <div className="wrap cz-switch-wrap">
      <div className="cz-switch" role="group" aria-label={CZ.mode.q} data-reveal>
        <p className="cz-switch-q">{CZ.mode.q}</p>
        <div className="cz-seg">
          <button type="button" aria-pressed={!all} className={!all ? 'is-on' : ''} onClick={() => set(false)}>
            <b>{CZ.mode.short}</b><small>{CZ.mode.shortHint}</small>
          </button>
          <button type="button" aria-pressed={all} className={all ? 'is-on' : ''} onClick={() => set(true)}>
            <b>{CZ.mode.full}</b><small>{CZ.mode.fullHint}</small>
          </button>
        </div>
      </div>
    </div>
  )
}

function CzApproach() {
  const a = useContent().approach
  return (
    <Chapter id="approach" eyebrow={a.eyebrow} title={a.title} gist={CZ.approach.gist}>
      <ol className="cz-rows">
        {CZ.approach.rows.map((r, i) => (
          <li key={r.k} data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
            <span className="cz-n" dir="ltr">{pad(i + 1)}</span>
            <b>{r.k}</b>
            <span className="cz-line">{r.line}</span>
          </li>
        ))}
      </ol>
      <Fold label={CZ.approach.fold} name="approach">
        <ol className="ap-grid">
          {a.pillars.map((p, i) => (
            <li key={p.title} className="ap-card glass" data-reveal>
              <span className="ap-num" dir="ltr">{pad(i + 1)}</span>
              <Icon id={p.icon} className="icon icon-lg" />
              <h3><Hl text={p.title} /></h3>
              <p><Rich text={p.body} /></p>
            </li>
          ))}
        </ol>
        <p className="cz-foot">{a.foot}</p>
      </Fold>
    </Chapter>
  )
}

function CzCreed() {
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

function CzWork() {
  const w = useContent().work
  return (
    <Chapter id="work" eyebrow={w.eyebrow} title={w.title} gist={CZ.work.gist}>
      <ul className="cz-strip" aria-label={w.eyebrow}>
        {CZ.work.strip.map((m, i) => (
          <li key={m.s} data-reveal style={{ transitionDelay: `${i * 70}ms` }}>
            <b dir="ltr">{m.n}</b><span>{m.l}</span><small>{m.s}</small>
          </li>
        ))}
      </ul>
      <Fold label={CZ.work.fold} name="work">
        <div className="case-grid">{w.featured.map((it) => <Case key={it.title} it={it} />)}</div>
        <p className="cz-foot"><a href="#/work" className="btn btn-ghost"><span>{w.all}</span></a></p>
      </Fold>
    </Chapter>
  )
}

function CzServices() {
  const v = useContent().services
  return (
    <Chapter id="services" eyebrow={v.eyebrow} title={v.title} gist={CZ.services.gist}>
      <ol className="cz-chips">
        {v.items.map((it, i) => (
          <li key={it.title} data-reveal style={{ transitionDelay: `${i * 50}ms` }}><span dir="ltr">{pad(i + 1)}</span>{it.title}</li>
        ))}
      </ol>
      <Fold label={CZ.services.fold} name="services">
        <ol className="sv-grid">
          {v.items.map((it, i) => (
            <li key={it.title} className="sv-card" data-reveal>
              <span className="sv-num" dir="ltr">{pad(i + 1)}</span>
              <h3><Hl text={it.title} /></h3>
              <p>{it.body}</p>
            </li>
          ))}
        </ol>
      </Fold>
    </Chapter>
  )
}

function CzTools() {
  const q = useContent().quick
  const mode = useContext(Mode)
  const [id, setId] = useState<ToolId>(q.items[0].id as ToolId)
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => { if (mode.epoch) setOpen(mode.all) }, [mode.all, mode.epoch])
  return (
    <Chapter id="tools" eyebrow={q.eyebrow} title={q.title} gist={CZ.tools.gist}>
      <p className="cz-pick-hint" data-reveal>{CZ.tools.pick}</p>
      <div className="qt-picks cz-picks" role="group" aria-label={q.eyebrow} data-reveal>
        {q.items.map((it) => (
          <button key={it.id} type="button" aria-pressed={open && id === it.id} className={`qt-pick${open && id === it.id ? ' is-on' : ''}`} onClick={() => {
            setId(it.id as ToolId)
            setOpen(true)
            track('concise_tool_opened', { tool: it.id })
            requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }))
          }}>
            <span className="qt-dot" aria-hidden="true" />
            <span className="qt-txt"><span className="qt-k">{it.k}</span><b>{it.q}</b></span>
          </button>
        ))}
      </div>
      <div ref={panel}>
        <Fold label="افتح الحاسبة" name="tools" open={open} onToggle={setOpen}>
          <div className="qt-panel glass">
            <Tool key={id} id={id} lang="ar" report={() => {}} />
            <div className="qt-foot">
              <button type="button" className="btn btn-primary" onClick={() => startOnboarding({ persona: 'business' })}><span>{q.cta}</span></button>
              <a href="#/solutions" className="link-btn">{q.all} <span aria-hidden="true">←</span></a>
            </div>
          </div>
        </Fold>
      </div>
    </Chapter>
  )
}

function CzFounder() {
  const f = useContent().founder
  return (
    <section id="founder" className="band cz cz-founder" aria-labelledby="founder-title">
      <div className="wrap">
        <div className="fd-card" data-reveal>
          <p className="eyebrow centered" id="founder-title">{f.eyebrow}</p>
          <p className="fd-name">أنا خالد</p>
          <p className="cz-gist"><Rich text={CZ.founder.gist} /></p>
          <span className="fd-rule" aria-hidden="true" />
          <p className="founder-punch"><Hl text={f.punch} /></p>
          <Fold label={CZ.founder.fold} name="founder">
            <div className="fd-body cz-fd-body">
              {f.paragraphs.map((p) => <p key={p}><Rich text={p} /></p>)}
            </div>
          </Fold>
          <MagneticButton href="#start">{f.cta}</MagneticButton>
        </div>
      </div>
    </section>
  )
}

function CzTalent() {
  const m = useContent().more
  return (
    <Chapter id="more" eyebrow={m.eyebrow} title={m.title} gist={m.lede ?? ''}>
      <div className="cz-duo">
        {m.items.map((it) => (
          <a key={it.side} href={it.href} className="cz-duo-link glass" data-reveal onClick={() => { (window as unknown as { __konTalentSide?: string }).__konTalentSide = it.side }}>
            <span className="more-k">{it.k}</span>
            <b>{it.title}</b>
            <span className="cz-duo-cta">{it.cta} <i aria-hidden="true">←</i></span>
          </a>
        ))}
      </div>
    </Chapter>
  )
}

export function ConciseHome({ hero, problem, tail }: { hero: ReactNode; problem: ReactNode; tail: ReactNode }) {
  const [mode, setMode] = useState({ all: false, epoch: 0 })
  const set = (all: boolean) => {
    setMode((m) => ({ all, epoch: m.epoch + 1 }))
    track('concise_mode_set', { mode: all ? 'full' : 'short' })
  }
  return (
    <Mode.Provider value={mode}>
      {hero}
      {problem}
      <ReadingSwitch all={mode.all} set={set} />
      <CzApproach />
      <CzCreed />
      <CzWork />
      <CzServices />
      <CzTools />
      <CzFounder />
      <CzTalent />
      {tail}
    </Mode.Provider>
  )
}
