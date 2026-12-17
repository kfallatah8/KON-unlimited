// «هدوء» first screen: a small seal, a kicker, khalid's line, one sentence, one quiet action.
// Behind it, an engraving that is barely there until the visitor's light passes over it.
// No browser-only work during render, so scripts/prerender.mjs can paint the headline from HTML.
import { useEffect, useRef } from 'react'
import type { QuietCopy } from '../content/quiet'

/** Monogram seal: hairline double ring, microprint around it, the name in the middle. */
export function Seal({ text, mark, className = '' }: { text: string; mark: string; className?: string }) {
  return (
    <svg className={`qm-seal ${className}`} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <defs>
        <path id={`qs-${className || 'a'}`} d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1 -90 0" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="0.6" />
      <circle cx="60" cy="60" r="53.5" fill="none" stroke="currentColor" strokeWidth="0.3" />
      <circle cx="60" cy="60" r="37" fill="none" stroke="currentColor" strokeWidth="0.4" />
      <text className="qm-seal-ring"><textPath href={`#qs-${className || 'a'}`} textLength="279">{text}</textPath></text>
      <text className="qm-seal-mark" x="60" y="60" textAnchor="middle" dominantBaseline="central">{mark}</text>
    </svg>
  )
}

/** The lamp: a soft circle of light that follows the pointer slowly (or drifts on its own on
 *  touch screens) and shows the engraving underneath clearly. Moves by transform only. */
function useLamp(host: React.RefObject<HTMLElement | null>, inscription: string) {
  useEffect(() => {
    const el = host.current
    if (!el) return
    const base = el.querySelector<HTMLCanvasElement>('.qm-engrave')
    const lamp = el.querySelector<HTMLElement>('.qm-lamp')
    const lit = el.querySelector<HTMLCanvasElement>('.qm-lamp canvas')
    if (!base || !lamp || !lit) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const touch = matchMedia('(pointer: coarse)').matches
    let w = 0, h = 0, L = 0
    let tx = 0, ty = 0, x = 0, y = 0
    let frame = 0, visible = true, pointerAt = 0, felt = false
    const t0 = performance.now()

    const color = getComputedStyle(el).getPropertyValue('--qm-engrave').trim() || '#d6c3a0'
    const draw = () => {
      const r = el.getBoundingClientRect()
      w = Math.round(r.width); h = Math.round(r.height)
      L = Math.round(Math.min(Math.max(w, h) * 0.62, 760))
      const dpr = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 2)
      import('../lib/engrave').then(({ drawEngraving }) => {
        const at: [number, number] = [0.5, w < 760 ? 0.46 : 0.5]
        drawEngraving(base, { width: w, height: h, dpr, color, inscription, at })
        drawEngraving(lit, { width: w, height: h, dpr, color, inscription, at })
        lit.style.width = w + 'px'
        lit.style.height = h + 'px'
        lamp.style.width = lamp.style.height = L + 'px'
        el.classList.add('has-engraving')
      })
      if (!x && !y) { x = tx = w * 0.5; y = ty = h * 0.42 }
    }
    const place = () => {
      const ox = x - L / 2, oy = y - L / 2
      lamp.style.transform = `translate3d(${ox}px, ${oy}px, 0)`
      lit.style.transform = `translate3d(${-ox}px, ${-oy}px, 0)`
    }
    const tick = (now: number) => {
      frame = 0
      if (!visible) return
      const idle = now - pointerAt > 2600
      if ((touch || idle) && !reduced) {
        // a slow, wandering light (a candle carried through a room)
        const s = (now - t0) / 1000
        tx = w * (0.5 + 0.3 * Math.sin(s * 0.19) * Math.cos(s * 0.07))
        ty = h * (0.45 + 0.22 * Math.sin(s * 0.13 + 1.2))
      }
      const k = touch ? 0.035 : 0.06
      x += (tx - x) * k
      y += (ty - y) * k
      place()
      if (!reduced) frame = requestAnimationFrame(tick)
    }
    const kick = () => { if (!frame) frame = requestAnimationFrame(tick) }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      tx = e.clientX - r.left
      ty = e.clientY - r.top
      pointerAt = performance.now()
      if (reduced) { x = tx; y = ty; place() } else kick()
      if (!felt) {
        felt = true
        import('../lib/posthog').then((m) => m.posthog.capture('home_lamp_moved', { touch })).catch(() => {})
      }
    }
    draw()
    place()
    kick()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() })
    io.observe(el)
    let rz = 0
    const onResize = () => { window.clearTimeout(rz); rz = window.setTimeout(draw, 180) }
    el.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      window.clearTimeout(rz)
      el.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
    }
  }, [host, inscription])
}

export function QuietHeroView({ q, lang = 'ar' }: { q: QuietCopy; lang?: 'ar' | 'en' }) {
  const host = useRef<HTMLElement>(null)
  useLamp(host, q.seal)
  const h = q.hero
  return (
    <section id="top" ref={host} className="qm-hero" aria-labelledby="hero-title">
      <canvas className="qm-engrave" aria-hidden="true" />
      <div className="qm-lamp" aria-hidden="true"><canvas /></div>
      <div className="qm-hero-in">
        <Seal text={q.seal} mark={lang === 'ar' ? 'كُن' : 'K'} className="qs-hero" />
        <p className="qm-kicker"><span>{h.kicker}</span></p>
        <h1 id="hero-title" className="qm-title">
          <span className="qm-t1">{h.title[0]}</span>
          <span className="qm-t2">{h.title[1]}</span>
        </h1>
        <p className="qm-sub">{h.sub}</p>
        <div className="qm-act">
          <a href="#start" className="qm-btn"><span>{h.cta}</span></a>
          <p className="qm-micro">{h.micro}</p>
        </div>
      </div>
      <p className="qm-whisper" aria-hidden="true">{h.whisper}</p>
    </section>
  )
}
