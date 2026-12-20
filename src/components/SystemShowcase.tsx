// Round 51 (khalid: built-once systems get a full «حل مميز» section with a demo on their sector page).
// A calm product demo: an app window with tabs that walk through the system on their own,
// until the visitor taps a tab. Data in DoorPage.showcase (src/content/launch.ts). Fictional sample data only.
import { useEffect, useRef, useState } from 'react'
import type { Showcase } from '../content/launch'

export function SystemShowcase({ s }: { s: Showcase }) {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(true)
  const [seen, setSeen] = useState(false)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!auto || !seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI((k) => (k + 1) % s.tabs.length), 4200)
    return () => clearInterval(t)
  }, [auto, seen, s.tabs.length])
  const v = s.tabs[i]
  const pick = (k: number) => { setAuto(false); setI(k) }
  return (
    <section ref={ref} className="band sx" aria-labelledby="sx-title">
      <div className="wrap">
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{s.k}</p>
          <h2 id="sx-title" className="rv-h2"><span className="sx-name">{s.name}</span> <span className="kp-t2">{s.t}</span></h2>
          <p className="rv-lede">{s.b}</p>
        </header>
        <div className="sx-app" data-reveal>
          <div className="sx-bar" aria-hidden="true"><i /><i /><i /><span>{s.name}</span></div>
          <div className="sx-body">
            <div className="sx-tabs" role="tablist" aria-label={s.name}>
              {s.tabs.map((t, k) => (
                <button key={t.tab} type="button" role="tab" aria-selected={k === i} aria-controls="sx-panel" className={k === i ? 'is-a' : undefined} onClick={() => pick(k)}>
                  <span dir="ltr">{String(k + 1).padStart(2, '0')}</span>{t.tab}
                  {k === i && auto && seen && <em className="sx-prog" aria-hidden="true" key={i} />}
                </button>
              ))}
            </div>
            <div id="sx-panel" role="tabpanel" className="sx-panel" key={i}>
              <p className="sx-head">{v.head}</p>
              <dl>{v.rows.map(([a, b], k) => <div key={a} style={{ ['--d' as string]: `${k * 90}ms` }}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
              {v.msg && <p className={`sx-msg${v.action ? ' is-draft' : ''}`}>{v.msg}</p>}
              {v.action && <span className="sx-act">{v.action}</span>}
            </div>
          </div>
        </div>
        <ul className="sx-values">
          {s.values.map((x) => <li key={x.t} data-reveal><b>{x.t}</b><span>{x.b}</span></li>)}
        </ul>
        <p className="sx-fine" data-reveal>{s.fine}</p>
        <p className="kp-note sx-ctas" data-reveal>
          <a href={s.ctaHref} className="btn btn-primary"><span>{s.cta}</span></a>
          {s.demo?.map((d) => <a key={d.href} href={d.href} className="btn btn-ghost" target="_blank" rel="noopener"><span>{d.label}</span></a>)}
        </p>
      </div>
    </section>
  )
}
