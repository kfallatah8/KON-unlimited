// The first screen of the Elite home: khalid's line, the rotating «يمكن تكون في…», one action, and
// the brass instrument (armillary pose) behind it. No browser-only work during render and no
// analytics import, so scripts/prerender.mjs can paint it into index.html.
import { useEffect, useRef, useState } from 'react'
import { addSlot, type PoseId } from '../lib/instBus'
import { EL_CTA, elHero, result, type Seg } from '../content/elite'

export const AR = '٠١٢٣٤٥٦٧٨٩'
export const ar2 = (n: number) => String(n).padStart(2, '0').replace(/\d/g, (d) => AR[+d])

/** A line with its key words set in brass. */
export function Line({ s }: { s: Seg[] }) {
  return <>{s.map((x, i) => (typeof x === 'string' ? <span key={i}>{x}</span> : <strong key={i} className="el-k">{x.k}</strong>))}</>
}

export const wide = () => typeof window !== 'undefined' && window.innerWidth >= 900

/** Registers an element as a place the instrument can be drawn, with its pose and framing. */
export function useStage(pose: PoseId, frame: (w: boolean) => [number, number, number], interactive = false) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    return addSlot({ el, pose, interactive, frame: () => frame(wide()) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pose])
  return ref
}

export function Stage({ pose, frame, className = '' }: { pose: PoseId; frame: (w: boolean) => [number, number, number]; className?: string }) {
  const ref = useStage(pose, frame)
  return <div ref={ref} className={`el-stage el-p-${pose} ${className}`} aria-hidden="true" />
}

/* ---------- hero ---------- */

export const HERO_FRAME = (w: boolean): [number, number, number] => (w ? [-0.46, -0.04, 0.7] : [0, 0.34, 0.72])

export function EliteHeroView() {
  const h = elHero
  const ref = useStage('armillary', HERO_FRAME, true)
  const [i, setI] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => { if (!document.hidden) setI((x) => (x + 1) % h.rot.length) }, 3600)
    return () => clearInterval(t)
  }, [h.rot.length])
  const chapters: [string, string][] = [['#result', result.label], ['#journey', 'المسار'], ['#invest', 'الاستثمار'], ['#investors', 'للمستثمرين'], ['#approach', 'طريقتنا'], ['#partner', 'القياس']]
  return (
    <section id="top" className="el-hero" aria-labelledby="hero-title">
      <div ref={ref} className="el-stage el-hero-stage el-p-armillary" aria-hidden="true" />
      <div className="el-hero-veil" aria-hidden="true" />
      <div className="el-hero-in">
        <div className="el-hero-top">
          <p className="el-tag"><i className="el-dot" aria-hidden="true" />{h.brand}</p>
          <p className="el-tag el-tag-end">{h.kick.join(' · ')}</p>
        </div>
        <div className="el-hero-copy">
          <h1 id="hero-title" className="el-h1">
            {h.title.map((l) => <span key={l} className="el-h1-l">{l}</span>)}
          </h1>
          <div className="el-hero-row">
            <div className="el-hero-say">
              <p className="el-rot">
                <span className="el-rot-k">{h.rotK}</span>
                <span className="el-rot-l" key={i} aria-hidden="true">{h.rot[i]}</span>
                <span className="sr-only">{h.rot.map((x) => `${h.rotK} ${x}`).join('، ')}</span>
              </p>
              <span className="el-rot-bar" aria-hidden="true">{h.rot.map((x, j) => <b key={x} className={j === i ? 'is-on' : ''} />)}</span>
              <p className="el-lede">{h.lede}</p>
            </div>
            <div className="el-ctas">
              <a className="el-btn" href="#start">{EL_CTA}</a>
              <a className="el-link" href="#result">انزل<span aria-hidden="true" className="el-arrow" /></a>
            </div>
          </div>
        </div>
        <ol className="el-stages" aria-label="فصول الصفحة">
          {chapters.map(([href, t], k) => <li key={href}><a href={href}><b>{ar2(k + 1)}</b>{t}</a></li>)}
        </ol>
      </div>
    </section>
  )
}

