// Offline renders of the five KON field objects. One studio, one material set, one camera,
// so the five read as a family: brushed titanium, smoked glass, a royal-teal signal, one gold note.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

const q = new URLSearchParams(location.search)
const W = +(q.get('w') || 3840), H = +(q.get('h') || 1600), which = q.get('o') || 'perf'

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1); renderer.setSize(W, H)
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.background = new THREE.Color('#030b0c')
const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.55

const cam = new THREE.PerspectiveCamera(26, W / H, 0.1, 100)
cam.position.set(0, 2.5, 9.6); cam.lookAt(0, 1.22, 0)
scene.fog = new THREE.Fog('#030b0c', 10, 17)

// light: soft warm key, teal rim from behind-left, gold kiss from the right
const key = new THREE.DirectionalLight('#fff4e4', 2.2); key.position.set(3.5, 6, 4); key.castShadow = true
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 4; key.shadow.camera.bottom = -4
scene.add(key)
const rim = new THREE.SpotLight('#2ee6d6', 90, 16, 0.5, 0.8, 1.6); rim.position.set(-4, 5, -4); rim.target.position.set(0, 1.4, 0); scene.add(rim, rim.target)
const kiss = new THREE.SpotLight('#e6c879', 45, 16, 0.45, 0.8, 1.6); kiss.position.set(4.5, 4, -2.5); kiss.target.position.set(0, 1.6, 0); scene.add(kiss, kiss.target)
scene.add(new THREE.HemisphereLight('#1b3a3a', '#000000', 0.35))

// floor: a dark stage that fades into the night, with a soft teal pool under the object
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#020807', roughness: 0.82, metalness: 0.2, envMapIntensity: 0.15 }))
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor)
const poolTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const r = g.createRadialGradient(256, 256, 0, 256, 256, 256); r.addColorStop(0, 'rgba(46,230,214,0.32)'); r.addColorStop(0.35, 'rgba(32,184,171,0.1)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); return new THREE.CanvasTexture(c) })()
const pool = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
pool.rotation.x = -Math.PI / 2; pool.position.y = 0.002; scene.add(pool)
// back haze
const hazeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const r = g.createRadialGradient(256, 300, 0, 256, 300, 256); r.addColorStop(0, 'rgba(15,109,104,0.32)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); return new THREE.CanvasTexture(c) })()
const haze = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), new THREE.MeshBasicMaterial({ map: hazeTex, transparent: true, depthWrite: false }))
haze.position.set(0, 2.6, -8); scene.add(haze)

// materials
const ti = new THREE.MeshPhysicalMaterial({ color: '#9aa4a6', metalness: 1, roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.2 })
const dark = new THREE.MeshPhysicalMaterial({ color: '#1b2225', metalness: 0.9, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.15 })
const glass = new THREE.MeshPhysicalMaterial({ color: '#7fd8d0', metalness: 0, roughness: 0.06, transmission: 1, thickness: 0.6, ior: 1.5, attenuationColor: new THREE.Color('#13867e'), attenuationDistance: 0.9, clearcoat: 1, specularIntensity: 1, envMapIntensity: 1.2 })
const gold = new THREE.MeshPhysicalMaterial({ color: '#d9b46a', metalness: 1, roughness: 0.22, clearcoat: 0.5 })
const teal = new THREE.MeshStandardMaterial({ color: '#2ee6d6', emissive: '#2ee6d6', emissiveIntensity: 2.2, roughness: 0.3 })
const add = (m) => { m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } }); scene.add(m); return m }
const rbox = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 6, r)
const tube = (pts, r = 0.018) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, r, 16)
const g = new THREE.Group()

if (which === 'perf') {
  // company performance: five titanium-and-glass columns that rise, a teal line tracing the gain
  const hs = [0.7, 1.0, 1.25, 1.65, 2.2]
  hs.forEach((h, i) => {
    const x = (i - 2) * 0.62
    const base = new THREE.Mesh(rbox(0.44, 0.08, 0.44, 0.02), dark); base.position.set(x, 0.04, 0); g.add(base)
    const col = new THREE.Mesh(rbox(0.36, h, 0.36, 0.04), i === 4 ? glass : ti); col.position.set(x, 0.08 + h / 2, 0); g.add(col)
    if (i === 4) { const core = new THREE.Mesh(rbox(0.16, h - 0.2, 0.16, 0.03), gold); core.position.copy(col.position); g.add(core) }
    const cap = new THREE.Mesh(rbox(0.38, 0.03, 0.38, 0.01), teal); cap.position.set(x, 0.08 + h + 0.015, 0); g.add(cap)
  })
  const pts = hs.map((h, i) => new THREE.Vector3((i - 2) * 0.62, 0.08 + h + 0.22, 0.32))
  g.add(new THREE.Mesh(tube(pts, 0.016), teal))
  pts.forEach((p) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 32, 32), teal); s.position.copy(p); g.add(s) })
  g.rotation.y = -0.38
}
if (which === 'invest') {
  // investment and real estate: a stepped tower of glass floors on a titanium plinth, one gold floor
  const pl = new THREE.Mesh(rbox(2.6, 0.12, 1.6, 0.04), dark); pl.position.y = 0.06; g.add(pl)
  const floors = 11
  for (let i = 0; i < floors; i++) {
    const w = 1.3 - (i > 6 ? (i - 6) * 0.12 : 0), d = 0.9 - (i > 6 ? (i - 6) * 0.08 : 0)
    const y = 0.12 + 0.11 + i * 0.2
    const slab = new THREE.Mesh(rbox(w + 0.06, 0.035, d + 0.06, 0.012), i === 5 ? gold : ti); slab.position.set(0.15, y - 0.09, 0); g.add(slab)
    const box = new THREE.Mesh(rbox(w, 0.16, d, 0.02), glass); box.position.set(0.15, y, 0); g.add(box)
  }
  const spine = new THREE.Mesh(rbox(0.06, 2.45, 0.06, 0.02), teal); spine.position.set(0.15 + 0.69, 1.35, 0.49); g.add(spine)
  const low = new THREE.Mesh(rbox(0.7, 0.55, 0.9, 0.03), ti); low.position.set(-0.85, 0.12 + 0.275, 0.1); g.add(low)
  const lowG = new THREE.Mesh(rbox(0.72, 0.06, 0.92, 0.02), teal); lowG.position.set(-0.85, 0.12 + 0.56, 0.1); g.add(lowG)
  g.rotation.y = -0.55
}
if (which === 'market') {
  // marketing and sales: the path from ad to purchase. Gates narrow along a teal line to one gold piece
  const N = 5
  for (let i = 0; i < N; i++) {
    const s = 1.15 - i * 0.17, x = -1.55 + i * 0.72
    const gate = new THREE.Mesh(rbox(0.07, s, s, 0.03), i === N - 1 ? gold : (i % 2 ? glass : ti))
    gate.position.set(x, 0.12 + s / 2, 0); g.add(gate)
    const hole = new THREE.Mesh(rbox(0.075, s * 0.55, s * 0.55, 0.02), new THREE.MeshBasicMaterial({ color: '#030b0c' })); hole.position.copy(gate.position); g.add(hole)
    const foot = new THREE.Mesh(rbox(0.34, 0.06, s * 0.9, 0.02), dark); foot.position.set(x, 0.03, 0); g.add(foot)
  }
  const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(new THREE.Vector3(-2.2 + t * 4.2, 0.12 + 0.62 - t * 0.28 + Math.sin(t * 9) * 0.03 * (1 - t), Math.sin(t * 6.5) * 0.14 * (1 - t))) }
  g.add(new THREE.Mesh(tube(pts, 0.014), teal))
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), gold); gem.position.set(2.15, 0.36, 0); gem.rotation.set(0.3, 0.6, 0); g.add(gem)
  g.rotation.y = -0.42
}
if (which === 'model') {
  // business models: a 3x3x3 block of modules, one gold module sliding into its place
  const s = 0.36, gap = 0.04
  for (let x = -1; x <= 1; x++) for (let y = 0; y < 3; y++) for (let z = -1; z <= 1; z++) {
    if (x === 1 && y === 2 && z === 1) continue
    const m = new THREE.Mesh(rbox(s, s, s, 0.04), (x + y + z) % 3 === 0 ? glass : ti)
    m.position.set(x * (s + gap), 0.1 + s / 2 + y * (s + gap), z * (s + gap)); g.add(m)
  }
  const piece = new THREE.Mesh(rbox(s, s, s, 0.04), gold); piece.position.set(1 * (s + gap) + 0.55, 0.1 + s / 2 + 2 * (s + gap) + 0.42, 1 * (s + gap) + 0.15); piece.rotation.set(0.15, -0.3, 0.1); g.add(piece)
  const slot = new THREE.Mesh(rbox(s * 1.02, 0.012, s * 1.02, 0.004), teal); slot.position.set(1 * (s + gap), 0.1 + 2 * (s + gap) + 0.002, 1 * (s + gap)); g.add(slot)
  const base = new THREE.Mesh(rbox(1.6, 0.1, 1.6, 0.03), dark); base.position.y = 0.05; g.add(base)
  const edge = new THREE.Mesh(rbox(1.62, 0.012, 1.62, 0.004), teal); edge.position.y = 0.106; g.add(edge)
  g.rotation.y = -0.62; g.position.x = -0.1
}
if (which === 'digital') {
  // digital and operating solutions: floating layered panes (screen, system, data) joined by teal links
  const panes = [
    { y: 0.42, w: 2.3, d: 1.45, m: dark },
    { y: 0.95, w: 2.0, d: 1.25, m: glass },
    { y: 1.48, w: 1.6, d: 1.0, m: ti },
  ]
  panes.forEach((p, i) => {
    const pane = new THREE.Mesh(rbox(p.w, 0.06, p.d, 0.03), p.m); pane.position.set(0, p.y, 0); g.add(pane)
    const line = new THREE.Mesh(rbox(p.w * 0.6, 0.012, 0.03, 0.006), teal); line.position.set(-p.w * 0.12, p.y + 0.037, p.d * 0.3); g.add(line)
    const line2 = new THREE.Mesh(rbox(p.w * 0.35, 0.012, 0.03, 0.006), i === 2 ? gold : teal); line2.position.set(-p.w * 0.24, p.y + 0.037, p.d * 0.15); g.add(line2)
  })
  ;[[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].forEach(([x, z]) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.06, 16), teal); c.position.set(x, 0.95, z); g.add(c)
  })
  const chip = new THREE.Mesh(rbox(0.4, 0.12, 0.4, 0.03), gold); chip.position.set(0.35, 1.57, -0.1); g.add(chip)
  const stem = new THREE.Mesh(rbox(0.5, 0.4, 0.5, 0.04), ti); stem.position.y = 0.2; g.add(stem)
  g.rotation.y = -0.5
}
add(g)
// fit: keep every object the same visual size on the stage
const box = new THREE.Box3().setFromObject(g), size = box.getSize(new THREE.Vector3())
const k = 2.45 / Math.max(size.y, size.x * (which === 'market' ? 0.42 : 0.55)); g.scale.setScalar(k)
const b2 = new THREE.Box3().setFromObject(g); g.position.y -= b2.min.y; g.position.x -= (b2.min.x + b2.max.x) / 2 - g.position.x * 0
key.target = g

const composer = new EffectComposer(renderer)
composer.addPass(new RenderPass(scene, cam))
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.42, 0.45, 0.9))
composer.addPass(new OutputPass())
composer.render()
window.__done = true
