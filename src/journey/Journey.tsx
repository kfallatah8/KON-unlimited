import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { addSlot, gem, onRevealed, type GemMode } from '../lib/gemBus'
import { copy, slogan, EMAIL, HALQA, WHATSAPP, type Brand, type Copy, type Lang } from './content'
import { Sectors } from './Sectors'
import { Onboard } from './Onboard'
import { sendLead } from '../lib/lead'
import { startSilk } from './Silk'
import { Index, Seq } from './Parts'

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
function usePage(lang: Lang, view: string) {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-r]:not(.in)')]
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return }
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [lang, view])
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
        <b>كُن</b>
        <span className="jh-for" aria-label={lang === 'ar' ? 'لحلول الأعمال وللبحث والتطوير' : 'Business Solutions, Research and Development'}>
          <i aria-hidden="true">{lang === 'ar' ? 'لحلول الأعمال' : 'Business Solutions'}</i>
          <i aria-hidden="true">{lang === 'ar' ? 'للبحث والتطوير' : 'Research & Development'}</i>
        </span>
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
          <span className="aura" aria-hidden="true"><i /><i /><i /></span>
          <GemSlot mode="interactive" label={c.hero.gem} />
          <p className="hint" aria-live="polite"><i aria-hidden="true" />{done ? c.start.done : c.hero.hint}</p>
        </div>
      </div>
      <a className="cue" href="#map" data-r><span>{c.hero.cue}</span><i aria-hidden="true" /></a>
    </section>
  )
}

function Who({ c }: { c: Copy }) {
  const w = c.who
  return (
    <Chapter n="01" id="who" q={w.q} ask={c.ask} title={w.title} lede={w.lede}>
      <div className="pillars" data-r>
        <ul>
          {w.pillars.map((r, i) => (
            <li key={i}><h3>{r.k}</h3><p>{r.b}</p></li>
          ))}
        </ul>
      </div>
    </Chapter>
  )
}

function Need({ c }: { c: Copy }) {
  const n = c.need
  return (
    <Chapter n="03" id="need" q={n.q} title={n.title} lede={n.lede}>
      <div className="paths is-3">
        {n.paths.map((p, i) => (
          <article key={i} data-r style={{ ['--i' as string]: i }}>
            <p className="paths-k">{p.k}</p>
            <h3>{p.t}</h3>
            <p className="paths-b"><Lines t={p.b} /></p>
            <p className="paths-get"><i aria-hidden="true" />{p.get}</p>
          </article>
        ))}
      </div>
      <div className="docs" data-r>
        <p className="lab">{n.docsK}</p>
        <ul className="chips">{n.docs.map((d, i) => <li key={i}>{d}</li>)}</ul>
      </div>
    </Chapter>
  )
}

function Begin({ c }: { c: Copy }) {
  const b = c.begin
  return (
    <Chapter n="04" id="begin" q={b.q} title={b.title} lede={b.lede}>
      <Seq steps={b.steps} label={b.q} prev={c.doors.prev} next={c.doors.next} />
      <div className="reads">
        <figure className="begin-stone" data-r>
          <GemSlot mode="interactive" label={c.hero.gem} />
          <blockquote>{b.quote.map((l, i) => <span className="l" key={i}>{l}</span>)}</blockquote>
          <figcaption>
            <span className="lab">{b.readsK}</span>
            <ul className="chips">{b.reads.slice(0, 4).map((r, i) => <li key={i}>{r.k}</li>)}</ul>
          </figcaption>
        </figure>
        <div className="reads-ours" data-r>
          <p className="lab is-gold">{b.oursK}</p>
          <p className="reads-b">{b.oursB}</p>
          <ol className="reads-l is-ours">
            {b.ours.map((r, i) => (
              <li key={i}><i aria-hidden="true">{i + 1}</i><b>{r.k}</b><span>{r.b}</span></li>
            ))}
          </ol>
        </div>
      </div>
    </Chapter>
  )
}

function Doors({ c, lang }: { c: Copy; lang: Lang }) {
  const d = c.doors
  return (
    <Chapter n="02" id="doors" q={d.q} title={d.title} lede={d.lede} wide>
      <Sectors items={d.items} open={d.open} lang={lang} />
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
      <aside className="yours" data-r>
        <p><Lines t={k.yours} /></p>
        <a className="go" href="#start">{k.yoursGo}<i aria-hidden="true" /></a>
      </aside>
    </Chapter>
  )
}

// Each of KON's own brands carries its own colour and mark, so the list reads as a family, not a feature grid.
const HUE: Record<string, string> = {
  taqassi: '214 160 112', aura: '190 170 236', wasifa: '232 182 190', jewel: '236 222 184',
}
const MARK: Record<string, React.ReactNode> = {
  taqassi: <><circle cx="24" cy="24" r="15" /><path d="M24 4v9M24 35v9M4 24h9M35 24h9" /><circle cx="24" cy="24" r="2.2" /></>,
  aura: <><circle cx="24" cy="24" r="5" /><circle cx="24" cy="24" r="11" opacity=".7" /><circle cx="24" cy="24" r="17" opacity=".4" /><circle cx="24" cy="24" r="22" opacity=".2" /></>,
  wasifa: <><circle cx="18" cy="26" r="11" /><circle cx="30" cy="26" r="11" /><path d="M21 9l3-4 3 4-3 3z" /></>,
  jewel: <><path d="M12 16h24l8 8-20 20L4 24z" /><path d="M4 24h40M12 16l6 8 6-8 6 8 6-8M18 24l6 20 6-20" /></>,
}

function Sheet({ b, c, onClose }: { b: Brand | null; c: Copy; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (b && !d.open) d.showModal()
    if (!b && d.open) d.close()
  }, [b])
  const o = c.own
  return (
    <dialog ref={ref} className="sheet" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose() }}
      style={b ? { ['--hue' as string]: HUE[b.id] } : undefined} aria-labelledby="sheet-t">
      {b && (
        <div className="sheet-in">
          <button type="button" className="sheet-x" onClick={onClose} aria-label={o.close}><i aria-hidden="true" /></button>
          <svg className="own-mark" viewBox="0 0 48 48" aria-hidden="true">{MARK[b.id]}</svg>
          <p className="own-name" id="sheet-t"><span>{o.with}</span><i aria-hidden="true">×</i><b>{b.x}</b></p>
          <p className="sheet-line">{b.line}</p>
          <dl>
            <div><dt>{o.gapK}</dt><dd>{b.gap}</dd></div>
            <div><dt>{o.whyK}</dt><dd>{b.why}</dd></div>
            <div><dt>{o.givesK}</dt><dd><ul>{b.gives?.map((g, i) => <li key={i}>{g}</li>)}</ul></dd></div>
          </dl>
          <p className="own-status"><i aria-hidden="true" />{b.status}</p>
          {b.links && <p className="sheet-links">{b.links.map((l) => <a className="go" key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}<i aria-hidden="true" /></a>)}</p>}
        </div>
      )}
    </dialog>
  )
}

function Own({ c }: { c: Copy }) {
  const o = c.own
  const [open, setOpen] = useState<Brand | null>(null)
  return (
    <Chapter n="07" id="own" q={o.q} title={o.title} lede={o.lede}>
      <p className="lab" data-r>{o.venturesK}</p>
      <div className="own">
        {o.ventures.map((b, i) => (
          <button type="button" key={b.id} className="own-card" data-r style={{ ['--i' as string]: i % 2, ['--hue' as string]: HUE[b.id] }} onClick={() => setOpen(b)} aria-haspopup="dialog">
            <svg className="own-mark" viewBox="0 0 48 48" aria-hidden="true">{MARK[b.id]}</svg>
            <span className="own-tag">{b.tag}</span>
            <span className="own-name"><span>{o.with}</span><i aria-hidden="true">×</i><b>{b.x}</b></span>
            <span className="own-line">{b.line}</span>
            <span className="own-foot"><span className="own-status"><i aria-hidden="true" />{b.status}</span><span className="own-more">{o.more}</span></span>
          </button>
        ))}
      </div>
      <div className="sys-h" data-r>
        <p className="lab">{o.systemsK}</p>
        <p>{o.systemsB}</p>
      </div>
      <ul className="sys">
        {o.systems.map((b, i) => {
          const l = b.links?.[0]
          const ext = l && l.href.startsWith('http')
          const body = (
            <>
              <span className="sys-name"><b>{b.x}</b><em>{b.tag}</em></span>
              <span className="sys-line">{b.line}</span>
              <span className="sys-end">{l ? <i className="sys-go" aria-hidden="true" /> : null}</span>
            </>
          )
          return (
            <li key={b.id} data-r style={{ ['--i' as string]: i % 2 }}>
              {l ? <a href={l.href} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>{body}</a> : <div>{body}</div>}
            </li>
          )
        })}
      </ul>
      <Sheet b={open} c={c} onClose={() => setOpen(null)} />
    </Chapter>
  )
}

function Price({ c }: { c: Copy }) {
  const p = c.price
  return (
    <Chapter n="05" id="price" q={p.q} title={p.title} lede={p.lede}>
      <Seq gold steps={p.steps} label={p.q} prev={c.doors.prev} next={c.doors.next} last={
        <div className="blank" aria-hidden="true">
          <span className="blank-line"><i /></span>
          <span className="blank-cur">{c === copy.en ? 'SAR' : 'ريال'}</span>
        </div>
      } />
      <div className="qa" data-r>
        {p.rows.map((r, i) => (
          <details key={i} name="kon-price">
            <summary><span>{r.k}</span><i aria-hidden="true" /></summary>
            <p>{r.b}</p>
          </details>
        ))}
      </div>
      <ul className="vows" data-r>{c.trust.rows.map((r, i) => <li key={i}>{r.k}</li>)}</ul>
      <p className="anchor" data-r><Lines t={p.anchor} /></p>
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

function Partner({ c, lang }: { c: Copy; lang: Lang }) {
  const p = c.partner
  const [type, setType] = useState('')
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [phone, setPhone] = useState('')
  const [add, setAdd] = useState('')
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(false)
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const digits = phone.replace(/[^\d+]/g, '')
    if (!name.trim() || digits.length < 9) { setErr(true); return }
    sendLead({ kind: 'contact', lang, name: name.trim(), phone: digits, company: company.trim(), title: `${p.formK} · ${type || '-'}`, brief: add.trim() || '-' })
    setDone(true)
  }
  return (
    <Chapter n="09" id="partner" q={p.q} title={p.title} lede={p.lede}>
      <div className="pt">
        <p className="pt-rule" data-r><Lines t={p.rule} /></p>
        {done ? (
          <div className="ob pt-form is-done" role="status"><h3>{p.okT}</h3><p>{p.okB}</p></div>
        ) : (
          <form className="ob pt-form" data-r onSubmit={send} noValidate>
            <p className="lab is-gold">{p.formK}</p>
            <h3 id="pt-q">{p.typeK}</h3>
            <div className="ob-opts" role="radiogroup" aria-labelledby="pt-q">
              {p.types.map((o) => (
                <button key={o} type="button" role="radio" aria-checked={type === o} className={type === o ? 'is-on' : undefined} onClick={() => setType(o)}><i aria-hidden="true" />{o}</button>
              ))}
            </div>
            <div className="ob-fields">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={c.start.namePh} aria-label={c.start.namePh} autoComplete="name" />
              <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder={c.start.companyPh} aria-label={c.start.companyPh} autoComplete="organization" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={c.start.phonePh} aria-label={c.start.phonePh} inputMode="tel" autoComplete="tel" dir="ltr" />
              <textarea rows={2} value={add} onChange={(e) => setAdd(e.target.value)} placeholder={p.addPh} aria-label={p.addPh} maxLength={600} />
              {err && <p className="ob-err" role="alert">{p.need}</p>}
            </div>
            <button type="submit" className="btn">{p.send}</button>
          </form>
        )}
      </div>
      <a className="learn" href={HALQA} target="_blank" rel="noopener" data-r>
        <span className="own-name"><span>{c.own.with}</span><i aria-hidden="true">×</i><b>{lang === 'ar' ? 'حلقة' : 'Halqa'}</b></span>
        <span className="learn-b"><b>{p.learnT}</b>{p.learnB}</span>
        <span className="go">{p.learnGo}<i aria-hidden="true" /></span>
      </a>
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

// Where each page leads: the reader can walk on, or loop back through whatever they care about.
const NEXT: Record<string, string[]> = {
  who: ['doors', 'begin', 'team'], doors: ['need', 'own', 'cases'], need: ['begin', 'price', 'own'], begin: ['price', 'cases', 'who'],
  price: ['cases', 'need', 'begin'], cases: ['own', 'price', 'doors'], own: ['doors', 'partner', 'need'], team: ['partner', 'who', 'cases'], partner: ['team', 'own', 'who'],
}

function useRoute() {
  const read = () => {
    const h = location.hash
    if (h.startsWith('#/')) return { open: h.slice(2), anchor: '' }
    const a = h.slice(1)
    return { open: '', anchor: a === 'en' || a === 'ar' ? '' : a }
  }
  const [r, setR] = useState(read)
  useEffect(() => {
    const on = () => setR(read())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r
}

/** The home is a table of contents: nine words, each a door into its own page. */
function Contents({ items, c }: { items: { id: string; n: string; q: string; title: string }[]; c: Copy }) {
  return (
    <section className="map" id="map" aria-label={c.ask}>
      <div className="wrap">
        <ol>
          {items.map((it, i) => (
            <li key={it.id} data-r style={{ ['--i' as string]: i % 5 }}>
              <a href={`#/${it.id}`}>
                <span className="map-n">{it.n}</span>
                <span className="map-q">{it.q}</span>
                <span className="map-t">{it.title}</span>
                <i className="map-go" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Onward({ id, items, c, lang }: { id: string; items: { id: string; n: string; q: string; title: string }[]; c: Copy; lang: Lang }) {
  const next = (NEXT[id] || []).map((x) => items.find((it) => it.id === x)).filter(Boolean) as typeof items
  return (
    <nav className="onward" aria-label={lang === 'ar' ? 'ومن هنا' : 'From here'}>
      <div className="wrap">
        <p className="lab" data-r>{lang === 'ar' ? 'ومن هنا' : 'From here'}</p>
        <ul>
          {next.map((it) => (
            <li key={it.id} data-r><a href={`#/${it.id}`}><span className="map-n">{it.n}</span><span className="map-q">{it.q}</span><span className="map-t">{it.title}</span><i className="map-go" aria-hidden="true" /></a></li>
          ))}
        </ul>
        <p className="onward-end" data-r>
          <a className="btn" href="#start">{c.meta.start}</a>
          <a className="go is-back" href="#map">{lang === 'ar' ? 'كل الصفحات' : 'All pages'}<i aria-hidden="true" /></a>
        </p>
      </div>
    </nav>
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
  const route = useRoute()
  usePage(lang, route.open)
  useGem()
  useEffect(() => startSilk(document.body), [])
  const index = useMemo(() => ([
    ['who', c.who.q], ['doors', c.doors.q], ['need', c.need.q], ['begin', c.begin.q], ['price', c.price.q],
    ['cases', c.cases.q], ['own', c.own.q], ['team', c.team.q], ['partner', c.partner.q],
  ] as const).map(([id, q], i) => ({ id, q, n: String(i + 1).padStart(2, '0'), title: (c[id] as { title: string[] }).title.join(lang === 'ar' ? '  ' : ' ') })), [c, lang])
  const at = index.findIndex((x) => x.id === route.open)
  useEffect(() => {
    if (at >= 0) { scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); return }
    if (route.anchor) document.getElementById(route.anchor)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  }, [at, route.anchor, route.open])
  const page: Record<string, React.ReactNode> = {
    who: <><Who c={c} /><Founder c={c} /></>, doors: <Doors c={c} lang={lang} />, need: <Need c={c} />, begin: <Begin c={c} />, price: <Price c={c} />,
    cases: <Cases c={c} />, own: <Own c={c} />, team: <Team c={c} />, partner: <Partner c={c} lang={lang} />,
  }
  return (
    <div className="jr" key={lang}>
      <a className="skip" href="#map">{c.meta.skip}</a>
      <Header c={c} lang={lang} setLang={setLang} />
      {at >= 0 ? (
        <main className="layer" key={route.open}>
          <p className="layer-back"><a className="go is-back" href="#map">{lang === 'ar' ? 'كل الصفحات' : 'All pages'}<i aria-hidden="true" /></a></p>
          {page[route.open]}
          <Onward id={route.open} items={index} c={c} lang={lang} />
        </main>
      ) : (
        <main>
          <Hero c={c} />
          <Contents items={index} c={c} />
          <Start c={c} lang={lang} />
        </main>
      )}
      <Footer c={c} />
      <div className="veil" aria-hidden="true" />
      {at >= 0 && <Index items={index} label={c.ask} current={at} />}
    </div>
  )
}
