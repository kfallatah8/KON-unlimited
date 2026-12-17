// Word-by-word masked reveal. Splits on spaces only, so Arabic letter joining is never broken.
import { createElement, Fragment, useEffect, useRef, type ElementType } from 'react'
import { loadMotion } from '../lib/motion'

interface Props {
  as?: ElementType
  text: string | string[] // array = forced lines
  className?: string
  id?: string
  /** play immediately when true (hero); otherwise on scroll */
  play?: boolean
  delay?: number
}

export function SplitReveal({ as = 'h2', text, className, id, play, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null)
  // A single string breaks into one line per sentence, so a headline never wraps mid-thought;
  // the full stop at the end of a line is dropped (the line break already does its job).
  const lines = Array.isArray(text)
    ? text
    : text.split(/(?<=[.؟?…،,:])\s+/).map((x) => x.replace(/[.،,:]$/, '')).filter(Boolean)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const words = el.querySelectorAll('.wi')
    const quick = matchMedia('(pointer: coarse)').matches
    let live = true
    let stop = () => {}
    void loadMotion().then(({ gsap }) => {
      if (!live) return
      if (play === false) { gsap.set(words, { yPercent: 110 }); return }
      const run = () => gsap.fromTo(
        words,
        { yPercent: 110 },
        { yPercent: 0, duration: quick ? 0.9 : 1.25, ease: 'expo.out', stagger: quick ? 0.04 : 0.06, delay },
      )
      if (play) { const t = run(); stop = () => t.kill(); return }
      // below the fold: hide, then play once the heading nears the screen (an observer, so it
      // never depends on positions measured before late sections were laid out)
      gsap.set(words, { yPercent: 110 })
      let t: ReturnType<typeof run> | null = null
      const io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { io.disconnect(); t = run() }
      }, { rootMargin: quick ? '0px 0px 8% 0px' : '0px 0px -8% 0px' })
      io.observe(el)
      stop = () => { io.disconnect(); t?.kill() }
    })
    return () => { live = false; stop() }
  }, [play, delay, text])

  return createElement(
    as,
    { ref, className, id, 'aria-label': Array.isArray(text) ? text.join(' ') : text.replace(/[،,:.]/g, '') },
    lines.map((line, li) => (
      <span key={li} className="line" aria-hidden="true">
        {line.split(' ').map((w, wi, all) => (
          <Fragment key={wi}>
            <span className="w">
              <span className="wi">{w}</span>
            </span>
            {wi < all.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    )),
  )
}

/** A short headline without its commas: each clause sits on its own line, so the break does the comma's job. */
export function Hl({ text }: { text: string }) {
  const parts = text.split(/(?<=[.،,])\s+/).map((x) => x.replace(/[.،,]$/, '')).filter(Boolean)
  if (parts.length < 2) return <>{parts[0] ?? text}</>
  return <>{parts.map((x, i) => <span key={i} className="hl-line">{x}{i < parts.length - 1 ? ' ' : ''}</span>)}</>
}
