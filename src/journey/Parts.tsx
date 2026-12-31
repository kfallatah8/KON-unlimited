import { useEffect, useRef, useState } from 'react'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * A sequence shown one step at a time: a rail of numbered stops with one thumb that slides
 * between them, and a single stage where the step in focus dissolves into the next.
 * It walks by itself while in view and hands over to the reader at the first touch.
 * Every step stays in the DOM, so nothing depends on the script to be read.
 */
export function Seq({ steps, last, gold, label, prev, next }: {
  steps: { k: string; b: string }[]; last?: React.ReactNode; gold?: boolean; label: string; prev: string; next: string
}) {
  const [a, setA] = useState(0)
  const [auto, setAuto] = useState(true)
  const ref = useRef<HTMLDivElement>(null)
  const x0 = useRef<number | null>(null)
  const n = steps.length

  useEffect(() => {
    const el = ref.current
    if (!el || !auto || !('IntersectionObserver' in window)) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setAuto(false); return }
    let id = 0
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id)
      if (e.isIntersecting) id = window.setInterval(() => setA((x) => (x + 1) % n), 4600)
    }, { threshold: 0.55 })
    io.observe(el)
    return () => { io.disconnect(); clearInterval(id) }
  }, [auto, n])

  const pick = (i: number) => { setAuto(false); setA((i + n) % n) }
  const key = (e: React.KeyboardEvent) => {
    const rtl = document.documentElement.dir === 'rtl'
    if (e.key === 'ArrowLeft') { e.preventDefault(); pick(a + (rtl ? 1 : -1)) }
    if (e.key === 'ArrowRight') { e.preventDefault(); pick(a + (rtl ? -1 : 1)) }
  }
  const end = (x: number) => {
    if (x0.current === null) return
    const dx = x - x0.current
    x0.current = null
    if (Math.abs(dx) < 44) return
    const rtl = document.documentElement.dir === 'rtl'
    pick(a + ((dx > 0) === rtl ? 1 : -1))
  }

  return (
    // The reveal class is added from outside React, so it lives on a wrapper whose className never changes.
    <div data-r><div ref={ref} className={`seq${gold ? ' is-gold' : ''}${auto ? ' is-auto' : ''}${a === n - 1 ? ' is-last' : ''}`}
      style={{ ['--n' as string]: n, ['--a' as string]: a }}>
      <div className="seq-rail" role="tablist" aria-label={label} onKeyDown={key}>
        <i className="seq-thumb" aria-hidden="true" />
        {steps.map((s, i) => (
          <button key={i} type="button" role="tab" aria-selected={i === a} tabIndex={i === a ? 0 : -1}
            className={i === a ? 'is-on' : i < a ? 'is-past' : undefined} onClick={() => pick(i)}>
            <span className="seq-n">{pad(i + 1)}</span><span className="seq-k">{s.k}</span>
          </button>
        ))}
      </div>
      <div className="seq-stage" onTouchStart={(e) => { x0.current = e.touches[0].clientX }} onTouchEnd={(e) => end(e.changedTouches[0].clientX)}>
        {steps.map((s, i) => (
          <div key={i} role="tabpanel" aria-label={s.k} aria-hidden={i !== a} className={`seq-p${i === a ? ' is-on' : ''}`}>
            <span className="seq-big" aria-hidden="true">{i + 1}</span>
            <h3>{s.k}</h3>
            <p>{s.b}</p>
            {i === n - 1 && last}
          </div>
        ))}
      </div>
      <div className="seq-nav">
        <button type="button" onClick={() => pick(a - 1)} aria-label={prev}><i aria-hidden="true" /></button>
        <span aria-hidden="true" dir="ltr"><b>{pad(a + 1)}</b> / {pad(n)}</span>
        <button type="button" className="is-next" onClick={() => pick(a + 1)} aria-label={next}><i aria-hidden="true" /></button>
      </div>
    </div></div>
  )
}

/**
 * The page is a list of questions, so its navigation is that list: a small pill that always
 * names the question being answered, and opens to every question on the page.
 */
export function Index({ items, label, current }: { items: { id: string; n: string; q: string }[]; label: string; current: number }) {
  const cur = current
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [open])
  useEffect(() => { setOpen(false) }, [cur])
  const it = cur >= 0 ? items[cur] : null
  return (
    <nav className={`ix${it ? ' is-in' : ''}${open ? ' is-open' : ''}`} aria-label={label}>
      {open && <button type="button" className="ix-veil" aria-label={label} tabIndex={-1} onClick={() => setOpen(false)} />}
      <ol className="ix-list" hidden={!open}>
        {items.map((x, i) => (
          <li key={x.id}><a href={`#/${x.id}`} className={i === cur ? 'is-on' : undefined} onClick={() => setOpen(false)}><span>{x.n}</span>{x.q}</a></li>
        ))}
      </ol>
      <button type="button" className="ix-pill" aria-expanded={open} tabIndex={it ? 0 : -1} onClick={() => setOpen((o) => !o)}>
        <span className="ix-n">{it?.n ?? ''}</span>
        <span className="ix-q">{it?.q ?? ''}</span>
        <i aria-hidden="true" />
      </button>
    </nav>
  )
}

/**
 * Round 4 (2026-12-30): every step on the page at once, in order, on one line of time.
 * Replaces the one-at-a-time carousel on «كيف نعمل» and «القيمة», where four of five steps were
 * hidden behind tabs and the panel sat mostly empty.
 */
export function Steps({ steps, last, gold, hrefs }: { steps: { k: string; b: string }[]; last?: React.ReactNode; gold?: boolean; hrefs?: string[] }) {
  return (
    <ol className={`stx${gold ? ' is-gold' : ''}`} style={{ ['--cols' as string]: steps.length }} data-r>
      {steps.map((s, i) => (
        <li key={i}>
          <i aria-hidden="true" />
          <h3>{hrefs?.[i] ? <a className="stx-a" href={hrefs[i]} {...(/^https?:/.test(hrefs[i]) ? { target: '_blank', rel: 'noopener' } : {})}>{s.k}</a> : s.k}</h3>
          <p>{s.b.split('\n').map((l, j) => <span className="l" key={j}>{l}</span>)}</p>
          {i === steps.length - 1 && last}
        </li>
      ))}
    </ol>
  )
}
