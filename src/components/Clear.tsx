// «كُن بوضوح» home sections (branch kon-clear). Plain explanation of what KON is, for a visitor
// who has never met this kind of company. Copy lives in content/clear.ts.
import { useState } from 'react'
import { clear } from '../content/clear'
import { useStore } from '../state/store'
import { posthog } from '../lib/posthog'
import { GemWay } from './Launch'

const pad = (n: number) => String(n).padStart(2, '0')

export function useClear() {
  return clear[useStore((s) => s.lang)]
}

function Head({ id, k, title, lede }: { id: string; k: string; title: string; lede?: string }) {
  return (
    <header className="rv-head" data-reveal>
      <p className="rv-eyebrow">{k}</p>
      <h2 id={id} className="rv-h2">{title}</h2>
      {lede && <p className="rv-lede">{lede}</p>}
    </header>
  )
}

/** 1. Five plain lines: who, what, for whom, how you pay, what is different. */
export function ClearBrief() {
  const b = useClear().brief
  return (
    <section id="brief" className="band cl-brief" aria-labelledby="brief-title">
      <div className="wrap">
        <Head id="brief-title" k={b.k} title={b.title} />
        <dl className="cl-rows" data-reveal>
          {b.rows.map((r) => (
            <div key={r.q} className="cl-row">
              <dt>{r.q}</dt>
              <dd>{r.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/** 2. Anchor the new category to ones the visitor already knows. */
export function ClearLike() {
  const l = useClear().like
  return (
    <section id="like" className="band cl-like" aria-labelledby="like-title">
      <div className="wrap">
        <GemWay />
        <Head id="like-title" k={l.k} title={l.title} lede={l.lede} />
        <div className="cl-cmp">
          <ul className="cl-others">
            {l.others.map((o, i) => (
              <li key={o.who} data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
                <h3>{o.who}</h3>
                <p>{o.gives}</p>
                <p className="cl-miss">{o.misses}</p>
              </li>
            ))}
          </ul>
          <div className="cl-us" data-reveal>
            <h3>{l.us.who}</h3>
            <p>{l.us.gives}</p>
            <p className="cl-plus">{l.us.plus}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/** 3. Self-recognition: the owner's own sentences, each answered with one plain fix. */
export function ClearSigns() {
  const s = useClear().signs
  return (
    <section id="signs" className="band cl-signs" aria-labelledby="signs-title">
      <div className="wrap">
        <GemWay />
        <Head id="signs-title" k={s.k} title={s.title} lede={s.lede} />
        <ul className="cl-sign-list">
          {s.items.map((it, i) => (
            <li key={it.pain} data-reveal style={{ transitionDelay: `${(i % 2) * 80}ms` }}>
              <p className="cl-pain">«{it.pain}»</p>
              <p className="cl-fix"><span>{s.fixLabel}</span>{it.fix}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** 4. What we do: three stages, each with what the client holds at the end. */
export function ClearWhat() {
  const w = useClear().what
  return (
    <section id="what" className="band cl-what" aria-labelledby="what-title">
      <div className="wrap">
        <GemWay />
        <Head id="what-title" k={w.k} title={w.title} lede={w.lede} />
        <ol className="cl-stages">
          {w.stages.map((s, i) => (
            <li key={s.k} data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
              <p className="cl-stage-k"><span dir="ltr">{pad(i + 1)}</span>{s.k}</p>
              <h3>{s.title}</h3>
              <p className="cl-stage-b">{s.body}</p>
              <p className="cl-hold"><span>{s.holdLabel}</span>{s.hold}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** 5. The working journey on one line of time. */
export function ClearHow() {
  const h = useClear().how
  return (
    <section id="how" className="band cl-how" aria-labelledby="how-title">
      <div className="wrap">
        <GemWay />
        <Head id="how-title" k={h.k} title={h.title} lede={h.lede} />
        <ol className="cl-time">
          {h.steps.map((s, i) => (
            <li key={s.title} data-reveal style={{ transitionDelay: `${i * 70}ms` }}>
              <i className="cl-dot" aria-hidden="true" />
              <p className="cl-when">{s.when}</p>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="cl-promise" data-reveal>{h.promise}</p>
        <p className="rv-after" data-reveal><a href="#start" className="link-btn">{useClearCta()} <span className="arr" aria-hidden="true">←</span></a></p>
      </div>
    </section>
  )
}

function useClearCta() {
  return useStore((s) => s.lang) === 'ar' ? 'احجز جلسة القرار المجانية' : 'Book the free decision session'
}

/** 6. One illustrative case, labelled as an illustration. */
export function ClearExample() {
  const e = useClear().example
  return (
    <section id="example" className="band cl-example" aria-labelledby="example-title">
      <div className="wrap">
        <GemWay />
        <Head id="example-title" k={e.k} title={e.title} />
        <div className="cl-ex" data-reveal>
          <ol>
            {e.rows.map((r, i) => (
              <li key={r.k}>
                <span className="cl-ex-k"><b dir="ltr">{pad(i + 1)}</b>{r.k}</span>
                <p>{r.t}</p>
              </li>
            ))}
          </ol>
          <p className="cl-ex-note">{e.note}</p>
        </div>
        <p className="rv-after" data-reveal><a href={e.link.href} className="link-btn">{e.link.label} <span className="arr" aria-hidden="true">←</span></a></p>
      </div>
    </section>
  )
}

/** 7. The doubts a stranger has before booking, answered in one or two lines. */
export function ClearFaq() {
  const f = useClear().faq
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="band cl-faq" aria-labelledby="faq-title">
      <div className="wrap">
        <GemWay />
        <Head id="faq-title" k={f.k} title={f.title} />
        <ul className="cl-qa" data-reveal>
          {f.items.map((it, i) => {
            const on = open === i
            return (
              <li key={it.q} className={on ? 'is-on' : ''}>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`faq-a-${i}`}
                  id={`faq-q-${i}`}
                  onClick={() => { setOpen(on ? -1 : i); if (!on) posthog.capture('home_faq_open', { q: i }) }}
                >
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
