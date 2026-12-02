// «كُن تشبك»: six pieces of value around KON. Pick who you are, and the cables light up from what you
// already have, through KON, to the pieces you're missing. The page's other chapters each open one side.
import { useEffect, useRef, useState } from 'react'
import { SplitReveal } from './SplitReveal'
import { Rich } from './Rich'
import { GemMark } from './Icons'
import { kp, PLUGS, SIDES, type PlugId } from '../content/plugsCopy'

const R = 37 // node ring radius, in % of the board
const pos = (i: number) => {
  const a = (-90 + i * 60) * (Math.PI / 180)
  return { x: 50 + R * Math.cos(a), y: 50 + R * Math.sin(a) }
}
// A gentle bend so cables read as wires, not spokes.
const cable = (i: number) => {
  const p = pos(i)
  const a = (-90 + i * 60 + 28) * (Math.PI / 180)
  const cx = 50 + R * 0.55 * Math.cos(a)
  const cy = 50 + R * 0.55 * Math.sin(a)
  return `M${p.x.toFixed(2)} ${p.y.toFixed(2)} Q${cx.toFixed(2)} ${cy.toFixed(2)} 50 50`
}

export function PlugBoard() {
  const b = kp.board
  const [tab, setTab] = useState(0)
  const [touched, setTouched] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const s = SIDES[tab]

  // Until the visitor picks a side, the board cycles slowly while it's on screen.
  useEffect(() => {
    if (touched || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let vis = false
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting }, { threshold: 0.35 })
    if (ref.current) io.observe(ref.current)
    const t = setInterval(() => { if (vis && !document.hidden) setTab((x) => (x + 1) % SIDES.length) }, 5200)
    return () => { io.disconnect(); clearInterval(t) }
  }, [touched])

  const state = (id: PlugId) => (id === s.has ? 'is-you' : s.plugs.includes(id) ? 'is-on' : '')
  const name = (id: PlugId) => PLUGS.find((p) => p.id === id)!.name

  return (
    <section id={b.id} ref={ref} className="band plugs" aria-labelledby="plugs-title">
      <div className="wrap narrow center">
        <p className="eyebrow centered" data-reveal>{b.eyebrow}</p>
        <SplitReveal as="h2" id="plugs-title" className="display" text={b.title} />
        <p className="body-lg" data-reveal><Rich text={b.lede} /></p>
        <p className="loops-pick x-pick" data-reveal>{b.pick}</p>
        <div className="seg-tabs" role="tablist" aria-label={b.pick} data-reveal>
          {SIDES.map((x, i) => (
            <button key={x.key} type="button" role="tab" id={`pb-t-${i}`} aria-selected={i === tab} aria-controls="pb-panel" className={i === tab ? 'is-on' : ''} onClick={() => { setTab(i); setTouched(true) }}>
              {x.tab}
            </button>
          ))}
        </div>
      </div>

      <div className="wrap pb-grid">
        <div className="pb-map" data-reveal aria-hidden="true">
          <svg viewBox="0 0 100 100" className="pb-wires">
            <defs>
              <radialGradient id="pb-core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#5fe3d2" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#5fe3d2" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r={R} className="pb-orbit" />
            <circle cx="50" cy="50" r="20" fill="url(#pb-core)" className="pb-glow" />
            {PLUGS.map((p, i) => (
              <g key={p.id} className={`pb-cable ${state(p.id)}`}>
                <path d={cable(i)} className="pb-base" />
                <path d={cable(i)} className="pb-flow" pathLength={100} />
                <path d={cable(i)} className="pb-spark" pathLength={100} style={{ animationDelay: `${1 + i * 0.35}s` }} />
              </g>
            ))}
          </svg>
          <div className="pb-core"><GemMark className="pb-mark" /><span>{b.center}</span></div>
          {PLUGS.map((p, i) => {
            const { x, y } = pos(i)
            return (
              <div key={p.id} className={`pb-node ${state(p.id)} ${y < 50 ? 'is-up' : 'is-down'}`} style={{ left: `${x}%`, top: `${y}%` }}>
                <i className="pb-dot" />
                <span className="pb-label"><b>{p.name}</b><small>{p.line}</small></span>
              </div>
            )
          })}
        </div>

        <div id="pb-panel" role="tabpanel" aria-labelledby={`pb-t-${tab}`} className="pb-panel glass" key={tab}>
          <p className="pb-k">{b.youLabel}</p>
          <p className="pb-you">{s.hasLabel}<span> · {name(s.has)}</span></p>
          <p className="pb-k">{b.giveLabel}</p>
          <div className="pb-chips">{s.plugs.map((id) => <span key={id} className="chip">{name(id)}</span>)}</div>
          <p className="pb-give">{s.give}</p>
          <p className="pb-k">{b.resultLabel}</p>
          <p className="pb-result">{s.result}</p>
          <a href={s.href} className="link-btn pb-go">{b.cta} <span className="arr" aria-hidden="true">←</span></a>
        </div>
      </div>

      <div className="wrap center">
        <p className="pb-eq" data-reveal>
          {b.equation.map((w, i) => (
            <span key={w}>{i > 0 && <em aria-hidden="true">+</em>}{w}</span>
          ))}
          <em aria-hidden="true">=</em><strong>{b.equals}</strong>
        </p>
      </div>
    </section>
  )
}
