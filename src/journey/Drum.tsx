import { useEffect, useRef, useState } from 'react'
import type { Door, Lang } from './content'

// The sectors as a slow turning drum (a picker wheel): one name in front, the rest falling away
// above and below it. It turns on its own until a hand arrives; tap a name, use the arrows, swipe
// sideways or use the keyboard. Vertical touch is left to the page, so scrolling never gets stuck.

const STEP = 21 // degrees between two names on the drum
const SHOW = 3.6 // names visible on each side of the front one

export function Drum({ items, open, prev, next, lang }: { items: Door[]; open: string; prev: string; next: string; lang: Lang }) {
  const N = items.length
  const host = useRef<HTMLDivElement>(null)
  const rows = useRef<(HTMLButtonElement | null)[]>([])
  const ticks = useRef<SVGGElement>(null)
  const S = useRef({ pos: 0, goal: 0, vel: 0, raf: 0, seen: false, hand: -1e9, drag: null as null | { x: number; y: number; pos: number; t: number; lock: '' | 'x' | 'y' } })
  const [sel, setSel] = useState(0)
  const selRef = useRef(0)

  useEffect(() => {
    const s = S.current
    const el = host.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const R = () => (el.clientHeight || 300) * 0.46
    const paint = () => {
      const r = R()
      for (let i = 0; i < N; i++) {
        const b = rows.current[i]
        if (!b) continue
        let d = (((i - s.pos) % N) + N) % N
        if (d > N / 2) d -= N
        const a = Math.abs(d)
        if (a > SHOW) { if (b.style.visibility !== 'hidden') b.style.visibility = 'hidden'; continue }
        const t = d * STEP
        const k = Math.cos((Math.min(a, SHOW) / SHOW) * Math.PI * 0.5)
        b.style.visibility = 'visible'
        b.style.transform = `translate3d(0,-50%,${(-r).toFixed(1)}px) rotateX(${(-t).toFixed(2)}deg) translateZ(${r.toFixed(1)}px)`
        b.style.opacity = (a < 0.5 ? 1 : 0.1 + 0.62 * k * k).toFixed(3)
        b.classList.toggle('is-on', a < 0.5)
      }
      if (ticks.current) ticks.current.style.transform = `rotate(${(-s.pos * STEP * 0.5).toFixed(2)}deg)`
      const now = ((Math.round(s.pos) % N) + N) % N
      if (now !== selRef.current) { selRef.current = now; setSel(now) }
    }
    const frame = () => {
      s.raf = 0
      if (!s.drag) {
        const diff = s.goal - s.pos
        if (reduced) s.pos = s.goal
        else {
          // a soft spring: quick to leave, slow to settle
          s.vel += diff * 0.012
          s.vel *= 0.86
          s.pos += s.vel
        }
        if (Math.abs(diff) < 0.0008 && Math.abs(s.vel) < 0.0008) { s.pos = s.goal; s.vel = 0; paint(); return }
      }
      paint()
      s.raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!s.raf) s.raf = requestAnimationFrame(frame) }
    const turn = (n: number, byHand = true) => { if (byHand) s.hand = performance.now(); s.goal = Math.round(s.goal) + n; kick() }
    ;(el as HTMLDivElement & { turn?: typeof turn; go?: (i: number) => void }).turn = turn
    ;(el as HTMLDivElement & { go?: (i: number) => void }).go = (i: number) => {
      let d = (((i - s.goal) % N) + N) % N
      if (d > N / 2) d -= N
      turn(Math.round(d))
    }

    const io = new IntersectionObserver(([e]) => { s.seen = e.isIntersecting }, { threshold: 0.35 })
    io.observe(el)
    const auto = window.setInterval(() => {
      if (!s.seen || s.drag || reduced || document.hidden) return
      if (performance.now() - s.hand < 9000) return
      turn(1, false)
    }, 2600)

    // sideways swipe turns the drum; a vertical move is the page's
    const down = (e: PointerEvent) => { s.drag = { x: e.clientX, y: e.clientY, pos: s.pos, t: performance.now(), lock: e.pointerType === 'mouse' ? 'x' : '' }; s.hand = performance.now() }
    const move = (e: PointerEvent) => {
      const d = s.drag
      if (!d) return
      const dx = e.clientX - d.x, dy = e.clientY - d.y
      if (!d.lock) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        d.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      }
      if (d.lock !== 'x') return
      const dir = document.documentElement.dir === 'rtl' ? 1 : -1
      s.pos = d.pos + (dx * dir) / 70
      s.goal = s.pos
      kick()
    }
    const up = (e: PointerEvent) => {
      const d = s.drag
      if (!d) return
      s.drag = null
      if (d.lock === 'x') {
        const dir = document.documentElement.dir === 'rtl' ? 1 : -1
        const v = ((e.clientX - d.x) * dir) / Math.max(60, performance.now() - d.t)
        s.goal = Math.round(s.pos + Math.max(-3, Math.min(3, v * 2.4)))
        s.vel = 0
        el.dataset.dragged = '1'
        window.setTimeout(() => { delete el.dataset.dragged }, 60)
      }
      kick()
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    const wheelKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); turn(1) }
      if (e.key === 'ArrowUp') { e.preventDefault(); turn(-1) }
    }
    el.addEventListener('keydown', wheelKey)
    const ro = new ResizeObserver(() => paint())
    ro.observe(el)
    paint()
    return () => {
      cancelAnimationFrame(s.raf); s.raf = 0
      clearInterval(auto); io.disconnect(); ro.disconnect()
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('keydown', wheelKey)
    }
  }, [N])

  const api = () => host.current as (HTMLDivElement & { turn: (n: number) => void; go: (i: number) => void }) | null
  const it = items[sel]
  return (
    <div className="drum" data-r>
      <div className="drum-stage">
        <svg className="drum-dial" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
          <g ref={ticks}>
            {Array.from({ length: 72 }, (_, i) => (
              <line key={i} x1="100" y1={i % 6 === 0 ? 3 : 5.5} x2="100" y2="9" transform={`rotate(${i * 5} 100 100)`} className={i % 6 === 0 ? 'is-major' : undefined} />
            ))}
          </g>
          <circle cx="100" cy="100" r="86" />
        </svg>
        <div className="drum-wheel" ref={host} role="listbox" tabIndex={0} aria-label={lang === 'ar' ? 'القطاعات' : 'Sectors'} aria-activedescendant={`drum-${it.id}`}>
          {items.map((d, i) => (
            <button
              key={d.id} id={`drum-${d.id}`} type="button" role="option" aria-selected={i === sel} tabIndex={-1}
              ref={(b) => { rows.current[i] = b }}
              onClick={() => { if (!host.current?.dataset.dragged) api()?.go(i) }}
            >{d.n}</button>
          ))}
        </div>
        <i className="drum-mark" aria-hidden="true" />
      </div>
      <div className="drum-side">
        <p className="drum-count" dir="ltr"><b>{String(sel + 1).padStart(2, '0')}</b><span>/ {String(N).padStart(2, '0')}</span></p>
        <div className="drum-detail" key={it.id}>
          <h3>{it.n}</h3>
          <p>{it.line}</p>
          <a className="go" href={`/site.html#/${it.id}`}>{open}<i aria-hidden="true" /></a>
        </div>
        <div className="drum-ctl">
          <button type="button" onClick={() => api()?.turn(-1)} aria-label={prev}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6" /></svg></button>
          <button type="button" onClick={() => api()?.turn(1)} aria-label={next}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6" /></svg></button>
        </div>
      </div>
    </div>
  )
}
