// «جرّب أرضك»: the visitor sets frontage, depth, setbacks and floors, and watches the building
// that fits rise on the plot, with the areas worked out live. Loaded only on request.
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { FLOOR_H, fit, landLive, type LandParams } from '../re/landLive'

export type LandCopy = {
  hint: string; close: string; w: string; d: string; floors: string; front: string; side: string
  area: string; foot: string; gfa: string; cover: string; height: string; m: string; m2: string; note: string
}

const fmt = (n: number, lang: string) => Math.round(n).toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US')

export default function LandLive({ copy, lang, onClose }: { copy: LandCopy; lang: string; onClose: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const dims = useRef<HTMLDivElement>(null)
  const [p, setP] = useState<LandParams>({ w: 20, d: 30, floors: 2, front: 4, side: 2 })
  const want = useRef(p)
  const kick = useRef<() => void>(() => {})
  useEffect(() => { want.current = p; kick.current() }, [p])

  useEffect(() => {
    const el = host.current!
    const small = Math.min(innerWidth, innerHeight) < 700
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75))
    el.appendChild(renderer.domElement)
    const st = landLive(renderer)
    const cam = new THREE.PerspectiveCamera(32, 16 / 9, 0.5, 900)
    const ctl = new OrbitControls(cam, renderer.domElement)
    ctl.enableDamping = true
    ctl.dampingFactor = 0.08
    ctl.enablePan = false
    ctl.minDistance = 25
    ctl.maxDistance = 220
    ctl.maxPolarAngle = Math.PI * 0.46
    ctl.autoRotate = true
    ctl.autoRotateSpeed = 0.45
    cam.position.set(-34, 58, 52)
    ctl.target.copy(st.target)

    const tagEls = ['w', 'd', 'h'].map(() => {
      const t = document.createElement('div')
      t.className = 're-tag re-dim'
      dims.current!.appendChild(t)
      return t
    })

    const size = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h, false)
      cam.aspect = w / h
      cam.updateProjectionMatrix()
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)

    const v = new THREE.Vector3()
    const off = new THREE.Vector3()
    let dragging = false
    let idle = 0
    let raf = 0
    let seen = true
    let last = performance.now()
    ctl.addEventListener('start', () => { dragging = true; ctl.autoRotate = false })
    ctl.addEventListener('end', () => { dragging = false; idle = 0 })

    const loop = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const moving = st.step(want.current, dt)
      const c = st.cur
      // keep the whole plot in frame as it grows or shrinks
      ctl.target.lerp(st.target, 1 - Math.exp(-dt * 4))
      if (!dragging) {
        const goal = Math.max(c.w, c.d) * 1.9 + c.floors * FLOOR_H * 1.4 + 22
        off.copy(cam.position).sub(ctl.target)
        const r = off.length()
        off.setLength(r + (goal - r) * (1 - Math.exp(-dt * 2.5)))
        cam.position.copy(ctl.target).add(off)
        idle += dt
        if (idle > 6) ctl.autoRotate = true
      }
      ctl.update()

      const f = fit(c)
      const w = el.clientWidth
      const h = el.clientHeight
      const at = (t: HTMLElement, x: number, y: number, z: number, text: string) => {
        v.set(x, y, z).project(cam)
        const show = v.z < 1 && Math.abs(v.x) < 0.96 && Math.abs(v.y) < 0.92
        t.style.opacity = show ? '1' : '0'
        if (show) t.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`
        if (t.textContent !== text) t.textContent = text
      }
      const wnt = want.current
      at(tagEls[0], 0, 0.4, c.d / 2 + 1.6, `${fmt(wnt.w, lang)} ${copy.m}`)
      at(tagEls[1], c.w / 2 + 1.6, 0.4, 0, `${fmt(wnt.d, lang)} ${copy.m}`)
      at(tagEls[2], 0, f.height + 2.2, (c.side - c.front) / 2, `${copy.height} ${(wnt.floors * FLOOR_H).toFixed(1)} ${copy.m}`)

      renderer.render(st.scene, cam)
      if (seen && !document.hidden && (moving || dragging || ctl.autoRotate || idle < 7)) raf = requestAnimationFrame(loop)
    }
    const start = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop) } }
    kick.current = () => { idle = 0; start() }
    renderer.domElement.addEventListener('pointerdown', kick.current)
    renderer.domElement.addEventListener('wheel', kick.current, { passive: true })
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; start() })
    io.observe(el)
    document.addEventListener('visibilitychange', start)
    start()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', start)
      ctl.dispose()
      tagEls.forEach((t) => t.remove())
      st.scene.traverse((o) => {
        const mm = o as THREE.Mesh
        if (mm.geometry) mm.geometry.dispose()
        const mat = mm.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
        else mat?.dispose()
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [copy, lang])

  const f = fit(p)
  const set = (k: keyof LandParams) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const n = Number(e.target.value)
    setP((o) => {
      const q = { ...o, [k]: n }
      // setbacks can never swallow the whole plot
      q.front = Math.min(q.front, Math.max(0, q.d - q.side - 3))
      q.side = Math.min(q.side, Math.max(0, (q.w - 3) / 2))
      return q
    })
  }
  const rows: { k: keyof LandParams; t: string; min: number; max: number; step: number; u: string }[] = [
    { k: 'w', t: copy.w, min: 10, max: 60, step: 1, u: copy.m },
    { k: 'd', t: copy.d, min: 10, max: 60, step: 1, u: copy.m },
    { k: 'front', t: copy.front, min: 0, max: 10, step: 0.5, u: copy.m },
    { k: 'side', t: copy.side, min: 0, max: 6, step: 0.5, u: copy.m },
    { k: 'floors', t: copy.floors, min: 1, max: 8, step: 1, u: '' },
  ]
  const n = (x: number) => (Number.isInteger(x) ? fmt(x, lang) : x.toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US'))

  return (
    <div className="re-landlive">
      <div className="re-film re-live">
        <div ref={host} className="re-canvas" />
        <div ref={dims} className="re-tags" aria-hidden="true" />
        <div className="re-live-bar">
          <button type="button" className="re-x" onClick={onClose} aria-label={copy.close}>✕</button>
        </div>
        <p className="re-hint">{copy.hint}</p>
      </div>
      <div className="re-cfg">
        <div className="re-sliders">
          {rows.map((r) => (
            <label key={r.k} className="re-slider">
              <span className="re-sl-t">{r.t}<b dir="ltr">{n(p[r.k])}{r.u && ` ${r.u}`}</b></span>
              <input type="range" min={r.min} max={r.max} step={r.step} value={p[r.k]} onChange={set(r.k)} />
            </label>
          ))}
        </div>
        <dl className="re-out" aria-live="polite">
          <div><dt>{copy.area}</dt><dd>{fmt(f.area, lang)} <small>{copy.m2}</small></dd></div>
          <div><dt>{copy.foot}</dt><dd>{fmt(f.foot, lang)} <small>{copy.m2}</small></dd></div>
          <div><dt>{copy.cover}</dt><dd>{fmt(f.cover * 100, lang)}<small>%</small></dd></div>
          <div className="re-out-hot"><dt>{copy.gfa}</dt><dd>{fmt(f.gfa, lang)} <small>{copy.m2}</small></dd></div>
        </dl>
        <p className="re-cfg-note">{copy.note}</p>
      </div>
    </div>
  )
}
