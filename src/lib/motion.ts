// GSAP and ScrollTrigger load on their own, after the first paint, so the page shows and answers
// before any animation code is downloaded or run. Everything that animates asks for them here.
import type { gsap as Gsap } from 'gsap'
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger'

export interface Motion { gsap: typeof Gsap; ScrollTrigger: typeof ST }
export let motion: Motion | null = null
let pending: Promise<Motion> | null = null

function afterPaint(): Promise<void> {
  return new Promise((done) => {
    let fired = false
    const go = () => { if (!fired) { fired = true; done() } }
    const idle = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
      if (ric) ric(go, { timeout: 1500 }); else window.setTimeout(go, 600)
    }
    if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once: true })
    // a visitor already scrolling or pointing: start now
    for (const ev of ['wheel', 'pointerdown', 'keydown', 'touchstart'] as const) window.addEventListener(ev, go, { once: true, passive: true })
  })
}

export function loadMotion(): Promise<Motion> {
  return (pending ??= afterPaint()
    .then(() => Promise.all([import('gsap'), import('gsap/ScrollTrigger')]))
    .then(([g, s]) => {
      const gsap = (g.default ?? g.gsap) as typeof Gsap
      gsap.registerPlugin(s.ScrollTrigger)
      motion = { gsap, ScrollTrigger: s.ScrollTrigger }
      return motion
    }))
}
