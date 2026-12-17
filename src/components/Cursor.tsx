// A quiet hairline cursor ring that grows over interactive elements. Fine pointers only.
import { useEffect, useRef } from 'react'
import { loadMotion } from '../lib/motion'

export function Cursor() {
  const ring = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = ring.current!
    const d = dot.current!
    document.documentElement.classList.add('has-cursor')
    const no = (_: number) => {}
    let rx = no, ry = no, dx = no, dy = no
    let live = true
    void loadMotion().then(({ gsap }) => {
      if (!live) return
      rx = gsap.quickTo(r, 'x', { duration: 0.55, ease: 'power3.out' })
      ry = gsap.quickTo(r, 'y', { duration: 0.55, ease: 'power3.out' })
      dx = gsap.quickTo(d, 'x', { duration: 0.12 })
      dy = gsap.quickTo(d, 'y', { duration: 0.12 })
    })
    const move = (e: PointerEvent) => {
      rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY)
      const t = e.target as HTMLElement
      const hot = !!t.closest('a, button, select, input, label, [role="button"]')
      r.classList.toggle('is-hot', hot)
    }
    const leave = () => r.classList.add('is-out')
    const enter = () => r.classList.remove('is-out')
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('pointerenter', enter)
    return () => {
      live = false
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('pointerenter', enter)
    }
  }, [])
  return (
    <>
      <div className="cursor-ring" ref={ring} aria-hidden="true" />
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  )
}
