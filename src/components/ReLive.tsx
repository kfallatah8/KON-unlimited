// Live 3D apartment. It opens as the ordinary 2D plan people know (ink on paper), and as the visitor scrolls
// the ink lifts into walls, the floors and furniture arrive and the camera swings down into a realistic model.
// One morph value (0 = paper, 1 = model) drives every part, eased and smoothed every frame, so the change is
// fluid in both directions. After that: turn it, read it room by room, or walk through it at eye level.
// Ground-truth ambient occlusion (GTAO) on capable screens. It sleeps when it leaves the screen.
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { apartment } from '../re/apartment'

export type LiveCopy = {
  hint: string; walkHint: string; plan: string; model: string; furn: string; close: string; walk: string; stopWalk: string
  rooms: Record<string, string>; m2: string; m: string; scroll: string; title: string; sub: string
}

type Mode = 'intro' | 'model' | 'plan' | 'walk'
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)))
const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10) // smootherstep: no jolt at either end

export default function ReLive({ copy, onClose, intro = false }: { copy: LiveCopy; onClose?: () => void; intro?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const tags = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode>(intro ? 'intro' : 'model')
  const [furn, setFurn] = useState(true)
  const [solid, setSolid] = useState(!intro) // the 3D controls wake once the model has formed
  const want = useRef({ mode, furn })
  const solidRef = useRef(solid)
  const kick = useRef<() => void>(() => {})
  useEffect(() => { want.current = { mode, furn }; kick.current() }, [mode, furn])

  useEffect(() => {
    const el = host.current!
    const film = el.parentElement!
    const small = Math.min(innerWidth, innerHeight) < 700
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75))
    el.appendChild(renderer.domElement)
    const st = apartment(renderer, { rooms: copy.rooms, m2: copy.m2, m: copy.m, title: copy.title, sub: copy.sub })
    document.fonts?.load('500 40px "IBM Plex Sans Arabic"').then(() => { st.drawPaper(); kick.current() }).catch(() => {})
    const cam = st.camera
    cam.near = 0.05
    const ctl = new OrbitControls(cam, renderer.domElement)
    ctl.target.copy(st.target)
    ctl.enableDamping = true
    ctl.dampingFactor = 0.07
    ctl.rotateSpeed = 0.7
    ctl.zoomSpeed = 0.6
    ctl.minDistance = 8
    ctl.maxDistance = 40
    ctl.maxPolarAngle = Math.PI * 0.47
    ctl.minPolarAngle = 0
    ctl.enablePan = false
    ctl.autoRotateSpeed = 0.45

    let composer: EffectComposer | null = null
    let ao: GTAOPass | null = null
    if (!small) {
      composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(st.scene, cam))
      ao = new GTAOPass(st.scene, cam, el.clientWidth, el.clientHeight)
      ao.output = GTAOPass.OUTPUT.Default
      ao.blendIntensity = 0.9
      ao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.5, thickness: 1, scale: 1.1, samples: 16 })
      ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 })
      composer.addPass(ao)
      composer.addPass(new OutputPass())
    }

    const tagEls = st.rooms.map((r) => {
      const d = document.createElement('div')
      d.className = 're-tag'
      d.innerHTML = `<b>${copy.rooms[r.id] ?? r.id}</b><span>${r.m2} ${copy.m2}</span>`
      d.style.opacity = '0'
      tags.current!.appendChild(d)
      return d
    })
    const v = new THREE.Vector3()

    let aspect = 16 / 9
    const size = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h, false)
      composer?.setSize(w, h)
      aspect = w / h
      cam.aspect = aspect
      cam.updateProjectionMatrix()
      kick.current()
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)

    // the paper fills the frame: plan plus dimensions is about 18 × 14 m
    const tan = Math.tan((15 * Math.PI) / 180)
    const paperR = () => Math.max(7.9 / tan, 10 / (tan * aspect))
    const cur = { m: intro && !reduce ? 0 : 1, furn: 1, walkK: 0 }
    const sph = new THREE.Spherical()
    const look = new THREE.Vector3()
    const savedPos = new THREE.Vector3()
    let free = !intro // true once the camera belongs to the visitor
    let lastMode: Mode = want.current.mode
    let walkT = 0
    let raf = 0
    let seen = true
    let last = performance.now()
    let settle = 0
    let drag = false
    ctl.addEventListener('start', () => {
      drag = true
      ctl.autoRotate = false
      settle = 0
      if (want.current.mode === 'intro') { want.current.mode = 'model'; setMode('model') }
      if (want.current.mode !== 'plan') free = true
    })
    ctl.addEventListener('end', () => { drag = false })

    const scrollK = () => {
      const r = film.getBoundingClientRect()
      const vh = innerHeight
      return Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.72)))
    }

    function loop(now: number) {
      raf = 0
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const m = want.current.mode
      if (m !== lastMode) {
        if (m === 'walk') { savedPos.copy(cam.position); walkT = 0; ctl.enabled = false; cur.walkK = 0 }
        if (lastMode === 'walk') { ctl.enabled = true; cam.fov = 30; cam.updateProjectionMatrix(); cam.position.copy(savedPos); ctl.target.copy(st.target) }
        if (m === 'plan' || (m === 'model' && lastMode === 'plan')) free = false
        lastMode = m
        ctl.autoRotate = false
        settle = 0
      }

      // morph target: the scroll position during the intro, else 0 for the plan and 1 for the model
      const goal = m === 'plan' ? 0 : m === 'intro' ? (reduce ? 1 : scrollK()) : 1
      const prev = cur.m
      if (m === 'intro') cur.m += (goal - cur.m) * (1 - Math.exp(-dt * 6))
      else {
        const step = dt / 2.6 // a button press plays the whole morph in about 2.6 s
        cur.m = goal > cur.m ? Math.min(goal, cur.m + step) : Math.max(goal, cur.m - step)
      }
      const k = cur.m
      cur.furn += ((want.current.furn ? 1 : 0) - cur.furn) * (1 - Math.exp(-dt * 4))
      st.setPaper(1 - smooth(lin(k, 0.1, 0.36)))
      st.setParts(Math.max(0.006, smooth(lin(k, 0.24, 0.62))), smooth(lin(k, 0.48, 0.92)) * 1.2 * cur.furn, smooth(lin(k, 0.12, 0.34)), 0)
      if (k > 0.97 && !solidRef.current) { solidRef.current = true; setSolid(true) }

      if (m === 'walk') {
        cur.walkK = Math.min(1, cur.walkK + dt / 1.8)
        walkT = (walkT + dt / 36) % 1
        const e = smooth(cur.walkK)
        st.walkPos.getPointAt(walkT, v)
        st.walkLook.getPointAt(walkT, look)
        cam.position.lerpVectors(savedPos, v, e)
        ctl.target.lerpVectors(st.target, look, e)
        cam.fov = 30 + 34 * e
        cam.updateProjectionMatrix()
        cam.lookAt(ctl.target)
      } else {
        if (!free) {
          // choreographed camera: straight down on the paper, then it swings round and tilts into the model
          const c = smooth(lin(k, 0.16, 1))
          const pr = paperR()
          sph.radius = pr + (21 - pr) * smooth(lin(k, 0.18, 0.92))
          sph.phi = 0.0009 + (0.98 - 0.0009) * c
          sph.theta = (Math.PI - 0.55) * c
          ctl.target.lerp(st.target, 1 - Math.exp(-dt * 6))
          cam.position.copy(ctl.target).add(v.setFromSpherical(sph))
          cam.lookAt(ctl.target)
          if (m === 'model' && k >= 1) { free = true; settle = 0 }
        } else ctl.update()
        if (free && m === 'model' && !drag && !ctl.autoRotate) { settle += dt; if (settle > 5) ctl.autoRotate = true }
      }

      // room tags on the formed model only (the paper carries its own names)
      const w = el.clientWidth
      const h = el.clientHeight
      const tagK = m === 'walk' ? 0 : smooth(lin(k, 0.86, 1))
      st.rooms.forEach((r, i) => {
        v.set(r.x, 2.2, r.z).project(cam)
        const show = tagK > 0.01 && v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.9
        const t = tagEls[i]
        t.style.opacity = show ? tagK.toFixed(3) : '0'
        if (show) t.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`
      })

      if (composer && k > 0.2) composer.render()
      else renderer.render(st.scene, cam)
      const moving = Math.abs(cur.m - prev) > 1e-5 || Math.abs(cur.m - goal) > 1e-4
      if (seen && !document.hidden && (moving || m === 'walk' || m === 'intro' || free)) raf = requestAnimationFrame(loop)
    }
    const start = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop) } }
    kick.current = start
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
      composer?.dispose()
      ao?.dispose()
      st.scene.traverse((o) => {
        const mm = o as THREE.Mesh
        if (mm.geometry) mm.geometry.dispose()
        const mat = mm.material as THREE.Material | THREE.Material[] | undefined
        const kill = (x: THREE.Material) => { (x as THREE.MeshBasicMaterial).map?.dispose(); x.dispose() }
        if (Array.isArray(mat)) mat.forEach(kill)
        else if (mat) kill(mat)
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copy])

  const shown: Mode = mode === 'intro' ? 'model' : mode
  return (
    <div className={`re-film re-live${mode === 'walk' ? ' re-walking' : ''}${solid ? ' re-solid' : ''}`}>
      <div ref={host} className="re-canvas" />
      <div ref={tags} className="re-tags" aria-hidden="true" />
      <div className="re-live-bar">
        <div className="re-seg" role="group">
          <button type="button" aria-pressed={shown === 'plan'} onClick={() => setMode('plan')}>{copy.plan}</button>
          <button type="button" aria-pressed={shown === 'model'} onClick={() => setMode('model')}>{copy.model}</button>
          <button type="button" aria-pressed={shown === 'walk'} disabled={!solid} onClick={() => setMode(mode === 'walk' ? 'model' : 'walk')}>{mode === 'walk' ? copy.stopWalk : copy.walk}</button>
        </div>
        <button type="button" className="re-tog" aria-pressed={furn} disabled={shown !== 'model' || !solid} onClick={() => setFurn((f) => !f)}>{copy.furn}</button>
        {onClose && <button type="button" className="re-x" onClick={onClose} aria-label={copy.close}>✕</button>}
      </div>
      <p className="re-hint">{mode === 'walk' ? copy.walkHint : solid ? copy.hint : copy.scroll}</p>
    </div>
  )
}
