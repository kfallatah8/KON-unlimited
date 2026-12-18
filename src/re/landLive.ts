// Live land configurator: a plot on its street, its setbacks and the building that fits inside them.
// Every value is a target; the scene eases toward it each frame so sliders feel like moulding clay.
import * as THREE from 'three'
import { canvasTex, rng, studio } from './studio'

export type LandParams = { w: number; d: number; floors: number; front: number; side: number }
export const FLOOR_H = 3.4 // floor to floor, metres

export function fit(p: LandParams) {
  const fw = Math.max(0, p.w - 2 * p.side)
  const fd = Math.max(0, p.d - p.front - p.side)
  const area = p.w * p.d
  const foot = fw * fd
  return { fw, fd, area, foot, gfa: foot * p.floors, cover: area ? foot / area : 0, height: p.floors * FLOOR_H }
}

const MAXF = 8

export function landLive(renderer: THREE.WebGLRenderer) {
  const { scene, sun } = studio(renderer, { size: 70, fog: [160, 380] })
  sun.position.set(-45, 80, 40)
  sun.shadow.normalBias = 0.12
  sun.shadow.bias = -0.001
  const R = rng(7)
  const sandTex = canvasTex(512, 512, (g) => {
    g.fillStyle = '#cdb48c'
    g.fillRect(0, 0, 512, 512)
    for (let k = 0; k < 4000; k++) {
      g.fillStyle = R() > 0.5 ? `rgba(240,225,195,${R() * 0.12})` : `rgba(90,70,45,${R() * 0.1})`
      const s = 1 + R() * 2.5
      g.fillRect(R() * 512, R() * 512, s, s)
    }
  }, [6, 6])
  const sandM = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1, color: 0x7d7262 })
  const plotM = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 })
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x23292b, roughness: 0.9 })
  const curbM = new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.8 })
  const laneM = new THREE.MeshBasicMaterial({ color: 0xd9d3c4 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xd6c08f, emissive: 0x8a6d34, emissiveIntensity: 0.6, roughness: 0.4, metalness: 0.4 })
  const tealLine = new THREE.MeshStandardMaterial({ color: 0x5fe0cf, emissive: 0x1d8a80, emissiveIntensity: 0.9, roughness: 0.5 })
  const tealFill = new THREE.MeshBasicMaterial({ color: 0x3fbfb0, transparent: true, opacity: 0.22, depthWrite: false })
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0x9fe3da, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.32, envMapIntensity: 1.4, side: THREE.DoubleSide, depthWrite: false })
  const slabM = new THREE.MeshStandardMaterial({ color: 0xece6da, roughness: 0.7 })
  const edgeM = new THREE.LineBasicMaterial({ color: 0xe9f7f4, transparent: true, opacity: 0.8 })
  const nbM = new THREE.MeshStandardMaterial({ color: 0xcfc8ba, roughness: 0.9 })
  const unit = new THREE.BoxGeometry(1, 1, 1)
  unit.translate(0, 0.5, 0) // grows upward from y=0
  const unitEdges = new THREE.EdgesGeometry(unit)

  const box = (m: THREE.Material, shadow = true) => {
    const b = new THREE.Mesh(unit, m)
    b.castShadow = shadow
    b.receiveShadow = true
    scene.add(b)
    return b
  }
  const place = (b: THREE.Object3D, x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    b.position.set(x, y, z)
    b.scale.set(Math.max(1e-3, sx), Math.max(1e-3, sy), Math.max(1e-3, sz))
  }

  // neighbourhood: sand, a street along the frontage (+z), a side street, a few built neighbours
  const ground = box(sandM, false)
  place(ground, 0, -0.2, 0, 220, 0.1, 220)
  const street = box(asphalt, false)
  const curb = box(curbM, false)
  const lanes: THREE.Mesh[] = []
  for (let i = 0; i < 14; i++) lanes.push(box(laneM, false))
  const plot = box(plotM, false)
  const edges = [0, 1, 2, 3].map(() => box(gold, false))
  const setb = [0, 1, 2, 3].map(() => { const b = box(tealFill, false); b.renderOrder = 2; return b })
  const footEdge = [0, 1, 2, 3].map(() => box(tealLine, false))
  const nbs = [0, 1, 2].map(() => box(nbM))
  const palms: THREE.Group[] = []
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x7a6248, roughness: 0.9 })
  const leafM = new THREE.MeshStandardMaterial({ color: 0x3f6e48, roughness: 0.8, side: THREE.DoubleSide })
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group()
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 6, 7), trunkM)
    tr.position.y = 3
    tr.castShadow = true
    g.add(tr)
    for (let k = 0; k < 7; k++) {
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 3.2), leafM)
      leaf.position.set(0, 6, 0)
      leaf.rotation.set(-1.0, (k / 7) * Math.PI * 2, 0, 'YXZ')
      leaf.geometry.translate(0, 1.5, 0)
      leaf.castShadow = true
      g.add(leaf)
    }
    scene.add(g)
    palms.push(g)
  }

  // the building: one glass volume and one slab per floor, with crisp edges
  const floors = Array.from({ length: MAXF }, () => {
    const glass = new THREE.Mesh(unit, glassM)
    glass.renderOrder = 3
    const slab = box(slabM)
    const line = new THREE.LineSegments(unitEdges, edgeM)
    scene.add(glass, line)
    return { glass, slab, line }
  })

  const cur: LandParams = { w: 20, d: 30, floors: 2, front: 4, side: 2 }
  const target = new THREE.Vector3()

  function layout(p: LandParams) {
    const { w, d } = p
    const hw = w / 2
    const hd = d / 2
    place(plot, 0, -0.1, 0, w, 0.14, d)
    // gold deed outline
    const t = 0.3
    place(edges[0], 0, 0.04, -hd, w + t, 0.08, t)
    place(edges[1], 0, 0.04, hd, w + t, 0.08, t)
    place(edges[2], -hw, 0.04, 0, t, 0.08, d)
    place(edges[3], hw, 0.04, 0, t, 0.08, d)
    // street on the frontage
    place(street, 0, -0.12, hd + 9.5, 220, 0.1, 16)
    place(curb, 0, -0.1, hd + 1.3, 220, 0.16, 0.4)
    lanes.forEach((l, i) => place(l, -130 + i * 20, -0.06, hd + 9.5, 7, 0.02, 0.25))
    // setback strips: front (street side), back, two sides
    const fr = p.front
    const sd = p.side
    const y = 0.05
    place(setb[0], 0, y, hd - fr / 2, w, 0.02, fr)
    place(setb[1], 0, y, -hd + sd / 2, w, 0.02, sd)
    place(setb[2], -hw + sd / 2, y, (sd - fr) / 2, sd, 0.02, Math.max(0, d - fr - sd))
    place(setb[3], hw - sd / 2, y, (sd - fr) / 2, sd, 0.02, Math.max(0, d - fr - sd))
    // footprint outline and floors
    const f = fit(p)
    const cz = (sd - fr) / 2
    const lt = 0.16
    place(footEdge[0], 0, 0.06, cz - f.fd / 2, f.fw, 0.05, lt)
    place(footEdge[1], 0, 0.06, cz + f.fd / 2, f.fw, 0.05, lt)
    place(footEdge[2], -f.fw / 2, 0.06, cz, lt, 0.05, f.fd)
    place(footEdge[3], f.fw / 2, 0.06, cz, lt, 0.05, f.fd)
    floors.forEach((fl, i) => {
      const k = Math.min(1, Math.max(0, p.floors - i))
      const on = k > 0.001 && f.fw > 0.2 && f.fd > 0.2
      fl.glass.visible = fl.slab.visible = fl.line.visible = on
      if (!on) return
      const y0 = i * FLOOR_H
      const h = (FLOOR_H - 0.3) * k
      place(fl.slab, 0, y0, cz, f.fw + 0.3, 0.3 * Math.min(1, k * 3), f.fd + 0.3)
      place(fl.glass, 0, y0 + 0.3, cz, f.fw - 0.1, h, f.fd - 0.1)
      place(fl.line, 0, y0 + 0.3, cz, f.fw - 0.1, h, f.fd - 0.1)
    })
    // neighbours sit on the plots beside and behind
    place(nbs[0], -w - 1, 0, -1, w * 0.6, 6.6, d * 0.55)
    place(nbs[1], w + 1, 0, -1.5, w * 0.58, 7.4, d * 0.5)
    place(nbs[2], 0, 0, -d - 1, w * 0.62, 6.2, d * 0.52)
    palms.forEach((g, i) => g.position.set(-hw + (i + 0.5) * (w / 4), 0, hd + 2.6))
    target.set(0, Math.min(p.floors * FLOOR_H, 18) * 0.45, cz * 0.6)
  }

  // ease every value toward its target; returns true while anything is still moving
  function step(want: LandParams, dt: number) {
    const k = 1 - Math.exp(-dt * 6)
    let moving = false
    for (const key of Object.keys(cur) as (keyof LandParams)[]) {
      const diff = want[key] - cur[key]
      if (Math.abs(diff) > 1e-3) { cur[key] += diff * k; moving = true } else cur[key] = want[key]
    }
    layout(cur)
    return moving
  }

  layout(cur)
  return { scene, step, target, cur }
}
