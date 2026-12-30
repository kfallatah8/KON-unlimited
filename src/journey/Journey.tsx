import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { addSlot, gem, onRevealed, type GemMode } from '../lib/gemBus'
import { copy, slogan, EMAIL, HALQA, WHATSAPP, type Copy, type Lang } from './content'
import { Sectors } from './Sectors'
import { Onboard } from './Onboard'
import { sendLead } from '../lib/lead'
import { startSilk } from './Silk'
import { Steps } from './Parts'
import { Chapter, Lines, Title } from './Kit'
import { WhoPage } from './Who'
import { Home } from './Home'
import { DeptPage, DEPTS } from './Depts'
import { ar as plural, CASE_IDS, childrenOf, forest, HUE, Leaf, MARK, Network, onwardOf, X, type Node } from './Forest'

const readLang = (): Lang => {
  try {
    if (location.hash === '#en') return 'en'
    if (location.hash === '#ar') return 'ar'
    return localStorage.getItem('kon-lang') === 'en' ? 'en' : 'ar'
  } catch { return 'ar' }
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
      import('../components/Diamond').then((m) => { if (!dead) stop = m.startDiamond({ reduced, touch, high, edition: 'a' }) }).catch(() => fallback())
    }
    // The drawn outline is only a fallback: it appears if the real stone has not arrived, never before it.
    const fallback = () => { if (!document.querySelector('.gem-slot.gl-on')) document.documentElement.classList.add('no-gem') }
    const id = window.setTimeout(go, 120)
    const late = window.setTimeout(fallback, 6000)
    return () => { dead = true; clearTimeout(id); clearTimeout(late); stop?.(); gem.drive = null; document.documentElement.classList.remove('no-gem') }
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

function Header({ c, lang, setLang, here }: { c: Copy; lang: Lang; setLang: (l: Lang) => void; here: string }) {
  const [open, setOpen] = useState(false)
  const links = lang === 'ar'
    ? [['#/who', 'من نحن'], ['#/begin', 'كيف نعمل'], ['#/doors', 'القطاعات'], ['#/cases', 'أعمالنا']]
    : [['#/who', 'About'], ['#/begin', 'How we work'], ['#/doors', 'Sectors'], ['#/cases', 'Work']]
  const depts: string[][] = [...DEPTS[lang].map((d) => [`#/${d.id}`, d.menu, d.t[1]]), ['#/partner', lang === 'ar' ? 'الشراكات' : 'Partnerships', lang === 'ar' ? 'من تعمل معه لتكبرا معا' : 'Who you work with to grow together']]
  const [dd, setDd] = useState(false)
  const ddRef = useRef<HTMLSpanElement>(null)
  useEffect(() => { setDd(false) }, [here])
  useEffect(() => {
    if (!dd) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDd(false); ddRef.current?.querySelector('button')?.focus() } }
    const c = (e: MouseEvent) => { if (!ddRef.current?.contains(e.target as Element)) setDd(false) }
    addEventListener('keydown', k); addEventListener('click', c)
    return () => { removeEventListener('keydown', k); removeEventListener('click', c) }
  }, [dd])
  const top = here.split('/')[0]
  useEffect(() => { setOpen(false) }, [here])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', k); document.documentElement.classList.add('is-menu')
    document.querySelector<HTMLAnchorElement>('#jh-sheet a')?.focus()
    return () => { removeEventListener('keydown', k); document.documentElement.classList.remove('is-menu') }
  }, [open])
  const cur = (h: string) => (h.slice(2) === top ? 'page' : undefined)
  return (
    <header className={`jh${open ? ' is-open' : ''}`}>
      <a className="jh-logo" href="#/" aria-label="KON Unlimited">
        <b>كُن</b>
        <span className="jh-for" aria-label={lang === 'ar' ? 'لحلول الأعمال وللبحث والتطوير' : 'Business Solutions, Research and Development'}>
          <i aria-hidden="true">{lang === 'ar' ? 'لحلول الأعمال' : 'Business Solutions'}</i>
          <i aria-hidden="true">{lang === 'ar' ? 'للبحث والتطوير' : 'Research & Development'}</i>
        </span>
      </a>
      <nav className="jh-nav" aria-label={lang === 'ar' ? 'رئيسي' : 'Main'}>
        <span className="jh-links">
          {links.map(([h, t]) => <a key={h} href={h} aria-current={cur(h)}>{t}</a>)}
          <span className="jh-dd" ref={ddRef}>
            <button type="button" aria-expanded={dd} aria-controls="jh-dd" aria-current={depts.some(([h]) => cur(h)) ? 'page' : undefined} onClick={() => setDd(!dd)}>
              {lang === 'ar' ? 'الأقسام' : 'Departments'}<i aria-hidden="true" />
            </button>
            <span className="jh-dd-p" id="jh-dd" hidden={!dd}>
              {depts.map(([h, t, s]) => <a key={h} href={h} aria-current={cur(h)}><b>{t}</b><span>{s}</span></a>)}
            </span>
          </span>
        </span>
        <button type="button" className="jh-lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={c.meta.switchLabel}>{c.meta.switchTo}</button>
        <a className="jh-start" href="#start">{c.meta.start}</a>
        <button type="button" className="jh-menu" aria-expanded={open} aria-controls="jh-sheet" onClick={() => setOpen(!open)}>
          <span>{open ? (lang === 'ar' ? 'إغلاق' : 'Close') : (lang === 'ar' ? 'القائمة' : 'Menu')}</span><i aria-hidden="true" />
        </button>
      </nav>
      <div className="jh-sheet" id="jh-sheet" hidden={!open}>
        <ul>
          <li><a href="#/" aria-current={top === '' ? 'page' : undefined}>{lang === 'ar' ? 'الرئيسية' : 'Home'}</a></li>
          {links.map(([h, t]) => <li key={h}><a href={h} aria-current={cur(h)}>{t}</a></li>)}
          <li><a href="#/own">{lang === 'ar' ? 'أنظمتنا الجاهزة' : 'Ready systems'}</a></li>
          <li><a href="#/price">{lang === 'ar' ? 'كيف نتفق على القيمة' : 'How we agree on value'}</a></li>
          <li><a href="#/team">{lang === 'ar' ? 'الفريق' : 'Team'}</a></li>
        </ul>
        <div className="jh-sheet-d">
          <p className="lab">{lang === 'ar' ? 'أقسام كُن' : 'KON departments'}</p>
          <ul>{depts.map(([h, t]) => <li key={h}><a href={h} aria-current={cur(h)}>{t}</a></li>)}</ul>
        </div>
        <a className="btn is-solid" href="#start" onClick={() => setOpen(false)}>{c.meta.start}</a>
      </div>
      <div className="jp" aria-hidden="true"><i /></div>
    </header>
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
      <Steps steps={b.steps} />
      <div className="reads">
        <figure className="begin-stone" data-r>
          <GemSlot mode="interactive" label={c.hero.gem} />
          <blockquote>{b.quote.map((l, i) => <span className="l" key={i}>{l}</span>)}</blockquote>
          <figcaption>
            <span className="lab">{b.readsK}</span>
            <ul className="chips">{b.reads.slice(0, 4).map((r, i) => <li key={i}>{r.k}</li>)}</ul>
          </figcaption>
        </figure>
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

function Cases({ c, lang }: { c: Copy; lang: Lang }) {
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
            <div className="cases-in">
              <p>{it.saw}</p>
              <a className="go" href={`#/cases/${CASE_IDS[i]}`}>{X(lang).story}<i aria-hidden="true" /></a>
            </div>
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

function Own({ c }: { c: Copy }) {
  const o = c.own
  return (
    <Chapter n="07" id="own" q={o.q} title={o.title} lede={o.lede}>
      <p className="lab" data-r>{o.venturesK}</p>
      <div className="own">
        {o.ventures.map((b, i) => (
          <a key={b.id} href={`#/own/${b.id}`} className="own-card" data-r style={{ ['--i' as string]: i % 2, ['--hue' as string]: HUE[b.id] }}>
            <svg className="own-mark" viewBox="0 0 48 48" aria-hidden="true">{MARK[b.id]}</svg>
            <span className="own-tag">{b.tag}</span>
            <span className="own-name"><span>{o.with}</span><i aria-hidden="true">×</i><b>{b.x}</b></span>
            <span className="own-line">{b.line}</span>
            <span className="own-foot"><span className="own-status"><i aria-hidden="true" />{b.status}</span><span className="own-more">{o.more}</span></span>
          </a>
        ))}
      </div>
      <div className="sys-h" data-r>
        <p className="lab">{o.systemsK}</p>
        <p>{o.systemsB}</p>
      </div>
      <ul className="sys">
        {o.systems.map((b, i) => {
          return (
            <li key={b.id} data-r style={{ ['--i' as string]: i % 2 }}>
              <a href={`#/own/${b.id}`}>
                <span className="sys-name"><b>{b.x}</b><em>{b.tag}</em></span>
                <span className="sys-line">{b.line}</span>
                <span className="sys-end"><i className="sys-go" aria-hidden="true" /></span>
              </a>
            </li>
          )
        })}
      </ul>
    </Chapter>
  )
}

function Price({ c }: { c: Copy }) {
  const p = c.price
  return (
    <Chapter n="05" id="price" q={p.q} title={p.title} lede={p.lede}>
      <Steps gold steps={p.steps} last={
        <div className="blank" aria-hidden="true">
          <span className="blank-line"><i /></span>
          <span className="blank-cur">{c === copy.en ? 'SAR' : 'ريال'}</span>
        </div>
      } />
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
            <span className={'team-ph' + (m.photo ? ' has-photo' : '')} aria-hidden={m.photo ? undefined : true}>
              {m.photo ? <img src={m.photo} alt={m.name} width={480} height={600} loading="lazy" decoding="async" /> : <b>{m.name.trim()[0]}</b>}
            </span>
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
      <Network lang={lang} />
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

function Founder({ c, page }: { c: Copy; page?: boolean }) {
  const f = c.founder
  return (
    <section className="ch founder" id="founder" aria-label={f.k}>
      <div className="wrap">
        {page ? <h1 className="ttl founder-h1" data-r>{f.k}</h1> : <p className="lab" data-r>{f.k}</p>}
        <div className="founder-t">
          {f.paragraphs.map((p, i) => <p key={i} data-r>{p}</p>)}
        </div>
        <p className="punch" data-r>{f.punch}</p>
        <p className="sign" data-r><b>{f.name}</b><span>{f.role}</span>{f.roleSub && <span>{f.roleSub}</span>}</p>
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

type Row = Node & { more?: string }

function Rows({ rows }: { rows: Row[] }) {
  return (
    <>
      {rows.map((it, i) => (
        <li key={it.path} data-r style={{ ['--i' as string]: i % 5 }}>
          <a href={`#/${it.path}`}>
            <span className="map-n">{it.n}</span>
            <span className="map-q">{it.q}</span>
            <span className="map-t">{it.title}{it.more && <em>{it.more}</em>}</span>
            <i className="map-go" aria-hidden="true" />
          </a>
        </li>
      ))}
    </>
  )
}

/** Everything, for the reader who wants to check every corner. */
function All({ nodes, lang }: { nodes: Node[]; lang: Lang }) {
  const x = X(lang)
  const tops = nodes.filter((n) => !n.path.includes('/'))
  return (
    <section className="ch all" id="all" aria-labelledby="all-t">
      <div className="wrap">
        <header className="ch-h">
          <p className="ch-q" data-r><span className="ch-n" dir="ltr">{nodes.length}</span><span className="ch-qt">{x.all}</span></p>
          <Title lines={x.allT} id="all-t" />
          <p className="lede" data-r><Lines t={x.allL} /></p>
        </header>
        <div className="all-g">
          {tops.map((t) => {
            const kids = childrenOf(nodes, t.path)
            return (
              <section key={t.path} data-r>
                <h3><a href={`#/${t.path}`}><span className="map-n">{t.n}</span>{t.q}</a></h3>
                <p>{t.title}</p>
                {kids.length > 0 && <ul>{kids.map((k) => <li key={k.path}><a href={`#/${k.path}`}>{k.q}</a></li>)}</ul>}
              </section>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Onward({ path, nodes, c, lang }: { path: string; nodes: Node[]; c: Copy; lang: Lang }) {
  const x = X(lang)
  const inside = path.includes('/') || ['doors', 'cases', 'own'].includes(path) ? [] : childrenOf(nodes, path)
  const next = onwardOf(nodes, path)
  return (
    <nav className="onward" aria-label={x.from}>
      <div className="wrap">
        {inside.length > 0 && (
          <>
            <p className="lab is-gold" data-r>{x.inside}</p>
            <ul className="is-inside"><Rows rows={inside} /></ul>
          </>
        )}
        {next.length > 0 && (
          <>
            <p className="lab" data-r>{x.from}</p>
            <ul><Rows rows={next} /></ul>
          </>
        )}
        <div className="onward-end" data-r>
          <div className="oe-t">
            <h2 className="sx-h2 is-s">{c.start.title.join(' ')}</h2>
            <p>{c.start.lede}</p>
          </div>
          <p className="oe-go">
            <a className="btn is-solid" href="#start">{c.meta.start}</a>
            <a className="go is-back" href="#/all">{x.all}<i aria-hidden="true" /></a>
          </p>
        </div>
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
  const nodes = useMemo(() => forest(c, lang), [c, lang])
  const index = useMemo(() => nodes.filter((n) => !n.path.includes('/')).map((n) => ({ id: n.path, q: n.q, n: n.n })), [nodes])
  const here = route.open === 'all' ? 'all' : nodes.some((n) => n.path === route.open) ? route.open : ''
  const top = here.split('/')[0]
  const at = index.findIndex((x) => x.id === top)
  useEffect(() => {
    if (here) { scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); return }
    if (route.anchor) document.getElementById(route.anchor)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  }, [here, route.anchor])
  const page: Record<string, React.ReactNode> = {
    who: <WhoPage c={c} lang={lang} />, doors: <Doors c={c} lang={lang} />, need: <Need c={c} />, begin: <Begin c={c} />, price: <Price c={c} />,
    cases: <Cases c={c} lang={lang} />, own: <Own c={c} />, team: <Team c={c} />, partner: <Partner c={c} lang={lang} />,
    lab: <DeptPage id="lab" lang={lang} />, knowledge: <DeptPage id="knowledge" lang={lang} />,
    talent: <DeptPage id="talent" lang={lang} />, community: <DeptPage id="community" lang={lang} />,
  }
  const sub = here.includes('/')
  const x = X(lang)
  return (
    <div className="jr" key={lang}>
      <a className="skip" href="#what">{c.meta.skip}</a>
      <Header c={c} lang={lang} setLang={setLang} here={here === 'all' ? 'all' : here} />
      {here ? (
        <main className="layer" key={here}>
          <p className="layer-back">
            {sub
              ? <a className="go is-back" href={`#/${top}`}>{index[at]?.q}<i aria-hidden="true" /></a>
              : <a className="go is-back" href={here === 'all' ? '#top' : '#/all'}>{here === 'all' ? x.back : x.all}<i aria-hidden="true" /></a>}
          </p>
          {here === 'all' ? <All nodes={nodes} lang={lang} /> : sub ? <Leaf path={here} c={c} lang={lang} founder={<Founder c={c} page />} /> : page[here]}
          {here !== 'all' && <Onward path={here} nodes={nodes} c={c} lang={lang} />}
        </main>
      ) : (
        <main>
          <Home c={c} lang={lang} nodes={nodes} stone={<><span className="aura" aria-hidden="true"><i /><i /><i /></span><GemSlot mode="interactive" label={c.hero.gem} /></>} />
          <Start c={c} lang={lang} />
        </main>
      )}
      <Footer c={c} />
      <div className="veil" aria-hidden="true" />
    </div>
  )
}
