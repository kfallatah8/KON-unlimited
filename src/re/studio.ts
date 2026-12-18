// Shared studio for the real-estate showcase: one dark royal-teal maquette studio,
// used by the offline renderer (tools/re-render) and by the live apartment viewer.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
export const span = (t: number, a: number, b: number) => ease((t - a) / (b - a))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k

export const BG = 0x061a1d

export function studio(renderer: THREE.WebGLRenderer, opts: { size: number; sun?: THREE.Vector3; fog?: [number, number] }) {
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(BG)
  const f = opts.fog ?? [opts.size * 1.6, opts.size * 4]
  scene.fog = new THREE.Fog(BG, f[0], f[1])

  const pm = new THREE.PMREMGenerator(renderer)
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = env
  scene.environmentIntensity = 0.45
  pm.dispose()

  scene.add(new THREE.HemisphereLight(0xcfe9e6, 0x0b2a2c, 0.9))
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6)
  const s = opts.size
  sun.position.copy(opts.sun ?? new THREE.Vector3(-0.55 * s, 1.2 * s, 0.45 * s))
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  const c = sun.shadow.camera
  c.left = c.bottom = -s * 0.8
  c.right = c.top = s * 0.8
  c.near = 0.1
  c.far = s * 4
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.02 * Math.max(1, s / 16)
  sun.shadow.radius = 4
  scene.add(sun)
  scene.add(sun.target)
  const rim = new THREE.DirectionalLight(0x7fe3d6, 0.55)
  rim.position.set(0.8 * s, 0.5 * s, -0.9 * s)
  scene.add(rim)

  // the table the maquette sits on: dark teal, fading into the fog
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(s * 5, 64),
    new THREE.MeshStandardMaterial({ color: 0x0a2427, roughness: 0.95 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.3
  ground.receiveShadow = true
  scene.add(ground)
  return { scene, sun, env }
}

// Orbit camera from elevation/azimuth in degrees.
export function aim(cam: THREE.PerspectiveCamera, target: THREE.Vector3, r: number, elDeg: number, azDeg: number) {
  const el = (elDeg * Math.PI) / 180
  const az = (azDeg * Math.PI) / 180
  cam.position.set(target.x + r * Math.cos(el) * Math.sin(az), target.y + r * Math.sin(el), target.z + r * Math.cos(el) * Math.cos(az))
  cam.lookAt(target)
}

export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(repeat[0], repeat[1])
  }
  return t
}

// seeded random so every render is identical
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function label(text: string, opts: { size?: number; color?: string; bg?: string } = {}) {
  const fs = 64
  const cv = document.createElement('canvas')
  const g = cv.getContext('2d')!
  g.font = `500 ${fs}px "IBM Plex Sans Arabic", "Readex Pro", system-ui, sans-serif`
  const w = Math.ceil(g.measureText(text).width) + 56
  cv.width = w
  cv.height = fs + 40
  g.font = `500 ${fs}px "IBM Plex Sans Arabic", "Readex Pro", system-ui, sans-serif`
  g.fillStyle = opts.bg ?? 'rgba(4,22,25,.82)'
  const r = cv.height / 2
  g.beginPath()
  g.roundRect(0, 0, w, cv.height, r)
  g.fill()
  g.strokeStyle = 'rgba(214,192,143,.7)'
  g.lineWidth = 3
  g.stroke()
  g.fillStyle = opts.color ?? '#f3e7c8'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.direction = 'rtl'
  g.fillText(text, w / 2, cv.height / 2 + 3)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sp = new THREE.Sprite(m)
  const k = (opts.size ?? 1) / cv.height
  sp.scale.set(w * k, cv.height * k, 1)
  sp.renderOrder = 10
  return sp
}
