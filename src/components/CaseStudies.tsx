import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { media } from '../content/site'
import { useContent } from '../content/useContent'
import { SplitReveal } from './SplitReveal'
import type { Capabilities } from '../lib/capabilities'
import { sectionProgress, useInView } from '../lib/useInView'
import type { ShowcaseState } from '../three/ProjectDeviceShowcase'
import { SCENE } from '../three/formations'

const ProjectDeviceShowcase = lazy(() => import('../three/ProjectDeviceShowcase'))

function useShowcaseState(ref: React.RefObject<HTMLElement | null>, screens = 0) {
  const state = useRef<ShowcaseState>({ progress: 0, screen: 0, enter: 0 })
  const [screen, setScreen] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      if (!ref.current) return
      const p = sectionProgress(ref.current)
      state.current.progress = p
      if (screens) {
        const s = Math.min(screens - 1, Math.max(0, Math.floor((p - 0.2) * screens * 1.6)))
        if (s !== state.current.screen) {
          state.current.screen = s
          setScreen(s)
        }
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ref, screens])
  const pick = (s: number) => {
    state.current.screen = s
    setScreen(s)
  }
  return { state, screen, pick }
}

function Missing({ children }: { children: string }) {
  return <p className="missing"><span aria-hidden="true">◌</span> {children}</p>
}

function CaseHeader({ i }: { i: number }) {
  const c = useContent().work.cases[i]
  return (
    <header className="case-head">
      <p className="case-index" dir="ltr"><span>{c.index}</span>{c.client}</p>
      <SplitReveal as="h3" text={c.title} />
      <p>{c.body}</p>
      <ul className="tags">{c.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      <Missing>{c.missing}</Missing>
    </header>
  )
}

function AuraCase({ caps }: { caps: Capabilities }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)
  const { state, screen, pick } = useShowcaseState(ref, 3)
  const use3D = caps.tier !== 'none'
  const t = useContent().work
  return (
    <article className="case case-aura" ref={ref}>
      <CaseHeader i={0} />
      <div className="case-stage stage-phone">
        {use3D && inView ? (
          <Suspense fallback={<div className="stage-loading" />}>
            <ProjectDeviceShowcase variant="phone" state={state} screens={media.auraScreens} motion={!caps.reducedMotion} quality={caps.tier === 'high' ? 'high' : 'low'} />
          </Suspense>
        ) : (
          <div className="css-phone" aria-hidden="true"><div className="css-screen">AURA · PLACEHOLDER</div></div>
        )}
        <div className="screen-steps" role="group" aria-label={t.screens}>
          {[0, 1, 2].map((s) => (
            <button key={s} type="button" aria-pressed={screen === s} onClick={() => pick(s)}>
              {t.screen} {s + 1}
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}

function RealEstateCase({ caps }: { caps: Capabilities }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)
  const { state } = useShowcaseState(ref)
  const [tourOpen, setTourOpen] = useState(false)
  const use3D = caps.tier !== 'none'
  const t = useContent().work

  const openTour = () => {
    if (caps.reducedMotion || !use3D) {
      state.current.enter = 1
      setTourOpen(true)
      return
    }
    gsap.to(state.current, { enter: 1, duration: 1.4, ease: 'power3.inOut', onComplete: () => setTourOpen(true) })
  }
  const closeTour = () => {
    setTourOpen(false)
    gsap.to(state.current, { enter: 0, duration: caps.reducedMotion ? 0 : 1, ease: 'power2.out' })
  }

  return (
    <article className="case case-estate" ref={ref}>
      <CaseHeader i={1} />
      <div className="case-stage stage-estate">
        {use3D && inView ? (
          <Suspense fallback={<div className="stage-loading" />}>
            <ProjectDeviceShowcase variant="property" state={state} motion={!caps.reducedMotion} quality={caps.tier === 'high' ? 'high' : 'low'} />
          </Suspense>
        ) : (
          <div className="css-building" aria-hidden="true" />
        )}
        {!tourOpen && (
          <button type="button" className="btn btn-primary tour-btn" onClick={openTour}>
            <span>{t.tourCta}</span>
          </button>
        )}
        {tourOpen && (
          <div className="tour" role="region" aria-label={t.tourRegion}>
            {media.tourUrl ? (
              <iframe src={media.tourUrl} title={t.tourRegion} allow="fullscreen; xr-spatial-tracking" allowFullScreen />
            ) : (
              <div className="tour-placeholder">
                <p className="eyebrow" dir="ltr">360° VIRTUAL TOUR</p>
                <p>{t.tourBody}</p>
                <Missing>{t.tourMissing}</Missing>
              </div>
            )}
            <button type="button" className="link-btn tour-close" onClick={closeTour}>{t.tourBack}</button>
          </div>
        )}
      </div>
    </article>
  )
}

/** Before/after operating model. Labels are generic stages, data is illustrative until real figures arrive. */
function GamesCraftCase() {
  const t = useContent().work
  const ltr = useContent().dir === 'ltr'
  const nodes = t.flowNodes
  const before = [[30, 40], [120, 120], [70, 200], [210, 60], [250, 170]]
  return (
    <article className="case case-games">
      <CaseHeader i={2} />
      <div className="games-grid">
        <figure className="flow">
          <figcaption>{t.before}</figcaption>
          <svg viewBox="0 0 300 240" role="img" aria-label={t.before}>
            {[[0, 2], [1, 3], [2, 4], [0, 3]].map(([a, b], i) => (
              <line key={i} x1={before[a][0]} y1={before[a][1]} x2={before[b][0]} y2={before[b][1]} className="flow-line dashed" />
            ))}
            {before.map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <rect x="-6" y="-6" width="12" height="12" className="flow-node warn" transform={`rotate(${i * 17})`} />
                <text y="24" className="flow-label">{nodes[i]}</text>
              </g>
            ))}
          </svg>
        </figure>
        <figure className="flow">
          <figcaption>{t.after}</figcaption>
          <svg viewBox="0 0 300 240" role="img" aria-label={t.after}>
            <line x1="30" y1="120" x2="270" y2="120" className="flow-line" />
            {nodes.map((n, i) => (
              <g key={n} transform={`translate(${ltr ? 30 + i * 60 : 270 - i * 60} 120)`}>
                <rect x="-7" y="-7" width="14" height="14" className="flow-node" />
                <text y="30" className="flow-label">{n}</text>
              </g>
            ))}
            <circle r="4" className="flow-pulse"><animateMotion dur="4s" repeatCount="indefinite" path={ltr ? "M30 120 L270 120" : "M270 120 L30 120"} /></circle>
          </svg>
        </figure>
        <figure className="chart">
          <figcaption>{t.chart} <span className="draft-tag">{t.illustrative}</span></figcaption>
          <svg viewBox="0 0 300 160" role="img" aria-label={`${t.chart} (${t.illustrative})`}>
            {[0, 1, 2, 3].map((g) => <line key={g} x1="0" x2="300" y1={20 + g * 40} y2={20 + g * 40} className="grid" />)}
            {[60, 72, 68, 85, 96, 110, 118, 130].map((h, i) => (
              <rect key={i} x={12 + i * 36} y={140 - h} width="20" height={h} className="bar" style={{ ['--i' as string]: i }} />
            ))}
          </svg>
        </figure>
        <ol className="timeline">
          {t.timeline.map((t, i) => (
            <li key={t}><span dir="ltr">{String(i + 1).padStart(2, '0')}</span>{t}</li>
          ))}
        </ol>
      </div>
    </article>
  )
}

function DigitalCase() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      ry(((e.clientX - r.left) / r.width - 0.5) * 14)
      rx(-((e.clientY - r.top) / r.height - 0.5) * 10)
    }
    const leave = () => { rx(0); ry(0) }
    el.parentElement?.addEventListener('pointermove', move)
    el.parentElement?.addEventListener('pointerleave', leave)
    return () => {
      el.parentElement?.removeEventListener('pointermove', move)
      el.parentElement?.removeEventListener('pointerleave', leave)
    }
  }, [])
  const ui = (rows: number) => (
    <div className="ui">
      <div className="ui-bar" />
      {Array.from({ length: rows }, (_, i) => <div key={i} className="ui-row" style={{ width: `${90 - (i % 3) * 18}%` }} />)}
    </div>
  )
  return (
    <article className="case case-digital">
      <CaseHeader i={3} />
      <div className="devices-wrap">
        <div className="devices" ref={ref} aria-hidden="true">
          <div className="dev laptop"><div className="dev-screen">{ui(6)}<div className="ui-chart" /></div><div className="dev-base" /></div>
          <div className="dev tablet"><div className="dev-screen">{ui(5)}</div></div>
          <div className="dev phone"><div className="dev-screen">{ui(4)}</div></div>
        </div>
      </div>
    </article>
  )
}

export function CaseStudies({ caps }: { caps: Capabilities }) {
  const t = useContent().work
  return (
    <section id="work" className="cases" aria-labelledby="work-title" data-scene={SCENE.rest}>
      <div className="section-head">
        <p className="eyebrow">{t.eyebrow}</p>
        <SplitReveal id="work-title" text={t.title} />
      </div>
      <AuraCase caps={caps} />
      <RealEstateCase caps={caps} />
      <GamesCraftCase />
      <DigitalCase />
    </section>
  )
}
