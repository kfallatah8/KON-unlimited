// Live 3D apartment: the same maquette as the film, now yours to turn, read room by room, or walk through
// at eye level. Ground-truth ambient occlusion (GTAO) on capable screens for contact shadows in every corner.
// Loaded only when the visitor asks for it, and it sleeps when it leaves the screen.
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
  rooms: Record<string, string>; m2: string
}

type Mode = 'model' | 'plan' | 'walk'

export default function ReLive({ copy, onClose }: { copy: LiveCopy; onClose: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const tags = useRef<HTMLDivElement>(null)
  const want = useRef({ mode: 'model' as Mode, furn: true })
  const [mode, setMode] = useState<Mode>('model')
  const [furn, setFurn] = useState(true)

  useEffect(() => { want.current.mode = mode; want.current.furn = furn }, [mode, furn])

  useEffect(() => {
    const el = host.current!
    const small = Math.min(innerWidth, innerHeight) < 700
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75))
    el.appendChild(renderer.domElement)
    const st = apartment(renderer)
    const cam = st.camera
    cam.near = 0.05
    const ctl = new OrbitControls(cam, renderer.domElement)
    ctl.target.copy(st.target)
    ctl.enableDamping = true
    ctl.dampingFactor = 0.08
    ctl.minDistance = 8
    ctl.maxDistance = 34
    ctl.maxPolarAngle = Math.PI * 0.47
    ctl.minPolarAngle = 0.01
    ctl.enablePan = false
    ctl.autoRotate = true
    ctl.autoRotateSpeed = 0.55
    cam.position.set(st.target.x - 8, 14, st.target.z - 15)

    // ambient occlusion on screens that can afford it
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

    // room labels: HTML, placed by projecting each room's centre
    const tagEls = st.rooms.map((r) => {
      const d = document.createElement('div')
      d.className = 're-tag'
      d.innerHTML = `<b>${copy.rooms[r.id] ?? r.id}</b><span>${r.m2} ${copy.m2}</span>`
      tags.current!.appendChild(d)
      return d
    })
    const v = new THREE.Vector3()

    const size = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h, false)
      composer?.setSize(w, h)
      cam.aspect = w / h
      cam.updateProjectionMatrix()
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)

    const cur = { walls: 0.006, furn: 0, floor: 1, walkK: 0 }
    const sph = new THREE.Spherical()
    const off = new THREE.Vector3()
    const look = new THREE.Vector3()
    const savedPos = new THREE.Vector3()
    let lastMode: Mode = 'model'
    let glide = 0
    let walkT = 0
    let raf = 0
    let seen = true
    let last = performance.now()
    ctl.addEventListener('start', () => { ctl.autoRotate = false; glide = 0 })

    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(loop) } })
    io.observe(el)

    function loop(now: number) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const k = 1 - Math.exp(-dt * 3.2)
      const m = want.current.mode
      const wallsTo = m === 'plan' ? 0 : 1
      const furnTo = m === 'plan' || !want.current.furn ? 0 : 1.2
      cur.walls += (wallsTo - cur.walls) * k
      cur.furn += (furnTo - cur.furn) * k
      cur.floor += (wallsTo - cur.floor) * k
      st.setParts(Math.max(0.006, cur.walls), cur.furn, 0.15 + 0.85 * cur.floor, 1 - Math.min(1, cur.walls * 3))

      if (m !== lastMode) {
        if (m === 'walk') { savedPos.copy(cam.position); walkT = 0; ctl.enabled = false; cur.walkK = 0 }
        if (lastMode === 'walk') { ctl.enabled = true; cam.fov = 30; cam.updateProjectionMatrix(); cam.position.copy(savedPos); ctl.target.copy(st.target) }
        lastMode = m
        ctl.autoRotate = false
        glide = m === 'walk' ? 0 : 1
      }

      if (m === 'walk') {
        // glide in from where the visitor was, then walk the home at an easy pace (about 34 s a lap)
        cur.walkK = Math.min(1, cur.walkK + dt / 1.6)
        walkT = (walkT + dt / 34) % 1
        const e = cur.walkK * cur.walkK * (3 - 2 * cur.walkK)
        st.walkPos.getPointAt(walkT, v)
        st.walkLook.getPointAt(walkT, look)
        cam.position.lerpVectors(savedPos, v, e)
        ctl.target.lerpVectors(st.target, look, e)
        cam.fov = 30 + 34 * e
        cam.updateProjectionMatrix()
        cam.lookAt(ctl.target)
      } else {
        if (glide > 0) {
          off.copy(cam.position).sub(ctl.target)
          sph.setFromVector3(off)
          const goalPhi = m === 'model' ? 0.95 : 0.02
          const goalR = m === 'model' ? 21 : 24
          sph.phi += (goalPhi - sph.phi) * k * 1.4
          sph.radius += (goalR - sph.radius) * k * 1.4
          if (m === 'plan') sph.theta += (Math.PI - sph.theta) * k * 1.4
          cam.position.copy(ctl.target).add(off.setFromSpherical(sph))
          glide = Math.abs(goalPhi - sph.phi) > 0.003 ? 1 : 0
        }
        ctl.update()
      }

      // labels: on in the 3D model and the sketch, off while walking
      const w = el.clientWidth
      const h = el.clientHeight
      st.rooms.forEach((r, i) => {
        v.set(r.x, m === 'plan' ? 0.1 : 2.2, r.z).project(cam)
        const show = m !== 'walk' && v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.9
        const t = tagEls[i]
        t.style.opacity = show ? '1' : '0'
        if (show) t.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`
      })

      if (composer) composer.render()
      else renderer.render(st.scene, cam)
      if (seen && !document.hidden) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const vis = () => { if (!document.hidden && seen && !raf) { last = performance.now(); raf = requestAnimationFrame(loop) } }
    document.addEventListener('visibilitychange', vis)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', vis)
      ctl.dispose()
      tagEls.forEach((t) => t.remove())
      composer?.dispose()
      ao?.dispose()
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
  }, [copy])

  return (
    <div className={`re-film re-live${mode === 'walk' ? ' re-walking' : ''}`}>
      <div ref={host} className="re-canvas" />
      <div ref={tags} className="re-tags" aria-hidden="true" />
      <div className="re-live-bar">
        <div className="re-seg" role="group">
          <button type="button" aria-pressed={mode === 'plan'} onClick={() => setMode('plan')}>{copy.plan}</button>
          <button type="button" aria-pressed={mode === 'model'} onClick={() => setMode('model')}>{copy.model}</button>
          <button type="button" aria-pressed={mode === 'walk'} onClick={() => setMode(mode === 'walk' ? 'model' : 'walk')}>{mode === 'walk' ? copy.stopWalk : copy.walk}</button>
        </div>
        <button type="button" className="re-tog" aria-pressed={furn} disabled={mode !== 'model'} onClick={() => setFurn((f) => !f)}>{copy.furn}</button>
        <button type="button" className="re-x" onClick={onClose} aria-label={copy.close}>✕</button>
      </div>
      <p className="re-hint">{mode === 'walk' ? copy.walkHint : copy.hint}</p>
    </div>
  )
}
