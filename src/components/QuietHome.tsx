// «هدوء» homepage sections after the first screen. Facts (numbers, cases, services, the founder's
// words) come from content/site.ts untouched; the framing copy lives in content/quiet.ts.
// Restraint is the design: hairlines instead of cards, one accent colour, things that appear
// slowly and only when you reach them.
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useContent } from '../content/useContent'
import { quiet } from '../content/quiet'
import { useStore } from '../state/store'
import { posthog } from '../lib/posthog'
import { Rich } from './Rich'
import { Fleuron, Seal } from './QuietHero'

export function useQm() {
  return quiet[useStore((s) => s.lang)]
}

function mark(text: string, key: string) {
  const i = key ? text.indexOf(key) : -1
  if (i < 0) return text
  return <>{text.slice(0, i)}<em className="qm-key">{key}</em>{text.slice(i + key.length)}</>
}

function Head({ n, eyebrow, title, id, lede, children }: { n: string; eyebrow: string; title: string; id: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="qm-head" data-reveal>
      <Fleuron />
      <p className="qm-eyebrow"><span className="qm-n">{n}</span><span className="qm-rule" aria-hidden="true" />{eyebrow}</p>
      <h2 id={id} className="qm-h2">{title}</h2>
      {lede && <p className="qm-lede">{lede}</p>}
      {children}
    </header>
  )
}

export function QuietLedger() {
  const p = useQm().ledger
  return (
    <section className="qm-ledger" aria-label="KON">
      <ul className="wrap qm-ledger-list">
        {p.map((x) => (
          <li key={x.l} data-reveal>
            <b dir="ltr">{x.n}</b>
            <span>{x.l}{x.s ? <em dir="ltr">{x.s}</em> : null}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function QuietLens() {
  const r = useQm().lens
  const lang = useStore((s) => s.lang)
  const [i, setI] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const p = r.places[i]
  const go = (k: number, focus = false) => {
    const n = (k + r.places.length) % r.places.length
    setI(n)
    if (focus) tabs.current[n]?.focus()
    posthog.capture('home_hide_place_selected', { place: r.places[n].id, lang })
  }
  const onKey = (e: KeyboardEvent) => {
    const fwd = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight'
    const back = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft'
    if (e.key === fwd) { e.preventDefault(); go(i + 1, true) }
    else if (e.key === back) { e.preventDefault(); go(i - 1, true) }
    else if (e.key === 'Home') { e.preventDefault(); go(0, true) }
    else if (e.key === 'End') { e.preventDefault(); go(r.places.length - 1, true) }
  }
  return (
    <section id="lens" className="band qm-sec qm-lens" aria-labelledby="lens-title">
      <div className="wrap">
        <Head n={r.n} eyebrow={r.eyebrow} title={r.title} id="lens-title" lede={r.lede} />
        <div className="qm-lens-ui" data-reveal>
          <div className="qm-tabs" role="tablist" aria-label={r.eyebrow} onKeyDown={onKey}>
            {r.places.map((pl, k) => (
              <button
                key={pl.id}
                ref={(el) => { tabs.current[k] = el }}
                type="button"
                role="tab"
                id={`lt-${pl.id}`}
                aria-selected={k === i}
                aria-controls="lens-panel"
                tabIndex={k === i ? 0 : -1}
                className={`qm-tab${k === i ? ' is-on' : ''}`}
                onClick={() => go(k)}
              >{pl.label}</button>
            ))}
          </div>
          <div id="lens-panel" role="tabpanel" aria-labelledby={`lt-${p.id}`} className="qm-panel" key={p.id}>
            <div className="qm-see">
              <span className="qm-lab">{r.seeLabel}</span>
              <p>{p.see}</p>
            </div>
            <div className="qm-read">
              <span className="qm-lab">{r.readLabel}</span>
              <p>{mark(p.read, p.key)}</p>
            </div>
          </div>
        </div>
        <p className="qm-after" data-reveal><a href="#start" className="qm-link">{r.cta}</a></p>
      </div>
    </section>
  )
}

export function QuietWork() {
  const r = useQm().work
  const w = useContent().work
  return (
    <section id="work" className="band qm-sec qm-work" aria-labelledby="work-title">
      <div className="wrap">
        <Head n={r.n} eyebrow={r.eyebrow} title={r.title} id="work-title" lede={r.lede} />
        <ol className="qm-cases">
          {w.featured.map((it) => (
            <li key={it.title} className="qm-case" data-reveal>
              <p className="qm-case-n"><b dir="ltr">{it.metric}</b><span>{it.metricLabel}</span></p>
              <div className="qm-case-t">
                <p className="qm-case-tag">{it.sector} · {it.tag}</p>
                <h3>{it.title}</h3>
                <p className="qm-case-b">{it.body}</p>
                {it.extra && <p className="qm-case-x"><bdi dir="ltr">{it.extra.split(' ')[0]}</bdi> {it.extra.split(' ').slice(1).join(' ')}</p>}
              </div>
            </li>
          ))}
        </ol>
        <p className="qm-after" data-reveal><a href="#/work" className="qm-link">{r.all}</a></p>
      </div>
    </section>
  )
}

export function QuietMethod() {
  const r = useQm().method
  return (
    <section id="approach" className="band qm-sec qm-paper qm-method" aria-labelledby="method-title">
      <div className="wrap">
        <Head n={r.n} eyebrow={r.eyebrow} title={r.title} id="method-title" />
        <ol className="qm-steps">
          {r.steps.map((s, k) => (
            <li key={s.k} className="qm-step" data-reveal style={{ transitionDelay: `${k * 140}ms` }}>
              <p className="qm-step-k">{s.k}</p>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="qm-promise" data-reveal>
          <p className="qm-promise-t">{r.promise}</p>
          <p className="qm-promise-b">{r.fine}</p>
        </div>
      </div>
    </section>
  )
}

export function QuietServices() {
  const r = useQm().services
  const s = useContent().services
  return (
    <section id="services" className="band qm-sec qm-services" aria-labelledby="services-title">
      <div className="wrap">
        <Head n={r.n} eyebrow={r.eyebrow} title={s.title} id="services-title" />
        <ul className="qm-svc">
          {s.items.map((it) => (
            <li key={it.title} data-reveal>
              <h3>{it.title}</h3>
              <p>{it.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function QuietFounder() {
  const r = useQm().founder
  const f = useContent().founder
  return (
    <section id="founder" className="band qm-sec qm-paper qm-founder" aria-labelledby="founder-title">
      <div className="wrap qm-letter">
        <div data-reveal><Fleuron /></div>
        <p className="qm-eyebrow" id="founder-title" data-reveal><span className="qm-n">{r.n}</span><span className="qm-rule" aria-hidden="true" />{r.eyebrow}</p>
        <blockquote className="qm-punch" data-reveal><p>{f.punch}</p></blockquote>
        <div className="qm-letter-body" data-reveal>
          {f.paragraphs.map((p) => <p key={p}><Rich text={p} /></p>)}
        </div>
        <div className="qm-sign" data-reveal>
          <p className="qm-sign-name">{r.sign}</p>
          <p className="qm-sign-role">{r.role}</p>
        </div>
      </div>
    </section>
  )
}

export function QuietFinale() {
  const c = useContent()
  const q = useQm()
  const lang = useStore((s) => s.lang)
  return (
    <section id="finale" className="qm-finale" aria-labelledby="finale-title">
      <div className="wrap qm-finale-in" data-reveal>
        <Seal text={q.seal} mark={lang === 'ar' ? 'كُن' : 'K'} className="qs-end" />
        <h2 id="finale-title" className="qm-finale-t">
          <span>{c.finale.line}</span>
          <span>{c.finale.line2}</span>
        </h2>
        <a href="#start" className="qm-btn"><span>{q.finale.cta}</span></a>
      </div>
    </section>
  )
}
