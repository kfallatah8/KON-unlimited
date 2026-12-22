import { useEffect, useRef, useState } from 'react'
import type { Door, Lang } from './content'

/**
 * The sectors as one quiet paragraph of names. Nothing turns and nothing is hidden: every sector
 * is on the page at once, dim, and a single light walks through them. The name it rests on is
 * lit, and one line under the paragraph changes to that sector's promise and its door.
 * The light walks by itself until a pointer or a finger chooses a name.
 */
export function Sectors({ items, open, lang }: { items: Door[]; open: string; lang: Lang }) {
  const [sel, setSel] = useState(0)
  const [auto, setAuto] = useState(true)
  const host = useRef<HTMLDivElement>(null)
  const n = items.length

  useEffect(() => {
    const el = host.current
    if (!el || !auto || !('IntersectionObserver' in window)) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let id = 0
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id)
      if (e.isIntersecting) id = window.setInterval(() => setSel((x) => (x + 1) % n), 2600)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); clearInterval(id) }
  }, [auto, n])

  const pick = (i: number) => { setAuto(false); setSel(i) }
  const it = items[sel]
  return (
    <div data-r>
      <div className="field" ref={host}>
        <ul className="field-names" aria-label={lang === 'ar' ? 'القطاعات' : 'Sectors'}>
          {items.map((d, i) => (
            <li key={d.id}>
              <a href={`#/doors/${d.id}`} className={i === sel ? 'is-on' : undefined}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') pick(i) }} onFocus={() => pick(i)}>
                <b>{d.n}</b><span>{d.line}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="field-out" aria-live="polite">
          <p className="field-count" dir="ltr"><b>{String(sel + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}</p>
          <div className="field-line" key={it.id}>
            <p>{it.line}</p>
            <a className="go" href={`#/doors/${it.id}`}>{open}<i aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </div>
  )
}
