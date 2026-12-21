import { useEffect, useRef, useState } from 'react'

// «تخصصنا مو قطاع»: the sectors stand as columns, and KON's five disciplines run across all of
// them as threads. The picture is the argument: the specialty is what repeats in every sector.

export function Weave({ threads, cols, hint }: { threads: { k: string; b: string }[]; cols: string[]; hint: string }) {
  const [on, setOn] = useState(0)
  const hand = useRef(-1e9)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let seen = false
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }, { threshold: 0.4 })
    if (box.current) io.observe(box.current)
    const id = window.setInterval(() => {
      if (!seen || document.hidden || performance.now() - hand.current < 9000) return
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      setOn((v) => (v + 1) % threads.length)
    }, 3200)
    return () => { clearInterval(id); io.disconnect() }
  }, [threads.length])
  return (
    <div className="weave" ref={box} data-r>
      <div className="weave-grid" style={{ ['--cols' as string]: cols.length, ['--rows' as string]: threads.length }}>
        <div className="weave-cols" aria-hidden="true">
          {cols.map((c, i) => <span key={i} style={{ ['--i' as string]: i }}><b>{c}</b></span>)}
        </div>
        <div className="weave-threads" role="tablist" aria-label={hint}>
          {threads.map((t, i) => (
            <button
              key={i} type="button" role="tab" aria-selected={i === on} className={i === on ? 'is-on' : undefined}
              style={{ ['--i' as string]: i }}
              onClick={() => { hand.current = performance.now(); setOn(i) }}
              onMouseEnter={() => { hand.current = performance.now(); setOn(i) }}
            >
              <span className="weave-k">{t.k}</span>
              <span className="weave-line" aria-hidden="true">
                {cols.map((_, j) => <i key={j} style={{ ['--j' as string]: j }} />)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <p className="weave-b" role="tabpanel" key={on}><b>{threads[on].k}</b>{threads[on].b}</p>
    </div>
  )
}
