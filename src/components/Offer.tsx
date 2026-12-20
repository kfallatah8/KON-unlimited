// Round 19: the core offer. KON as the company's external development department, monthly.
// Order follows the value equation: the dream outcome (title), the anchor (cost in-house vs KON),
// what arrives every month, three sizes, then risk reversal (guarantee), the budget bonus and one CTA.
import { useState } from 'react'
import { KonIcon, type KonIconId } from './KonIcons'
import { offer } from '../content/offer'
import { useStore } from '../state/store'
import { posthog } from '../lib/posthog'
import { GemWay } from './Launch'

const pad = (n: number) => String(n).padStart(2, '0')
const STACK_ICONS: KonIconId[] = ['decision', 'plan', 'dashboard', 'team', 'content', 'impact']

export function Offer() {
  const lang = useStore((s) => s.lang)
  const o = offer[lang]
  const [open, setOpen] = useState(-1)
  const go = (tier: string) => posthog.capture('home_offer_cta', { tier, lang })
  return (
    <section id="offer" className="band of" aria-labelledby="of-title">
      <div className="wrap">
        <GemWay />
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{o.k}</p>
          <h2 id="of-title" className="rv-h2 of-title"><span>{o.title[0]}</span><span className="of-title-2">{o.title[1]}</span></h2>
          <p className="rv-lede">{o.lede}</p>
        </header>

        {/* Round 23: the in-house cost comparison (o.anchor) is kept in the copy but no longer shown: the page doesn't argue */}
        <div className="of-stack" data-reveal>
          <p className="of-k">{o.stackK}</p>
          {/* round 28 (khalid): each monthly item opens to a short brief, one at a time */}
          <ol className="of-acc">
            {o.stack.map((s, k) => {
              const on = open === k
              return (
                <li key={s.t} className={on ? 'is-open' : undefined}>
                  <button type="button" className="of-q" aria-expanded={on} aria-controls={`of-a-${k}`} id={`of-q-${k}`} onClick={() => setOpen(on ? -1 : k)}>
                    <KonIcon id={STACK_ICONS[k] ?? 'decision'} className="of-ic" />
                    <b>{s.t}</b>
                    <i aria-hidden="true" />
                  </button>
                  <div className="of-a" id={`of-a-${k}`} role="region" aria-labelledby={`of-q-${k}`} inert={!on}>
                    <div><p className="of-a-b">{s.b}</p><p>{s.more}</p></div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        <p className="of-k of-k-c" data-reveal>{o.tiersK}</p>
        <ul className="of-tiers">
          {o.tiers.map((t, k) => (
            <li key={t.n} className={`of-tier${t.hot ? ' is-hot' : ''}`} data-reveal style={{ transitionDelay: `${k * 80}ms` }}>
              {t.hot && <span className="of-hot">{t.hot}</span>}
              <img className="of-obj" src={`/hero/tier-${['rough', 'half', 'cut'][k]}.webp`} alt="" width={600} height={600} loading="lazy" decoding="async" />
              <p className="of-tier-n">{t.n}</p>
              <p className="of-price"><b dir="ltr">{t.price}</b><span>{t.unit}</span></p>
              <p className="of-for">{t.for}</p>
              <ul>{t.list.map((x) => <li key={x}>{x}</li>)}</ul>
              <p className="of-min">{t.min}</p>
              <a href="#start" className={`of-go${t.hot ? ' is-hot' : ''}`} onClick={() => go(t.n)}>{o.cta}</a>
            </li>
          ))}
        </ul>

        <div className="of-trust" data-reveal>
          <div className="of-g">
            <svg viewBox="0 0 48 48" aria-hidden="true" className="of-seal"><path d="M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M17 24l5 5 9-10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div>
              <p className="of-side-k">{o.guarantee.k}</p>
              <h3>{o.guarantee.t}</h3>
              <p>{o.guarantee.b}</p>
            </div>
          </div>
          <div className="of-g">
            <svg viewBox="0 0 48 48" aria-hidden="true" className="of-seal"><rect x="9" y="12" width="30" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M9 20h30M17 8v8M31 8v8M18 29h12M24 23v12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
            <div>
              <p className="of-side-k">{o.bonus.k}</p>
              <h3>{o.bonus.t}</h3>
              <p>{o.bonus.b}</p>
            </div>
          </div>
        </div>

        {/* Round 23: the limited-seats line (o.seats) is kept in the copy, not shown: no scarcity pressure */}
        <p className="of-fine">{o.fine}</p>
      </div>
    </section>
  )
}
