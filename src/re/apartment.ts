// An off-plan apartment, 2 bedrooms, about 126 m²: the 2D sketch (كروكي) rises into a furnished 3D maquette.
// update(t) is deterministic over a 12 s loop so the offline video loops seamlessly;
// the live viewer drives the same parts with its own sliders (walls, furniture).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { aim, canvasTex, ease, lerp, rng, span, studio } from './studio'

const H = 2.9 // wall height
const W = 14
const D = 9

type Opening = { a: number; b: number; sill?: number; head?: number; glass?: boolean }

export type PaperText = { rooms: Record<string, string>; m2: string; m: string; title: string; sub: string }

export function apartment(renderer: THREE.WebGLRenderer, paperText?: PaperText) {
  const { scene, sun } = studio(renderer, { size: 16, fog: [40, 90] })
  sun.position.set(-9, 20, 11)
  sun.target.position.set(W / 2, 0, D / 2)
  const root = new THREE.Group()
  scene.add(root)

  // ---------- materials
  const wallM = new THREE.MeshStandardMaterial({ color: 0xf1ede6, roughness: 0.92 })
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xbfe6e2, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, envMapIntensity: 1.4 })
  const R = rng(7)
  const wood = canvasTex(1024, 1024, (g) => {
    g.fillStyle = '#b9895a'
    g.fillRect(0, 0, 1024, 1024)
    const plank = 1024 / 8
    for (let i = 0; i < 8; i++) {
      const off = R() * 1024
      const tone = 0.86 + R() * 0.22
      g.fillStyle = `rgba(${Math.round(150 * tone)},${Math.round(104 * tone)},${Math.round(64 * tone)},1)`
      g.fillRect(i * plank, 0, plank, 1024)
      for (let k = 0; k < 46; k++) {
        g.strokeStyle = `rgba(80,48,24,${0.05 + R() * 0.1})`
        g.lineWidth = 1 + R() * 2
        const x = i * plank + R() * plank
        g.beginPath()
        g.moveTo(x, 0)
        g.bezierCurveTo(x + R() * 8 - 4, 300, x + R() * 10 - 5, 700, x + R() * 6 - 3, 1024)
        g.stroke()
      }
      g.fillStyle = 'rgba(40,24,12,.55)'
      g.fillRect(i * plank, 0, 2, 1024)
      g.fillRect(i * plank, (off + 1024) % 1024, plank, 2)
    }
  }, [3, 3])
  const floorM = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55, transparent: true })
  const stone = canvasTex(512, 512, (g) => {
    g.fillStyle = '#d9d5cd'
    g.fillRect(0, 0, 512, 512)
    for (let k = 0; k < 900; k++) {
      g.fillStyle = `rgba(120,115,105,${R() * 0.08})`
      g.fillRect(R() * 512, R() * 512, 2 + R() * 6, 2 + R() * 6)
    }
    g.strokeStyle = 'rgba(150,145,135,.5)'
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke()
      g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke()
    }
  }, [3, 3])
  const tileM = new THREE.MeshStandardMaterial({ map: stone, roughness: 0.35, transparent: true })
  const slabM = new THREE.MeshStandardMaterial({ color: 0x123438, roughness: 0.8 })
  const fabric = (c: number, r = 0.95) => new THREE.MeshStandardMaterial({ color: c, roughness: r })
  const M = {
    sofa: fabric(0x1f5b5a), cushion: fabric(0xd9cdb6), linen: fabric(0xeee8dc), throw: fabric(0x2c6f6b),
    oak: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.6 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2a2623, roughness: 0.7 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 1, roughness: 0.32 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.3 }),
    marble: new THREE.MeshStandardMaterial({ color: 0xe9e5dd, roughness: 0.18 }),
    rug: fabric(0xcbbb9c), rug2: fabric(0x8f8a7e), leaf: fabric(0x3f6b45, 0.8), pot: fabric(0xb8a58a, 0.7),
    screen: new THREE.MeshStandardMaterial({ color: 0x0b0d0e, roughness: 0.15, metalness: 0.2 }),
  }

  // ---------- slab + floors
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, 0.3, D + 2.6), slabM)
  slab.position.set(W / 2, -0.15, D / 2 - 0.9)
  slab.receiveShadow = true
  root.add(slab)
  const floors = new THREE.Group()
  root.add(floors)
  const floor = (x0: number, z0: number, x1: number, z1: number, m: THREE.Material) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m)
    p.rotation.x = -Math.PI / 2
    p.position.set((x0 + x1) / 2, 0.005, (z0 + z1) / 2)
    p.receiveShadow = true
    floors.add(p)
  }
  floor(0, 0, W, D, floorM)
  const bathM = tileM
  floor(5.06, 6.26, 7.14, D, bathM)
  floor(7.26, 6.26, 9.34, D, bathM)
  floor(8, 0, W, 3.6, tileM)
  floor(1, -1.8, 7, 0, tileM) // balcony
  floors.children.slice(1).forEach((m) => (m.position.y = 0.007))

  // ---------- walls (axis aligned), with openings along their length
  const walls = new THREE.Group()
  root.add(walls)
  const box = (sx: number, sy: number, sz: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m)
    b.position.set(x, y, z)
    b.castShadow = b.receiveShadow = true
    parent.add(b)
    return b
  }
  const planWalls: { x1: number; z1: number; x2: number; z2: number; th: number; open: Opening[] }[] = []
  const planArcs: [number, number, number, number, number][] = []
  const wall = (x1: number, z1: number, x2: number, z2: number, th: number, open: Opening[] = [], h = H) => {
    planWalls.push({ x1, z1, x2, z2, th, open })
    const horiz = z1 === z2
    const L = horiz ? x2 - x1 : z2 - z1
    const put = (a: number, b: number, y0: number, y1: number, m: THREE.Material, t = th) => {
      if (b - a <= 0.001 || y1 - y0 <= 0.001) return
      const c = (a + b) / 2
      if (horiz) box(b - a, y1 - y0, t, m, x1 + c, (y0 + y1) / 2, z1, walls)
      else box(t, y1 - y0, b - a, m, x1, (y0 + y1) / 2, z1 + c, walls)
    }
    let s = 0
    for (const o of [...open].sort((p, q) => p.a - q.a)) {
      put(s, o.a, 0, h, wallM)
      put(o.a, o.b, 0, o.sill ?? 0, wallM)
      put(o.a, o.b, o.head ?? 2.25, h, wallM)
      if (o.glass) put(o.a, o.b, o.sill ?? 0, o.head ?? 2.25, glassM, 0.03)
      s = o.b
    }
    put(s, L, 0, h, wallM)
  }
  const T = 0.24
  const t = 0.12
  wall(0, 0, W, 0, T, [{ a: 1, b: 7, sill: 0, head: 2.6, glass: true }, { a: 9.2, b: 12.6, sill: 1.0, head: 2.3, glass: true }])
  wall(W, 0, W, D, T, [{ a: 6, b: 8.2, sill: 0.8, head: 2.3, glass: true }])
  wall(0, D, W, D, T, [{ a: 2.2, b: 3.4, sill: 1.6, head: 2.2, glass: true }, { a: 11, b: 12.4, sill: 1.6, head: 2.2, glass: true }])
  wall(0, 0, 0, D, T, [{ a: 1.3, b: 3.9, sill: 0.5, head: 2.4, glass: true }, { a: 6.2, b: 8.2, sill: 0.8, head: 2.3, glass: true }])
  wall(0, 5, 5, 5, t)
  wall(9.4, 5, W, 5, t)
  wall(5, 5, 5, D, t, [{ a: 0.15, b: 1.05 }, { a: 2.3, b: 3.1 }])
  wall(9.4, 5, 9.4, D, t, [{ a: 0.15, b: 1.05 }])
  wall(7.2, 6.2, 7.2, D, t)
  wall(5, 6.2, 9.4, 6.2, t, [{ a: 2.9, b: 3.7 }])
  // balcony glass rail
  const rail = new THREE.Group()
  walls.add(rail)
  box(6, 1.05, 0.03, glassM, 4, 0.52, -1.8, rail)
  box(0.03, 1.05, 1.8, glassM, 1, 0.52, -0.9, rail)
  box(0.03, 1.05, 1.8, glassM, 7, 0.52, -0.9, rail)
  box(6.04, 0.04, 0.06, M.brass, 4, 1.06, -1.8, rail)

  // ---------- door swings: the sketch language, drawn on the floor
  const sketch = new THREE.Group()
  root.add(sketch)
  const lineM = new THREE.LineBasicMaterial({ color: 0xd6c08f, transparent: true })
  const arc = (cx: number, cz: number, r: number, a0: number, a1: number) => {
    planArcs.push([cx, cz, r, a0, a1])
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 24; i++) {
      const a = a0 + ((a1 - a0) * i) / 24
      pts.push(new THREE.Vector3(cx + r * Math.cos(a), 0.03, cz + r * Math.sin(a)))
    }
    pts.push(new THREE.Vector3(cx, 0.03, cz))
    pts.push(new THREE.Vector3(cx + r * Math.cos(a0), 0.03, cz + r * Math.sin(a0)))
    sketch.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineM))
  }
  arc(5, 5.15, 0.9, Math.PI, Math.PI / 2)
  arc(5, 7.3, 0.8, Math.PI / 2, 0)
  arc(9.4, 5.15, 0.9, 0, Math.PI / 2)
  arc(7.9, 6.2, 0.8, 0, Math.PI / 2)
  // room outlines in the sketch: dimension ticks
  const dim = (x0: number, z0: number, x1: number, z1: number) => {
    sketch.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x0, 0.03, z0), new THREE.Vector3(x1, 0.03, z1)]), lineM))
  }
  dim(0, -2.6, W, -2.6); dim(0, -2.8, 0, -2.4); dim(W, -2.8, W, -2.4)
  dim(W + 1, 0, W + 1, D); dim(W + 0.8, 0, W + 1.2, 0); dim(W + 0.8, D, W + 1.2, D)

  // ---------- furniture
  const furn = new THREE.Group()
  root.add(furn)
  const pieces: { o: THREE.Object3D; y: number; d: number }[] = []
  const rb = (sx: number, sy: number, sz: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D, r = 0.04) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(sx, sy, sz, 3, Math.min(r, sx / 2, sy / 2, sz / 2)), m)
    b.position.set(x, y, z)
    b.castShadow = b.receiveShadow = true
    parent.add(b)
    return b
  }
  const piece = (x: number, z: number, rot: number, build: (g: THREE.Group) => void, d: number) => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.rotation.y = rot
    build(g)
    furn.add(g)
    pieces.push({ o: g, y: 0, d })
    return g
  }
  const rug = (g: THREE.Group, w: number, d: number, m: THREE.Material) => rb(w, 0.02, d, m, 0, 0.012, 0, g, 0.01)
  // living: L sofa facing the balcony view, rug, coffee table, armchairs, TV wall
  piece(3.6, 2.8, 0, (g) => rug(g, 4.2, 3, M.rug), 0)
  piece(3.4, 4.15, 0, (g) => {
    rb(3.2, 0.42, 0.95, M.sofa, 0, 0.21, 0, g, 0.08)
    rb(3.2, 0.5, 0.2, M.sofa, 0, 0.62, 0.38, g, 0.08)
    rb(0.95, 0.42, 1.7, M.sofa, 1.6, 0.21, -0.38, g, 0.08)
    rb(0.2, 0.32, 0.95, M.sofa, -1.62, 0.55, 0, g, 0.08)
    for (let i = 0; i < 3; i++) rb(0.8, 0.12, 0.7, M.cushion, -1 + i * 0.95, 0.48, -0.02, g, 0.05)
    rb(0.45, 0.4, 0.14, M.throw, -0.9, 0.75, 0.25, g, 0.07)
    rb(0.45, 0.4, 0.14, M.cushion, 0.9, 0.75, 0.25, g, 0.07)
  }, 0.05)
  piece(3.4, 2.8, 0, (g) => {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 48), M.marble)
    top.position.y = 0.4; top.castShadow = top.receiveShadow = true; g.add(top)
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.38, 32), M.brass)
    leg.position.y = 0.19; leg.castShadow = true; g.add(leg)
    rb(0.3, 0.06, 0.22, M.dark, 0.15, 0.45, 0.05, g, 0.01)
  }, 0.1)
  const armchair = (g: THREE.Group) => {
    rb(0.85, 0.4, 0.82, M.cushion, 0, 0.2, 0, g, 0.1)
    rb(0.85, 0.42, 0.16, M.cushion, 0, 0.6, 0.34, g, 0.08)
    rb(0.14, 0.24, 0.82, M.cushion, -0.38, 0.5, 0, g, 0.06)
    rb(0.14, 0.24, 0.82, M.cushion, 0.38, 0.5, 0, g, 0.06)
  }
  piece(1.3, 1.6, Math.PI * 0.75, armchair, 0.15)
  piece(5.6, 1.6, -Math.PI * 0.75, armchair, 0.2)
  piece(0.35, 2.6, Math.PI / 2, (g) => {
    rb(2.4, 0.45, 0.42, M.oak, 0, 0.32, 0, g, 0.02)
    rb(1.6, 0.92, 0.04, M.screen, 0, 1.25, 0.02, g, 0.01)
  }, 0.25)
  // dining: table for six, pendant
  piece(11, 4.2, 0, (g) => {
    rb(2.2, 0.05, 0.95, M.oak, 0, 0.75, 0, g, 0.02)
    for (const sx of [-0.9, 0.9]) rb(0.08, 0.73, 0.8, M.dark, sx, 0.37, 0, g, 0.02)
    for (const cx of [-0.65, 0, 0.65]) for (const cz of [-0.62, 0.62]) {
      rb(0.46, 0.05, 0.46, M.linen, cx, 0.46, cz, g, 0.03)
      rb(0.46, 0.45, 0.05, M.linen, cx, 0.7, cz + Math.sign(cz) * 0.21, g, 0.02)
      rb(0.04, 0.44, 0.04, M.dark, cx - 0.19, 0.22, cz - 0.19, g, 0.01)
      rb(0.04, 0.44, 0.04, M.dark, cx + 0.19, 0.22, cz + 0.19, g, 0.01)
      rb(0.04, 0.44, 0.04, M.dark, cx + 0.19, 0.22, cz - 0.19, g, 0.01)
      rb(0.04, 0.44, 0.04, M.dark, cx - 0.19, 0.22, cz + 0.19, g, 0.01)
    }
    const vase = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), M.brass)
    vase.position.y = 0.87; vase.castShadow = true; g.add(vase)
  }, 0.3)
  // kitchen: counters along the north and east walls, island
  piece(0, 0, 0, (g) => {
    rb(5.4, 0.88, 0.62, M.white, 11, 0.44, 0.43, g, 0.02)
    rb(5.42, 0.04, 0.64, M.marble, 11, 0.9, 0.43, g, 0.01)
    rb(0.62, 0.88, 2.6, M.white, 13.57, 0.44, 1.95, g, 0.02)
    rb(0.64, 0.04, 2.62, M.marble, 13.57, 0.9, 1.95, g, 0.01)
    rb(0.62, 2.0, 1.2, M.oak, 13.57, 1.0, 2.95, g, 0.02)
    rb(2.6, 0.9, 0.95, M.oak, 10.8, 0.45, 2.35, g, 0.02)
    rb(2.7, 0.05, 1.05, M.marble, 10.8, 0.92, 2.35, g, 0.01)
    for (const sx of [-0.8, 0, 0.8]) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.06, 24), M.linen)
      st.position.set(10.8 + sx, 0.68, 3.05); st.castShadow = true; g.add(st)
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.66, 8), M.brass)
      leg.position.set(10.8 + sx, 0.33, 3.05); g.add(leg)
    }
  }, 0.35)
  // master bedroom
  piece(1.15, 7.1, Math.PI / 2, (g) => {
    rb(2.0, 0.34, 2.1, M.oak, 0, 0.17, 0, g, 0.03)
    rb(1.92, 0.2, 2.0, M.linen, 0, 0.44, 0.02, g, 0.08)
    rb(1.94, 0.08, 1.2, M.throw, 0, 0.55, 0.42, g, 0.04)
    rb(0.65, 0.16, 0.38, M.cushion, -0.45, 0.62, -0.7, g, 0.07)
    rb(0.65, 0.16, 0.38, M.cushion, 0.45, 0.62, -0.7, g, 0.07)
    rb(2.2, 1.1, 0.1, M.sofa, 0, 0.55, -1.08, g, 0.04)
    for (const sx of [-1.4, 1.4]) {
      rb(0.5, 0.48, 0.42, M.oak, sx, 0.24, -0.85, g, 0.02)
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), M.brass)
      l.position.set(sx, 0.6, -0.85); g.add(l)
    }
  }, 0.4)
  piece(2.6, 7.4, 0, (g) => rug(g, 2.4, 2.8, M.rug2), 0.42)
  piece(1.9, 5.42, 0, (g) => rb(3.4, 2.3, 0.6, M.oak, 0, 1.15, 0, g, 0.02), 0.45)
  // second bedroom
  piece(12.9, 7.1, -Math.PI / 2, (g) => {
    rb(1.6, 0.32, 2.0, M.oak, 0, 0.16, 0, g, 0.03)
    rb(1.52, 0.2, 1.9, M.linen, 0, 0.42, 0.02, g, 0.08)
    rb(1.54, 0.08, 1.0, M.cushion, 0, 0.53, 0.45, g, 0.04)
    rb(0.6, 0.15, 0.36, M.cushion, 0, 0.6, -0.66, g, 0.07)
    rb(1.8, 1.0, 0.1, M.oak, 0, 0.5, -1.03, g, 0.03)
  }, 0.5)
  piece(10.6, 8.55, 0, (g) => {
    rb(1.4, 0.04, 0.6, M.oak, 0, 0.75, 0, g, 0.01)
    rb(0.04, 0.73, 0.56, M.dark, -0.66, 0.37, 0, g, 0.01)
    rb(0.04, 0.73, 0.56, M.dark, 0.66, 0.37, 0, g, 0.01)
    rb(0.46, 0.45, 0.46, M.linen, 0, 0.23, -0.55, g, 0.06)
  }, 0.55)
  piece(11.6, 5.42, 0, (g) => rb(2.6, 2.3, 0.6, M.white, 0, 1.15, 0, g, 0.02), 0.58)
  // baths
  const bath = (x0: number, flip: boolean) => (g: THREE.Group) => {
    rb(1.0, 0.85, 0.48, M.oak, x0 + 0.55, 0.42, 8.7, g, 0.02)
    rb(1.02, 0.04, 0.5, M.marble, x0 + 0.55, 0.86, 8.7, g, 0.01)
    rb(0.9, 0.7, 0.03, M.screen, x0 + 0.55, 1.55, 8.92, g, 0.01)
    rb(0.4, 0.42, 0.62, M.white, x0 + (flip ? 1.7 : 0.35), 0.21, 7.0, g, 0.12)
    rb(0.9, 0.04, 0.9, M.marble, x0 + 1.5, 0.02, 8.4, g, 0.01)
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.0, 0.9), glassM)
    gl.position.set(x0 + 1.03, 1.0, 8.4); g.add(gl)
  }
  piece(0, 0, 0, bath(5.15, true), 0.6)
  piece(0, 0, 0, bath(7.35, true), 0.62)
  // plants and lamps
  const plant = (g: THREE.Group, h: number) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.42, 24), M.pot)
    pot.position.y = 0.21; pot.castShadow = true; g.add(pot)
    const r2 = rng(Math.round(h * 100))
    for (let i = 0; i < 9; i++) {
      const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16 + r2() * 0.12, 1), M.leaf)
      lf.position.set((r2() - 0.5) * 0.45, 0.5 + r2() * h, (r2() - 0.5) * 0.45)
      lf.castShadow = true
      g.add(lf)
    }
  }
  piece(0.5, 4.5, 0, (g) => plant(g, 1.1), 0.18)
  piece(6.4, 0.5, 0, (g) => plant(g, 0.9), 0.22)
  piece(13.4, 8.5, 0, (g) => plant(g, 0.7), 0.6)
  piece(1.6, -1.2, 0, (g) => plant(g, 0.6), 0.65)
  piece(4.2, -1.0, 0, (g) => {
    rb(0.6, 0.05, 0.6, M.oak, 0, 0.42, 0, g, 0.02)
    rb(0.06, 0.4, 0.06, M.dark, 0, 0.2, 0, g, 0.01)
    rb(0.55, 0.4, 0.55, M.cushion, -0.7, 0.2, 0, g, 0.08)
    rb(0.55, 0.4, 0.55, M.cushion, 0.7, 0.2, 0, g, 0.08)
  }, 0.68)

  // ---------- the ordinary 2D plan on paper, drawn from the very same walls, so ink turns into walls in place
  const PX0 = -3, PZ0 = -4, PW = W + 6, PD = D + 7.4
  const paperCv = document.createElement('canvas')
  paperCv.width = 2048
  paperCv.height = Math.round((2048 * PD) / PW)
  const paperTex = new THREE.CanvasTexture(paperCv)
  paperTex.colorSpace = THREE.SRGBColorSpace
  paperTex.anisotropy = 8
  const paperM = new THREE.MeshBasicMaterial({ map: paperTex, transparent: true, toneMapped: false, depthWrite: false })
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), paperM)
  paper.rotation.x = -Math.PI / 2
  paper.position.set(PX0 + PW / 2, 0.06, PZ0 + PD / 2)
  paper.renderOrder = 5
  scene.add(paper)
  function drawPaper() {
    const g = paperCv.getContext('2d')!
    const k = paperCv.width / PW
    const pr = rng(11)
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = '#f3f0e8'
    g.fillRect(0, 0, paperCv.width, paperCv.height)
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(120,110,90,${pr() * 0.05})`; g.fillRect(pr() * paperCv.width, pr() * paperCv.height, 2, 2) }
    g.setTransform(k, 0, 0, k, -PX0 * k, -PZ0 * k)
    // faint half-metre grid, like the engineer's sheet
    g.strokeStyle = 'rgba(70,120,140,.10)'
    g.lineWidth = 0.012
    for (let x = Math.ceil(PX0); x <= PX0 + PW; x += 0.5) { g.beginPath(); g.moveTo(x, PZ0); g.lineTo(x, PZ0 + PD); g.stroke() }
    for (let z = Math.ceil(PZ0); z <= PZ0 + PD; z += 0.5) { g.beginPath(); g.moveTo(PX0, z); g.lineTo(PX0 + PW, z); g.stroke() }
    const ink = '#1c2326'
    // walls in solid ink, openings as windows (three fine lines) or door gaps
    for (const w of planWalls) {
      const horiz = w.z1 === w.z2
      const L = horiz ? w.x2 - w.x1 : w.z2 - w.z1
      const seg = (a: number, b: number, fill: boolean) => {
        if (b - a <= 0.001) return
        const x = horiz ? w.x1 + a : w.x1 - w.th / 2
        const z = horiz ? w.z1 - w.th / 2 : w.z1 + a
        const sx = horiz ? b - a : w.th
        const sz = horiz ? w.th : b - a
        if (fill) { g.fillStyle = ink; g.fillRect(x, z, sx, sz); return }
        g.fillStyle = '#f3f0e8'
        g.fillRect(x, z, sx, sz)
        g.strokeStyle = ink
        g.lineWidth = 0.02
        g.strokeRect(x, z, sx, sz)
        g.beginPath()
        if (horiz) { g.moveTo(x, w.z1); g.lineTo(x + sx, w.z1) } else { g.moveTo(w.x1, z); g.lineTo(w.x1, z + sz) }
        g.stroke()
      }
      let s0 = 0
      for (const o of [...w.open].sort((p, q) => p.a - q.a)) { seg(s0, o.a, true); if (o.glass) seg(o.a, o.b, false); s0 = o.b }
      seg(s0, L, true)
    }
    // balcony rail and the door swings
    g.strokeStyle = ink
    g.lineWidth = 0.03
    g.beginPath(); g.moveTo(1, 0); g.lineTo(1, -1.8); g.lineTo(7, -1.8); g.lineTo(7, 0); g.stroke()
    g.lineWidth = 0.02
    for (const [cx, cz, r, a0, a1] of planArcs) {
      g.beginPath(); g.arc(cx, cz, r, Math.min(a0, a1), Math.max(a0, a1)); g.stroke()
      g.beginPath(); g.moveTo(cx, cz); g.lineTo(cx + r * Math.cos(a1), cz + r * Math.sin(a1)); g.stroke()
    }
    const font = (px: number, wgt = 500) => `${wgt} ${px}px "IBM Plex Sans Arabic", "Readex Pro", system-ui, sans-serif`
    const text = (t: string, x: number, z: number, size: number, color = ink, wgt = 500) => {
      g.save()
      g.translate(x, z)
      g.scale(size / 100, size / 100)
      g.font = font(100, wgt)
      g.fillStyle = color
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.direction = 'rtl'
      g.fillText(t, 0, 0)
      g.restore()
    }
    if (paperText) {
      for (const r of rooms) {
        text(paperText.rooms[r.id] ?? r.id, r.x, r.z - 0.24, r.m2 < 10 ? 0.3 : 0.42, ink, 600)
        text(`${r.m2} ${paperText.m2}`, r.x, r.z + 0.3, r.m2 < 10 ? 0.24 : 0.3, '#46525a', 500)
      }
      // dimension lines with ticks
      g.strokeStyle = '#3a4448'
      g.lineWidth = 0.016
      const dl = (x0: number, z0: number, x1: number, z1: number) => { g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke() }
      dl(0, -2.6, W, -2.6); dl(-0.15, -2.45, 0.15, -2.75); dl(W - 0.15, -2.45, W + 0.15, -2.75)
      dl(W + 1, 0, W + 1, D); dl(W + 0.85, 0.15, W + 1.15, -0.15); dl(W + 0.85, D + 0.15, W + 1.15, D - 0.15)
      text(`${W}.00 ${paperText.m}`, W / 2, -2.95, 0.32, '#3a4448', 500)
      g.save(); g.translate(W + 1.35, D / 2); g.rotate(-Math.PI / 2); g.translate(-(W + 1.35), -D / 2)
      text(`${D}.00 ${paperText.m}`, W + 1.4, D / 2, 0.32, '#3a4448', 500)
      g.restore()
      // title block and north arrow
      g.strokeStyle = ink
      g.lineWidth = 0.02
      g.strokeRect(W - 4.6, D + 0.9, 5.4, 1.5)
      text(paperText.title, W - 1.9, D + 1.4, 0.3)
      text(paperText.sub, W - 1.9, D + 1.95, 0.22, '#5b6669', 400)
      g.beginPath(); g.moveTo(-1.6, D + 2.2); g.lineTo(-1.3, D + 1.2); g.lineTo(-1.0, D + 2.2); g.closePath(); g.stroke()
      text('N', -1.3, D + 0.95, 0.22, ink, 500)
    }
    paperTex.needsUpdate = true
  }
  function setPaper(k: number) {
    paperM.opacity = k
    paper.visible = k > 0.002
  }

  // ---------- camera and timeline
  const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.5, 200)
  const target = new THREE.Vector3(W / 2, 0.4, D / 2 - 0.6)
  const LOOP = 12

  function setParts(rise: number, furnK: number, floorK: number, sketchK: number) {
    walls.scale.y = Math.max(0.006, rise)
    walls.visible = true
    const fk = Math.max(0, Math.min(1, floorK))
    floorM.opacity = fk
    tileM.opacity = fk
    floors.visible = fk > 0.001
    lineM.opacity = sketchK
    sketch.visible = sketchK > 0.01
    for (const p of pieces) {
      const k = ease((furnK - p.d * 0.9) / 0.32)
      p.o.visible = k > 0.001
      p.o.position.y = (1 - k) * 1.6
      p.o.scale.setScalar(0.92 + 0.08 * k)
    }
  }

  function update(time: number) {
    const tt = ((time % LOOP) + LOOP) % LOOP
    const up = span(tt, 1.1, 3.2) * (1 - span(tt, 10.2, 11.6))
    const furnK = span(tt, 2.9, 5.0) * (1 - span(tt, 9.3, 10.4))
    const floorK = span(tt, 0.9, 2.0) * (1 - span(tt, 11.0, 11.85))
    const sk = 1 - span(tt, 1.2, 2.2) + span(tt, 11.0, 11.9)
    setParts(up, furnK, floorK, Math.min(1, sk))
    const tilt = span(tt, 1.0, 3.6) * (1 - span(tt, 9.8, 11.9))
    aim(cam, target, lerp(25, 20.5, tilt), lerp(88.5, 50, tilt), 180 + 58 * Math.sin((2 * Math.PI * tt) / LOOP))
  }

  // rooms (for labels) and an eye-level walk through the home, as closed curves
  const rooms = [
    { id: 'living', x: 3.6, z: 2.2, m2: 40 },
    { id: 'kitchen', x: 11, z: 2.4, m2: 30 },
    { id: 'master', x: 2.5, z: 7, m2: 20 },
    { id: 'bed', x: 11.7, z: 7.1, m2: 18 },
    { id: 'bath', x: 6.1, z: 7.7, m2: 6 },
    { id: 'bath2', x: 8.3, z: 7.7, m2: 6 },
    { id: 'balcony', x: 4, z: -0.9, m2: 11 },
  ]
  const P = (x: number, z: number, y = 1.6) => new THREE.Vector3(x, y, z)
  const walkPos = new THREE.CatmullRomCurve3([
    P(4, -1.0), P(4, 1.5), P(6.8, 2.6), P(9.6, 4.3), P(8.2, 5.6), P(10.6, 5.6), P(11.8, 6.9), P(10.4, 5.6),
    P(6.0, 5.6), P(3.6, 6.0), P(2.9, 7.4), P(4.4, 5.6), P(6.4, 4.4), P(4.6, 2.0),
  ], true, 'centripetal')
  const walkLook = new THREE.CatmullRomCurve3([
    P(4, 3.5, 1.3), P(1.5, 4, 1.2), P(11.5, 2.2, 1.1), P(12.5, 1.2, 1.1), P(12, 6, 1.3), P(13, 7.6, 1.1), P(12.2, 8.8, 1.1), P(6, 5.6, 1.4),
    P(2, 6.6, 1.2), P(1, 7.2, 1.0), P(5, 5.8, 1.3), P(7.5, 5.3, 1.4), P(4, 2, 1.3), P(4, -1.6, 1.3),
  ], true, 'centripetal')
  drawPaper()
  setPaper(0)
  return { scene, camera: cam, update, LOOP, setParts, setPaper, drawPaper, target, walls, furn, rooms, walkPos, walkLook }
}
