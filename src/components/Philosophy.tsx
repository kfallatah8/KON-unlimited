// Round 45: «فلسفة كُن» and «ابتكاراتنا» on the home page (dark)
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
        <div className="kp-plugs" data-reveal>
          <ul>{p.plugs.map((x) => <li key={x}>{x}</li>)}</ul>
          <p>{p.plugsEq}</p>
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
