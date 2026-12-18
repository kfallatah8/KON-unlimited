import * as THREE from 'three'
import { apartment } from '../../src/re/apartment'
import { land } from './land'
import { plotsMap } from './map'
import plan from './plan.json'

await Promise.all([document.fonts.load('500 64px "IBM Plex Sans Arabic"', 'قطعة 30 م'), document.fonts.load('500 64px "IBM Plex Sans Arabic"', '30')])
const q = new URLSearchParams(location.search)
const W = +(q.get('w') ?? 1280)
const H = +(q.get('h') ?? 720)
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1)
renderer.setSize(W, H)
document.body.appendChild(renderer.domElement)
const s = q.get('s') ?? 'apt'
const stage = s === 'land' ? land(renderer) : s === 'map' ? plotsMap(renderer, plan) : apartment(renderer)
stage.camera.aspect = W / H
stage.camera.updateProjectionMatrix()
;(window as any).renderAt = (t: number) => {
  stage.update(t)
  renderer.render(stage.scene, stage.camera)
  return true
}
;(window as any).LOOP = stage.LOOP
;(window as any).ready = true
