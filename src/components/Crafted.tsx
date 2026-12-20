// Round 52 (khalid: salons page gets a section for 3D printed personalised branded pieces).
// Layered art reads as a piece being printed line by line. Photos slot in per item (img) once the
// 3D printing thread delivers them; until then the section stands on the art alone.
import type { Crafted as C } from '../content/launch'

const pad = (n: number) => String(n).padStart(2, '0')

function PrintArt() {
  // a vase-like profile built from horizontal layers, like an FDM/resin print
  const layers = Array.from({ length: 34 }, (_, k) => {
    const y = 250 - k * 6.4
    const t = k / 33
    const r = 46 + 30 * Math.sin(Math.PI * (0.15 + t * 0.85)) - 12 * t + 10 * Math.sin(t * 9) * 0.25
    return { y, r, k }
  })
  return (
    <svg className="cr-art" viewBox="0 0 240 280" role="img" aria-label="Personalised piece printed layer by layer">
      <defs>
        <linearGradient id="crLit" x1="0" x2="1">
          <stop offset="0" stopColor="#6d5f3e" />
          <stop offset="0.45" stopColor="#f3e6c2" />
          <stop offset="1" stopColor="#7d6c45" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="262" rx="84" ry="7" fill="none" stroke="rgba(214,188,130,0.25)" />
      {layers.map(({ y, r, k }) => (
        <g key={k} className="cr-l" style={{ animationDelay: `${k * 70}ms` }}>
          <ellipse cx="120" cy={y} rx={r} ry={r * 0.14} fill="none" stroke="url(#crLit)" strokeWidth="1.1" />
        </g>
      ))}
      <text x="120" y="160" textAnchor="middle" className="cr-name">نورة</text>
      <line className="cr-head" x1="40" x2="200" y1="36" y2="36" />
    </svg>
  )
}

export function Crafted({ c }: { c: C }) {
  return (
    <section className="band cr" aria-labelledby="cr-title">
      <div className="wrap cr-grid">
        <div className="cr-copy">
          <header className="rv-head" data-reveal>
            <p className="rv-eyebrow">{c.k}</p>
            <h2 id="cr-title" className="rv-h2">{c.t}</h2>
            <p className="rv-lede">{c.b}</p>
          </header>
          <ol className="cr-list">
            {c.items.map((x, k) => (
              <li key={x.t}>
                {x.img && <img src={x.img} alt={x.t} loading="lazy" decoding="async" />}
                <span className="cr-n" dir="ltr">{pad(k + 1)}</span>
                <b>{x.t}</b>
                <span>{x.b}</span>
              </li>
            ))}
          </ol>
          <p className="cr-fine">{c.fine}</p>
          <p className="kp-note"><a className="btn btn-ghost" href={c.ctaHref}><span>{c.cta}</span></a></p>
        </div>
        {c.art ? <img className="cr-photo" src={c.art} alt={c.artAlt ?? ''} loading="lazy" decoding="async" /> : <PrintArt />}
      </div>
    </section>
  )
}
