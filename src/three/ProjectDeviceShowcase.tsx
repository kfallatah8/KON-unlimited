// Case-study stages: a premium phone (Aura) and an architectural massing model
// (real-estate tours). Same materials and lighting as the main system.
// Mounted only while near the viewport; R3F disposes everything on unmount.
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { SceneLighting } from './SceneLighting'
import { materials, palette } from './materials'

export interface ShowcaseState {
  /** 0..1 scroll progress through the case study */
  progress: number
  /** active screen (phone) */
  screen: number
  /** 0..1 dolly into the property (tour transition) */
  enter: number
}

// ---------- placeholder screens (replaced by real Aura screenshots when supplied) ----------
function placeholderScreen(n: number) {
  const c = document.createElement('canvas')
  c.width = 540
  c.height = 1170
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, c.height)
  grad.addColorStop(0, '#0a3439')
  grad.addColorStop(1, '#052327')
  g.fillStyle = grad
  g.fillRect(0, 0, c.width, c.height)
  g.strokeStyle = 'rgba(95,212,204,0.55)'
  g.setLineDash([14, 10])
  g.lineWidth = 3
  g.strokeRect(36, 140, c.width - 72, c.height - 260)
  g.setLineDash([])
  g.fillStyle = 'rgba(154,163,167,0.16)'
  const rows = [3, 4, 2][n % 3]
  for (let i = 0; i < rows; i++) {
    const y = 300 + i * 170
    g.beginPath()
    g.roundRect(80, y, c.width - 160, 120, 22)
    g.fill()
  }
  g.fillStyle = '#86ecdf'
  g.font = '600 34px "IBM Plex Mono", monospace'
  g.textAlign = 'center'
  g.fillText('AURA', c.width / 2, 230)
  g.fillStyle = 'rgba(217,222,223,0.7)'
  g.font = '26px "IBM Plex Mono", monospace'
  g.fillText(`SCREEN ${n + 1} · PLACEHOLDER`, c.width / 2, c.height - 160)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function useScreens(urls: string[] | undefined, count: number) {
  const textures = useMemo(() => {
    if (urls?.length) {
      const loader = new THREE.TextureLoader()
      return urls.map((u) => {
        const t = loader.load(u)
        t.colorSpace = THREE.SRGBColorSpace
        return t
      })
    }
    return Array.from({ length: count }, (_, i) => placeholderScreen(i))
  }, [urls, count])
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])
  return textures
}

function Phone({ state, screens, motion }: { state: React.RefObject<ShowcaseState>; screens?: string[]; motion: boolean }) {
  const mats = materials()
  const group = useRef<THREE.Group>(null)
  const textures = useScreens(screens, 3)
  const screenA = useRef<THREE.MeshBasicMaterial>(null)
  const screenB = useRef<THREE.MeshBasicMaterial>(null)
  const shown = useRef({ current: 0, fade: 1 })

  useFrame((s, dt) => {
    const st = state.current
    if (!group.current || !st) return
    const p = st.progress
    const k = motion ? 1 - Math.exp(-dt * 4) : 1
    const targetY = -0.55 + p * 1.1 + (motion ? s.pointer.x * 0.25 : 0)
    const targetX = 0.12 - (motion ? s.pointer.y * 0.12 : 0)
    group.current.rotation.y += (targetY - group.current.rotation.y) * k
    group.current.rotation.x += (targetX - group.current.rotation.x) * k
    if (motion) group.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.03

    // cross-fade: bottom plane keeps the previous screen, top plane fades in the new one
    const sh = shown.current
    if (st.screen !== sh.current && screenA.current && screenB.current) {
      screenB.current.map = screenA.current.map
      screenB.current.needsUpdate = true
      screenA.current.map = textures[st.screen % textures.length]
      screenA.current.needsUpdate = true
      sh.current = st.screen
      sh.fade = motion ? 0 : 1
    }
    sh.fade = Math.min(1, sh.fade + dt * 2.5)
    if (screenA.current) screenA.current.opacity = sh.fade
  })

  return (
    <group ref={group}>
      <RoundedBox args={[0.78, 1.6, 0.085]} radius={0.11} smoothness={6} material={mats.titanium} />
      <RoundedBox args={[0.745, 1.565, 0.09]} radius={0.095} smoothness={6}>
        <meshPhysicalMaterial color="#050708" roughness={0.05} metalness={0.1} clearcoat={1} />
      </RoundedBox>
      <mesh position={[0, 0, 0.0462]}>
        <planeGeometry args={[0.69, 1.5]} />
        <meshBasicMaterial ref={screenB} map={textures[0]} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.0466]}>
        <planeGeometry args={[0.69, 1.5]} />
        <meshBasicMaterial ref={screenA} map={textures[0]} transparent toneMapped={false} />
      </mesh>
      {/* dynamic island */}
      <mesh position={[0, 0.68, 0.047]}>
        <planeGeometry args={[0.15, 0.038]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      {/* camera plateau */}
      <RoundedBox args={[0.3, 0.3, 0.03]} radius={0.06} position={[0.18, 0.56, -0.055]} material={mats.titanium} />
      <mesh position={[0.24, 0.62, -0.072]} rotation={[Math.PI / 2, 0, 0]} material={mats.glass}>
        <cylinderGeometry args={[0.052, 0.052, 0.02, 32]} />
      </mesh>
      <mesh position={[0.12, 0.5, -0.072]} rotation={[Math.PI / 2, 0, 0]} material={mats.glass}>
        <cylinderGeometry args={[0.052, 0.052, 0.02, 32]} />
      </mesh>
      {/* side buttons */}
      <mesh position={[0.395, 0.3, 0]} material={mats.titanium}>
        <boxGeometry args={[0.012, 0.18, 0.03]} />
      </mesh>
      <mesh position={[-0.395, 0.38, 0]} material={mats.titanium}>
        <boxGeometry args={[0.012, 0.1, 0.03]} />
      </mesh>
    </group>
  )
}

function Property({ state, motion }: { state: React.RefObject<ShowcaseState>; motion: boolean }) {
  const mats = materials()
  const group = useRef<THREE.Group>(null)
  const floors = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        y: 0.12 + i * 0.26,
        w: i < 2 ? 2.4 : i < 6 ? 1.9 : 1.5,
        d: i < 2 ? 1.6 : i < 6 ? 1.3 : 1.1,
        x: i >= 6 ? -0.2 : 0,
      })),
    [],
  )
  useFrame((s, dt) => {
    const st = state.current
    if (!group.current || !st) return
    const k = motion ? 1 - Math.exp(-dt * 3) : 1
    const targetRot = -0.8 + st.progress * 1.2 + (motion ? s.pointer.x * 0.15 : 0)
    group.current.rotation.y += (targetRot * (1 - st.enter) - group.current.rotation.y) * k
    // dolly toward the entrance when the tour opens
    const camZ = 7.2 - st.enter * 4.6
    const camY = 2.4 - st.enter * 1.9
    s.camera.position.z += (camZ - s.camera.position.z) * k
    s.camera.position.y += (camY - s.camera.position.y) * k
    s.camera.lookAt(0, 1.0 - st.enter * 0.6, 0)
  })
  return (
    <group ref={group} position={[0, -0.6, 0]}>
      <mesh position={[0, -0.04, 0]} material={mats.darkMetal}>
        <boxGeometry args={[3.6, 0.08, 2.6]} />
      </mesh>
      {floors.map((f, i) => (
        <group key={i} position={[f.x, f.y, 0]}>
          <mesh material={mats.titanium}>
            <boxGeometry args={[f.w, 0.035, f.d]} />
          </mesh>
          <mesh position={[0, 0.12, 0]} material={mats.glass}>
            <boxGeometry args={[f.w - 0.12, 0.2, f.d - 0.12]} />
          </mesh>
          {i % 3 === 1 && (
            <mesh position={[0, 0.12, f.d / 2 - 0.05]}>
              <boxGeometry args={[f.w - 0.3, 0.008, 0.008]} />
              <meshBasicMaterial color={palette.tealBright} toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
      {/* vertical fins */}
      {[-0.7, -0.23, 0.23, 0.7].map((x) => (
        <mesh key={x} position={[x, 1.2, 0.66]} material={mats.titanium}>
          <boxGeometry args={[0.025, 2.4, 0.025]} />
        </mesh>
      ))}
    </group>
  )
}

interface ShowcaseProps {
  variant: 'phone' | 'property'
  state: React.RefObject<ShowcaseState>
  screens?: string[]
  motion: boolean
  quality: 'high' | 'low'
}

export default function ProjectDeviceShowcase({ variant, state, screens, motion, quality }: ShowcaseProps) {
  return (
    <Canvas
      dpr={quality === 'high' ? [1, 1.75] : 1}
      camera={variant === 'phone' ? { position: [0, 0, 3.4], fov: 30 } : { position: [0, 2.4, 7.2], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
    >
      <SceneLighting quality={quality} />
      {variant === 'phone' ? <Phone state={state} screens={screens} motion={motion} /> : <Property state={state} motion={motion} />}
    </Canvas>
  )
}
