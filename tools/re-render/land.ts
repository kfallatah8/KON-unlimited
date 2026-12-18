// Land sketch (كروكي أرض) → 3D: the deed outline is drawn, then setbacks, then the buildable envelope rises.
import * as THREE from 'three'
import { aim, canvasTex, label, lerp, rng, span, studio } from '../../src/re/studio'

export function land(renderer: THREE.WebGLRenderer) {
  const { scene, sun } = studio(renderer, { size: 60, fog: [140, 320] })
  sun.position.set(-40, 70, 30)
  sun.shadow.normalBias = 0.12
  sun.shadow.bias = -0.001
  const R = rng(3)
  const sand = canvasTex(1024, 1024, (g) => {
    g.fillStyle = '#cdb48c'
    g.fillRect(0, 0, 1024, 1024)
    for (let k = 0; k < 9000; k++) {
      const v = R()
      g.fillStyle = v > 0.5 ? `rgba(240,225,195,${R() * 0.12})` : `rgba(90,70,45,${R() * 0.1})`
      const s = 1 + R() * 3
      g.fillRect(R() * 1024, R() * 1024, s, s)
    }
  }, [8, 8])
  const plotM = new THREE.MeshStandardMaterial({ map: sand, roughness: 1 })
  const sandM = new THREE.MeshStandardMaterial({ map: sand, roughness: 1, color: 0xa89c88 })
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x23292b, roughness: 0.9 })
  const curbM = new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.8 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xd6c08f, emissive: 0x8a6d34, emissiveIntensity: 0.6, roughness: 0.4, metalness: 0.4 })
  const teal = new THREE.MeshStandardMaterial({ color: 0x5fe0cf, emissive: 0x1d8a80, emissiveIntensity: 0.8, roughness: 0.5 })
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0x7fd8cc, roughness: 0.15, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })
  const edgeM = new THREE.LineBasicMaterial({ color: 0xe9f7f4, transparent: true, opacity: 0.85 })

  const flat = (w: number, d: number, m: THREE.Material, x: number, z: number, y = 0) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), m)
    p.position.set(x, y + 0.05, z)
    p.receiveShadow = true
    scene.add(p)
    return p
  }
  // neighbourhood block: plots around ours, streets south and east
  flat(240, 240, sandM, 0, 0, -0.1)
  flat(240, 16, asphalt, 0, 18, 0)
  flat(16, 240, asphalt, 38, 0, 0)
  flat(240, 0.4, curbM, 0, 10.2, 0.05)
  flat(0.4, 240, curbM, 30.2, 0, 0.05)
  const nb: [number, number, number, number][] = []
  for (let i = -3; i <= 0; i++) for (let j = -3; j <= 0; j++) nb.push([i * 30, j * 20, 30, 20])
  const ghostLine = new THREE.LineBasicMaterial({ color: 0xe8dcc0, transparent: true, opacity: 0.35 })
  for (const [x, z, w, d] of nb) {
    if (x === 0 && z === 0) continue
    const pts = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2]].map(([a, b]) => new THREE.Vector3(x + a, 0.12, z + b))
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ghostLine))
    // a few built neighbours
    if ((x + z) % 50 === 0 || (x === -30 && z === -20)) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w - 8, 7 + R() * 4, d - 7), new THREE.MeshStandardMaterial({ color: 0xe9e3d8, roughness: 0.85 }))
      b.position.set(x, b.geometry.parameters.height / 2, z - 0.5)
      b.castShadow = b.receiveShadow = true
      scene.add(b)
    }
  }
  const plot = flat(30, 20, plotM, 0, 0, -0.04)

  // outline: four ribbons drawn in order
  const edges: { m: THREE.Mesh; len: number; ax: 'x' | 'z'; a: number; b: number; dir: number }[] = []
  const rib = (x0: number, z0: number, x1: number, z1: number, m: THREE.Material, w = 0.35, y = 0.14) => {
    const horiz = z0 === z1
    const len = horiz ? Math.abs(x1 - x0) : Math.abs(z1 - z0)
    const g = new THREE.BoxGeometry(horiz ? 1 : w, 0.08, horiz ? w : 1)
    g.translate(horiz ? 0.5 : 0, 0, horiz ? 0 : 0.5)
    const mesh = new THREE.Mesh(g, m)
    mesh.position.set(x0, y, z0)
    const dir = horiz ? Math.sign(x1 - x0) : Math.sign(z1 - z0)
    if (horiz) mesh.scale.x = dir * len
    else mesh.scale.z = dir * len
    scene.add(mesh)
    return { m: mesh, len, ax: (horiz ? 'x' : 'z') as 'x' | 'z', a: 0, b: 0, dir }
  }
  const C = [[-15, -10], [15, -10], [15, 10], [-15, 10]]
  for (let i = 0; i < 4; i++) {
    const [a, b] = C[i]
    const [c, d] = C[(i + 1) % 4]
    edges.push(rib(a, b, c, d, gold))
  }
  const pins = C.map(([x, z]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 24), gold)
    p.position.set(x, 0.7, z)
    p.castShadow = true
    scene.add(p)
    return p
  })
  // setbacks: 5 m front (street), 3 m elsewhere
  const S = [[-12, -7], [12, -7], [12, 5], [-12, 5]]
  const sb = S.map(([a, b], i) => {
    const [c, d] = S[(i + 1) % 4]
    return rib(a, b, c, d, teal, 0.22, 0.16)
  })
  const L1 = label('30 م', { size: 3.2 })
  L1.position.set(0, 1.5, 13.2)
  const L2 = label('20 م', { size: 3.2 })
  L2.position.set(18.6, 1.5, 0)
  const L3 = label('600 متر مربع', { size: 3.6 })
  L3.position.set(0, 2, 0)
  scene.add(L1, L2, L3)

  // envelope: ground + 3 floors + roof annex within setbacks
  const env = new THREE.Group()
  scene.add(env)
  const fw = 24
  const fd = 12
  const FH = 3.6
  for (let f = 0; f < 4; f++) {
    const w = f === 3 ? fw * 0.5 : fw
    const d = f === 3 ? fd * 0.6 : fd
    const g = new THREE.BoxGeometry(w, FH, d)
    const m = new THREE.Mesh(g, glassM)
    m.position.set(f === 3 ? -6 : 0, FH * f + FH / 2, -1 + (f === 3 ? -2 : 0))
    env.add(m)
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeM)
    e.position.copy(m.position)
    env.add(e)
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, d), new THREE.MeshStandardMaterial({ color: 0xe9f2ef, transparent: true, opacity: 0.55 }))
    slab.position.set(m.position.x, FH * f + 0.09, m.position.z)
    slab.castShadow = true
    env.add(slab)
  }
  const floorsN = env.children.length / 3

  const cam = new THREE.PerspectiveCamera(30, 16 / 9, 1, 900)
  const target = new THREE.Vector3(0, 2, 0)
  const LOOP = 10

  function update(time: number) {
    const t = ((time % LOOP) + LOOP) % LOOP
    // outline drawing: edge i draws in [0.3 + i*.35, +.4], erases at the end
    const draw = (i: number) => span(t, 0.3 + i * 0.32, 0.72 + i * 0.32) * (1 - span(t, 9.0 + i * 0.12, 9.5 + i * 0.12))
    edges.forEach((e, i) => {
      const k = Math.max(0.0001, draw(i))
      if (e.ax === 'x') e.m.scale.x = e.dir * e.len * k
      else e.m.scale.z = e.dir * e.len * k
      e.m.visible = k > 0.001
    })
    const pinK = span(t, 0.2, 0.6) * (1 - span(t, 9.4, 9.8))
    pins.forEach((p) => { p.scale.set(1, Math.max(0.001, pinK), 1); p.position.y = 0.7 * pinK; p.visible = pinK > 0.01 })
    const lab = span(t, 1.4, 2.0) * (1 - span(t, 8.8, 9.3))
    for (const l of [L1, L2]) (l.material as THREE.SpriteMaterial).opacity = lab
    ;(L3.material as THREE.SpriteMaterial).opacity = span(t, 1.8, 2.3) * (1 - span(t, 3.4, 3.9))
    const sbk = span(t, 3.0, 3.8) * (1 - span(t, 8.4, 8.9))
    sb.forEach((e) => {
      const k = Math.max(0.0001, sbk)
      if (e.ax === 'x') e.m.scale.x = e.dir * e.len * k
      else e.m.scale.z = e.dir * e.len * k
      e.m.visible = sbk > 0.001
    })
    for (let f = 0; f < floorsN; f++) {
      const k = span(t, 3.6 + f * 0.45, 4.3 + f * 0.45) * (1 - span(t, 7.6 + (3 - f) * 0.2, 8.2 + (3 - f) * 0.2))
      for (let j = 0; j < 3; j++) {
        const o = env.children[f * 3 + j]
        o.visible = k > 0.002
        o.scale.y = Math.max(0.001, k)
        const base = FH * f
        o.position.y = j === 2 ? base + FH * k + 0.09 : base + (FH / 2) * k
        if (j === 2) o.scale.y = 1
      }
    }
    plot.visible = true
    const tilt = span(t, 1.8, 3.6) * (1 - span(t, 8.0, 9.9))
    const swing = Math.sin((Math.PI * t) / LOOP) ** 2
    aim(cam, target, lerp(118, 82, tilt), lerp(88.5, 36, tilt), -8 + 58 * swing)
  }
  return { scene, camera: cam, update, LOOP }
}
