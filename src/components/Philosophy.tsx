// Round 45: «فلسفة كُن» and «ابتكاراتنا» on the home page (dark)
import { useEffect, useRef, useState } from 'react'
import { useStore } from '../state/store'
import { philosophy, innovations } from '../content/philosophy'

const pad = (n: number) => String(n).padStart(2, '0')

export function KonPhilosophy() {
  const p = philosophy[useStore((s) => s.lang)]
  return (
    <section id="philosophy" className="band kp-phil" aria-labelledby="phil-title">
      <div className="wrap">
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{p.k}</p>
          <h2 id="phil-title" className="rv-h2"><span>{p.title[0]}</span> <span className="kp-t2">{p.title[1]}</span></h2>
          <p className="rv-lede">{p.lede}</p>
        </header>
        <div className="kp-plugs">
          <Constellation words={p.plugs} core={p.core} />
          <p data-reveal>{p.plugsEq}</p>
        </div>
        <ol className="kp-tenets">
          {p.tenets.map((t, k) => (
            <li key={t.t} data-reveal style={{ transitionDelay: `${k * 80}ms` }}>
              <span dir="ltr">{pad(k + 1)}</span>
              <div><h3>{t.t}</h3><p>{t.b}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function KonInnovations() {
  const lang = useStore((s) => s.lang)
  const v = innovations[lang]
  return (
    <section id="innovations" className="band kp-inn" aria-labelledby="inn-title">
      <div className="wrap">
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{v.k}</p>
          <h2 id="inn-title" className="rv-h2"><span>{v.title[0]}</span> <span className="kp-t2">{v.title[1]}</span></h2>
          <p className="rv-lede">{v.lede}</p>
        </header>
        <ul className="kp-items">
          {v.items.map((it, k) => (
            <li key={it.n} className={it.live ? 'is-live' : ''} data-reveal style={{ transitionDelay: `${(k % 3) * 70}ms` }}>
              <p className="kp-status"><i aria-hidden="true" />{it.status}</p>
              <h3>{it.n}</h3>
              <p className="kp-b">{it.b}</p>
              {it.href && <a href={it.href} target="_blank" rel="noopener" className="link-btn">{it.cta} <span aria-hidden="true">{lang === 'ar' ? '↖' : '↗'}</span></a>}
            </li>
          ))}
        </ul>
        <p className="kp-note" data-reveal>{v.note}</p>
      </div>
    </section>
  )
}

/** Round 46 (khalid: "revamp the look of this table, creative, innovative"): the six things KON connects
 *  sit on a ring; brass lines draw in one by one toward the centre, light travels along them, and the
 *  centre turns into a cut stone that reads «قيمة». Tap or hover a word to light its line. */
const R = 140
function Constellation({ words, core }: { words: string[]; core: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const [hot, setHot] = useState(-1)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const pts = words.map((_, k) => {
    const a = (-90 + k * (360 / words.length)) * (Math.PI / 180)
    return { x: 200 + R * Math.cos(a), y: 200 + R * Math.sin(a), lx: 50 + 45.5 * Math.cos(a), ly: 50 + 45.5 * Math.sin(a) }
  })
  return (
    <div ref={box} className={`kc${on ? ' is-on' : ''}${hot >= 0 ? ' has-hot' : ''}`} role="img" aria-label={`${words.join(' + ')} = ${core}`}>
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <radialGradient id="kcGlow"><stop offset="0" stopColor="#e4cf98" stopOpacity="0.5" /><stop offset="1" stopColor="#e4cf98" stopOpacity="0" /></radialGradient>
          <linearGradient id="kcLine" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="400"><stop offset="0" stopColor="#c6b386" /><stop offset="1" stopColor="#8cc9bd" /></linearGradient>
        </defs>
        <circle className="kc-orbit" cx="200" cy="200" r={R} />
        <circle className="kc-orbit kc-orbit-2" cx="200" cy="200" r={R * 0.52} />
        <polygon className="kc-ring" points={pts.map((q) => `${q.x},${q.y}`).join(' ')} />
        {pts.map((q, k) => (
          <g key={k} className={`kc-spoke${hot === k ? ' is-hot' : ''}`} style={{ ['--d' as string]: `${0.25 + k * 0.22}s` }}>
            <path id={`kc-p${k}`} d={`M${q.x} ${q.y} L200 200`} pathLength={1} />
            <circle className="kc-spark" r="2.4"><animateMotion dur={`${3.6 + k * 0.35}s`} begin={`${2 + k * 0.4}s`} repeatCount="indefinite"><mpath href={`#kc-p${k}`} /></animateMotion></circle>
            <circle className="kc-node" cx={q.x} cy={q.y} r="5" />
            <circle className="kc-node-halo" cx={q.x} cy={q.y} r="13" />
          </g>
        ))}
        <circle cx="200" cy="200" r="70" fill="url(#kcGlow)" className="kc-glow" />
        <g className="kc-gem" transform="translate(200 200)">
          <path d="M0 -30 L26 -8 L0 32 L-26 -8 Z" />
          <path d="M-26 -8 L26 -8 M-12 -8 L0 -30 L12 -8 M-12 -8 L0 32 L12 -8" className="kc-facets" />
        </g>
      </svg>
      {words.map((w, k) => (
        <button key={w} type="button" className={`kc-w${hot === k ? ' is-hot' : ''}`} style={{ left: `${pts[k].lx}%`, top: `${pts[k].ly}%`, ['--d' as string]: `${0.25 + k * 0.22}s` }}
          onMouseEnter={() => setHot(k)} onMouseLeave={() => setHot(-1)} onFocus={() => setHot(k)} onBlur={() => setHot(-1)} onClick={() => setHot(hot === k ? -1 : k)}>{w}</button>
      ))}
      <span className="kc-core">{core}</span>
    </div>
  )
}
