// Round 53 (khalid: show the whole package like a video loop: the client's own site scrolls to booking,
// then the admin dashboard with close-ups on the team). Rendered live, not a video file: sharp text in
// any language and size, ~0 KB of media beyond a few small images. Data in DoorPage.reel. Sample data only.
import { useEffect, useRef, useState } from 'react'
import type { Reel } from '../content/launch'

const SCENE_MS = 4800

export function SiteReel({ r }: { r: Reel }) {
  const [s, setS] = useState(0)
  const [auto, setAuto] = useState(true)
  const [seen, setSeen] = useState(false)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!auto || !seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setS((k) => (k + 1) % 4), SCENE_MS)
    return () => clearInterval(t)
  }, [auto, seen])
  const go = (k: number) => { setAuto(false); setS(k) }
  const { site, book, dash } = r
  return (
    <section ref={ref} className={`band rl${seen ? ' is-on' : ''}`} aria-labelledby="rl-title">
      <div className="wrap">
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{r.k}</p>
          <h2 id="rl-title" className="rv-h2">{r.t}</h2>
          <p className="rv-lede">{r.b}</p>
        </header>
        <div className={`rl-stage s${s}`} aria-live="polite">
          {/* phone: the client's own site */}
          <div className="rl-view rl-phone-v" aria-hidden={s > 1}>
            <div className="rl-phone">
              <div className="rl-notch" />
              <div className="rl-screen">
                <div className="rl-page" key={`p${s < 2 ? 'a' : 'b'}`}>
                  <div className="rl-nav"><b>{site.brand}</b><span>☰</span></div>
                  <div className="rl-hero">
                    {site.img?.[0] && <img src={site.img[0]} alt="" loading="lazy" decoding="async" />}
                    <p>{site.tag}</p>
                  </div>
                  <p className="rl-sk">{site.menuK}</p>
                  <ul className="rl-menu">
                    {site.menu.map(([a, b], k) => (
                      <li key={a}>
                        {site.img?.[k + 1] && <img src={site.img[k + 1]} alt="" loading="lazy" decoding="async" />}
                        <span>{a}</span><em>{b}</em>
                      </li>
                    ))}
                  </ul>
                  <div className="rl-book">
                    <p className="rl-bh">{book.head}</p>
                    <dl>{book.rows.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
                    <div className="rl-slots">{book.slots.map((x, k) => <span key={x} className={k === book.pick ? 'is-pick' : ''} dir="ltr">{x}</span>)}</div>
                    <span className="rl-confirm">{book.confirm}</span>
                    <p className="rl-done"><i>✓</i>{book.done}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* laptop: the admin dashboard */}
          <div className="rl-view rl-dash-v" aria-hidden={s < 2}>
            <div className="rl-laptop">
              <div className="rl-bar"><i /><i /><i /><b>{dash.brand}</b></div>
              <div className="rl-dash">
                <aside>{dash.side.map((x, k) => <span key={x} className={k === 0 ? 'is-a' : ''}>{x}</span>)}</aside>
                <div className="rl-main">
                  <div className="rl-kpis">{dash.kpis.map(([a, b]) => <div key={a}><b dir="ltr">{b}</b><span>{a}</span></div>)}</div>
                  <div className="rl-cal" style={{ ['--cols' as string]: dash.cols.length }}>
                    <span />{dash.cols.map((c) => <span key={c} className="rl-ch">{c}</span>)}
                    {dash.hours.map((h, ri) => (
                      <div className="rl-row" key={h} style={{ gridRow: ri + 2 }}>
                        <span className="rl-h" dir="ltr">{h}</span>
                      </div>
                    ))}
                    {dash.blocks.map((b) => (
                      <span key={b.t + b.c + b.r} className={`rl-blk${b.isNew ? ' is-new' : ''}`}
                        style={{ gridColumn: b.c + 2, gridRow: `${b.r + 2} / span ${b.h}` }}>{b.t}</span>
                    ))}
                  </div>
                  <div className="rl-cards">
                    {dash.cards.map((c) => (
                      <div key={c.n} className="rl-card">
                        <b>{c.n}</b><span>{c.a}</span><span>{c.b}</span>
                        <div className="rl-meter"><i style={{ ['--rlp' as string]: `${c.p}%` }} /></div>
                        <small>{dash.pLabel} <span dir="ltr">{c.p}%</span></small>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <ol className="rl-steps" role="tablist" aria-label={r.t}>
          {r.caps.map((c, k) => (
            <li key={c}>
              <button type="button" role="tab" aria-selected={s === k} className={s === k ? 'is-a' : ''} onClick={() => go(k)}>
                <span dir="ltr">{String(k + 1).padStart(2, '0')}</span>{c}
                {s === k && auto && seen && <i className="rl-prog" />}
              </button>
            </li>
          ))}
        </ol>
        <p className="rl-fine">{r.fine}</p>
      </div>
    </section>
  )
}
