// The first screen, kept to four things: the promise, one question for the visitor, one action,
// and a way down. Everything else that used to sit here (lede, proof numbers, second button)
// now lives one scroll lower in <HeroWhy>, where it has room to be read.
//
// This file has no browser-only imports so the build can also render it to static HTML
// (scripts/prerender.mjs). The visitor sees the headline from the HTML itself, before any
// JavaScript has loaded, and React then takes over the same markup.
import { useEffect, useState, type ReactNode } from 'react'
import { Rich } from './Rich'

export interface HeroCopy {
  statement: string[]
  asks: { who: string; q: string }[]
  lede: string
  micro: string
  primary: string
  secondary: string
  scroll: string
  proof: { n: string; l: string; s: string }[]
}

const STEP_MS = 5200

function HeroAsk({ asks, pauseLabel, playLabel }: { asks: HeroCopy['asks']; pauseLabel: string; playLabel: string }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hold, setHold] = useState(false)
  useEffect(() => {
    if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) { setPaused(true); return }
  }, [])
  useEffect(() => {
    if (paused || hold) return
    const t = window.setTimeout(() => { if (!document.hidden) setI((x) => (x + 1) % asks.length) }, STEP_MS)
    return () => window.clearTimeout(t)
  }, [i, paused, hold, asks.length])
  const a = asks[i % asks.length]
  return (
    <div className="hv2-ask" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <p className="hv2-q" key={i} aria-live="off">
        <span className="hv2-who">{a.who}</span>
        <span className="hv2-text">{a.q}</span>
      </p>
      <button
        type="button"
        className={`hv2-timer${paused || hold ? ' is-held' : ''}`}
        aria-label={paused ? playLabel : pauseLabel}
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
      >
        <i key={i} style={{ animationDuration: `${STEP_MS}ms` }} />
      </button>
    </div>
  )
}

export function HeroView({ h, lang }: { h: HeroCopy; lang: 'ar' | 'en' }) {
  const ar = lang === 'ar'
  return (
    <section id="top" className="hero hero-v2" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title" className="hero-title hv2-title">
          {h.statement.map((l) => <span key={l} className="hv2-line">{l}</span>)}
        </h1>
        <HeroAsk asks={h.asks} pauseLabel={ar ? 'أوقف تبديل الأسئلة' : 'Pause the questions'} playLabel={ar ? 'شغّل تبديل الأسئلة' : 'Play the questions'} />
        <div className="hv2-act">
          <a href="#start" className="btn btn-primary hv2-cta"><span>{h.primary}</span></a>
          <p className="hv2-micro">{h.micro}</p>
        </div>
      </div>
      <a href="#lens" className="hv2-cue" aria-label={h.scroll}><i aria-hidden="true" /></a>
    </section>
  )
}

/** One scroll below the hero: why KON is different (the psychologist's lens) and the proof. */
export function HeroWhy({ h, numbers }: { h: HeroCopy; numbers?: (n: string) => ReactNode }) {
  return (
    <section id="lens" className="band hv2-why" aria-label={h.secondary}>
      <div className="wrap narrow center">
        <p className="hv2-lede" data-reveal><Rich text={h.lede} /></p>
        <ul className="hv2-proof" data-reveal>
          {h.proof.map((p) => (
            <li key={p.l}>
              <b dir="ltr">{numbers ? numbers(p.n) : p.n}</b>
              <span>{p.l}</span>
              <small>{p.s}</small>
            </li>
          ))}
        </ul>
        <a href="#work" className="hv2-more" data-reveal>{h.secondary}<span aria-hidden="true">{' '}↓</span></a>
      </div>
    </section>
  )
}
