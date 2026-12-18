// The interactive plots map (أطلس كُن) as a god's-eye maquette: the whole subdivision, plot by plot,
// coloured by status, one plot lifting with its pin.
import * as THREE from 'three'
import { aim, label, lerp, rng, studio } from '../../src/re/studio'

type F = { geometry: { coordinates: number[][][] }; properties: Record<string, any> }

export function plotsMap(renderer: THREE.WebGLRenderer, plan: any) {
  const lon0 = 39.199
  const lat0 = 21.9418
  const kx = Math.cos((lat0 * Math.PI) / 180) * 111320
  const kz = 110540
  const P = (c: number[]) => new THREE.Vector2((c[0] - lon0) * kx, -(c[1] - lat0) * kz)
  const { scene, sun } = studio(renderer, { size: 460, fog: [900, 1900] })
  sun.position.set(-260, 420, 200)
  sun.shadow.mapSize.set(4096, 4096)
  sun.shadow.normalBias = 0.6
  sun.shadow.bias = -0.0008

  const shape = (f: F) => {
    const pts = f.geometry.coordinates[0].slice(0, -1).map(P)
    return new THREE.Shape(pts)
  }
  const extrude = (f: F, h: number, m: THREE.Material, inset = 0) => {
    let sh = shape(f)
    if (inset) {
      const pts = sh.getPoints()
      const c = pts.reduce((a, p) => a.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length)
      sh = new THREE.Shape(pts.map((p) => p.clone().sub(c).multiplyScalar(inset).add(c)))
    }
    const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false })
    g.rotateX(Math.PI / 2)
    g.translate(0, h, 0)
    const mesh = new THREE.Mesh(g, m)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  const M = {
    base: new THREE.MeshStandardMaterial({ color: 0xb59f7c, roughness: 1 }),
    street: new THREE.MeshStandardMaterial({ color: 0x1d2527, roughness: 0.9 }),
    available: new THREE.MeshStandardMaterial({ color: 0x2a8f86, roughness: 0.8 }),
    reserved: new THREE.MeshStandardMaterial({ color: 0xd6c08f, roughness: 0.6, metalness: 0.2 }),
    sold: new THREE.MeshStandardMaterial({ color: 0x6f7c7d, roughness: 0.9 }),
    villa: new THREE.MeshStandardMaterial({ color: 0xf0ebe2, roughness: 0.8 }),
    park: new THREE.MeshStandardMaterial({ color: 0x3e6b48, roughness: 1 }),
    mosque: new THREE.MeshStandardMaterial({ color: 0xf5f1ea, roughness: 0.6 }),
    school: new THREE.MeshStandardMaterial({ color: 0xd9d2c4, roughness: 0.8 }),
    hi: new THREE.MeshStandardMaterial({ color: 0xf6e3a8, emissive: 0xd6a94f, emissiveIntensity: 0.9, roughness: 0.4 }),
  }
  for (const f of plan.boundary.features) extrude(f, 0.6, M.base)
  for (const f of plan.streets.features) extrude(f, 0.75, M.street)
  const R = rng(11)
  let hiPlot: THREE.Mesh | null = null
  let hiCenter = new THREE.Vector3()
  const inGov = (f: F) => {
    const pts = f.geometry.coordinates[0].slice(0, -1).map(P)
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length
    const cz = pts.reduce((a, p) => a + p.y, 0) / pts.length
    return cx > -312 && cx < -208 && cz > 157 && cz < 201
  }
  for (const f of plan.fc.features as F[]) {
    if (inGov(f)) continue
    const st = f.properties.status as 'available' | 'reserved' | 'sold'
    const m = extrude(f, 1.4, M[st] ?? M.available, 0.9)
    if (st === 'sold') {
      const h = 6 + R() * 4
      extrude(f, h, M.villa, 0.55)
    }
    if (!hiPlot && f.properties.id === '214') {
      hiPlot = m
      const pts = f.geometry.coordinates[0].slice(0, -1).map(P)
      const c = pts.reduce((a, p) => a.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length)
      hiCenter = new THREE.Vector3(c.x, 0, c.y)
    }
  }
  for (const f of plan.services.features as F[]) {
    const ty = f.properties.type
    if (ty === 'park') {
      extrude(f, 1.0, M.park, 0.96)
      const pts = f.geometry.coordinates[0].slice(0, -1).map(P)
      const xs = pts.map((p) => p.x), zs = pts.map((p) => p.y)
      for (let i = 0; i < 26; i++) {
        const x = Math.min(...xs) + 6 + R() * (Math.max(...xs) - Math.min(...xs) - 12)
        const z = Math.min(...zs) + 6 + R() * (Math.max(...zs) - Math.min(...zs) - 12)
        const tr = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4 + R() * 1.6, 1), M.park)
        tr.position.set(x, 4 + R(), z)
        tr.castShadow = true
        scene.add(tr)
      }
    } else if (ty === 'mosque') {
      extrude(f, 1.2, M.mosque, 0.95)
      const m = extrude(f, 8, M.mosque, 0.55)
      const pts = f.geometry.coordinates[0].slice(0, -1).map(P)
      const c = pts.reduce((a, p) => a.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length)
      const dome = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.reserved)
      dome.position.set(c.x, 8, c.y)
      dome.castShadow = true
      scene.add(dome)
      const mn = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 26, 16), M.mosque)
      mn.position.set(c.x + 16, 13, c.y - 10)
      mn.castShadow = true
      scene.add(mn)
      void m
    } else {
      extrude(f, 1.2, M.school, 0.97)
    }
  }
  // ---------- landmarks
  const mk = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o
  }
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, z: number, y0 = 0) => mk(new THREE.BoxGeometry(w, h, d), m, x, y0 + h / 2, z)
  const glass = new THREE.MeshStandardMaterial({ color: 0x6fc9c0, roughness: 0.15, metalness: 0.5, emissive: 0x0f3a37, emissiveIntensity: 0.6 })
  const white = new THREE.MeshStandardMaterial({ color: 0xf2eee6, roughness: 0.7 })
  const sand = new THREE.MeshStandardMaterial({ color: 0xcdb58e, roughness: 1 })
  const turf = new THREE.MeshStandardMaterial({ color: 0x3f8a4a, roughness: 0.95 })
  const line = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 })
  const water = new THREE.MeshStandardMaterial({ color: 0x8fe3f0, roughness: 0.05, metalness: 0.2, emissive: 0x2a8fa0, emissiveIntensity: 0.55 })
  const asph = new THREE.MeshStandardMaterial({ color: 0x2a3133, roughness: 0.9 })
  const grey = new THREE.MeshStandardMaterial({ color: 0x9aa3a3, roughness: 0.6, metalness: 0.3 })
  const amber = new THREE.MeshStandardMaterial({ color: 0xf2c14e, emissive: 0xb07a10, emissiveIntensity: 0.8 })
  const palm = (x: number, z: number, h = 9) => {
    mk(new THREE.CylinderGeometry(0.35, 0.5, h, 8), new THREE.MeshStandardMaterial({ color: 0x7a5a3a }), x, h / 2, z)
    for (let i = 0; i < 6; i++) {
      const lf = mk(new THREE.ConeGeometry(0.9, 5.5, 5), M.park, x, h, z)
      lf.rotation.set(Math.PI / 2.4, (i / 6) * Math.PI * 2, 0, 'YXZ')
    }
  }
  // desert pad south of the main road for the mall and the club
  box(700, 0.5, 110, sand, 0, 292)
  // mall: long low block, glass front, skylights, parking with bays
  box(190, 15, 62, white, -160, 300, 0.5)
  box(186, 9, 1.2, glass, -160, 268.6, 2)
  for (let i = 0; i < 5; i++) box(22, 2.2, 30, glass, -230 + i * 35, 300, 15.5)
  box(190, 0.3, 30, asph, -160, 254, 0.5)
  for (let i = 0; i < 30; i++) box(0.4, 0.32, 9, line, -250 + i * 6.2, 250, 0.52)
  for (let i = 0; i < 12; i++) palm(-252 + i * 17, 243.5, 8)
  // sports club: pitch with lines, running track, clubhouse, pool
  box(110, 0.4, 66, new THREE.MeshStandardMaterial({ color: 0xb4553f, roughness: 0.9 }), 120, 300, 0.5)
  box(96, 0.45, 54, turf, 120, 300, 0.5)
  box(0.6, 0.48, 54, line, 120, 300, 0.5)
  box(96, 0.48, 0.6, line, 120, 273.3, 0.5); box(96, 0.48, 0.6, line, 120, 326.7, 0.5)
  box(0.6, 0.48, 54, line, 72.3, 300, 0.5); box(0.6, 0.48, 54, line, 167.7, 300, 0.5)
  mk(new THREE.TorusGeometry(8, 0.3, 6, 40), line, 120, 0.98, 300).rotation.x = Math.PI / 2
  box(60, 10, 30, white, 225, 290, 0.5)
  box(56, 4, 1, glass, 225, 274.5, 3)
  box(40, 0.6, 18, water, 225, 318, 0.5)
  // fountain in the central park: round basin, water, jets that rise and fall
  const fc = new THREE.Vector3(55, 0, -40)
  mk(new THREE.CylinderGeometry(13, 13.6, 1.6, 48), white, fc.x, 1.8, fc.z)
  mk(new THREE.CylinderGeometry(12, 12, 0.3, 48), water, fc.x, 2.62, fc.z)
  mk(new THREE.CylinderGeometry(3, 3.4, 2.4, 24), white, fc.x, 3.2, fc.z)
  const jets: THREE.Mesh[] = []
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI * 2
    const r = i === 8 ? 0 : 7.5
    const j = mk(new THREE.CylinderGeometry(i === 8 ? 0.7 : 0.35, i === 8 ? 1 : 0.5, 1, 12), new THREE.MeshStandardMaterial({ color: 0xdff8ff, transparent: true, opacity: 0.75, emissive: 0x6fd0e0, emissiveIntensity: 0.7 }), fc.x + r * Math.cos(a), 3, fc.z + r * Math.sin(a))
    jets.push(j)
  }
  // international school (replaces the generic school block): L-shaped buildings + field
  box(110, 13, 22, white, 180, -205, 1.2)
  box(22, 13, 40, white, 137, -185, 1.2)
  box(106, 2, 1, glass, 180, -193.4, 7)
  box(70, 0.45, 34, turf, 282, -188, 1.2)
  mk(new THREE.CylinderGeometry(0.25, 0.25, 16, 8), grey, 230, 9.2, -205)
  box(5, 3, 0.2, new THREE.MeshStandardMaterial({ color: 0x1f6b47 }), 232.6, -205, 14.5)
  // government schools: two blocks and a shaded courtyard on the freed site
  box(100, 0.8, 38, M.base, -260, 179, 0)
  box(40, 11, 30, new THREE.MeshStandardMaterial({ color: 0xe8e0cf, roughness: 0.8 }), -290, 179, 0.8)
  box(40, 11, 30, new THREE.MeshStandardMaterial({ color: 0xe8e0cf, roughness: 0.8 }), -228, 179, 0.8)
  box(18, 6, 26, new THREE.MeshStandardMaterial({ color: 0xd8cdb6, roughness: 0.8 }), -259, 179, 0.8)
  // electricity: a small substation with a fence, plus meter cabinets at every block end
  const sub = new THREE.Vector3(-372, 0, -100)
  box(46, 0.5, 40, sand, sub.x, sub.z)
  box(26, 0.4, 20, asph, sub.x, sub.z, 0.6)
  box(10, 6, 7, grey, sub.x - 5, sub.z, 1)
  box(6, 4.5, 4, grey, sub.x + 6, sub.z - 4, 1)
  box(6, 4.5, 4, grey, sub.x + 6, sub.z + 4, 1)
  box(1.6, 1.6, 0.2, amber, sub.x - 5, sub.z - 3.62, 3.6)
  for (const [x0, x1] of [[-310, -130], [-95, 105], [125, 325]]) for (const z of [-188, -114, -39, 40, 115]) {
    box(2.2, 2, 1.2, grey, x0 + 3, z - 3, 1.4); box(2.2, 2, 1.2, grey, x1 - 3, z - 3, 1.4)
  }
  // palms along the main road
  for (let i = 0; i < 26; i++) palm(-325 + i * 26, 219, 9)

  // pin over the highlighted plot
  const pin = new THREE.Group()
  const head = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 20), M.hi)
  head.position.y = 46
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.1, 42, 12), M.hi)
  stem.position.y = 21
  pin.add(head, stem)
  pin.position.copy(hiCenter)
  scene.add(pin)

  // ---------- labels and the tour
  type Stop = { name: string; at: THREE.Vector3; r: number; el: number; az: number; ly: number }
  const V = (x: number, z: number) => new THREE.Vector3(x, 0, z)
  const stops: Stop[] = [
    { name: '', at: V(0, 20), r: 820, el: 42, az: -25, ly: 0 },
    { name: 'قطعة 214 · متاحة', at: hiCenter.clone(), r: 210, el: 44, az: 10, ly: 50 },
    { name: 'جامع الحي', at: V(-45, -40), r: 190, el: 40, az: 40, ly: 42 },
    { name: 'حديقة ونافورة', at: fc.clone(), r: 170, el: 36, az: 75, ly: 26 },
    { name: 'مدرسة عالمية', at: V(210, -192), r: 250, el: 36, az: 120, ly: 34 },
    { name: 'مجمع تجاري', at: V(-160, 290), r: 250, el: 36, az: 190, ly: 34 },
    { name: 'نادي رياضي', at: V(160, 300), r: 230, el: 40, az: 215, ly: 26 },
    { name: 'مدارس حكومية', at: V(-260, 179), r: 180, el: 42, az: 255, ly: 24 },
    { name: 'عدادات الكهرباء', at: sub.clone(), r: 165, el: 40, az: 295, ly: 15 },
    { name: 'حديقة الحي', at: V(-160, -114), r: 200, el: 38, az: 320, ly: 22 },
  ]
  const tags = stops.map((st) => {
    if (!st.name) return null
    const l = label(st.name, { size: 12 })
    l.position.set(st.at.x, st.ly, st.at.z)
    scene.add(l)
    return l
  })
  const cam = new THREE.PerspectiveCamera(32, 16 / 9, 5, 5000)
  const HOLD = 1.9
  const MOVE = 1.2
  const SEG = HOLD + MOVE
  const LOOP = SEG * stops.length
  const tgt = new THREE.Vector3()
  const ease3 = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
  function update(time: number) {
    const t = ((time % LOOP) + LOOP) % LOOP
    const i = Math.floor(t / SEG)
    const a = stops[i]
    const b = stops[(i + 1) % stops.length]
    const local = t - i * SEG
    const k = local < HOLD ? 0 : ease3((local - HOLD) / MOVE)
    // through-the-sky arc: the camera rises a little between stops
    const lift = Math.sin(Math.PI * k)
    tgt.lerpVectors(a.at, b.at, k)
    let azB = b.az
    if (i === stops.length - 1) azB += 360
    const drift = (local < HOLD ? local / HOLD : 1) * 4
    aim(cam, tgt, lerp(a.r, b.r, k) * (1 + 0.55 * lift), lerp(a.el, b.el, k) + 8 * lift, lerp(a.az + drift, azB, k))
    tags.forEach((l, j) => {
      if (!l) return
      const on = j === i ? 1 - k : j === (i + 1) % stops.length ? k : 0
      const all = i === 0 ? 1 - k : 0
      ;(l.material as THREE.SpriteMaterial).opacity = Math.max(on, 0.0 + 0.85 * all * 0)
      l.visible = on > 0.02
    })
    const pulse = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 2)
    if (hiPlot) hiPlot.position.y = 2.5 * pulse
    pin.position.y = 2.5 * pulse
    jets.forEach((j, n) => {
      const h = (n === 8 ? 12 : 6) * (0.75 + 0.25 * Math.sin(t * 3 + n))
      j.scale.y = h
      j.position.y = 3 + h / 2
    })
  }
  return { scene, camera: cam, update, LOOP }
}
