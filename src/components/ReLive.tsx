// Live 3D apartment: the same maquette as the film, turned by the visitor. Loaded only on request.
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { apartment } from '../re/apartment'

type Copy = { hint: string; plan: string; model: string; furn: string; close: string }

export default function ReLive({ copy, onClose }: { copy: Copy; onClose: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const want = useRef({ walls: 1, furn: 1 })
  const [mode, setMode] = useState<'model' | 'plan'>('model')
  const [furn, setFurn] = useState(true)

  useEffect(() => {
    want.current.walls = mode === 'model' ? 1 : 0
    want.current.furn = mode === 'model' && furn ? 1 : 0
  }, [mode, furn])

  useEffect(() => {
    const el = host.current!
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    el.appendChild(renderer.domElement)
    const st = apartment(renderer)
    const cam = st.camera
    const ctl = new OrbitControls(cam, renderer.domElement)
    ctl.target.copy(st.target)
    ctl.enableDamping = true
    ctl.dampingFactor = 0.08
    ctl.minDistance = 9
    ctl.maxDistance = 34
    ctl.maxPolarAngle = Math.PI * 0.47
    ctl.minPolarAngle = 0.01
    ctl.enablePan = false
    ctl.autoRotate = true
    ctl.autoRotateSpeed = 0.6
    cam.position.set(st.target.x - 8, 14, st.target.z - 15)
    ctl.addEventListener('start', () => { ctl.autoRotate = false; glide = 0 })
    const cur = { walls: 0.006, furn: 0, floor: 1 }
    const sph = new THREE.Spherical()
    const off = new THREE.Vector3()
    let lastMode = 1
    st.setParts(0.006, 0, 1, 0)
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
    let raf = 0
    let seen = true
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop) })
    io.observe(el)
    let last = performance.now()
    let glide = 0
    function loop(now: number) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const k = 1 - Math.exp(-dt * 3.2)
      cur.walls += (want.current.walls - cur.walls) * k
      cur.furn += (want.current.furn * 1.2 - cur.furn) * k
      cur.floor += (want.current.walls - cur.floor) * k
      st.setParts(Math.max(0.006, cur.walls), cur.furn, 0.15 + 0.85 * cur.floor, 1 - Math.min(1, cur.walls * 3))
      // the sketch is read from above; the model from a three-quarter view
      if (want.current.walls !== lastMode) { lastMode = want.current.walls; ctl.autoRotate = false; glide = 1 }
      if (glide > 0) {
        off.copy(cam.position).sub(ctl.target)
        sph.setFromVector3(off)
        const goalPhi = lastMode ? 0.95 : 0.02
        const goalR = lastMode ? 21 : 24
        sph.phi += (goalPhi - sph.phi) * k * 1.4
        sph.radius += (goalR - sph.radius) * k * 1.4
        if (!lastMode) sph.theta += (Math.PI - sph.theta) * k * 1.4
        cam.position.copy(ctl.target).add(off.setFromSpherical(sph))
        glide = Math.abs(goalPhi - sph.phi) > 0.003 ? 1 : 0
      }
      ctl.update()
      renderer.render(st.scene, cam)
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
      st.scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry) m.geometry.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
        else mat?.dispose()
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div className="re-film re-live">
      <div ref={host} className="re-canvas" />
      <div className="re-live-bar">
        <div className="re-seg" role="group">
          <button type="button" aria-pressed={mode === 'plan'} onClick={() => setMode('plan')}>{copy.plan}</button>
          <button type="button" aria-pressed={mode === 'model'} onClick={() => setMode('model')}>{copy.model}</button>
        </div>
        <button type="button" className="re-tog" aria-pressed={furn} disabled={mode === 'plan'} onClick={() => setFurn((f) => !f)}>{copy.furn}</button>
        <button type="button" className="re-x" onClick={onClose} aria-label={copy.close}>✕</button>
      </div>
      <p className="re-hint">{copy.hint}</p>
    </div>
  )
}
