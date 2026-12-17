// Version C: built around ThreeUI Community renderers (MIT, github.com/MengTo/threeui).
// Each chapter is a "live window" with its own shader scene; windows stack as you scroll.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useContent } from './content/useContent'
import { detectCapabilities, type Capabilities } from './lib/capabilities'
import { setLang, store, useStore } from './state/store'
import { CaseStudies } from './components/CaseStudies'
import { Cursor } from './components/Cursor'
import { DiagnosticVisualization } from './components/DiagnosticVisualization'
import { Intro } from './components/Intro'
import { MagneticButton } from './components/MagneticButton'
import { scrollToHash, SmoothScroll } from './components/SmoothScroll'
import { SplitReveal } from './components/SplitReveal'
import { Scene } from './threeui/Scene'
import { LumenCta } from './threeui/lumen-cta/LumenCta'

const Emerald = lazy(() => import('./threeui/emerald-horizon/EmeraldHorizonBackground').then((m) => ({ default: m.EmeraldHorizonBackground })))
const Orbital = lazy(() => import('./threeui/orbital-sphere/OrbitalSphereBackground').then((m) => ({ default: m.OrbitalSphereBackground })))
const Ribbon = lazy(() => import('./threeui/ribbon-field/RibbonFieldBackground').then((m) => ({ default: m.RibbonFieldBackground })))
const Stream = lazy(() => import('./threeui/stream-convergence/StreamConvergenceBackground').then((m) => ({ default: m.StreamConvergenceBackground })))
const Warp = lazy(() => import('./threeui/warp-field/WarpFieldBackground').then((m) => ({ default: m.WarpFieldBackground })))
const Structure = lazy(() => import('./threeui/structure-flow/StructureFlowBackground').then((m) => ({ default: m.StructureFlowBackground })))
const Bell = lazy(() => import('./threeui/bell-field/BellFieldBackground').then((m) => ({ default: m.BellFieldBackground })))
const Orb = lazy(() => import('./threeui/energy-orb/EnergyOrb').then((m) => ({ default: m.EnergyOrb })))

gsap.registerPlugin(ScrollTrigger)

const pad = (n: number) => String(n).padStart(2, '0')
const LUMEN_HUE = -85 // ThreeUI Lumen, shifted from violet to KON aqua

/** One ThreeUI scene per chapter: what the visitor sees mirrors what the chapter says. */
const CHAPTER_SCENES: Record<string, { tone: string; render: (speed: number) => React.ReactNode; gold?: boolean }> = {
  system: { tone: 'radial-gradient(circle at 70% 50%, #0b3a3a, #020809 60%)', render: (s) => <Orbital hue={-110} speed={s} scale={1.15} /> },
  diagnosis: { tone: 'radial-gradient(circle at 70% 50%, #0a2e2a, #020809 60%)', render: (s) => <Ribbon hue={-60} speed={s} /> },
  discovery: { tone: 'linear-gradient(120deg, #020809, #10323a)', render: (s) => <Stream saturation={0} speed={s * 0.7} opacity={0.9} />, gold: true },
  transformation: { tone: 'radial-gradient(circle at 60% 50%, #08222a, #020809 70%)', render: (s) => <Warp speed={6 * s} hue={0} /> },
  potential: { tone: 'linear-gradient(#071a1d, #020809)', render: (s) => <Structure speed={s} /> },
}

function LangSwitch() {
  const c = useContent()
  const lang = useStore((s) => s.lang)
  return (
    <button
      type="button"
      className="lang-switch"
      lang={lang === 'ar' ? 'en' : 'ar'}
      aria-label={c.meta.switchLabel}
      onClick={() => {
        setLang(lang === 'ar' ? 'en' : 'ar')
        requestAnimationFrame(() => ScrollTrigger.refresh())
      }}
    >
      {c.meta.switchTo}
    </button>
  )
}

function Header() {
  const c = useContent()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="header-bar">
        <a href="#top" className="logo" aria-label="KON Unlimited">
          <span className="logo-mark" aria-hidden="true" />
          <span dir="ltr"><b>KON</b> Unlimited</span>
        </a>
        <nav aria-label="Primary" className="nav-desktop">
          {c.nav.map((n, i) => (
            <a key={n.href} href={n.href} className="nav-link"><span className="mono" dir="ltr">{pad(i + 1)}</span>{n.label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <LangSwitch />
          <a href="#contact" className="header-cta">{c.headerCta}</a>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
            <span className="sr-only">{open ? c.meta.close : c.meta.menu}</span>
            <i /><i />
          </button>
        </div>
      </div>
      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        <nav aria-label="Mobile">
          {c.nav.map((n, i) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)}>
              <span dir="ltr">{pad(i + 1)}</span>{n.label}
            </a>
          ))}
          <a href="#contact" onClick={() => setOpen(false)}><span dir="ltr">{pad(c.nav.length + 1)}</span>{c.headerCta}</a>
        </nav>
      </div>
    </header>
  )
}

function WinBar({ path, live = true }: { path: string; live?: boolean }) {
  return (
    <div className="win-bar" aria-hidden="true">
      <span className="win-dots"><i /><i /><i /></span>
      <span className="win-path" dir="ltr">kon://{path}</span>
      {live && <span className="win-live" dir="ltr">LIVE</span>}
    </div>
  )
}

function Hero({ play, caps }: { play: boolean; caps: Capabilities }) {
  const c = useContent()
  const h = c.hero
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <Scene caps={caps} className="hero-scene" tone="radial-gradient(ellipse 90% 60% at 50% 110%, #0f6d68, #020809 70%)">
        {({ speed }) => <Suspense fallback={null}><Emerald hue={25} glow={0.62} speed={speed * 0.8} /></Suspense>}
      </Scene>
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-top hero-fade">
          <p className="tag"><span className="tag-dot" />{h.eyebrow}</p>
          <p className="tag tag-end mono" dir="ltr">{h.meta[0]}</p>
        </div>
        <div className="hero-copy">
          <SplitReveal as="h1" id="hero-title" className="hero-title" text={h.title} play={play} delay={0.1} />
          <div className="hero-row">
            <p className="hero-lede hero-fade">{h.lede}</p>
            <div className="hero-ctas hero-fade">
              <LumenCta label={h.primary} hue={LUMEN_HUE} onClick={() => scrollToHash('#contact')} />
              <a href="#story" className="text-link">{h.secondary}<span aria-hidden="true" className="arrow" /></a>
            </div>
          </div>
        </div>
        <ol className="stages hero-fade" aria-label={c.stagesLabel}>
          {c.stages.map((s, i) => (
            <li key={s}><span className="mono" dir="ltr">{pad(i + 1)}</span>{s}</li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Story({ caps }: { caps: Capabilities }) {
  const c = useContent()
  useEffect(() => {
    if (caps.reducedMotion) return
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.chapter')
      cards.forEach((card, i) => {
        const next = cards[i + 1]
        if (!next) return
        gsap.to(card.querySelector('.win'), {
          scale: 0.92, opacity: 0.35, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 90px', scrub: true },
        })
      })
    })
    return () => ctx.revert()
  }, [caps])

  return (
    <section id="story" className="story" aria-label={c.stagesLabel}>
      <div className="section-intro">
        <p className="tag"><span className="tag-dot" />{c.chaptersLabel}</p>
        <SplitReveal text={c.stagesLabel} className="section-title" />
      </div>
      {c.chapters.map((ch, i) => {
        const sc = CHAPTER_SCENES[ch.id] ?? CHAPTER_SCENES.system
        return (
          <article key={ch.id} id={`ch-${ch.id}`} className={`chapter chapter-${ch.id}`}>
            <div className="win">
              <WinBar path={`${pad(i + 1)}/${ch.id}`} />
              <div className="win-body">
                <Scene caps={caps} className={`win-scene${sc.gold ? ' scene-gold' : ''}`} tone={sc.tone}>
                  {({ speed }) => <Suspense fallback={null}>{sc.render(speed)}</Suspense>}
                </Scene>
                <div className="win-shade" aria-hidden="true" />
                <div className="panel">
                  <p className="tag"><span className="mono" dir="ltr">{pad(i + 1)} / {pad(c.chapters.length)}</span>{ch.step}</p>
                  <SplitReveal text={ch.title} />
                  <p className="panel-body">{ch.body}</p>
                  {'note' in ch && ch.note && <p className="note">{ch.note}</p>}
                  {'list' in ch && ch.list && (
                    <ul className="pill-list">{ch.list.map((l) => <li key={l}>{l}</li>)}</ul>
                  )}
                  {'findings' in ch && ch.findings && (
                    <dl className="findings">
                      {ch.findings.map((f, j) => (
                        <div key={f.k} className={j < 2 ? 'is-warn' : ''}>
                          <dt>{f.k}</dt>
                          <dd>{f.v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {'cta' in ch && ch.cta && (
                    <div className="panel-cta">
                      <MagneticButton href="#framework" variant="ghost">{ch.cta}</MagneticButton>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}


// Studio renders of the five fields: one material family (titanium, smoked glass, teal signal, one gold note)
const FIELD_KEYS = ['perf', 'invest', 'market', 'model', 'digital'] as const
const FIELD_IMG = FIELD_KEYS.map((k) => ({
  lg: new URL(`./assets/fields/${k}-1600.webp`, import.meta.url).href,
  sm: new URL(`./assets/fields/${k}-800.webp`, import.meta.url).href,
}))

function Services() {
  const c = useContent()
  return (
    <section id="services" className="band services" aria-labelledby="services-title">
      <div className="band-inner">
        <div className="section-head">
          <p className="tag"><span className="tag-dot" />{c.services.eyebrow}</p>
          <SplitReveal id="services-title" text={c.services.title} className="section-title" />
        </div>
        <ol className="catalog">
          {c.services.items.map((s, i) => (
            <li key={s.k} className={`cat-card reveal cat-${i + 1}`}>
              <div className="cat-thumb" aria-hidden="true">{FIELD_IMG[i] && <img src={FIELD_IMG[i].lg} srcSet={`${FIELD_IMG[i].sm} 800w, ${FIELD_IMG[i].lg} 1600w`} sizes="(max-width: 900px) 100vw, 50vw" loading="lazy" decoding="async" alt="" width={1600} height={667} />}</div>
              <div className="cat-meta">
                <span className="mono" dir="ltr">{pad(i + 1)}</span>
                <h3>{s.k}</h3>
                <p>{s.v}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="section-head process-head">
          <p className="tag"><span className="tag-dot" />{c.process.eyebrow}</p>
          <SplitReveal text={c.process.title} className="section-title" />
        </div>
        <ol className="process">
          {c.process.steps.map((s, i) => (
            <li key={s.k} className="reveal">
              <span className="proc-num mono" dir="ltr">{pad(i + 1)}</span>
              <h3>{s.k}</h3>
              <p>{s.v}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function HumanAI({ caps }: { caps: Capabilities }) {
  const h = useContent().humanAI
  return (
    <section id="human-ai" className="band human-ai" aria-labelledby="hai-title">
      <div className="band-inner">
        <div className="section-head">
          <p className="tag"><span className="tag-dot" />{h.eyebrow}</p>
          <SplitReveal id="hai-title" text={h.title} className="section-title" />
          <p className="section-lede reveal">{h.body}</p>
        </div>
        <div className="hai-pair">
          <figure className="win win-sm reveal">
            <WinBar path="human" live={false} />
            <Scene caps={caps} className="orb-scene" tone="radial-gradient(circle, #6b5520, #05050a 60%)">
              {({ speed }) => <Suspense fallback={null}><Orb hue={160} speed={speed} scale={0.9} starDensity={0.6} /></Suspense>}
            </Scene>
            <figcaption>{h.legend[0]}</figcaption>
          </figure>
          <span className="hai-plus" aria-hidden="true">+</span>
          <figure className="win win-sm reveal">
            <WinBar path="ai" live={false} />
            <Scene caps={caps} className="orb-scene" tone="radial-gradient(circle, #135a55, #05050a 60%)">
              {({ speed }) => <Suspense fallback={null}><Orb hue={-80} speed={speed} scale={0.9} starDensity={0.6} /></Suspense>}
            </Scene>
            <figcaption>{h.legend[1]}</figcaption>
          </figure>
        </div>
        <div className="hai-joined">
          <p className="tag"><span className="tag-dot" />{h.joinedEyebrow}</p>
          <dl className="hai-parts">
            {h.parts.map((p, i) => (
              <div key={p.k} className="reveal">
                <dt><span className="mono" dir="ltr">{i === 0 ? '  ' : '+ '}</span>{p.k}</dt>
                <dd>{p.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

function Contact({ caps }: { caps: Capabilities }) {
  const c = useContent()
  const f = c.contact
  const [sent, setSent] = useState(false)
  return (
    <section id="contact" className="band contact" aria-labelledby="contact-title">
      <div className="band-inner">
        <div className="win contact-win">
          <WinBar path="contact" />
          <div className="contact-body">
            <Scene caps={caps} className="contact-scene" tone="radial-gradient(ellipse 90% 60% at 50% 110%, #0f6d68, #020809 70%)">
              {({ speed }) => <Suspense fallback={null}><Emerald hue={35} glow={0.7} speed={speed * 0.6} /></Suspense>}
            </Scene>
            <div className="contact-grid">
              <div className="contact-copy">
                <p className="tag"><span className="tag-dot" />{f.eyebrow}</p>
                <SplitReveal id="contact-title" text={f.title} />
                <p>{f.body}</p>
              </div>
              <form className="contact-form" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
                {sent ? (
                  <p className="form-done" role="status">{f.done}</p>
                ) : (
                  <>
                    <div className="field">
                      <input id="f-name" name="name" autoComplete="name" required placeholder=" " />
                      <label htmlFor="f-name">{f.name}</label>
                    </div>
                    <div className="field">
                      <input id="f-company" name="company" autoComplete="organization" placeholder=" " />
                      <label htmlFor="f-company">{f.company}</label>
                    </div>
                    <div className="field">
                      <input id="f-email" name="email" type="email" dir="ltr" autoComplete="email" required placeholder=" " />
                      <label htmlFor="f-email">{f.email}</label>
                    </div>
                    <div className="field field-select">
                      <label htmlFor="f-dim" className="static">{f.challenge}</label>
                      <select id="f-dim" name="dimension" defaultValue="">
                        <option value="" disabled>{f.choose}</option>
                        {c.dimensions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                        <option value="unsure">{f.unsure}</option>
                      </select>
                    </div>
                    <LumenCta type="submit" label={f.cta} hue={LUMEN_HUE} className="form-cta" />
                  </>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const c = useContent()
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <p className="footer-tagline">{c.footer.tagline}</p>
        <a href="#top" className="text-link">{c.footer.top}</a>
      </div>
      <p className="wordmark" dir="ltr" aria-hidden="true"><b>KON</b> Unlimited</p>
      <div className="footer-bottom">
        <span dir="ltr">© {new Date().getFullYear()} KON Unlimited</span>
        <span>{c.footer.note}</span>
        <span dir="ltr" className="mono">Scenes: ThreeUI Community (MIT)</span>
      </div>
    </footer>
  )
}

export default function App() {
  const caps = useMemo(detectCapabilities, [])
  const c = useContent()
  const lang = useStore((s) => s.lang)
  const root = useRef<HTMLDivElement>(null)
  const useIntro = !caps.reducedMotion
  const [introDone, setIntroDone] = useState(!useIntro)
  const onIntroDone = useCallback(() => setIntroDone(true), [])

  useEffect(() => {
    document.documentElement.dataset.tier = caps.tier
    const id = requestAnimationFrame(() => store.set({ ready: true }))
    return () => cancelAnimationFrame(id)
  }, [caps])

  useEffect(() => {
    if (caps.reducedMotion) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
        gsap.from(el, { y: 28, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
      })
    }, root)
    return () => ctx.revert()
  }, [caps, lang])

  useEffect(() => {
    if (!introDone || caps.reducedMotion) return
    const tw = gsap.fromTo('.hero-fade', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', stagger: 0.12, delay: 0.45 })
    return () => { tw.kill() }
  }, [introDone, caps])

  return (
    <div ref={root} className={`app${introDone ? ' is-in' : ''}`}>
      <a href="#main" className="skip">{c.meta.skip}</a>
      {useIntro && <Intro ready label={c.intro} onDone={onIntroDone} />}
      <div className="grain" aria-hidden="true" />
      <SmoothScroll enabled={!caps.reducedMotion && !caps.touch} />
      <Cursor />
      <Header />
      <main id="main" key={lang}>
        <Hero play={introDone} caps={caps} />
        <Story caps={caps} />
        <Services />
        <DiagnosticVisualization
          backdrop={
            <Scene caps={caps} className="fw-scene" tone="radial-gradient(circle at 70% 50%, #0b2a28, #020809 65%)">
              {({ speed }) => <Suspense fallback={null}><Bell hue={20} speed={speed} opacity={0.8} /></Suspense>}
            </Scene>
          }
        />
        <HumanAI caps={caps} />
        <CaseStudies caps={caps} />
        <Contact caps={caps} />
      </main>
      <Footer />
    </div>
  )
}
