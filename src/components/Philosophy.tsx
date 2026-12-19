// Round 45: «فلسفة كُن» and «ابتكاراتنا» on the home page (dark)
import { useEffect, useRef, useState, type RefObject } from 'react'
import { SHIELD_NAME } from '../content/shieldName'
import { useStore } from '../state/store'
import { philosophy, innovations, shield, type ShieldCopy } from '../content/philosophy'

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

/** Round 47: «درع كُن» (KON Shield). Home: seven rings close around the stone, one per shield.
 *  Full: the same plus the value engine, the fee rule, the decision tools and the A/B/C exits (#/investors). */
function useSeen<T extends Element>(th = 0.3) {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: th })
    io.observe(el)
    return () => io.disconnect()
  }, [th])
  return [ref, on] as const
}

// Round 48: branded seal. A seven-sided brilliant seen from above: each crown facet is one
// immunity and turns from coal to diamond in order; «كُن» sits in the table; a seal ring carries the name.
const P = (r: number, deg: number) => { const t = (deg * Math.PI) / 180; return [170 + r * Math.cos(t), 170 + r * Math.sin(t)] as const }
const pts = (a: (readonly [number, number])[]) => a.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')

function ShieldArt({ n, active, seal }: { n: number; active: number; seal: string }) {
  const step = 360 / n
  const ang = (i: number) => -90 + i * step
  const T = (i: number) => P(54, ang(i))
  const M = (i: number) => P(98, ang(i) + step / 2)
  const O = (i: number) => P(126, ang(i))
  const G = (i: number) => P(126, ang(i) + step / 2)
  const ring = `${seal} · ${seal} · ${seal} ·`
  return (
    <svg className="ks-art" viewBox="0 0 340 340" aria-hidden="true">
      <defs>
        <linearGradient id="ksLit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbf6e9" />
          <stop offset="0.45" stopColor="#d9c48f" />
          <stop offset="1" stopColor="#3c5a54" />
        </linearGradient>
        <radialGradient id="ksGlow"><stop offset="0" stopColor="rgba(217,196,143,0.32)" /><stop offset="1" stopColor="rgba(217,196,143,0)" /></radialGradient>
        <path id="ksSeal" d="M170,170 m-153,0 a153,153 0 1,1 306,0 a153,153 0 1,1 -306,0" />
      </defs>
      <circle className="ks-halo" cx="170" cy="170" r="150" fill="url(#ksGlow)" />
      <circle className="ks-seal-l" cx="170" cy="170" r="164" />
      <circle className="ks-seal-l" cx="170" cy="170" r="147" />
      <text className="ks-seal-t" fill="#cdb98a" direction="ltr"><textPath href="#ksSeal" startOffset="0" textLength="955" lengthAdjust="spacing">{ring}</textPath></text>
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = P(137, ang(i))
        return <text key={'n' + i} className={`ks-n${active === i ? ' is-a' : ''}`} x={x} y={y + 3} textAnchor="middle" style={{ ['--d' as string]: `${0.3 + i * 0.28}s` }}>{String(i + 1).padStart(2, '0')}</text>
      })}
      {Array.from({ length: n }, (_, i) => (
        <g key={i} className={`ks-f${active === i ? ' is-a' : ''}`} style={{ ['--d' as string]: `${0.3 + i * 0.28}s` }}>
          <polygon className="ks-kite" points={pts([T(i), M(i - 1 < 0 ? n - 1 : i - 1), O(i), M(i)])} />
          <polygon className="ks-star" points={pts([T(i), M(i), T((i + 1) % n)])} />
          <polygon className="ks-gird" points={pts([O(i), G(i), M(i)])} />
          <polygon className="ks-gird" points={pts([M(i), G(i), O((i + 1) % n)])} />
        </g>
      ))}
      <polygon className="ks-table" points={pts(Array.from({ length: n }, (_, i) => T(i)))} />
      <text className="ks-mark" x="170" y="183" textAnchor="middle">كُن</text>
    </svg>
  )
}

function ShieldGates({ gates, active, setActive }: { gates: ShieldCopy['gates']; active: number; setActive: (k: number) => void }) {
  return (
    <ol className="ks-gates" onMouseLeave={() => setActive(-1)}>
      {gates.map((g, k) => (
        <li key={g.t} className={active === k ? 'is-a' : undefined} style={{ ['--d' as string]: `${0.3 + k * 0.28}s` }}
          tabIndex={0} onMouseEnter={() => setActive(k)} onFocus={() => setActive(k)} onBlur={() => setActive(-1)} onClick={() => setActive(k)}>
          <span dir="ltr">{String(k + 1).padStart(2, '0')}</span>
          <div><h3>{g.t}</h3><p>{g.b}</p></div>
        </li>
      ))}
    </ol>
  )
}

function ShieldBody({ v, on, boxRef }: { v: ShieldCopy; on: boolean; boxRef: RefObject<HTMLDivElement | null> }) {
  const [active, setActive] = useState(-1)
  return (
    <div ref={boxRef} className={`ks${on ? ' is-on' : ''}${active >= 0 ? ' has-a' : ''}`}>
      <ShieldArt n={v.gates.length} active={active} seal={`KON UNLIMITED · ${SHIELD_NAME.en.name.toUpperCase()}`} />
      <ShieldGates gates={v.gates} active={active} setActive={setActive} />
    </div>
  )
}

export function KonShield() {
  const lang = useStore((s) => s.lang)
  const v = shield[lang]
  const [box, on] = useSeen<HTMLDivElement>()
  return (
    <section id="protection" className="band kp-shield" aria-labelledby="shield-title">
      <div className="wrap">
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{v.k}</p>
          <h2 id="shield-title" className="rv-h2"><span>{v.title[0]}</span> <span className="kp-t2">{v.title[1]}</span></h2>
          <p className="rv-lede">{v.lede}</p>
        </header>
        <ShieldBody v={v} on={on} boxRef={box} />
        <p className="kp-note" data-reveal><a href="#/investors" className="link-btn">{v.go} <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span></a></p>
      </div>
    </section>
  )
}

export function KonShieldFull() {
  const lang = useStore((s) => s.lang)
  const v = shield[lang]
  const [box, on] = useSeen<HTMLDivElement>(0.2)
  return (
    <section id="shield" className="band kp-shield kp-shield-full" aria-labelledby="shieldf-title">
      <div className="wrap">
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{v.k}</p>
          <h2 id="shieldf-title" className="rv-h2"><span>{v.title[0]}</span> <span className="kp-t2">{v.title[1]}</span></h2>
          <p className="rv-lede">{v.lede}</p>
        </header>
        <ShieldBody v={v} on={on} boxRef={box} />
        <div className="ks-pair" data-reveal>
          <div><p className="ks-pk">{v.engine.k}</p><p>{v.engine.b}</p></div>
          <div><p className="ks-pk">{v.align.k}</p><p>{v.align.b}</p></div>
        </div>
        <div className="ks-minds" data-reveal>
          <p className="rv-eyebrow">{v.mindK}</p>
          <ul>{v.minds.map(([t, b]) => <li key={t}><b>{t}</b><span>{b}</span></li>)}</ul>
        </div>
        <div className="ks-exits" data-reveal>
          <p className="rv-eyebrow">{v.exitK}</p>
          <h3 className="ks-exits-t">{v.exitT}</h3>
          <ol>{v.exits.map((x) => <li key={x.k}><span>{x.k}</span><b>{x.t}</b><p>{x.b}</p></li>)}</ol>
          <p className="ks-exit-note">{v.exitNote}</p>
        </div>
        <p className="ks-disc">{v.disclaimer}</p>
      </div>
    </section>
  )
}
