import { useEffect, useRef, useState } from 'react'

/** Round 27: the hero diamond in real 3D (src/lib/gem3d.ts). It takes over from the 4K still in the
 *  same pose, so the hand-over is invisible, then breathes: a slow turn on its own, a hand that can
 *  pick it up and turn it any way (drag with the mouse, or swipe on the stone with a finger), a soft
 *  glide when let go, and a quiet return to its resting tilt. A tap gives one slow turn and a breath
 *  of light. Off-screen or in a hidden tab it stops drawing. */
const IDLE = 0.16   // rad/s around the vertical

// where the stone sits in the 2560x1440 still, in its pixels
const STONE = { cx: 1280, cy: 655, w: 760, h: 620 }

export function Gem3D({ start, hint, hintTouch }: { start: boolean; hint: string; hintTouch: string }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const [touched, setTouched] = useState(false)
  const [touch, setTouch] = useState(false)

  useEffect(() => {
    const c = cv.current
    if (!start || !c) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const coarse = matchMedia('(pointer: coarse)').matches
    setTouch(coarse)
    let dead = false, raf = 0
    let cleanup = () => {}
    ;(async () => {
      let THREE: typeof import('three'), mod: typeof import('../lib/gem3d')
      try { [THREE, mod] = await Promise.all([import('three'), import('../lib/gem3d')]) } catch { return }
      if (dead) return
      const host = c.closest('section') as HTMLElement | null
      const media = c.parentElement as HTMLElement
      const size = () => {
        const r = media.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1)
        const fitW = innerWidth <= 700 ? Math.max(r.width, r.height * 16 / 9) : Math.min(r.width, r.height * 16 / 9)
        const w = Math.round(Math.min(coarse ? 1600 : 2560, Math.max(960, fitW * dpr)))  // round 30: phones draw fewer pixels
        return { w, h: Math.round(w * 9 / 16) }
      }
      let s = size()
      let view: ReturnType<typeof mod.createGem>
      try { view = mod.createGem(c, { bounces: coarse ? 4 : 6, w: s.w, h: s.h, cube: /[?&]gemraw/.test(location.search) ? 0 : coarse ? 384 : 512 }) } catch { return }

      // the stone's box on screen (object-fit contain on desktop, cover on phones, like the still)
      const hit = document.createElement('div'); hit.className = 'hx-grab'; hit.setAttribute('aria-hidden', 'true')
      // round 40: on touch screens a sideways swipe turns the stone and an up/down swipe scrolls the page as normal
      if (coarse) hit.style.touchAction = 'pan-y'
      host?.appendChild(hit)
      const place = () => {
        if (!host) return
        const hr = host.getBoundingClientRect(), r = media.getBoundingClientRect()
        const cover = innerWidth <= 700
        const k = cover ? Math.max(r.width / 2560, r.height / 1440) : Math.min(r.width / 2560, r.height / 1440)
        const ox = r.left - hr.left + (r.width - 2560 * k) * 0.5
        const oy = r.top - hr.top + (r.height - 1440 * k) * (cover ? 0.3 : 0.4)
        hit.style.left = `${ox + (STONE.cx - STONE.w / 2) * k}px`; hit.style.top = `${oy + (STONE.cy - STONE.h / 2) * k}px`
        hit.style.width = `${STONE.w * k}px`; hit.style.height = `${STONE.h * k}px`
      }
      place()

      const q = view.base.clone(), qTmp = new THREE.Quaternion()
      const Z = new THREE.Vector3(0, 0, 1), X = new THREE.Vector3(1, 0, 0)
      let vy = 0, vx = 0, tiltX = 0, hoverX = 0, hoverY = 0, glow = 0, last = 0
      let drag: { id: number; x: number; y: number; t: number; moved: number } | null = null
      let seen = true, interacted = false
      // round 35: the finger's movement is gathered between frames and applied in the frame itself,
      // and its speed is smoothed over several events, so a swipe glides instead of stepping
      let pdx = 0, pdy = 0, svx = 0, svy = 0
      const mark = () => { if (!interacted) { interacted = true; setTouched(true) } }
      const rot = (axis: InstanceType<typeof THREE.Vector3>, a: number) => { qTmp.setFromAxisAngle(axis, a); q.premultiply(qTmp) }

      const frame = (now: number) => {
        raf = 0
        if (dead) return
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now
        if (drag) {
          const k = 0.0105
          if (pdx || pdy) { rot(Z, pdx * k); if (!coarse) { rot(X, -pdy * k); tiltX -= pdy * k } pdx = 0; pdy = 0 }
          vy = svy; vx = coarse ? 0 : svx
        } else {
          vy += (IDLE - vy) * (1 - Math.exp(-dt * 0.6))  // round 40: starts still and eases into its turn
          vx *= Math.exp(-dt * 2.2)
          rot(Z, vy * dt); rot(X, vx * dt); tiltX += vx * dt
          // drift back to the resting tilt, so it always settles into its best pose
          const back = -tiltX * (1 - Math.exp(-dt * 0.9)); rot(X, back); tiltX += back
        }
        glow *= Math.exp(-dt * 2.4)
        // a hover leans it a few degrees toward the hand (desktop)
        const lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(-hoverY * 0.12, 0, hoverX * 0.12))
        view.setRotation(lean.multiply(q.clone()))
        view.setGlow(glow)
        // round 35: every frame is drawn (round 30 skipped every other one on phones, which in Low Power
        // Mode, where iPhones run at 30 frames a second, left the turn at 15)
        view.render()
        if (seen && !document.hidden) raf = requestAnimationFrame(frame)
      }
      const kick = () => { if (!raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame) } }

      const onDown = (e: PointerEvent) => { pdx = 0; pdy = 0; svx = 0; svy = vy * 0.5; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; hit.setPointerCapture?.(e.pointerId); hit.classList.add('is-grab') }
      const onMove = (e: PointerEvent) => {
        if (drag && e.pointerId === drag.id) {
          const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now(), dts = Math.max(0.008, (now - drag.t) / 1000)
          drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; drag.t = now
          const k = 0.0105
          pdx += dx; pdy += dy
          const a = 1 - Math.exp(-dts * 18)
          svy += (THREE.MathUtils.clamp(dx * k / dts, -7, 7) - svy) * a; svx += (THREE.MathUtils.clamp(-dy * k / dts, -7, 7) - svx) * a
          if (drag.moved > 6) mark()
          kick(); return
        }
        if (e.pointerType === 'mouse' && host) {
          const r = host.getBoundingClientRect()
          hoverX = (e.clientX - r.left) / r.width - 0.5; hoverY = (e.clientY - r.top) / r.height - 0.5
        }
      }
      const onUp = (e: PointerEvent) => {
        if (!drag || e.pointerId !== drag.id) return
        const tap = drag.moved < 6 && e.type !== 'pointercancel'
        // a finger that rested before lifting lets go gently, not with the speed of its last swipe
        const still = e.type === 'pointercancel' ? 0.6 : Math.exp(-(performance.now() - drag.t) / 90)
        if (pdx || pdy) { const k = 0.0105; rot(Z, pdx * k); if (!coarse) { rot(X, -pdy * k); tiltX -= pdy * k } pdx = 0; pdy = 0 }
        vy = svy * still + IDLE * (1 - still); vx = coarse ? 0 : svx * still
        drag = null; hit.classList.remove('is-grab')
        if (tap) { vy += 3.2; glow = 1; mark() }
        kick()
      }
      const onLeave = () => { hoverX = 0; hoverY = 0 }
      let sy = scrollY
      const onScroll = () => { const d = scrollY - sy; sy = scrollY; if (Math.abs(d) < 400) rot(Z, d * 0.003); kick() }
      const onResize = () => { s = size(); view.resize(s.w, s.h); place(); kick() }
      const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen) kick() }, { rootMargin: '60px' })
      const onVis = () => { if (!document.hidden) kick() }

      hit.addEventListener('pointerdown', onDown)
      addEventListener('pointermove', onMove, { passive: true })
      addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp)
      host?.addEventListener('pointerleave', onLeave)
      addEventListener('scroll', onScroll, { passive: true })
      addEventListener('resize', onResize)
      document.addEventListener('visibilitychange', onVis)
      if (host) io.observe(host)

      // keep the canvas breathing in step with the still under it (same slow CSS drift)
      const img = media.querySelector('img')
      const sync = () => {
        const a = img?.getAnimations().find(x => (x as CSSAnimation).animationName === 'hxDrift')
        const b = c.getAnimations().find(x => (x as CSSAnimation).animationName === 'hxDrift')
        if (a && b && a.currentTime != null) b.currentTime = a.currentTime
      }
      sync(); const syncT = setInterval(sync, 4000)
      view.render()
      requestAnimationFrame(() => requestAnimationFrame(() => { if (!dead) { setLive(true); kick() } }))

      cleanup = () => {
        cancelAnimationFrame(raf); clearInterval(syncT); io.disconnect(); hit.remove()
        removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp)
        host?.removeEventListener('pointerleave', onLeave); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize)
        document.removeEventListener('visibilitychange', onVis); view.dispose()
      }
    })()
    return () => { dead = true; cleanup() }
  }, [start])

  return (
    <>
      <canvas ref={cv} className={'hx-gem' + (live ? ' is-live' : '')} aria-hidden="true" />
      <p className={'hx-turn' + (live && !touched ? ' is-on' : '')} aria-hidden="true"><i />{touch ? hintTouch : hint}</p>
    </>
  )
}
