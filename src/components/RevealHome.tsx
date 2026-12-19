// «الكشف» homepage sections after the first screen. Facts (numbers, cases, services, the founder's
// words) come from content/site.ts untouched; the framing copy lives in content/reveal.ts.
import { Fragment, useRef, useState, type KeyboardEvent } from 'react'
import { useContent } from '../content/useContent'
import { reveal } from '../content/reveal'
import { useStore } from '../state/store'
import { posthog } from '../lib/posthog'
import { Rich } from './Rich'
import { GemSlot } from './RevealHero'
import { FounderRole, GemWay } from './Launch'

const pad = (n: number) => String(n).padStart(2, '0')

export function useRv() {
  return reveal[useStore((s) => s.lang)]
}

function mark(text: string, key: string) {
  const i = key ? text.indexOf(key) : -1
  if (i < 0) return text
  return <>{text.slice(0, i)}<b className="rv-key">{key}</b>{text.slice(i + key.length)}</>
}

export function RevealProof() {
  const p = useRv().proof
  return (
    <section className="rv-proof" aria-label="KON">
      <ul className="rv-proof-list">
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

export function RevealLens() {
  const r = useRv().lens
  const lang = useStore((s) => s.lang)
  const [i, setI] = useState(0)
  const [seen, setSeen] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const p = r.places[i]
  const go = (k: number, focus = false) => {
    const n = (k + r.places.length) % r.places.length
    setI(n)
    setSeen(true)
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
    <section id="lens" className="band rv-lens" aria-labelledby="lens-title">
      <div className="wrap">
        <GemWay />
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{r.eyebrow}</p>
          <h2 id="lens-title" className="rv-h2">{r.title}</h2>
          <p className="rv-lede">{r.lede}</p>
        </header>
        <div className="rv-lens-ui" data-reveal>
          <div className="rv-tabs" role="tablist" aria-label={r.eyebrow} onKeyDown={onKey}>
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
                className={`rv-tab${k === i ? ' is-on' : ''}`}
                onClick={() => go(k)}
              >
                <span className="rv-tab-n" dir="ltr">{pad(k + 1)}</span>
                <span className="rv-tab-l">{pl.label}</span>
              </button>
            ))}
          </div>
          <div id="lens-panel" role="tabpanel" aria-labelledby={`lt-${p.id}`} className={`rv-panel${seen ? ' is-live' : ''}`} key={p.id}>
            <div className="rv-see">
              <span className="rv-lab">{r.seeLabel}</span>
              <p>{p.see}</p>
            </div>
            <div className="rv-read">
              <span className="rv-lab">{r.readLabel}</span>
              <p>{mark(p.read, p.key)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function RevealWork() {
  const r = useRv().work
  const w = useContent().work
  return (
    <section id="work" className="band rv-work" aria-labelledby="work-title">
      <div className="wrap">
        <GemWay />
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{r.eyebrow}</p>
          <h2 id="work-title" className="rv-h2">{r.title}</h2>
          <p className="rv-lede">{r.lede}</p>
        </header>
        <ol className="rv-cases">
          {w.featured.map((it) => (
            <li key={it.title} className="rv-case" data-reveal>
              <p className="rv-case-n"><b dir="ltr">{it.metric}</b><span>{it.metricLabel}</span></p>
              <div className="rv-case-t">
                <p className="rv-case-tag">{it.sector} · {it.tag}</p>
                <h3>{it.title}</h3>
                <p className="rv-case-b">{it.body}</p>
                {it.extra && <p className="rv-case-x"><bdi dir="ltr">{it.extra.split(' ')[0]}</bdi> {it.extra.split(' ').slice(1).join(' ')}</p>}
              </div>
            </li>
          ))}
        </ol>
        <p className="rv-after" data-reveal><a href="#/work" className="link-btn">{r.all} <span className="arr" aria-hidden="true">←</span></a></p>
      </div>
    </section>
  )
}

export function RevealMethod() {
  const r = useRv().method
  return (
    <section id="approach" className="band rv-method" aria-labelledby="method-title">
      <div className="wrap">
        <GemWay />
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{r.eyebrow}</p>
          <h2 id="method-title" className="rv-h2">{r.title}</h2>
        </header>
        <ol className="rv-steps">
          {r.steps.map((s, k) => (
            <li key={s.k} className="rv-step" data-reveal style={{ transitionDelay: `${k * 90}ms` }}>
              <span className="rv-step-n" dir="ltr">{pad(k + 1)}</span>
              <p className="rv-step-k">{s.k}</p>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="rv-promise" data-reveal>
          <p className="rv-promise-t">{r.promise}</p>
          <p className="rv-promise-b">{r.fine}</p>
        </div>
      </div>
    </section>
  )
}

export function RevealServices() {
  const r = useRv().services
  const s = useContent().services
  return (
    <section id="services" className="band rv-services" aria-labelledby="services-title">
      <div className="wrap">
        <GemWay />
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{r.eyebrow}</p>
          <h2 id="services-title" className="rv-h2">{s.title}</h2>
        </header>
        <ul className="rv-svc">
          {s.items.map((it, k) => (
            <li key={it.title} data-reveal>
              <span className="rv-svc-n" dir="ltr">{pad(k + 1)}</span>
              <h3>{it.title}</h3>
              <p>{it.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function RevealFounder() {
  const r = useRv().founder
  const f = useContent().founder
  return (
    <section id="founder" className="band rv-founder" aria-labelledby="founder-title">
      <div className="wrap rv-founder-in">
        <GemWay side="start" />
        <div className="rv-founder-quote" data-reveal>
          <p className="rv-eyebrow" id="founder-title">{r.eyebrow}</p>
          <blockquote><p>{f.punch}</p></blockquote>
        </div>
        <div className="rv-founder-text" data-reveal>
          {f.paragraphs.map((p, k) => (
            <Fragment key={p}>
              <p><Rich text={p} /></p>
              {k === 0 && <FounderRole />}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}

export function RevealFinale() {
  const c = useContent()
  const r = useRv()
  return (
    <section id="finale" className="rv-finale lx-finale" aria-labelledby="finale-title">
      <div className="rv-finale-in">
        <GemSlot mode="full" label={r.hero.gemLabel} />
        <div className="lx-finale-copy">
          <p className="rv-eyebrow">{r.finale.kicker}</p>
          <h2 id="finale-title" className="rv-finale-t">
            <span>{c.finale.line}</span>
            <span>{c.finale.line2}</span>
          </h2>
        </div>
      </div>
    </section>
  )
}

/* Round 34: KON Talent on the home page. People come after the team: the bench that staffs
   our work. Two quiet doors (talent / companies) into the existing #/talent flow. */
export function RevealTalent() {
  const m = useContent().more
  const lang = useStore((s) => s.lang)
  const ar = lang === 'ar'
  const plain = (t: string) => t.replace(/\*\*/g, '')
  const steps = ar
    ? ['نقرأ طريقة تفكيرك', 'نختبرها على فرصة تناسبك', 'نوصلك بالمكان اللي يليق فيك']
    : ['We read the way you think', 'We test it on an opportunity that fits', 'We place you where you add the most']
  return (
    <section id="talent" className="band rv-talent" aria-labelledby="talent-title">
      <div className="wrap">
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{ar ? 'حاضنة مواهب كُن' : 'KON Talent'}</p>
          <h2 id="talent-title" className="rv-h2">{m.title}</h2>
          {m.lede && <p className="rv-lede">{plain(m.lede)}</p>}
        </header>
        <ol className="tl-steps" data-reveal>
          {steps.map((s, i) => <li key={s}><i aria-hidden="true">{i + 1}</i><span>{s}</span></li>)}
        </ol>
        <div className="tl-doors">
          {m.items.map((it) => (
            <a key={it.side} href={it.href} className="tl-door" data-reveal
              onClick={() => { (window as unknown as { __konTalentSide?: string }).__konTalentSide = it.side; posthog.capture('talent_door', { side: it.side }) }}>
              <span className="tl-k">{it.k}</span>
              <h3>{it.title}</h3>
              <p>{plain(it.body)}</p>
              <span className="tl-cta">{it.cta} <i aria-hidden="true">{ar ? '←' : '→'}</i></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
