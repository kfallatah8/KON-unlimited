// Real estate studio on #/realestate: three looping 3D films (apartment sketch → model, land sketch → envelope,
// the plots map). Each film opens a live tool in place: the apartment to turn, read and walk through, a land
// configurator, and the real Atlas map. Then the pay-on-results model and the prices.
// Films load only when they come near the screen and pause when they leave it.
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useStore } from '../state/store'
import { reAr, reEn, type ReIcon, type RePanel } from '../content/reShowcase'
import aptMp4 from '../assets/re/apt.mp4'
import aptPoster from '../assets/re/apt.webp'
import landMp4 from '../assets/re/land.mp4'
import landPoster from '../assets/re/land.webp'
import mapMp4 from '../assets/re/map.mp4'
import mapPoster from '../assets/re/map.webp'

/** Prices hidden on the site (khalid 2026-12-21); data kept in reShowcase.ts. */
const SHOW_PRICES = false

const ReLive = lazy(() => import('./ReLive'))
const LandLive = lazy(() => import('./LandLive'))
const ATLAS_EMBED = 'https://kon-atlas.vercel.app/?embed=1'
const FILMS = { apt: [aptMp4, aptPoster], land: [landMp4, landPoster], map: [mapMp4, mapPoster] } as const

const ICONS: Record<ReIcon, string> = {
  walk: 'M13 4.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM9.5 21l1.6-6.2 2.4 2.2V21M8 11.5l2.4-3.2 3 .6 2 3.1 2.6.8M11.1 14.8l1-4.5',
  ar: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2h-2z',
  phone: 'M8 2.8h8a1.6 1.6 0 011.6 1.6v15.2a1.6 1.6 0 01-1.6 1.6H8a1.6 1.6 0 01-1.6-1.6V4.4A1.6 1.6 0 018 2.8zM11 18h2',
  pin: 'M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0113 0c0 4.9-6.5 11-6.5 11zM12 12.2a2.2 2.2 0 100-4.4 2.2 2.2 0 000 4.4z',
  ruler: 'M3.5 15.5l12-12 5 5-12 12-5-5zM7.5 11.5l2 2M10.5 8.5l2 2M13.5 5.5l2 2',
  setback: 'M3.5 3.5h17v17h-17zM7.5 7.5h9v9h-9',
  build: 'M5 21V9l7-5 7 5v12M9 21v-5h6v5M9 11h.01M15 11h.01M3 21h18',
  layers: 'M12 3l9 4.8-9 4.8-9-4.8L12 3zM3 12.2l9 4.8 9-4.8M3 16.6l9 4.8 9-4.8',
  search: 'M10.8 18a7.2 7.2 0 100-14.4 7.2 7.2 0 000 14.4zM16 16l4.6 4.6',
  doc: 'M6 2.8h8.2L19 7.6v13.6H6zM14 2.8v5h5M9 12.5h7M9 16h7',
  film: 'M3.5 5.5h17v13h-17zM3.5 9.5h17M3.5 14.5h17M8 5.5v4M8 14.5v4M16 5.5v4M16 14.5v4',
}

function Icon({ i }: { i: ReIcon }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="re-ico">
      <path d={ICONS[i]} />
    </svg>
  )
}

function LoopFilm({ id, label, play }: { id: keyof typeof FILMS; label: string; play: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) { setPaused(true); return }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) { v.src = FILMS[id][0]; v.load() }
          v.play().catch(() => setPaused(true))
        } else if (!v.paused) v.pause()
      },
      { rootMargin: '240px 0px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [id])
  return (
    <div className="re-film">
      <video ref={ref} muted loop playsInline preload="none" poster={FILMS[id][1]} aria-label={label} width={1280} height={720} />
      {paused && (
        <button type="button" className="re-play" onClick={() => {
          const v = ref.current!
          if (!v.src) v.src = FILMS[id][0]
          v.play().then(() => setPaused(false)).catch(() => {})
        }}>
          <span aria-hidden="true">▶</span> {play}
        </button>
      )}
    </div>
  )
}

// The real Atlas demo inside the page: framed like the films, with a way back to the video
function AtlasEmbed({ c, onClose }: { c: { title: string; loading: string; close: string }; onClose: () => void }) {
  const [ready, setReady] = useState(false)
  return (
    <div className="re-film re-embed">
      {!ready && <div className="re-wait re-embed-wait" aria-busy="true"><span>{c.loading}</span></div>}
      <iframe src={ATLAS_EMBED} title={c.title} loading="lazy" allow="fullscreen; geolocation" allowFullScreen onLoad={() => setReady(true)} />
      <div className="re-live-bar">
        <button type="button" className="re-x" onClick={onClose} aria-label={c.close}>✕</button>
      </div>
    </div>
  )
}

// The apartment panel is live from the start: an ordinary paper plan that becomes the 3D home as you scroll.
// It mounts shortly before it scrolls into view; without WebGL it falls back to the film.
function AptStage({ c, play, label }: { c: typeof reAr; play: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const [gl] = useState(() => {
    try { const cv = document.createElement('canvas'); return !!(cv.getContext('webgl2') || cv.getContext('webgl')) } catch { return false }
  })
  useEffect(() => {
    const el = ref.current
    if (!el || !gl) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: '600px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [gl])
  if (!gl) return <LoopFilm id="apt" label={label} play={play} />
  return (
    <div ref={ref}>
      {on ? (
        <Suspense fallback={<div className="re-film re-paper" aria-busy="true" />}>
          <ReLive copy={c.live} intro />
        </Suspense>
      ) : <div className="re-film re-paper" />}
    </div>
  )
}

function Panel({ p, k, lang }: { p: RePanel; k: number; lang: string }) {
  const c = lang === 'ar' ? reAr : reEn
  const [live, setLive] = useState(false)
  return (
    <li className={`re-panel${k % 2 ? ' re-flip' : ''}`} data-reveal>
      <div className="re-media">
        {p.id === 'apt' ? (
          <AptStage c={c} play={c.play} label={p.t} />
        ) : live ? (
          <Suspense fallback={<div className="re-film re-wait" aria-busy="true"><span>{c.live.loading}</span></div>}>
            {p.id === 'land' && <LandLive copy={c.landLive} lang={lang} onClose={() => setLive(false)} />}
            {p.id === 'map' && <AtlasEmbed c={c.embed} onClose={() => setLive(false)} />}
          </Suspense>
        ) : (
          <LoopFilm id={p.id} label={p.t} play={c.play} />
        )}
        {p.legend && (
          <ul className="re-legend" aria-label={p.k}>
            {p.legend.map((l) => <li key={l.t}><i style={{ background: l.c }} />{l.t}</li>)}
          </ul>
        )}
      </div>
      <div className="re-text">
        <p className="re-k"><span dir="ltr">{String(k + 1).padStart(2, '0')}</span>{p.k}</p>
        <h3 className="re-t">{p.t}</h3>
        <p className="re-b">{p.b}</p>
        <ul className="re-chips">
          {p.chips.map((ch) => <li key={ch.t}><Icon i={ch.i} />{ch.t}</li>)}
        </ul>
        {p.go.href ? (
          <a className="btn re-go" href={p.go.href} target="_blank" rel="noopener"><span>{p.go.t}</span> <span aria-hidden="true">{lang === 'ar' ? '↖' : '↗'}</span></a>
        ) : (
          !live && p.id !== 'apt' && <button type="button" className="btn re-go" onClick={() => setLive(true)}><span>{p.go.t}</span> <span aria-hidden="true">↻</span></button>
        )}
        {p.alt && <a className="re-alt" href={p.alt.href} target="_blank" rel="noopener">{p.alt.t} <span aria-hidden="true">{lang === 'ar' ? '↖' : '↗'}</span></a>}
        {p.note && <p className="re-note">{p.note}</p>}
      </div>
    </li>
  )
}

export function ReShowcase() {
  const lang = useStore((s) => s.lang)
  const c = lang === 'ar' ? reAr : reEn
  return (
    <>
      <section className="band re-studio" aria-labelledby="re-title">
        <div className="wrap">
          <header className="rv-head" data-reveal>
            <p className="rv-eyebrow">{c.k}</p>
            <h2 id="re-title" className="rv-h2">{c.title}</h2>
            <p className="re-lede">{c.lede}</p>
          </header>
          <ol className="re-panels">
            {c.panels.map((p, k) => <Panel key={p.id} p={p} k={k} lang={lang} />)}
          </ol>
        </div>
      </section>
      <section className="band re-raas" aria-labelledby="re-raas-title">
        <div className="wrap">
          <header className="rv-head" data-reveal>
            <p className="rv-eyebrow">{c.raas.k}</p>
            <h2 id="re-raas-title" className="rv-h2">{c.raas.title}</h2>
            <p className="re-lede">{c.raas.lede}</p>
          </header>
          <ol className="re-raas-steps">
            {c.raas.steps.map((st, k) => (
              <li key={st.t} data-reveal style={{ transitionDelay: `${k * 80}ms` }}>
                <span className="re-raas-n" dir="ltr">{String(k + 1).padStart(2, '0')}</span>
                <h3>{st.t}</h3>
                <p>{st.b}</p>
              </li>
            ))}
          </ol>
          <p className="re-raas-note">{c.raas.note}</p>
        </div>
      </section>
      {SHOW_PRICES && <section className="band re-prices" aria-labelledby="re-price-title">
        <div className="wrap">
          <header className="rv-head" data-reveal>
            <p className="rv-eyebrow">{c.priceK}</p>
            <h2 id="re-price-title" className="rv-h2">{c.priceTitle}</h2>
          </header>
          <ul className="re-price-grid">
            {c.prices.map((p, k) => (
              <li key={p.n} className={`re-price${p.hot ? ' re-hot' : ''}`} data-reveal style={{ transitionDelay: `${k * 70}ms` }}>
                <p className="re-pn">{p.n}</p>
                <p className="re-pp"><b>{p.price}</b><span>{p.unit}</span></p>
                <p className="re-pb">{p.b}</p>
                <ul>{p.list.map((x) => <li key={x}>{x}</li>)}</ul>
              </li>
            ))}
          </ul>
          <p className="lx-note re-pnote">{c.priceNote}</p>
        </div>
      </section>}
    </>
  )
}
