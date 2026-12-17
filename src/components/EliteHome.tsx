// «مو كل قيمة تبان من أول نظرة» in the version C concept: each chapter is a window with one live
// object inside, and the windows stack as the story moves. Here the windows are cabinet vitrines
// (brass hairlines, an engraved label bar) and every object is the same brass instrument in a new
// pose, so the 3D reads as one family. Details open as a paper dossier, so each window stays short.
// The hero renders without browser-only work, so scripts/prerender.mjs can paint it from HTML.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { inst, type PoseId } from '../lib/instBus'
import { posthog } from '../lib/posthog'
import {
  EL_CTA, POSE, close, fields, founder, investors, invest, journey, partner, principles, process, result, way, work,
} from '../content/elite'
import { Line, Stage, ar2 } from './EliteHero'

/* ---------- dossier (details on paper) ---------- */

function Dossier({ id, label, title, open, onClose, children }: { id: string; label: string; title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      document.documentElement.classList.add('el-locked')
    }
    if (!open && d.open) d.close()
  }, [open])
  useEffect(() => {
    const d = ref.current
    if (!d) return
    const onC = () => { document.documentElement.classList.remove('el-locked'); onClose() }
    d.addEventListener('close', onC)
    return () => d.removeEventListener('close', onC)
  }, [onClose])
  return (
    <dialog ref={ref} className="el-dossier" aria-labelledby={`${id}-dt`} onClick={(e) => { if (e.target === ref.current) ref.current?.close() }}>
      <div className="el-doc">
        <header className="el-doc-head">
          <p className="el-doc-label">{label}</p>
          <h3 id={`${id}-dt`} className="el-doc-title">{title}</h3>
          <button type="button" className="el-doc-x" onClick={() => ref.current?.close()}><span>إغلاق</span><i aria-hidden="true" /></button>
        </header>
        <div className="el-doc-body">{children}</div>
      </div>
    </dialog>
  )
}

/* ---------- window ---------- */

const WIN_FRAME = (w: boolean): [number, number, number] => (w ? [-0.5, 0.02, 0.8] : [0, 0.5, 0.82])
/** Solo windows (not stacked) grow with their text; on phones the object sits above the text. */
const SOLO_FRAME = (w: boolean): [number, number, number] => (w ? [-0.5, 0.02, 0.8] : [0, 0, 0.84])

interface WinProps {
  id: string
  n: number
  pose: PoseId
  label: string
  title: string[]
  lead?: ReactNode
  more?: string
  dossier?: ReactNode
  solo?: boolean
  frame?: (w: boolean) => [number, number, number]
  children?: ReactNode
}

function Window({ id, n, pose, label, title, lead, more, dossier, solo, frame = solo ? SOLO_FRAME : WIN_FRAME, children }: WinProps) {
  const [open, setOpen] = useState(false)
  const onClose = useRef(() => setOpen(false)).current
  return (
    <article id={id} className={`el-ch${solo ? ' el-solo' : ''}`} aria-labelledby={`${id}-t`}>
      <div className="el-win">
        <div className="el-bar" aria-hidden="true">
          <span className="el-bar-n">№ {ar2(n)}</span>
          <span className="el-bar-l">{label}</span>
          <span className="el-bar-m" dir="ltr">KON</span>
        </div>
        <div className="el-win-body">
          <Stage pose={pose} frame={frame} />
          <div className="el-shade" aria-hidden="true" />
          <div className="el-panel">
            <p className="el-label"><span className="el-label-n">{ar2(n)}</span>{label}</p>
            <h2 id={`${id}-t`} className="el-h2">{title.map((l) => <span key={l} className="el-h2-l">{l}</span>)}</h2>
            {lead && <p className="el-lead">{lead}</p>}
            {children}
            {more && (
              <button
                type="button"
                className="el-more"
                aria-haspopup="dialog"
                onClick={() => { setOpen(true); posthog.capture('home_dossier_opened', { chapter: id }) }}
              >
                <span>{more}</span><i aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
      {more && <Dossier id={id} label={label} title={more} open={open} onClose={onClose}>{dossier}</Dossier>}
    </article>
  )
}

/* ---------- the stacked chapters ---------- */

function JourneyPanel() {
  const [cut, setCut] = useState(inst.focus)
  const pickStage = (k: number) => {
    setCut(k)
    inst.setFocus(k)
    posthog.capture('home_journey_stage', { stage: journey.stages[k][0] })
  }
  return (
    <div className="el-journey">
      <p className="el-ask">{journey.ask}</p>
      <div className="el-tabs" role="tablist" aria-label="مراحل الرحلة">
        {journey.stages.map(([t], k) => (
          <button key={t} type="button" role="tab" aria-selected={k === cut} className={`${k === cut ? 'is-on' : ''}${k > cut ? ' is-after' : ''}`} onClick={() => pickStage(k)}>
            <i aria-hidden="true" /><span>{t}</span>
          </button>
        ))}
      </div>
      <div className="el-tabq" role="tabpanel" key={cut}>
        <p><b>{journey.stages[cut][0]}</b> {journey.stages[cut][1]}</p>
        <span className="el-flag">{cut < 4 ? journey.flag : journey.flagLast}</span>
      </div>
      <p className="el-quote"><Line s={journey.quote} /></p>
    </div>
  )
}

function Mandates() {
  const [m, setM] = useState(0)
  const cur = investors.mandates[m]
  return (
    <div className="el-mandates">
      <p className="el-doc-k">{investors.ask}</p>
      <div className="el-tabs el-tabs-4" role="tablist" aria-label="نوع المستثمر">
        {investors.mandates.map((x, k) => (
          <button key={x.k} type="button" role="tab" aria-selected={k === m} className={k === m ? 'is-on' : ''} onClick={() => setM(k)}>
            <i aria-hidden="true" /><span>{x.k}</span>
          </button>
        ))}
      </div>
      <div className="el-mandate" role="tabpanel" key={m}>
        <p className="el-mandate-who">{cur.who}</p>
        <p className="el-mandate-need">{cur.need}</p>
        <p className="el-mandate-give"><b>{investors.giveK}</b>{cur.give}</p>
      </div>
    </div>
  )
}

function MeasureFig() {
  // Concept only, no numbers: time runs right to left (RTL), the line climbs after the start.
  const f = partner.fig
  const X = (v: number) => 480 - v * 450
  const Y = (v: number) => 236 - v * 210
  const act: [number, number][] = [[0, 0.3], [0.12, 0.31], [0.24, 0.29], [0.36, 0.3], [0.5, 0.35], [0.62, 0.45], [0.74, 0.56], [0.86, 0.64], [1, 0.74]]
  const d = act.map(([x, y], k) => `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('')
  const thr = 0.42
  const area = `M${X(0.58)} ${Y(thr)} ` + act.filter(([x]) => x >= 0.62).map(([x, y]) => `L${X(x).toFixed(1)} ${Y(Math.max(thr, y)).toFixed(1)}`).join(' ') + ` L${X(1)} ${Y(thr)} Z`
  return (
    <svg viewBox="0 0 500 280" className="el-fig" role="img" aria-label={f.aria}>
      <line className="f-axis" x1={X(0)} x2={X(1)} y1={Y(0)} y2={Y(0)} />
      <line className="f-start" x1={X(0.5)} x2={X(0.5)} y1="14" y2={Y(0)} />
      <text className="f-muted" x={X(0.5) - 8} y="24" textAnchor="start">{f.start}</text>
      <path className="f-area" d={area} />
      <line className="f-base" x1={X(0)} x2={X(1)} y1={Y(0.3)} y2={Y(0.3)} />
      <line className="f-thr" x1={X(0.5)} x2={X(1)} y1={Y(thr)} y2={Y(thr)} />
      <path className="f-line" d={d} />
      <circle className="f-dot" cx={X(1)} cy={Y(0.74)} r="6" />
      <text className="f-muted" x={X(0)} y={Y(0.3) + 24} textAnchor="start">{f.base}</text>
      <text className="f-brass" x={X(1)} y={Y(thr) + 24} textAnchor="end">{f.line}</text>
      <text className="f-ink" x={X(0.8)} y={Y(0.455)} textAnchor="middle">{f.gain}</text>
      <text className="f-muted" x={X(0.25)} y={Y(0) + 26} textAnchor="middle">{f.before}</text>
      <text className="f-muted" x={X(0.75)} y={Y(0) + 26} textAnchor="middle">{f.after}</text>
    </svg>
  )
}

/** Scales and dims each window a little as the next one slides over it (version C's stack). */
function useStack(host: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = host.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const wins = [...el.querySelectorAll<HTMLElement>('.el-ch')]
    let raf = 0
    const run = () => {
      raf = 0
      const vh = window.innerHeight
      wins.forEach((w, i) => {
        const next = wins[i + 1]
        if (!next) return
        const top = next.getBoundingClientRect().top
        const k = Math.min(1, Math.max(0, (vh - top) / (vh - 90)))
        w.style.setProperty('--k', k.toFixed(3))
      })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(run) }
    run()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [host])
}

export function EliteStory() {
  const ref = useRef<HTMLElement>(null)
  useStack(ref)
  return (
    <section ref={ref} className="el-story" aria-label="القراءة">
      <Window id="result" n={1} pose={POSE.result} label={result.label} title={result.title}
        frame={(w) => (w ? [-0.5, 0.02, 0.8] : [0, 0.64, 0.6])}>
        <ul className="el-rows">
          {result.rows.map(([a, b]) => <li key={a}><span className="el-rows-a">{a}</span><span className="el-rows-b">{b}</span></li>)}
        </ul>
        <p className="el-line"><Line s={result.line} /></p>
      </Window>

      <Window id="journey" n={2} pose={POSE.journey} label={journey.label} title={journey.title} lead={journey.lead}
        frame={(w) => (w ? [-0.48, 0.04, 0.88] : [0, 0.56, 0.96])}>
        <JourneyPanel />
      </Window>

      <Window id="invest" n={3} pose={POSE.invest} label={invest.label} title={invest.title} lead={invest.lead} more={invest.more}
        dossier={
          <>
            <p className="el-doc-quote"><Line s={invest.quote} /></p>
            <p className="el-doc-k"><Line s={invest.pre} /></p>
            <ol className="el-index">{invest.qs.map((q, k) => <li key={q}><b>{ar2(k + 1)}</b><span>{q}</span></li>)}</ol>
          </>
        }>
        <p className="el-quote"><Line s={invest.quote} /></p>
      </Window>

      <Window id="investors" n={4} pose={POSE.investors} label={investors.label} title={investors.title} lead={investors.lead} more={investors.more}
        dossier={
          <>
            <Mandates />
            <div className="el-doc-two">
              <div>
                <p className="el-doc-k">{investors.pathK}</p>
                <ol className="el-index el-index-2">{investors.path.map(([t, b], k) => <li key={t}><b>{ar2(k + 1)}</b><span><strong>{t}</strong>{b}</span></li>)}</ol>
              </div>
              <div>
                <p className="el-doc-k">{investors.fileK} <small>{investors.fileNote}</small></p>
                <dl className="el-file">{investors.file.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
              </div>
            </div>
            <p className="el-doc-quote"><Line s={investors.quote} /></p>
            <a href="#start" className="el-btn el-btn-ink" onClick={() => (document.querySelector('dialog[open]') as HTMLDialogElement | null)?.close()}>{EL_CTA}</a>
          </>
        }
      />

      <Window id="approach" n={5} pose={POSE.approach} label={way.label} title={way.title} lead={<Line s={way.lead} />} more={way.more}
        dossier={<ol className="el-lenses">{way.lenses.map(([t, b], k) => <li key={t}><b>{ar2(k + 1)}</b><h4>{t}</h4><p>{b}</p></li>)}</ol>}>
        <ul className="el-pills" aria-label={way.more}>{way.lenses.map(([t]) => <li key={t}>{t}</li>)}</ul>
      </Window>

      <Window id="process" n={6} pose={POSE.process} label={process.label} title={process.title} more={process.more}
        dossier={<ol className="el-index el-index-2">{process.steps.map(([t, b], k) => <li key={t}><b>{ar2(k + 1)}</b><span><strong>{t}</strong>{b}</span></li>)}</ol>}>
        <ol className="el-steps">{process.steps.map(([t], k) => <li key={t}><b>{ar2(k + 1)}</b>{t}</li>)}</ol>
      </Window>

      <Window id="partner" n={7} pose={POSE.partner} label={partner.label} title={partner.title} lead={<Line s={partner.lead} />} more={partner.more}
        dossier={
          <>
            <div className="el-figbox"><MeasureFig /></div>
            <p className="el-doc-k">{partner.pre}</p>
            <ol className="el-chips">{partner.chips.map((x, k) => <li key={x}><b>{ar2(k + 1)}</b>{x}</li>)}</ol>
            <p className="el-doc-quote"><Line s={partner.quote} /></p>
          </>
        }>
        <p className="el-quote"><Line s={partner.quote} /></p>
      </Window>
    </section>
  )
}

/* ---------- after the stack ---------- */

export function EliteFields() {
  return (
    <section id="fields" className="el-band el-paper" aria-labelledby="fields-t">
      <div className="el-wrap">
        <header className="el-bandhead">
          <p className="el-label"><span className="el-label-n">{ar2(8)}</span>{fields.label}</p>
          <h2 id="fields-t" className="el-h2">{fields.title.map((l) => <span key={l} className="el-h2-l">{l}</span>)}</h2>
        </header>
        <ol className="el-ledger">
          {fields.items.map(([t, b], k) => {
            const talent = k === fields.items.length - 1
            return (
              <li key={t} id={talent ? 'talent-field' : undefined} data-reveal>
                <b>{ar2(k + 1)}</b>
                <h3>{t}</h3>
                <p>{b}</p>
                {talent && <a href="#/talent" className="el-go">{fields.talent}<span aria-hidden="true" className="el-arrow" /></a>}
              </li>
            )
          })}
        </ol>
        <p className="el-quote el-quote-ink" data-reveal><Line s={fields.quote} /></p>
      </div>
    </section>
  )
}

export function EliteWork() {
  return (
    <section id="work" className="el-band el-night" aria-labelledby="work-t">
      <div className="el-wrap">
        <header className="el-bandhead">
          <p className="el-label"><span className="el-label-n">{ar2(9)}</span>{work.label}</p>
          <h2 id="work-t" className="el-h2">{work.title.map((l) => <span key={l} className="el-h2-l">{l}</span>)}</h2>
        </header>
        <div className="el-cases">
          {work.items.map((w, k) => (
            <article key={w.n} className="el-case" data-reveal>
              <p className="el-case-top"><b>{ar2(k + 1)}</b><span>{w.tag}</span></p>
              <h3 dir={w.en ? 'ltr' : undefined} className={w.en ? 'el-en' : undefined}>{w.n}</h3>
              <p>{w.b}</p>
            </article>
          ))}
        </div>
        <a href="#/work" className="el-go el-go-end" data-reveal>{work.all}<span aria-hidden="true" className="el-arrow" /></a>
      </div>
    </section>
  )
}

export function ElitePrinciples() {
  return (
    <section className="el-solo-wrap" aria-label={principles.label}>
      <Window id="principles" n={10} solo pose={POSE.principles} label={principles.label} title={principles.title} lead={principles.lead} more={principles.more}
        dossier={
          <>
            <p className="el-doc-k">{principles.pre}</p>
            <ul className="el-checks">{principles.checks.map((c) => <li key={c}><i aria-hidden="true" />{c}</li>)}</ul>
            <p className="el-doc-quote"><Line s={principles.quote} /></p>
          </>
        }>
        <ul className="el-pills" aria-label="الأطراف">{principles.parties.map((p) => <li key={p}>{p}</li>)}</ul>
      </Window>
    </section>
  )
}

export function EliteFounder() {
  const [open, setOpen] = useState(false)
  const onClose = useRef(() => setOpen(false)).current
  return (
    <section id="founder" className="el-band el-paper el-founder" aria-labelledby="founder-t">
      <div className="el-wrap">
        <div className="el-letter" data-reveal>
          <p className="el-label"><span className="el-label-n">{ar2(11)}</span>{founder.label}</p>
          <h2 id="founder-t" className="el-belief"><Line s={founder.belief} /></h2>
          <button type="button" className="el-more el-more-ink" aria-haspopup="dialog" onClick={() => { setOpen(true); posthog.capture('home_dossier_opened', { chapter: 'founder' }) }}>
            <span>{founder.more}</span><i aria-hidden="true" />
          </button>
        </div>
      </div>
      <Dossier id="founder" label={founder.label} title={founder.more} open={open} onClose={onClose}>
        <p className="el-sign-name">{founder.name}</p>
        {founder.lines.map((l, k) => <p key={k} className="el-doc-p"><Line s={l} /></p>)}
        <ul className="el-creed">{founder.creed.map((l, k) => <li key={k}><Line s={l} /></li>)}</ul>
        <p className="el-sign">خالد</p>
      </Dossier>
    </section>
  )
}

export function EliteClose() {
  return (
    <section id="closing" className="el-solo-wrap el-closing" aria-label={close.label}>
      <Window id="closing-win" n={12} solo pose={POSE.closing} label={close.label} title={close.title} lead={close.lead}
        frame={(w) => (w ? [-0.5, 0.02, 0.86] : [0, 0, 0.9])}>
        <p className="el-line"><Line s={close.line} /></p>
        <p className="el-crit">{close.criteria}</p>
        <a className="el-btn" href="#start">{EL_CTA}</a>
      </Window>
    </section>
  )
}
