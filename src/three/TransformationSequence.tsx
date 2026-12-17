// Scroll → formation index. Every element with data-scene="n" is an anchor; the
// visitor's viewport centre between two anchors gives a continuous index.
// No scroll-jacking: native scrolling drives everything, the 3D just follows.
import { useEffect } from 'react'
import { store } from '../state/store'

export function TransformationSequence() {
  useEffect(() => {
    let frame = 0
    const compute = () => {
      frame = 0
      const anchors = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'))
      if (!anchors.length) return
      const v = window.innerHeight / 2
      const pts = anchors.map((el) => {
        const r = el.getBoundingClientRect()
        // anchor point: the element's centre, capped so tall sections settle early
        return { y: r.top + Math.min(r.height / 2, window.innerHeight * 0.55), s: Number(el.dataset.scene) }
      })
      let scene = pts[0].s
      if (v >= pts[pts.length - 1].y) scene = pts[pts.length - 1].s
      else {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i]
          const b = pts[i + 1]
          if (v >= a.y && v < b.y) {
            scene = a.s + ((v - a.y) / (b.y - a.y)) * (b.s - a.s)
            break
          }
        }
      }
      store.set({ scene })
      document.documentElement.style.setProperty('--scene', scene.toFixed(3))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(compute)
    }
    compute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  return null
}
