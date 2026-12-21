// «كُن بوضوح» home, round 2 (branch kon-explain). One story for a stranger:
// what KON is (one department, five desks) → do you recognise yourself → the journey → your sector →
// an example → ways to start (no prices) → questions. Copy lives in content/clear.ts.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { clear } from '../content/clear'
import { useStore } from '../state/store'
import { posthog } from '../lib/posthog'
import { useLaunch } from './Launch'
import { KonIcon, type KonIconId } from './KonIcons'

const pad = (n: number) => String(n).padStart(2, '0')

export function useClear() {
  return clear[useStore((s) => s.lang)]
}
function useArrow() {
  return useStore((s) => s.lang) === 'ar' ? '←' : '→'
}

function Head({ id, k, title, lede, center }: { id: string; k: string; title: React.ReactNode; lede?: string; center?: boolean }) {
  return (
    <header className={`cl-head${center ? ' is-center' : ''}`} data-reveal>
      <p className="cl-k">{k}</p>
      <h2 id={id} className="cl-h2">{title}</h2>
      {lede && <p className="cl-lede">{lede}</p>}
    </header>
  )
}

/** 1. What KON is: one department drawn as one building, five desks under one roof. */
export function ClearModel() {
  const m = useClear().model
  const arr = useArrow()
  return (
    <section id="model" className="cl-sec cl-model" aria-labelledby="model-title">
      <div className="cl-wrap">
        <Head id="model-title" k={m.k} center title={<><span className="cl-h2-a">{m.title[0]}</span><span className="cl-h2-b">{m.title[1]}</span></>} lede={m.lede} />
        <div className="cl-dept" data-reveal>
          <p className="cl-roof"><span>{m.roof}</span></p>
          <ol className="cl-desks">
            {m.desks.map((d, i) => (
              <li key={d.v} className="cl-desk" style={{ transitionDelay: `${i * 70}ms` }}>
                <p className="cl-desk-v"><span dir="ltr">{pad(i + 1)}</span>{d.v}</p>
                <h3>{d.n}</h3>
                <p className="cl-desk-l">{d.line}</p>
                <ul>{d.inc.map((x) => <li key={x}>{x}</li>)}</ul>
                {d.link && <a className="cl-desk-go" href={d.link.href}>{d.link.label} <span aria-hidden="true">{arr}</span></a>}
              </li>
            ))}
          </ol>
        </div>
        <div className="cl-model-foot" data-reveal>
          <p className="cl-analogy">{m.analogy}</p>
          <p className="cl-flex">{m.flex}</p>
        </div>
      </div>
    </section>
  )
}

/** 2. Self-recognition: the owner's own sentences, each answered with a plain fix. */
export function ClearSigns() {
  const s = useClear().signs
  return (
    <section id="signs" className="cl-sec cl-signs cl-split" aria-labelledby="signs-title">
      <div className="cl-wrap cl-grid">
        <Head id="signs-title" k={s.k} title={s.title} lede={s.lede} />
        <ul className="cl-sign-list">
          {s.items.map((it) => (
            <li key={it.pain} data-reveal>
              <p className="cl-pain">{it.pain}</p>
              <p className="cl-fix"><span>{s.fixLabel}</span>{it.fix}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** 3. The journey: one line of time; the line fills as the reader moves through it. */
export function ClearHow() {
  const h = useClear().how
  const arr = useArrow()
  const list = useRef<HTMLOListElement>(null)
  const [at, setAt] = useState(0)
  useEffect(() => {
    const el = list.current
    if (!el || !('IntersectionObserver' in window)) return
    const items = Array.from(el.children) as HTMLElement[]
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setAt((a) => Math.max(a, items.indexOf(e.target as HTMLElement))) })
    }, { rootMargin: '0px 0px -45% 0px' })
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [])
  return (
    <section id="how" className="cl-sec cl-how cl-split" aria-labelledby="how-title">
      <div className="cl-wrap cl-grid">
        <Head id="how-title" k={h.k} title={h.title} lede={h.lede} />
        <div>
          <ol ref={list} className="cl-time" style={{ ['--cl-at' as string]: at / (h.steps.length - 1) }}>
            {h.steps.map((s, i) => (
              <li key={s.title} className={i <= at ? 'is-on' : ''}>
                <i className="cl-dot" aria-hidden="true" />
                <p className="cl-when">{s.when}</p>
                <h3>{s.title}</h3>
                <p className="cl-body">{s.body}</p>
                <p className="cl-get"><span>{h.getLabel}</span>{s.get}</p>
              </li>
            ))}
          </ol>
          <p className="cl-promise" data-reveal>{h.promise}</p>
          <p className="cl-after" data-reveal><a href="#start" className="link-btn">{h.cta} <span className="arr" aria-hidden="true">{arr}</span></a></p>
        </div>
      </div>
    </section>
  )
}

/** 4. Sectors: four families as quiet word tabs, each opens calm rows with the signature solution. */
export function ClearSectors() {
  const s = useClear().sectors
  const l = useLaunch()
  const lang = useStore((x) => x.lang)
  const arr = useArrow()
  const [fi, setFi] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const fam = s.families[fi]
  const byId = new Map(l.doors.map((d) => [d.id, d]))
  const go = (k: number, focus = false) => {
    const n = (k + s.families.length) % s.families.length
    setFi(n)
    if (focus) tabs.current[n]?.focus()
    posthog.capture('home_sector_family', { family: s.families[n].id, lang })
  }
  const onKey = (e: KeyboardEvent) => {
    const fwd = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight'
    const back = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft'
    if (e.key === fwd) { e.preventDefault(); go(fi + 1, true) }
    else if (e.key === back) { e.preventDefault(); go(fi - 1, true) }
  }
  return (
    <section id="doors" className="cl-sec cl-sectors" aria-labelledby="doors-title">
      <div className="cl-wrap">
        <Head id="doors-title" k={s.k} center title={s.title} lede={s.lede} />
        <div className="cl-fam" role="tablist" aria-label={s.k} onKeyDown={onKey} data-reveal>
          {s.families.map((f, k) => (
            <button
              key={f.id}
              ref={(el) => { tabs.current[k] = el }}
              type="button"
              role="tab"
              id={`fam-${f.id}`}
              aria-selected={k === fi}
              aria-controls="fam-panel"
              tabIndex={k === fi ? 0 : -1}
              className={k === fi ? 'is-on' : ''}
              onClick={() => go(k)}
            >
              {f.n}<small dir="ltr">{f.doors.length}</small>
            </button>
          ))}
        </div>
        <ul id="fam-panel" role="tabpanel" aria-labelledby={`fam-${fam.id}`} className="cl-rows-s" key={fam.id}>
          {fam.doors.map((id, i) => {
            const d = byId.get(id)
            if (!d) return null
            const star = s.star[id]
            return (
              <li key={id} style={{ animationDelay: `${i * 60}ms` }}>
                <a href={`#/${id}`} className="cl-door">
                  <KonIcon id={id as KonIconId} className="cl-door-i" />
                  <span className="cl-door-t">
                    <b>{d.n}</b>
                    <span>{d.line}</span>
                  </span>
                  {star ? <span className="cl-door-star"><small>{s.starLabel}</small>{star}</span> : <span className="cl-door-star is-empty" />}
                  <span className="cl-door-go" aria-hidden="true">{arr}</span>
                </a>
              </li>
            )
          })}
        </ul>
        <p className="cl-after" data-reveal><a href={s.tools.href} className="link-btn">{s.tools.label} <span className="arr" aria-hidden="true">{arr}</span></a></p>
      </div>
    </section>
  )
}

/** 5. One illustrative case, told through the desks, labelled as an illustration. */
export function ClearExample() {
  const e = useClear().example
  const arr = useArrow()
  return (
    <section id="example" className="cl-sec cl-example cl-split" aria-labelledby="example-title">
      <div className="cl-wrap cl-grid">
        <Head id="example-title" k={e.k} title={e.title} lede={e.note} />
        <div>
          <ol className="cl-ex" data-reveal>
            {e.rows.map((r) => (
              <li key={r.k}>
                <span className="cl-ex-k">{r.k}</span>
                <p>{r.t}</p>
              </li>
            ))}
          </ol>
          <p className="cl-after" data-reveal><a href={e.link.href} className="link-btn">{e.link.label} <span className="arr" aria-hidden="true">{arr}</span></a></p>
        </div>
      </div>
    </section>
  )
}

/** 6. Ways to work with us: three ways in, the monthly department's three depths, no prices. */
export function ClearWays() {
  const w = useClear().ways
  return (
    <section id="ways" className="cl-sec cl-ways" aria-labelledby="ways-title">
      <div className="cl-wrap">
        <Head id="ways-title" k={w.k} center title={w.title} lede={w.lede} />
        <ol className="cl-ways-list">
          {w.items.map((it, i) => (
            <li key={it.n} className={it.hot ? 'is-hot' : ''} data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
              <p className="cl-way-tag">{it.tag}{it.hot && <em>{it.hot}</em>}</p>
              <h3>{it.n}</h3>
              <p className="cl-way-for">{it.for}</p>
              <ul>{it.get.map((g) => <li key={g}>{g}</li>)}</ul>
            </li>
          ))}
        </ol>
        <div className="cl-depths" data-reveal>
          <p className="cl-k">{w.depthsK}</p>
          <ol>
            {w.depths.map((d) => (
              <li key={d.n}><b>{d.n}</b><span>{d.t}</span></li>
            ))}
          </ol>
        </div>
        <p className="cl-price" data-reveal>{w.price}</p>
        <p className="cl-promise" data-reveal>{w.promise}</p>
        <p className="cl-after" data-reveal><a href="#start" className="btn btn-primary"><span>{w.cta}</span></a></p>
      </div>
    </section>
  )
}

/** 7. The doubts a stranger has before booking, one open at a time. */
export function ClearFaq() {
  const f = useClear().faq
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="cl-sec cl-faq cl-split" aria-labelledby="faq-title">
      <div className="cl-wrap cl-grid">
        <Head id="faq-title" k={f.k} title={f.title} />
        <ul className="cl-qa" data-reveal>
          {f.items.map((it, i) => {
            const on = open === i
            return (
              <li key={it.q} className={on ? 'is-on' : ''}>
                <button type="button" aria-expanded={on} aria-controls={`faq-a-${i}`} id={`faq-q-${i}`}
                  onClick={() => { setOpen(on ? -1 : i); if (!on) posthog.capture('home_faq_open', { q: i }) }}>
                  <span>{it.q}</span><i aria-hidden="true" />
                </button>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="cl-a" hidden={!on}>
                  <p>{it.a}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
