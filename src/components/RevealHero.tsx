// «الكشف» first screen: a kicker, khalid's line as the headline, one sentence, one action, and the
// stone. Nothing else. No browser-only imports, so scripts/prerender.mjs can render it to static
// HTML and the headline paints before any JavaScript arrives.
import { LIVE_GEM, COAL_GEM } from '../liveGem'
import { Gem3D } from './Gem3D'
import { useEffect, useRef, useState } from 'react'
import type { RevealCopy } from '../content/reveal'
import { addSlot, gem, onRevealed, type GemMode } from '../lib/gemBus'
import { EDITION } from '../edition'

/** Static drawing of the stone as coal (3/4 view, like the live one). Shows until the live stone
 *  has drawn its first frame, and stays as the art on devices without WebGL. */
export function GemPoster() {
  const cx = 100, gy = 96, rx = 78, ry = 15
  const ty = 72, trx = 46, tryy = 9
  const apex = { x: 100, y: 164 }
  const pts = (n: number, r1: number, r2: number, y: number, from = 0, to = Math.PI) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = from + ((to - from) * i) / n
      return [cx + Math.cos(a) * r1, y + Math.sin(a) * r2] as const
    })
  const front = pts(8, rx, ry, gy)
  const tfront = pts(8, trx, tryy, ty)
  const f = (n: number) => n.toFixed(1)
  const facets = [
    ...front.map(([x, y]) => `M${f(x)} ${f(y)}L${apex.x} ${apex.y}`),
    ...front.map(([x, y], i) => `M${f(x)} ${f(y)}L${f(tfront[i][0])} ${f(tfront[i][1])}`),
  ].join('')
  return (
    <svg className="gem-poster" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gp-coal" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#1a2426" />
          <stop offset="0.55" stopColor="#0a1012" />
          <stop offset="1" stopColor="#030607" />
        </linearGradient>
        <radialGradient id="gp-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#5fe3d2" stopOpacity="0.28" />
          <stop offset="1" stopColor="#5fe3d2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="104" rx="96" ry="80" fill="url(#gp-glow)" />
      <path
        d={`M${cx - rx} ${gy}L${cx - trx} ${ty}A${trx} ${tryy} 0 0 1 ${cx + trx} ${ty}L${cx + rx} ${gy}L${apex.x} ${apex.y}Z`}
        fill="url(#gp-coal)"
      />
      <ellipse cx={cx} cy={ty} rx={trx} ry={tryy} fill="#10181a" stroke="#a8f5ea" strokeOpacity="0.14" strokeWidth="0.6" />
      <path d={facets} fill="none" stroke="#a8f5ea" strokeOpacity="0.13" strokeWidth="0.6" />
      <path className="gem-seam" d="M50 92c12 4 18 14 32 14s22-10 34-6 14 12 30 12M84 112c6 12 9 24 15 38M134 106c-5 12-12 22-16 36" fill="none" stroke="#5fe3d2" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  )
}

export function GemSlot({ mode, label }: { mode: GemMode; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => (ref.current ? addSlot({ el: ref.current, mode }) : undefined), [mode])
  return (
    <div ref={ref} className={`gem-slot gem-${mode}`} role="img" aria-label={label}>
      <GemPoster />
    </div>
  )
}

function Hint({ r }: { r: RevealCopy['hero'] }) {
  const [txt, setTxt] = useState(r.hintPointer)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const touch = matchMedia('(pointer: coarse)').matches
    setTxt(gem.revealed ? r.hintDone : touch ? r.hintTouch : r.hintPointer)
    setDone(gem.revealed)
    return onRevealed(() => { setTxt(r.hintDone); setDone(true) })
  }, [r])
  return <p className={`rv-hint${done ? ' is-done' : ''}`} aria-live="polite"><i aria-hidden="true" />{txt}</p>
}

/** Edition A, round 20: a photoreal render (tools/hero-render, Blender Cycles) of a piece of coal
 *  split open on black obsidian, a brilliant-cut diamond rising out of it. One still per screen
 *  shape, AVIF with WebP fallback, drifting very slowly; a light sweep crosses the stone. */
// round 27 (khalid: the intro was too slow): the same morph, played in about 4 seconds
const MORPH_RATE = 1.85

function HeroPhoto({ label, r }: { label: string; r: RevealCopy['hero'] }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return
    let f = 0, x = 0, y = 0
    const paint = () => { f = 0; el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3)) }
    const on = (e: PointerEvent) => { x = e.clientX / innerWidth - 0.5; y = e.clientY / innerHeight - 0.5; if (!f) f = requestAnimationFrame(paint) }
    addEventListener('pointermove', on, { passive: true })
    return () => { removeEventListener('pointermove', on); cancelAnimationFrame(f) }
  }, [])
  // the coal reforms around the diamond once, then the 4K still takes over
  const vid = useRef<HTMLVideoElement>(null)
  // round 30: the intro's first frame is in the prerendered page, so it is the first thing that paints
  // (a 9 KB image), instead of waiting for the script; the still stays hidden under it until the end
  const [morph, setMorph] = useState(true)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || c?.saveData) setMorph(false)
  }, [])
  useEffect(() => {
    const v = vid.current
    if (!morph || !v) return
    let gone = false
    const bail = () => { if (!gone) { gone = true; setDone(true) } }
    const t = setTimeout(() => { if (v.paused || v.currentTime === 0) bail() }, 2600)
    v.playbackRate = MORPH_RATE
    v.play().catch(bail)
    return () => { gone = true; clearTimeout(t) }
  }, [morph])
  useEffect(() => { if (done) { const t = setTimeout(() => setMorph(false), 1500); return () => clearTimeout(t) } }, [done])
  // round 26: the live diamond takes over once the still has settled (after the morph, or straight away)
  const [settled, setSettled] = useState(false)
  // round 27: the 3D stone takes over the moment the morph ends (or at once when there is no morph)
  // round 40 (khalid: lag and a rough hand-over): the 3D stone is fetched while the film plays, but only
  // built once the film has fully dissolved into the still, so the GPU work never lands mid-transition
  useEffect(() => { if (morph && LIVE_GEM) { const t = setTimeout(() => { import('three'); import('../lib/gem3d') }, 1200); return () => clearTimeout(t) } }, [morph])
  useEffect(() => { const t = setTimeout(() => setSettled(true), done ? 1800 : 1600); if (done || !morph) return () => clearTimeout(t); clearTimeout(t) }, [morph, done])
  return (
    <div ref={ref} className={'hx-media' + (morph && !done ? ' is-morph' : '')} role="img" aria-label={label}>
      <picture>
        <source type="image/avif" srcSet="/hero/desk-1920.avif 1920w, /hero/desk-2880.avif 2880w, /hero/desk-3840.avif 3840w" sizes="(max-width: 700px) 270vw, 100vw" />
        <img src="/hero/desk-1920.webp" srcSet="/hero/desk-1920.webp 1920w, /hero/desk-2880.webp 2880w, /hero/desk-3840.webp 3840w" sizes="(max-width: 700px) 270vw, 100vw" alt="" fetchPriority={morph ? 'low' : 'high'} decoding="async" width={3840} height={2160} />
      </picture>
      {morph && (
        <video ref={vid} className={'hx-vid' + (done ? ' is-done' : '')} muted playsInline preload="none" poster="/hero/morph-poster.webp" aria-hidden="true" tabIndex={-1}
          onEnded={() => setDone(true)} onError={() => setDone(true)}>
          {/* round 30: phones get a square crop of the same film (the only part a phone shows), half the bytes */}
          <source src="/hero/morph-s.webm" type="video/webm" media="(max-width: 700px)" />
          <source src="/hero/morph-s.mp4" type="video/mp4" media="(max-width: 700px)" />
          <source src="/hero/morph.webm" type="video/webm" />
          <source src="/hero/morph.mp4" type="video/mp4" />
        </video>
      )}
      <i className="hx-sweep" aria-hidden="true" />
      {LIVE_GEM && <Gem3D start={settled} hint={r.turnHint} hintTouch={r.turnHintTouch} />}
    </div>
  )
}

export function RevealHeroView({ r }: { r: RevealCopy['hero'] }) {
  if (EDITION === 'a' && COAL_GEM) {
    return (
      <section id="top" className="rv-hero hx hx-coal" aria-labelledby="hero-title">
        <div className="hx-coal-stage">
          <GemSlot mode="interactive" label={r.gemLabel} />
          <Hint r={r} />
        </div>
        <div className="rv-hero-in hx-in">
          <div className="rv-hero-copy">
            <p className="rv-kicker">{r.kicker}</p>
            <h1 id="hero-title" className="rv-title">
              <span className="rv-t1">{r.title[0]}</span>
              <span className="rv-t2">{r.title[1]}</span>
            </h1>
            <p className="rv-sub">{r.sub}</p>
            <a href="#brief" className="cl-cue">{r.scroll}<i aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    )
  }
  if (EDITION === 'a') {
    return (
      <section id="top" className="rv-hero hx" aria-labelledby="hero-title">
        <HeroPhoto label={r.gemLabel} r={r} />
        <div className="rv-hero-in hx-in">
          <div className="rv-hero-copy">
            <p className="rv-kicker">{r.kicker}</p>
            <h1 id="hero-title" className="rv-title">
              <span className="rv-t1">{r.title[0]}</span>
              <span className="rv-t2">{r.title[1]}</span>
            </h1>
            <p className="rv-sub">{r.sub}</p>
          </div>
        </div>
        <a href="#brief" className="rv-cue" aria-label={r.scroll}><span aria-hidden="true">{r.scroll}</span><i aria-hidden="true" /></a>
      </section>
    )
  }
  return (
    <section id="top" className="rv-hero" aria-labelledby="hero-title">
      <div className="lx-clouds" aria-hidden="true"><i /><i /></div>
      <div className="rv-hero-in">
        <div className="rv-hero-copy">
          <p className="rv-kicker">{r.kicker}</p>
          <h1 id="hero-title" className="rv-title">
            <span className="rv-t1">{r.title[0]}</span>
            <span className="rv-t2">{r.title[1]}</span>
          </h1>
          <p className="rv-sub">{r.sub}</p>
        </div>
        <div className="rv-hero-gem">
          <GemSlot mode="interactive" label={r.gemLabel} />
          <Hint r={r} />
        </div>
      </div>
      <a href="#brief" className="rv-cue" aria-label={r.scroll}><span aria-hidden="true">{r.scroll}</span><i aria-hidden="true" /></a>
    </section>
  )
}
