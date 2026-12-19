// Dark concept: a lamp follows the visitor's cursor or finger through a dark room.
// The light trails the pointer with a soft lag; when nobody moves, it drifts on its own like a flame.
export function startLamp() {
  if (typeof window === 'undefined') return
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const lamp = document.createElement('div'); lamp.className = 'dk-lamp'; lamp.setAttribute('aria-hidden', 'true'); document.body.appendChild(lamp)
  const smoke = document.createElement('div'); smoke.className = 'dk-smoke'; smoke.setAttribute('aria-hidden', 'true'); smoke.innerHTML = '<i></i><i></i><i></i>'; document.body.appendChild(smoke)
  let tx = innerWidth * 0.5, ty = innerHeight * 0.38, x = tx, y = ty, last = performance.now(), raf = 0
  // round 35: only the lamp's own transform moves (compositor only); writing --mx/--my on the root
  // made the browser restyle the whole page on every frame, which cost the hero diamond its frames
  const set = () => { lamp.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)` }
  if (document.body) set()
  if (still) return
  const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; last = performance.now(); if (!raf) raf = requestAnimationFrame(tick) }
  const tick = (now: number) => {
    raf = 0
    const idle = now - last > 2600
    if (idle) { // a slow figure of eight around the upper middle of the screen
      const s = now / 9000
      tx = innerWidth * (0.5 + 0.22 * Math.sin(s)); ty = innerHeight * (0.42 + 0.12 * Math.sin(s * 2))
    }
    x += (tx - x) * (idle ? 0.02 : 0.085); y += (ty - y) * (idle ? 0.02 : 0.085)
    set()
    if (idle || Math.abs(tx - x) + Math.abs(ty - y) > 0.5) raf = requestAnimationFrame(tick)
  }
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerdown', move, { passive: true })
  raf = requestAnimationFrame(tick)
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(tick) })
}
