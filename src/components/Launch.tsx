// Official launch pieces: the solution doors on the home page, the solution pages behind them,
// the team, the founder's current role, and the waypoints the travelling stone passes (edition b).
import { lazy, Suspense, useState } from 'react'
import { sendLead } from '../lib/lead'
import { launch, type DoorId, type DoorPage as DP } from '../content/launch'
import { useStore } from '../state/store'
import { EDITION } from '../edition'

const Solutions = lazy(() => import('./Solutions').then((m) => ({ default: m.Solutions })))

const ReShowcase = lazy(() => import('./ReShowcase').then((m) => ({ default: m.ReShowcase })))
const pad = (n: number) => String(n).padStart(2, '0')
export const DOOR_IDS: DoorId[] = ['realestate', 'investors', 'companies', 'people', 'founders', 'restaurants', 'clinics', 'salons', 'nurseries', 'factories', 'retail', 'perfume', 'jewellery', 'law', 'tools']

export function useLaunch() {
  return launch[useStore((s) => s.lang)]
}

/** An empty marker the travelling stone (edition b) glides to. Renders nothing in edition a. */
export function GemWay({ side = 'end' }: { side?: 'end' | 'start' }) {
  if (EDITION !== 'b') return null
  return <i className={`gem-way gem-way-${side}`} aria-hidden="true" />
}

function DoorMark({ id }: { id: DoorId }) {
  // One line drawing per door, drawn with the same hairline as the rest of the page.
  const d: Record<DoorId, string> = {
    realestate: 'M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5',
    investors: 'M4 18l5-5 4 3 7-8M15 8h5v5',
    companies: 'M4 20h16M6 20V6h7v14M13 10h5v10M8.5 9h2M8.5 12h2M8.5 15h2',
    people: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3.5 19c0-3.2 2.4-5.5 5.5-5.5s5.5 2.3 5.5 5.5M16 10.5a2.5 2.5 0 100-5M17 13.6c2.1.5 3.5 2.4 3.5 4.9',
    founders: 'M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z',
    salons: 'M3.5 6.5a2.5 2.5 0 105 0 2.5 2.5 0 10-5 0zM3.5 17.5a2.5 2.5 0 105 0 2.5 2.5 0 10-5 0zM8.2 7.7L20 17M8.2 16.3L20 7',
    restaurants: 'M7 3v7a2 2 0 002 2v9M5 3v5M9 3v5M16 21V3c-2.2 1.3-3.5 4-3.5 7.5S14 15 16 15',
    clinics: 'M12 21s-7-4.4-7-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 017 3.5C19 16.6 12 21 12 21zM12 10v5M9.5 12.5h5',
    nurseries: 'M12 4.5a2.5 2.5 0 100 5 2.5 2.5 0 100-5zM7.5 20v-3.5a4.5 4.5 0 019 0V20M4.5 20h15M5 12.5l2.5-1.5M19 12.5l-2.5-1.5',
    factories: 'M3 21h18M4 21V11l5 3v-3l5 3v-3l5 3V4h-3v7M8 17h1M12 17h1M16 17h1',
    retail: 'M4 9l1.5-5h13L20 9M4 9h16M4 9a2.7 2.7 0 005.3 0 2.7 2.7 0 005.4 0 2.7 2.7 0 005.3 0M5.5 12v9h13v-9M10 21v-5h4v5',
    perfume: 'M9 3h6v3H9zM10.5 6v2M13.5 6v2M7.5 9.5A2 2 0 019.5 8h5a2 2 0 012 1.5l1 9A2.2 2.2 0 0115.3 21H8.7a2.2 2.2 0 01-2.2-2.5zM9.5 14.5h5',
    jewellery: 'M7 4h10l3 5-8 11-8-11zM4 9h16M9.5 4L12 9l2.5-5M12 9v11',
    law: 'M12 4v16M5 20h14M6 8h12M6 8l-2.5 6h5zM18 8l-2.5 6h5z',
    tools: 'M6.5 3h11a1.5 1.5 0 011.5 1.5v15a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 015 19.5v-15A1.5 1.5 0 016.5 3zM8.5 6.5h7v3h-7zM9 13h.01M12 13h.01M15 13h.01M9 16.5h.01M12 16.5h.01M15 16.5h.01',
  }
  return (
    <svg className="door-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={d[id]} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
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
        ) : (
          <form className="lx-wl-form" data-reveal onSubmit={(e) => {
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
export function DoorPage({ id, sector }: { id: DoorId; sector?: string }) {
  const l = useLaunch()
  const p: DP = l.pages[id]
  const lang = useStore((s) => s.lang)
  return (
    <article className={`lx-page lx-page-${id}`}>
      <header className="lx-phero">
        <div className="wrap">
          <p className="rv-kicker">{p.eyebrow}</p>
          <h1 className="lx-ptitle"><span>{p.title[0]}</span><span>{p.title[1]}</span></h1>
          <p className="rv-sub">{p.lede}</p>
          <nav className="lx-pdoors" aria-label={l.doorsNav}>
            {l.doors.map((d) => (
              <a key={d.id} href={`#/${d.id}`} aria-current={d.id === id ? 'page' : undefined}>{d.n}</a>
            ))}
          </nav>
        </div>
      </header>

      {id === 'tools' ? (
        <Suspense fallback={<div className="page-wait" aria-busy="true" />}>
          <Solutions initial={sector} />
        </Suspense>
      ) : (
        <>
          {p.gains.length > 0 && (
            <section className="band lx-sol" aria-labelledby="sol-title">
              <div className="wrap">
                <header className="rv-head" data-reveal>
                  <p className="rv-eyebrow">{l.solK}</p>
                  <h2 id="sol-title" className="rv-h2">{p.gainsK}</h2>
                </header>
                <ol className="lx-sol-grid">
                  {p.gains.map((g, k) => (
                    <li key={g.t} className="lx-sol-card" data-reveal style={{ transitionDelay: `${(k % 3) * 70}ms` }}>
                      <span className="lx-sol-n" dir="ltr">{pad(k + 1)}</span>
                      <h3>{g.t}</h3>
                      <p>{g.b}</p>
                    </li>
                  ))}
                  <li className="lx-sol-card lx-sol-more" data-reveal>
                    <span className="lx-sol-n" aria-hidden="true">+</span>
                    <h3>{l.solMore.t}</h3>
                    <p>{l.solMore.b}</p>
                    <a href="#start" className="link-btn">{l.solMore.go} <span className="arr" aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span></a>
                  </li>
                </ol>
              </div>
            </section>
          )}

          {id === 'realestate' && (
            <Suspense fallback={<div className="page-wait" aria-busy="true" />}>
              <ReShowcase />
            </Suspense>
          )}

          {p.prices && (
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
