// Opening sequence: the wordmark assembles while the 3D system loads, then the curtain lifts.
// Never holds the page longer than ~2.8s; skipped entirely for reduced motion.
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

interface Props {
  ready: boolean
  label: string
  onDone: () => void
}

export function Intro({ ready, label, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const [gone, setGone] = useState(false)
  const started = useRef(performance.now())
  const finished = useRef(false)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const tl = gsap.timeline()
    tl.fromTo(el.querySelectorAll('.intro-mark i'), { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: 'expo.out', stagger: 0.08, transformOrigin: 'bottom' })
      .fromTo(el.querySelectorAll('.intro-word .wi'), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.05 }, 0.15)
    const obj = { v: 0 }
    const counter = gsap.to(obj, {
      v: 92, duration: 1.8, ease: 'power2.out',
      onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(obj.v)).padStart(3, '0') },
    })
    return () => { tl.kill(); counter.kill() }
  }, [])

  useEffect(() => {
    const elapsed = performance.now() - started.current
    const finish = () => {
      if (finished.current || !root.current) return
      finished.current = true
      const el = root.current
      if (count.current) count.current.textContent = '100'
      gsap.timeline({ onComplete: () => setGone(true) })
        .to(el.querySelector('.intro-inner'), { yPercent: -18, opacity: 0, duration: 0.7, ease: 'power3.in' })
        .add(onDone, '-=0.1')
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=0.25')
    }
    const wait = ready ? Math.max(0, 1700 - elapsed) : 2800 - elapsed
    const t = setTimeout(finish, Math.max(0, wait))
    return () => clearTimeout(t)
  }, [ready, onDone])

  if (gone) return null
  return (
    <div className="intro" ref={root} aria-hidden="true">
      <div className="intro-inner">
        <div className="intro-mark"><i /><i /><i /></div>
        <div className="intro-word" dir="ltr">
          <span className="w"><span className="wi"><b>KON</b></span></span>{' '}
          <span className="w"><span className="wi">Unlimited</span></span>
        </div>
        <div className="intro-foot" dir="ltr">
          <span>{label}</span>
          <span ref={count} className="intro-count">000</span>
        </div>
      </div>
    </div>
  )
}
