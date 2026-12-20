// Round 49: the offer to companies and funds on #/investors: three services, how we start,
// ways to engage, and what we never do. Copy in src/content/investorOffer.ts.
import { useStore } from '../state/store'
import { investorOffer } from '../content/investorOffer'

export function InvestorOffer() {
  const lang = useStore((s) => s.lang)
  const v = investorOffer[lang]
  return (
    <section id="offer3" className="band io" aria-labelledby="io-title">
      <div className="wrap">
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{v.k}</p>
          <h2 id="io-title" className="rv-h2"><span>{v.title[0]}</span> <span className="kp-t2">{v.title[1]}</span></h2>
          <p className="rv-lede">{v.lede}</p>
        </header>
        <ol className="io-svc">
          {v.services.map((s, i) => (
            <li key={s.t} data-reveal>
              <p className="io-k"><span dir="ltr">{String(i + 1).padStart(2, '0')}</span>{s.k}</p>
              <h3>{s.t}</h3>
              <p className="io-b">{s.b}</p>
              <ul>{s.points.map((x) => <li key={x}>{x}</li>)}</ul>
              <dl>
                <div><dt>{v.getK}</dt><dd>{s.get}</dd></div>
                <div><dt>{v.needK}</dt><dd>{s.need}</dd></div>
              </dl>
            </li>
          ))}
        </ol>
        <div className="io-row" data-reveal>
          <div className="io-how">
            <p className="rv-eyebrow">{v.howK}</p>
            <ol>{v.how.map((x, i) => <li key={x}><span dir="ltr">{i + 1}</span>{x}</li>)}</ol>
          </div>
          <div className="io-models">
            <p className="rv-eyebrow">{v.modelsK}</p>
            <ul>{v.models.map(([t, b]) => <li key={t}><b>{t}</b><span>{b}</span></li>)}</ul>
          </div>
        </div>
        <div className="io-never" data-reveal>
          <p className="rv-eyebrow">{v.neverK}</p>
          <ul>{v.never.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
    </section>
  )
}
