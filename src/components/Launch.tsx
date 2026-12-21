// Official launch pieces: the solution doors on the home page, the solution pages behind them,
// the team, the founder's current role, and the waypoints the travelling stone passes (edition b).
import { KonIcon } from './KonIcons'
import { lazy, Suspense, useEffect, useState } from 'react'
import { sendLead } from '../lib/lead'
import { launch, type DoorId, type DoorPage as DP } from '../content/launch'
import { useStore } from '../state/store'
import { EDITION } from '../edition'
import { KonShieldFull } from './Philosophy'
import { InvestorOffer } from './InvestorOffer'
import { SystemShowcase } from './SystemShowcase'
import { Crafted } from './Crafted'
import { SiteReel } from './SiteReel'

/** Prices stay in launch.ts but are hidden on the site (khalid 2026-12-21: no prices on packages; set after the decision session). */
const SHOW_PRICES = false

const Solutions = lazy(() => import('./Solutions').then((m) => ({ default: m.Solutions })))

const ReShowcase = lazy(() => import('./ReShowcase').then((m) => ({ default: m.ReShowcase })))
const pad = (n: number) => String(n).padStart(2, '0')
export const DOOR_IDS: DoorId[] = ['realestate', 'auctions', 'investors', 'companies', 'people', 'founders', 'restaurants', 'clinics', 'salons', 'nurseries', 'charities', 'factories', 'retail', 'perfume', 'jewellery', 'agencies', 'events', 'law', 'tools']

export function useLaunch() {
  return launch[useStore((s) => s.lang)]
}

/** An empty marker the travelling stone (edition b) glides to. Renders nothing in edition a. */
export function GemWay({ side = 'end' }: { side?: 'end' | 'start' }) {
  if (EDITION !== 'b') return null
  return <i className={`gem-way gem-way-${side}`} aria-hidden="true" />
}

function DoorMark({ id }: { id: DoorId }) {
  // Round 29: the KON icon family (KonIcons.tsx), with its facet signature
  return <KonIcon id={id} className="door-mark" />
}

export function RevealDoors() {
  const l = useLaunch()
  return (
    <section id="doors" className="band lx-doors" aria-labelledby="doors-title">
      <div className="wrap">
        <GemWay />
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{l.doorsK}</p>
          <h2 id="doors-title" className="rv-h2">{l.doorsTitle}</h2>
          <p className="rv-lede">{l.doorsLede}</p>
        </header>
        <ul className="lx-door-grid">
          {l.doors.map((d, k) => (
            <li key={d.id} data-reveal style={{ transitionDelay: `${(k % 4) * 60}ms` }}>
              <a href={`#/${d.id}`} className="lx-door">
                <span className="lx-door-top">
                  <DoorMark id={d.id} />
                  <span className="lx-door-n" dir="ltr">{pad(k + 1)}</span>
                </span>
                <b>{d.n}</b>
                <span className="lx-door-l">{d.line}</span>
                <span className="lx-door-go" aria-hidden="true">←</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Team() {
  const t = useLaunch().team
  return (
    <section id="team" className="band lx-team" aria-labelledby="team-title">
      <div className="wrap">
        <GemWay />
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{t.eyebrow}</p>
          <h2 id="team-title" className="rv-h2">{t.title}</h2>
          <p className="rv-lede">{t.lede}</p>
        </header>
        <ul className="lx-members">
          {t.members.map((m, k) => (
            <li key={m.name} className="lx-member" data-reveal style={{ transitionDelay: `${(k % 4) * 60}ms` }}>
              <span className="lx-mono" aria-hidden="true">{m.initials}</span>
              <div>
                <p className="lx-role">{m.role}</p>
                <h3>{m.name}</h3>
                <p className="lx-mb">{m.b}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="lx-purpose" data-reveal>
          <p className="lx-seal">{t.seal}</p>
          <p className="lx-purpose-k">{t.purposeK}</p>
          <ol>
            {t.purpose.map((p, k) => <li key={p}><span dir="ltr">{pad(k + 1)}</span>{p}</li>)}
          </ol>
        </div>
      </div>
    </section>
  )
}

export function FounderRole() {
  const r = useLaunch().founderRole
  return (
    <p className="lx-frole">
      <span className="lx-frole-k">{r.k}</span>
      <b>{r.t}</b>
      <span className="lx-frole-s">{r.s}</span>
    </p>
  )
}

/** Solutions mega-menu for the desktop header. */
export function DoorsMenu() {
  const l = useLaunch()
  return (
    <div className="nav-sol">
      <a href="#doors" className="nav-link nav-sol-btn" aria-haspopup="true"><span>{l.doorsNav}</span><i aria-hidden="true" /></a>
      <div className="nav-sol-panel" role="menu">
        {l.doors.map((d) => (
          <a key={d.id} href={`#/${d.id}`} role="menuitem">
            <DoorMark id={d.id} />
            <span><b>{d.n}</b><em>{d.line}</em></span>
          </a>
        ))}
      </div>
    </div>
  )
}

// A short waitlist that also asks interest and budget, so the first call starts with a plan
function Waitlist({ w, id }: { w: NonNullable<DP['waitlist']>; id: DoorId }) {
  const l = useLaunch()
  const lang = useStore((s) => s.lang)
  const [f, setF] = useState({ name: '', company: '', phone: '', interest: w.interests[0], budget: '', website: '' })
  const [done, setDone] = useState(false)
  const [shown, setShown] = useState(false) // round 44: the form opens on request, so the page stays short
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((o) => ({ ...o, [k]: e.target.value }))
  const ok = f.name.trim().length > 1 && f.phone.replace(/\D/g, '').length >= 8
  return (
    <section className="band lx-wl" aria-labelledby={`wl-${id}`}>
      <div className="wrap">
        <header className="rv-head" data-reveal>
          <p className="rv-eyebrow">{w.k}</p>
          <h2 id={`wl-${id}`} className="rv-h2">{w.t}</h2>
          <p className="rv-lede">{w.b}</p>
        </header>
        {done ? (
          <p className="lx-wl-done" role="status">{l.wl.done}</p>
        ) : !shown ? (
          <p className="lx-wl-open" data-reveal><button type="button" className="btn btn-primary" aria-expanded="false" onClick={() => setShown(true)}><span>{l.wl.send}</span></button></p>
        ) : (
          <form className="lx-wl-form" onSubmit={(e) => {
            e.preventDefault()
            if (!ok || f.website) return
            sendLead({ kind: 'waitlist', lang, name: f.name, phone: f.phone, company: f.company, title: `${l.pages[id].eyebrow} · ${f.interest}`, priority: f.budget, brief: `قائمة انتظار: ${l.pages[id].eyebrow}\nالاهتمام: ${f.interest}\nالميزانية: ${f.budget || '-'}` })
            setDone(true)
          }}>
            <label><span>{l.wl.name}</span><input required autoComplete="name" value={f.name} onChange={set('name')} /></label>
            <label><span>{l.wl.company}</span><input autoComplete="organization" value={f.company} onChange={set('company')} /></label>
            <label><span>{l.wl.phone}</span><input required type="tel" inputMode="tel" autoComplete="tel" dir="ltr" value={f.phone} onChange={set('phone')} /></label>
            <fieldset><legend>{l.wl.interest}</legend>
              <div className="lx-wl-chips">{w.interests.map((x) => (
                <button type="button" key={x} aria-pressed={f.interest === x} onClick={() => setF((o) => ({ ...o, interest: x }))}>{x}</button>
              ))}</div>
            </fieldset>
            <fieldset><legend>{l.wl.budget}</legend>
              <div className="lx-wl-chips">{w.budgets.map((x) => (
                <button type="button" key={x} aria-pressed={f.budget === x} onClick={() => setF((o) => ({ ...o, budget: x }))}>{x}</button>
              ))}</div>
            </fieldset>
            <input className="lx-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set('website')} />
            <button type="submit" className="btn btn-primary" disabled={!ok}><span>{l.wl.send}</span></button>
            <p className="lx-wl-note">{l.wl.privacy}</p>
          </form>
        )}
      </div>
    </section>
  )
}

function Rules({ list }: { list: string[] }) {
  return <ul className="lx-rules">{list.map((r) => <li key={r}>{r}</li>)}</ul>
}

/** One solution page: what changes for you, how we go, and the related tools. */
/** Round 36 (khalid: "in each sector highlight a حل مميز with a soft subtle glow"): the one solution
 *  per sector that best shows what KON does there. It leads the list and carries a quiet glow. */
const STAR: Partial<Record<string, number>> = {
  realestate: 4, investors: 3, companies: 0, people: 0, founders: 0, salons: 3, charities: 0, restaurants: 1, clinics: 0, nurseries: 2, factories: 0, retail: 0, perfume: 0, jewellery: 2, agencies: 3, law: 1, auctions: 2, events: 1,
}
function starFirst<T>(list: T[], star?: number): [T, boolean][] {
  const all = list.map((g, i) => [g, i === star] as [T, boolean])
  return star == null || star >= list.length ? all : [all[star], ...all.filter((_, i) => i !== star)]
}

/** Round 44 (khalid chose "Full system round"): the signature solution stays a full card; the rest of the
 *  system reads as quiet rows the visitor opens one at a time, so a phone page is about half as long. */
function SolSystem({ gains, star, id }: { gains: DP['gains']; star?: number; id: DoorId }) {
  const l = useLaunch()
  const lang = useStore((s) => s.lang)
  const list = starFirst(gains, star)
  const [open, setOpen] = useState(-1)
  const head = list[0]?.[1] ? list[0] : null
  const rest = head ? list.slice(1) : list
  return (
    <div className="lx-sys">
      {head && (
        <div className="lx-sol-card is-star lx-sys-star" data-reveal>
          <span className="lx-sol-star">{lang === 'ar' ? 'حل مميز' : 'Signature solution'}</span>
          <h3>{head[0].t}</h3>
          <p>{head[0].b}</p>
        </div>
      )}
      <ul className="lx-acc" data-reveal>
        {rest.map(([g], k) => {
          const on = open === k
          const pid = `acc-${id}-${k}`
          return (
            <li key={g.t} className={on ? 'is-open' : ''}>
              <h3>
                <button type="button" aria-expanded={on} aria-controls={pid} onClick={() => setOpen(on ? -1 : k)}>
                  <span className="lx-acc-n" dir="ltr">{pad(k + (head ? 2 : 1))}</span>
                  <span className="lx-acc-t">{g.t}</span>
                  <i className="lx-acc-i" aria-hidden="true" />
                </button>
              </h3>
              <div id={pid} className="lx-acc-b" role="region" hidden={!on}><p>{g.b}</p></div>
            </li>
          )
        })}
        <li className="lx-acc-more">
          <p><b>{l.solMore.t}</b> {l.solMore.b}</p>
          <a href="#start" className="link-btn">{l.solMore.go} <span className="arr" aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span></a>
        </li>
      </ul>
    </div>
  )
}

function After90({ p }: { p: DP }) {
  const l = useLaunch()
  return (
    <section className="band lx-after" aria-label={l.afterK}>
      <div className="wrap lx-after-in">
        {p.after && (
          <div className="lx-after-list" data-reveal>
            <p className="rv-eyebrow">{l.afterK}</p>
            <ol>{p.after.map((x, k) => <li key={x}><span dir="ltr">{pad(k + 1)}</span>{x}</li>)}</ol>
          </div>
        )}
        {p.proof && (
          <a className="lx-proofline" href="#/work" data-reveal>
            <span className="lx-proof-k">{l.proofK} · {p.proof.s}</span>
            <b dir="ltr">{p.proof.n}</b>
            <span className="lx-proof-l">{p.proof.l}</span>
          </a>
        )}
      </div>
    </section>
  )
}

/** Round 47 (khalid: every sector shows real problem solving and results as a service): the one result we
 *  commit to in this sector, how it is measured, and how part of the fee is tied to it. No prices here. */
function Raas({ p }: { p: DP }) {
  const r = useLaunch().raas
  if (!p.raas) return null
  return (
    <section className="band lx-raas" aria-labelledby={`raas-${p.id}`}>
      <div className="wrap">
        <div className="lx-raas-card" data-reveal>
          <p className="rv-eyebrow">{r.k}</p>
          <h2 id={`raas-${p.id}`} className="rv-h2">{r.t}</h2>
          <dl className="lx-raas-dl">
            <div><dt>{r.rK}</dt><dd>{p.raas.r}</dd></div>
            <div><dt>{r.mK}</dt><dd>{p.raas.m}</dd></div>
          </dl>
          <ol className="lx-raas-steps">{r.steps.map((x, k) => <li key={x}><span dir="ltr">{pad(k + 1)}</span>{x}</li>)}</ol>
          <p className="lx-raas-note">{r.note}</p>
        </div>
      </div>
    </section>
  )
}

export function DoorPage({ id, sector }: { id: DoorId; sector?: string }) {
  const l = useLaunch()
  const p: DP = l.pages[id]
  const lang = useStore((s) => s.lang)
  // Each page gets its own tab title and description (search results and shared links).
  useEffect(() => {
    const md = document.querySelector('meta[name="description"]')
    const prevT = document.title, prevD = md?.getAttribute('content') ?? ''
    document.title = `${p.eyebrow.split(' · ')[0]} · ${lang === 'ar' ? 'كُن KON Unlimited' : 'KON Unlimited'}`
    md?.setAttribute('content', `${p.title.join(' ')}. ${p.lede}`)
    return () => { document.title = prevT; md?.setAttribute('content', prevD) }
  }, [p, lang])
  return (
    <article className={`lx-page lx-page-${id}`}>
      <header className="lx-phero">
        <div className="wrap">
          <p className="rv-kicker">{p.eyebrow}</p>
          <h1 className="lx-ptitle"><span>{p.title[0]}</span><span>{p.title[1]}</span></h1>
          <p className="rv-sub">{p.lede}</p>
          {p.mind && (
            <aside className="lx-mind">
              <p className="lx-mind-k"><span>{l.mindK}</span><b>{p.mind[0]}</b></p>
              <p className="lx-mind-b">{p.mind[1]}</p>
            </aside>
          )}
          {/* round 36 (khalid: "too distracting"): the cloud of 15 sector pills under the title is gone;
              the other sectors sit quietly in the footer and the menu */}
        </div>
      </header>

      {id === 'tools' ? (
        <Suspense fallback={<div className="page-wait" aria-busy="true" />}>
          <Solutions initial={sector} />
        </Suspense>
      ) : (
        <>
          {p.showcase && <SystemShowcase s={p.showcase} />}
          {p.reel && <SiteReel r={p.reel} />}
          {p.gains.length > 0 && (
            <section className="band lx-sol" aria-labelledby="sol-title">
              <div className="wrap">
                <header className="rv-head" data-reveal>
                  <p className="rv-eyebrow">{l.solK}</p>
                  <h2 id="sol-title" className="rv-h2">{p.gainsK}</h2>
                </header>
                <SolSystem gains={p.gains} star={STAR[id]} id={id} />
              </div>
            </section>
          )}

          {p.crafted && <Crafted c={p.crafted} />}
          {id === 'investors' && <InvestorOffer />}
          {id === 'investors' && <KonShieldFull />}
          {(p.after || p.proof) && <After90 p={p} />}
          {p.raas && <Raas p={p} />}

          {id === 'realestate' && (
            <Suspense fallback={<div className="page-wait" aria-busy="true" />}>
              <ReShowcase />
            </Suspense>
          )}

          {SHOW_PRICES && p.prices && (
            <section className="band re-prices lx-prices" aria-labelledby={`pr-${id}`}>
              <div className="wrap">
                <header className="rv-head" data-reveal>
                  <p className="rv-eyebrow">{p.prices.k}</p>
                  <h2 id={`pr-${id}`} className="rv-h2">{p.prices.title}</h2>
                </header>
                <ul className="re-price-grid">
                  {p.prices.items.map((x, k) => (
                    <li key={x.n} className={`re-price${x.hot ? ' re-hot' : ''}`} data-reveal style={{ transitionDelay: `${k * 70}ms` }}>
                      <p className="re-pn">{x.n}</p>
                      <p className="re-pp"><b>{x.price}</b><span>{x.unit}</span></p>
                      <p className="re-pb">{x.b}</p>
                    </li>
                  ))}
                </ul>
                <p className="lx-note re-pnote">{p.prices.note}</p>
              </div>
            </section>
          )}

          {p.partner && (
            <section className="band lx-partner" aria-labelledby={`pa-${id}`}>
              <div className="wrap">
                <div className="lx-partner-card" data-reveal>
                  <p className="rv-eyebrow">{p.partner.k}</p>
                  <h2 id={`pa-${id}`} className="rv-h2">{p.partner.t}</h2>
                  <p className="rv-lede">{p.partner.b}</p>
                  <ul>{p.partner.list.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              </div>
            </section>
          )}

          {p.compare && (
            <section className="band lx-compare" aria-labelledby="cmp-title">
              <div className="wrap">
                <p className="rv-eyebrow">{p.compare.k}</p>
                <h2 id="cmp-title" className="rv-h2">{p.compare.title}</h2>
                <div className="lx-table" role="table" data-reveal>
                  <div className="lx-tr lx-th" role="row">
                    <span role="columnheader" />
                    <span role="columnheader" className="lx-us">{p.compare.us}</span>
                    <span role="columnheader">{p.compare.them}</span>
                  </div>
                  {p.compare.rows.map((r) => (
                    <div className="lx-tr" role="row" key={r[0]}>
                      <span role="rowheader">{r[0]}</span>
                      <span role="cell" className="lx-us">{r[1]}</span>
                      <span role="cell">{r[2]}</span>
                    </div>
                  ))}
                </div>
                <p className="lx-note">{p.compare.note}</p>
              </div>
            </section>
          )}

          {p.steps && (
            <section className="band lx-psteps" aria-label={p.stepsK}>
              <div className="wrap">
                <p className="rv-eyebrow">{p.stepsK}</p>
                <ol className="rv-steps lx-steps" style={{ gridTemplateColumns: `repeat(${p.steps.length}, minmax(0, 1fr))` }}>
                  {p.steps.map((s, k) => (
                    <li key={s.t} className="rv-step" data-reveal style={{ transitionDelay: `${k * 80}ms` }}>
                      <span className="rv-step-n" dir="ltr">{pad(k + 1)}</span>
                      <h3>{s.t}</h3>
                      <p>{s.b}</p>
                    </li>
                  ))}
                </ol>
                {p.rules && <Rules list={p.rules} />}
              </div>
            </section>
          )}
          {p.quote && (
            <section className="band lx-quote">
              <div className="wrap"><p className="lx-quote-t" data-reveal>{p.quote}</p></div>
            </section>
          )}
          {!p.steps && p.rules && (
            <section className="band lx-psteps"><div className="wrap"><Rules list={p.rules} /></div></section>
          )}

          {p.extra && (
            <section className="band lx-extra" aria-label={p.extra.k}>
              <div className="wrap">
                <a className="lx-extra-card" href={p.extra.href} target="_blank" rel="noopener" data-reveal>
                  <span className="rv-eyebrow">{p.extra.k}</span>
                  <b>{p.extra.t}</b>
                  <span className="lx-extra-b">{p.extra.b}</span>
                  <span className="lx-extra-go">{p.extra.cta} <span aria-hidden="true">{lang === 'ar' ? '↖' : '↗'}</span></span>
                  {p.extra.note && <em>{p.extra.note}</em>}
                </a>
              </div>
            </section>
          )}

          {p.waitlist && <Waitlist w={p.waitlist} id={id} />}

          {p.tools && (
            <section className="band lx-ptools">
              <div className="wrap">
                <a href={`#/tools/${p.tools.sector}`} className="link-btn">{l.toolsK}: {p.tools.cta} <span className="arr" aria-hidden="true">←</span></a>
              </div>
            </section>
          )}
        </>
      )}

      <section className="band lx-pcta">
        <div className="wrap lx-pcta-in" data-reveal>
          <p className="lx-pcta-t">{p.cta}</p>
          <p className="lx-pcta-b">{l.pageCta.b}</p>
          <a href="#start" className="btn btn-primary"><span>{l.pageCta.go}</span></a>
        </div>
      </section>
    </article>
  )
}
