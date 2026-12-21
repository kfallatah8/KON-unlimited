import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { addSlot, gem, onRevealed, type GemMode } from '../lib/gemBus'
import { copy, slogan, EMAIL, WHATSAPP, type Copy, type Lang } from './content'
import { Drum } from './Drum'
import { Weave } from './Weave'
import { Onboard } from './Onboard'

const readLang = (): Lang => {
  try {
    if (location.hash === '#en') return 'en'
    if (location.hash === '#ar') return 'ar'
    return localStorage.getItem('kon-lang') === 'en' ? 'en' : 'ar'
  } catch { return 'ar' }
}

/** Lines of a string: "\n" in the copy is a deliberate break (the Arabic carries no commas). */
export function Lines({ t }: { t: string }) {
  return <>{t.split('\n').map((l, i) => <span className="l" key={i}>{l}</span>)}</>
}

/** A heading whose lines rise out of a mask, one after the other. */
function Title({ lines, as: Tag = 'h2', id }: { lines: string[]; as?: 'h1' | 'h2'; id?: string }) {
  return (
    <Tag className="ttl" id={id} data-r>
      {lines.map((l, i) => (
        <span className="ln" key={i} style={{ ['--i' as string]: i }}><span>{l}</span></span>
      ))}
    </Tag>
  )
}

/** Every chapter opens with the question the reader is already asking. */
function Chapter({ n, id, q, title, lede, ask, children, wide }: {
  n: string; id: string; q: string; title: string[]; lede?: string; ask?: string; children: React.ReactNode; wide?: boolean
}) {
  return (
    <section className={`ch${wide ? ' ch-wide' : ''}`} id={id} aria-labelledby={`${id}-t`}>
      <div className="wrap">
        <header className="ch-h">
          <p className="ch-q" data-r>
            <span className="ch-n">{n}</span>
            {ask && <span className="ch-ask">{ask}</span>}
            <span className="ch-qt">{q}</span>
          </p>
          <Title lines={title} id={`${id}-t`} />
          {lede && <p className="lede" data-r><Lines t={lede} /></p>}
        </header>
        {children}
      </div>
    </section>
  )
}

function Poster() {
  return (
    <svg className="gem-poster" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="jp-a" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#2a2823" /><stop offset="0.6" stopColor="#12110f" /><stop offset="1" stopColor="#070706" />
        </linearGradient>
      </defs>
      <path d="M54 72h92l28 26-74 76-74-76z" fill="url(#jp-a)" stroke="rgba(194,168,120,.35)" strokeWidth="0.6" />
      <path d="M26 98h148M54 72l22 26 24-26 24 26 22-26M76 98l24 76 24-76" fill="none" stroke="rgba(194,168,120,.22)" strokeWidth="0.5" />
    </svg>
  )
}

function GemSlot({ mode, label }: { mode: GemMode; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => (ref.current ? addSlot({ el: ref.current, mode }) : undefined), [mode])
  return <div ref={ref} className={`gem-slot gem-${mode}`} role="img" aria-label={label}><Poster /></div>
}

function useGem() {
  useEffect(() => {
    // The page decides how far the stone has turned: coal at the first screen, a diamond by the end.
    gem.drive = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? scrollY / max : 0
      const t = Math.min(1, Math.max(0, (p - 0.04) / 0.8))
      return t * t * (3 - 2 * t) * 0.94
    }
    let stop: (() => void) | undefined
    let dead = false
    const go = () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      const touch = matchMedia('(pointer: coarse)').matches
      const high = !touch && (navigator.hardwareConcurrency || 4) >= 8
      import('../components/Diamond').then((m) => { if (!dead) stop = m.startDiamond({ reduced, touch, high, edition: 'a' }) }).catch(() => {})
    }
    const id = window.setTimeout(go, 700)
    return () => { dead = true; clearTimeout(id); stop?.(); gem.drive = null }
  }, [])
}

/** Adds .in to [data-r] elements as they enter, and keeps the thin progress line and header state. */
function usePage(lang: Lang) {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-r]:not(.in)')]
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return }
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [lang])
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('.jp i')
    const root = document.documentElement
    let raf = 0, last = scrollY
    const run = () => {
      raf = 0
      const max = root.scrollHeight - innerHeight
      const p = max > 0 ? Math.min(1, scrollY / max) : 0
      if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`
      root.classList.toggle('scrolled', scrollY > 24)
      root.classList.toggle('hdr-away', scrollY > last && scrollY > innerHeight * 0.6)
      last = scrollY
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(run) }
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    run()
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
}

function Header({ c, lang, setLang }: { c: Copy; lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <header className="jh">
      <a className="jh-logo" href="#top" aria-label="KON Unlimited">
        <b>كُن</b><span>KON UNLIMITED</span>
      </a>
      <nav className="jh-nav" aria-label={lang === 'ar' ? 'رئيسي' : 'Main'}>
        <button type="button" className="jh-lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={c.meta.switchLabel}>{c.meta.switchTo}</button>
        <a className="jh-start" href="#start">{c.meta.start}</a>
      </nav>
      <div className="jp" aria-hidden="true"><i /></div>
    </header>
  )
}

function Hero({ c }: { c: Copy }) {
  const [done, setDone] = useState(gem.revealed)
  useEffect(() => onRevealed(() => setDone(true)), [])
  return (
    <section className="hero" id="top" aria-labelledby="hero-t">
      <div className="wrap hero-in">
        <div className="hero-copy">
          <p className="kicker" data-r>{c.hero.kicker}</p>
          <Title as="h1" id="hero-t" lines={c.hero.title} />
          <p className="hero-sub" data-r><Lines t={c.hero.sub} /></p>
        </div>
        <div className="hero-stone" data-r>
          <GemSlot mode="interactive" label={c.hero.gem} />
          <p className="hint" aria-live="polite"><i aria-hidden="true" />{done ? c.start.done : c.hero.hint}</p>
        </div>
      </div>
      <a className="cue" href="#who" data-r><span>{c.hero.cue}</span><i aria-hidden="true" /></a>
    </section>
  )
}

function Who({ c }: { c: Copy }) {
  const w = c.who
  return (
    <Chapter n="01" id="who" q={w.q} ask={c.ask} title={w.title} lede={w.lede}>
      <ol className="rows">
        {w.rows.map((r, i) => (
          <li key={i} data-r style={{ ['--i' as string]: i }}>
            <span className="rows-n">{String(i + 1).padStart(2, '0')}</span>
            <h3>{r.k}</h3>
            <p><Lines t={r.b} /></p>
          </li>
        ))}
      </ol>
      <p className="anchor" data-r><Lines t={w.anchor} /></p>
    </Chapter>
  )
}

function Need({ c }: { c: Copy }) {
  const n = c.need
  return (
    <Chapter n="02" id="need" q={n.q} title={n.title} lede={n.lede}>
      <div className="paths">
        {n.paths.map((p, i) => (
          <article key={i} data-r style={{ ['--i' as string]: i }}>
            <p className="paths-k">{p.k}</p>
            <h3>{p.t}</h3>
            <p className="paths-b"><Lines t={p.b} /></p>
            <p className="paths-get"><i aria-hidden="true" />{p.get}</p>
          </article>
        ))}
      </div>
      <div className="out">
        <p className="lab" data-r>{n.forK}</p>
        <ul>
          {n.outcomes.map((o, i) => <li key={i} data-r style={{ ['--i' as string]: i }}>{o}</li>)}
        </ul>
      </div>
    </Chapter>
  )
}

function Begin({ c }: { c: Copy }) {
  const b = c.begin
  return (
    <Chapter n="03" id="begin" q={b.q} title={b.title} lede={b.lede}>
      <div className="begin">
        <ol className="five">
          {b.questions.map((q, i) => (
            <li key={i} data-r style={{ ['--i' as string]: i }}><span>{i + 1}</span>{q}</li>
          ))}
        </ol>
        <figure className="begin-stone" data-r>
          <GemSlot mode="interactive" label={c.hero.gem} />
          <blockquote>{b.quote.map((l, i) => <span className="l" key={i}>{l}</span>)}</blockquote>
        </figure>
      </div>
      <p className="lab" data-r>{b.stepsK}</p>
      <ol className="steps" data-r>
        {b.steps.map((s, i) => (
          <li key={i} style={{ ['--i' as string]: i }}>
            <i aria-hidden="true" />
            <h3>{s.k}</h3>
            <p>{s.b}</p>
          </li>
        ))}
      </ol>
    </Chapter>
  )
}

function Craft({ c }: { c: Copy }) {
  const k = c.craft
  return (
    <Chapter n="04" id="craft" q={k.q} title={k.title} lede={k.lede}>
      <Weave threads={k.threads} cols={k.cols} hint={k.hint} />
      <p className="anchor" data-r><Lines t={k.anchor} /></p>
    </Chapter>
  )
}

function Doors({ c, lang }: { c: Copy; lang: Lang }) {
  const d = c.doors
  return (
    <Chapter n="05" id="doors" q={d.q} title={d.title} lede={d.lede} wide>
      <Drum items={d.items} open={d.open} prev={d.prev} next={d.next} lang={lang} />
      <p className="tail" data-r>{d.tail} <a href="#start">{d.tailGo}</a></p>
    </Chapter>
  )
}

function Cases({ c }: { c: Copy }) {
  const k = c.cases
  return (
    <Chapter n="06" id="cases" q={k.q} title={k.title} lede={k.lede}>
      <div className="cases">
        {k.items.map((it, i) => (
          <article key={i} data-r>
            <header>
              <p className="cases-tag">{it.tag}</p>
              <h3>{it.name}</h3>
              <p className="cases-m"><b dir="ltr">{it.metric}</b><span>{it.metricLabel}</span></p>
            </header>
            <dl>
              <div><dt>{k.wasK}</dt><dd>{it.was}</dd></div>
              <div className="is-saw"><dt>{k.sawK}</dt><dd>{it.saw}</dd></div>
              <div><dt>{k.didK}</dt><dd>{it.did}</dd></div>
            </dl>
          </article>
        ))}
      </div>
      <p className="tail" data-r><a href="/site.html#/work">{k.all}</a></p>
    </Chapter>
  )
}

function Trust({ c }: { c: Copy }) {
  const t = c.trust
  return (
    <Chapter n="07" id="trust" q={t.q} title={t.title} lede={t.lede}>
      <ul className="pledge">
        {t.rows.map((r, i) => (
          <li key={i} data-r style={{ ['--i' as string]: i % 2 }}>
            <h3>{r.k}</h3>
            <p>{r.b}</p>
          </li>
        ))}
      </ul>
    </Chapter>
  )
}

function Team({ c }: { c: Copy }) {
  const t = c.team
  return (
    <Chapter n="08" id="team" q={t.q} title={t.title} lede={t.lede}>
      <ul className="team">
        {t.members.map((m, i) => (
          <li key={i} data-r style={{ ['--i' as string]: i % 4 }}>
            <p className="team-r">{m.role}</p>
            <h3>{m.name}</h3>
            <p className="team-b">{m.b}</p>
          </li>
        ))}
      </ul>
      <p className="behind" data-r><Lines t={t.behind} /></p>
      <aside className="talent" data-r>
        <div>
          <p className="lab">{t.talentK}</p>
          <h3>{t.talentT}</h3>
          <p><Lines t={t.talentB} /></p>
        </div>
        <a className="go" href="/site.html#/talent">{t.talentGo}<i aria-hidden="true" /></a>
      </aside>
    </Chapter>
  )
}

function Founder({ c }: { c: Copy }) {
  const f = c.founder
  return (
    <section className="ch founder" id="founder" aria-label={f.k}>
      <div className="wrap">
        <p className="lab" data-r>{f.k}</p>
        <div className="founder-t">
          {f.paragraphs.map((p, i) => <p key={i} data-r>{p}</p>)}
        </div>
        <p className="punch" data-r>{f.punch}</p>
        <p className="sign" data-r><b>{f.name}</b><span>{f.role}</span><span>{f.roleSub}</span></p>
      </div>
    </section>
  )
}

function Start({ c, lang }: { c: Copy; lang: Lang }) {
  const s = c.start
  return (
    <section className="ch start" id="start" aria-labelledby="start-t">
      <div className="wrap">
        <div className="start-stone" data-r>
          <GemSlot mode="full" label={c.hero.gem} />
          <p className="hint is-done"><i aria-hidden="true" />{s.done}</p>
        </div>
        <header className="ch-h">
          <Title lines={s.title} id="start-t" />
          <p className="lede" data-r><Lines t={s.lede} /></p>
        </header>
        <Onboard c={c} lang={lang} />
      </div>
    </section>
  )
}

function Footer({ c }: { c: Copy }) {
  return (
    <footer className="jf">
      <div className="wrap">
        <p className="jf-mark" aria-hidden="true">كُن</p>
        <p className="jf-slogan" dir="ltr" lang="en">{slogan}</p>
        <nav aria-label="footer">
          {c.foot.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          <a href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a>
          <a href={`https://wa.me/${WHATSAPP}`} rel="noopener" target="_blank">WhatsApp</a>
        </nav>
        <p className="jf-legal">© {new Date().getFullYear()} {c.foot.legal} · {c.foot.rights}</p>
      </div>
    </footer>
  )
}

export default function Journey() {
  const [lang, setL] = useState<Lang>(readLang)
  const setLang = useCallback((l: Lang) => {
    try { localStorage.setItem('kon-lang', l) } catch { /* private mode */ }
    setL(l)
  }, [])
  const c = copy[lang]
  useLayoutEffect(() => {
    const r = document.documentElement
    r.lang = lang
    r.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = c.meta.title
  }, [lang, c])
  usePage(lang)
  useGem()
  return (
    <div className="jr" key={lang}>
      <a className="skip" href="#who">{c.meta.skip}</a>
      <Header c={c} lang={lang} setLang={setLang} />
      <main>
        <Hero c={c} />
        <Who c={c} />
        <Need c={c} />
        <Begin c={c} />
        <Craft c={c} />
        <Doors c={c} lang={lang} />
        <Cases c={c} />
        <Trust c={c} />
        <Team c={c} />
        <Founder c={c} />
        <Start c={c} lang={lang} />
      </main>
      <Footer c={c} />
    </div>
  )
}
