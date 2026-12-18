import { useEffect, useRef, useState } from 'react'

/** Round 26: the 4K diamond, alive. 36 Cycles renders turn the stone 45 degrees about its own axis
 *  (the cut repeats every 45, so it turns forever without a seam). Frame 0 is the still itself, so
 *  the hand-over is invisible. It breathes on its own, turns with the hand (hover on desktop, swipe on
 *  phones), answers a tap with one slow turn, and turns a little as you scroll. Where a facet catches
 *  the light in a frame, a small star of light opens and closes (positions measured from the renders). */
type Spin = { n: number; deg: number; crop: [number, number, number, number]; base: [number, number]; glints: [number, number, number][][] }
type Star = { x: number; y: number; t: number; life: number; s: number; tint: number; r: number }

const IDLE = 3.2          // degrees per second when nobody touches it
const TINTS = ['255,255,255', '200,246,238', '255,232,196']

function starSprite(rgb: string) {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!
  const core = g.createRadialGradient(64, 64, 0, 64, 64, 22)
  core.addColorStop(0, `rgba(${rgb},1)`); core.addColorStop(0.25, `rgba(${rgb},0.55)`); core.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = core; g.fillRect(0, 0, 128, 128)
  for (const [w, h] of [[128, 3], [3, 128], [70, 2], [2, 70]]) {
    const lg = w > h ? g.createLinearGradient(64 - w / 2, 0, 64 + w / 2, 0) : g.createLinearGradient(0, 64 - h / 2, 0, 64 + h / 2)
    lg.addColorStop(0, `rgba(${rgb},0)`); lg.addColorStop(0.5, `rgba(${rgb},0.95)`); lg.addColorStop(1, `rgba(${rgb},0)`)
    g.save()
    if (w === 70 || h === 70) { g.translate(64, 64); g.rotate(Math.PI / 4); g.translate(-64, -64) }
    g.fillStyle = lg; g.fillRect(64 - w / 2, 64 - h / 2, w, h); g.restore()
  }
  return c
}

export function LiveGem({ start, hint, hintTouch }: { start: boolean; hint: string; hintTouch: string }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const [touched, setTouched] = useState(false)
  const [touch, setTouch] = useState(false)

  useEffect(() => {
    const c = cv.current
    if (!start || !c) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (conn?.saveData) return
    setTouch(matchMedia('(pointer: coarse)').matches)
    let dead = false, raf = 0
    const host = c.closest('section') as HTMLElement | null
    const img = c.parentElement?.querySelector('img') as HTMLImageElement | null
    const ctx = c.getContext('2d')!
    const sprites = TINTS.map(starSprite)
    const stars: Star[] = []
    let spin: Spin | null = null
    const frames: HTMLImageElement[] = []

    let angle = 0, vel = IDLE, last = 0, lastIdx = -1, seen = true, lastX: number | null = null
    let drag: { id: number; x: number; t: number; moved: number } | null = null
    let interacted = false
    const mark = () => { if (!interacted) { interacted = true; setTouched(true) } }

    const spawn = (idx: number, p: number) => {
      if (!spin) return
      for (const [x, y, b] of spin.glints[idx]) {
        if (stars.length > 26 || Math.random() > p * b) continue
        stars.push({ x: spin.crop[0] + x, y: spin.crop[1] + y, t: 0, life: 520 + Math.random() * 520, s: 0.16 + Math.random() * 0.2 * b,
          tint: Math.random() < 0.62 ? 0 : Math.random() < 0.6 ? 1 : 2, r: Math.random() * 0.5 - 0.25 })
      }
    }

    const draw = (now: number) => {
      raf = 0
      if (dead || !spin) return
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now
      if (!drag) { vel += (IDLE - vel) * (1 - Math.exp(-dt * 1.4)); angle += vel * dt }
      const [cx, cy, cw, ch] = spin.crop
      const pos = (((angle % spin.deg) + spin.deg) % spin.deg) / spin.deg * spin.n
      const i = Math.floor(pos) % spin.n, j = (i + 1) % spin.n, f = pos - Math.floor(pos)
      ctx.clearRect(cx - 40, cy - 40, cw + 80, ch + 80)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1; ctx.drawImage(frames[i], cx, cy)
      if (f > 0.01) { ctx.globalAlpha = f; ctx.drawImage(frames[j], cx, cy) }
      if (i !== lastIdx) { if (lastIdx >= 0) spawn(i, 0.05 + Math.min(1, Math.abs(vel) / 40) * 0.5); lastIdx = i }
      ctx.globalCompositeOperation = 'lighter'
      for (let k = stars.length - 1; k >= 0; k--) {
        const s = stars[k]; s.t += dt * 1000
        if (s.t >= s.life) { stars.splice(k, 1); continue }
        const u = s.t / s.life, a = Math.sin(Math.PI * u) ** 1.6
        const size = 128 * s.s * (0.6 + 0.7 * Math.sin(Math.PI * Math.min(1, u * 1.2)))
        ctx.globalAlpha = a * 0.9
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.r + u * 0.35)
        ctx.drawImage(sprites[s.tint], -size / 2, -size / 2, size, size); ctx.restore()
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      if (seen && !document.hidden) raf = requestAnimationFrame(draw)
    }
    const kick = () => { if (!raf && seen && !document.hidden && spin) { last = 0; raf = requestAnimationFrame(draw) } }

    // keep the canvas breathing in step with the still under it (same slow CSS drift)
    const sync = () => {
      if (!img) return
      const a = img.getAnimations().find(x => (x as CSSAnimation).animationName === 'hxDrift')
      const b = c.getAnimations().find(x => (x as CSSAnimation).animationName === 'hxDrift')
      if (a && b && a.currentTime != null) b.currentTime = a.currentTime
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        if (lastX != null) { const dx = e.clientX - lastX; vel += dx * 0.09; vel = Math.max(-140, Math.min(140, vel)); if (Math.abs(dx) > 2) mark() }
        lastX = e.clientX; kick(); return
      }
      if (!drag || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x, now = performance.now(), dtm = Math.max(8, now - drag.t)
      drag.moved += Math.abs(dx); drag.x = e.clientX; drag.t = now
      angle += dx * 0.16; vel = (dx * 0.16) / (dtm / 1000); vel = Math.max(-160, Math.min(160, vel))
      if (drag.moved > 6) mark()
      kick()
    }
    const onDown = (e: PointerEvent) => { if (e.pointerType !== 'mouse') drag = { id: e.pointerId, x: e.clientX, t: performance.now(), moved: 0 } }
    const onUp = (e: PointerEvent) => { if (drag && e.pointerId === drag.id) drag = null }
    const onLeave = () => { lastX = null }
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('a,button')) return
      vel += 70; mark(); if (spin) { const idx = lastIdx < 0 ? 0 : lastIdx; spawn(idx, 1.4); spawn((idx + 3) % spin.n, 0.8) } kick()
    }
    let sy = scrollY
    const onScroll = () => { const d = scrollY - sy; sy = scrollY; if (Math.abs(d) < 400) angle += d * 0.05; kick() }

    const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen) kick() }, { rootMargin: '80px' })
    const onVis = () => { if (!document.hidden) kick() }

    ;(async () => {
      try {
        const r = await fetch('/hero/spin/spin.json'); spin = await r.json() as Spin
        await Promise.all(Array.from({ length: spin.n }, (_, k) => {
          const im = new Image(); im.decoding = 'async'; im.src = `/hero/spin/s${String(k).padStart(2, '0')}.webp`; frames[k] = im
          return im.decode()
        }))
      } catch { return }
      if (dead || !spin) return
      c.width = spin.base[0]; c.height = spin.base[1]
      ctx.drawImage(frames[0], spin.crop[0], spin.crop[1])
      sync()
      setLive(true)
      host?.addEventListener('pointermove', onMove, { passive: true })
      host?.addEventListener('pointerdown', onDown, { passive: true })
      host?.addEventListener('pointerleave', onLeave, { passive: true })
      addEventListener('pointerup', onUp, { passive: true }); addEventListener('pointercancel', onUp, { passive: true })
      host?.addEventListener('click', onClick)
      addEventListener('scroll', onScroll, { passive: true })
      document.addEventListener('visibilitychange', onVis)
      if (host) io.observe(host)
      // the first turn starts only after the fade, so the hand-over from the still is invisible
      setTimeout(() => { kick() }, 1800)
    })()
    const syncT = setInterval(sync, 4000)
    return () => {
      dead = true; cancelAnimationFrame(raf); clearInterval(syncT); io.disconnect()
      host?.removeEventListener('pointermove', onMove); host?.removeEventListener('pointerdown', onDown); host?.removeEventListener('pointerleave', onLeave)
      removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp)
      host?.removeEventListener('click', onClick); removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [start])

  return (
    <>
      <canvas ref={cv} className={'hx-gem' + (live ? ' is-live' : '')} aria-hidden="true" width={2} height={2} />
      <p className={'hx-turn' + (live && !touched ? ' is-on' : '')} aria-hidden="true"><i />{touch ? hintTouch : hint}</p>
    </>
  )
}
