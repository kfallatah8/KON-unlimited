import { useRef, useState } from 'react'
import { sendLead, type LeadKind } from '../lib/lead'
import type { Lang } from './content'

/**
 * One application flow for every door that asks to be let in (partnership, talent, a company that
 * needs a team, a study from the lab). One question per screen, three to four screens, nothing typed
 * that a tap can answer, and the contact step last, when the visitor has already invested.
 */
export interface Ask { q: string; hint?: string; options?: string[]; multi?: boolean; fields?: { k: string; ph: string; type?: string; need?: boolean }[] }

export interface ApplyCopy {
  k: string; asks: Ask[]; next: string; back: string; send: string; need: string; okT: string; okB: string
  step: (a: number, b: number) => string
}

export function Apply({ c, lang, kind, title, preset, id }: { c: ApplyCopy; lang: Lang; kind: LeadKind; title: string; preset?: Record<number, string>; id?: string }) {
  const total = c.asks.length
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<Record<number, string[]>>(() => {
    const p: Record<number, string[]> = {}
    if (preset) for (const [k, v] of Object.entries(preset)) p[+k] = [v]
    return p
  })
  const [val, setVal] = useState<Record<string, string>>({})
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  const go = (n: number) => {
    setErr(false)
    setI(Math.max(0, Math.min(total - 1, n)))
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>('input,textarea,button[role=radio],button[role=checkbox]')?.focus({ preventScroll: true }))
  }
  const choose = (step: number, o: string, multi?: boolean) => {
    setPick((p) => {
      const cur = p[step] ?? []
      if (!multi) return { ...p, [step]: [o] }
      return { ...p, [step]: cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o] }
    })
    if (!multi && !c.asks[step].fields) window.setTimeout(() => go(step + 1), 240)
  }
  const missing = (step: number) => (c.asks[step].fields || []).some((f) => f.need && !(val[f.k] || '').trim())
  const send = () => {
    const phone = (val.phone || '').replace(/[^\d+]/g, '')
    const email = (val.email || '').trim()
    if (!(val.name || '').trim() || (phone.length < 9 && !/^\S+@\S+\.\S+$/.test(email)) || missing(total - 1)) { setErr(true); return }
    const brief = c.asks.map((a, k) => {
      const parts = [(pick[k] ?? []).join(' / '), ...(a.fields || []).filter((f) => !['name', 'phone', 'email', 'company'].includes(f.k)).map((f) => (val[f.k] || '').trim() && `${f.ph}: ${val[f.k].trim()}`)].filter(Boolean)
      return parts.length ? `${a.q} ${parts.join(' · ')}` : ''
    }).filter(Boolean).join('\n')
    sendLead({ kind, lang, name: val.name.trim(), phone: phone || undefined, email: email || undefined, company: (val.company || '').trim(), title: `${title} · ${(pick[0] ?? []).join(' / ') || '-'}`, brief: brief || '-' })
    setDone(true)
  }

  if (done) {
    return (
      <div className="ob rv-apply is-done" role="status" id={id}>
        <p className="lab is-gold">{c.k}</p>
        <h3>{c.okT}</h3>
        <p className="rv-apply-ok">{c.okB}</p>
      </div>
    )
  }
  const a = c.asks[i]
  const last = i === total - 1
  const chosen = pick[i] ?? []
  const canNext = (a.options ? chosen.length > 0 || !!a.fields : true) && !missing(i)
  return (
    <div className="ob rv-apply" id={id} ref={box}>
      <div className="ob-top">
        <span className="rv-apply-k">{c.k}</span>
        <span className="ob-bar" aria-hidden="true"><i style={{ transform: `scaleX(${(i + 1) / total})` }} /></span>
        <span dir="ltr">{c.step(i + 1, total)}</span>
      </div>
      <div className="ob-step" key={i}>
        <h3 id={`${id}-q${i}`}>{a.q}</h3>
        {a.hint && <p className="ob-hint">{a.hint}</p>}
        {a.options && (
          <div className={`ob-opts${a.options.length > 6 ? ' is-two' : ''}`} role={a.multi ? 'group' : 'radiogroup'} aria-labelledby={`${id}-q${i}`}>
            {a.options.map((o) => (
              <button key={o} type="button" role={a.multi ? 'checkbox' : 'radio'} aria-checked={chosen.includes(o)} className={chosen.includes(o) ? 'is-on' : undefined} onClick={() => choose(i, o, a.multi)}><i aria-hidden="true" />{o}</button>
            ))}
          </div>
        )}
        {a.fields && (
          <div className="ob-fields">
            {a.fields.map((f) => f.type === 'long'
              ? <textarea key={f.k} rows={3} maxLength={900} value={val[f.k] || ''} onChange={(e) => setVal((v) => ({ ...v, [f.k]: e.target.value }))} placeholder={f.ph} aria-label={f.ph} />
              : <input key={f.k} value={val[f.k] || ''} onChange={(e) => setVal((v) => ({ ...v, [f.k]: e.target.value }))} placeholder={f.ph} aria-label={f.ph}
                  type={f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : 'text'} inputMode={f.type === 'tel' ? 'tel' : f.type === 'email' ? 'email' : undefined}
                  dir={f.type === 'tel' || f.type === 'email' ? 'ltr' : undefined}
                  autoComplete={f.k === 'name' ? 'name' : f.k === 'phone' ? 'tel' : f.k === 'email' ? 'email' : f.k === 'company' ? 'organization' : f.k === 'role' ? 'organization-title' : undefined} />)}
          </div>
        )}
        {err && <p className="ob-err" role="alert">{c.need}</p>}
      </div>
      <div className="ob-nav">
        {i > 0 ? <button type="button" className="ob-back" onClick={() => go(i - 1)}>{c.back}</button> : <span />}
        {last
          ? <button type="button" className="btn is-solid" onClick={send}>{c.send}</button>
          : <button type="button" className="btn" disabled={!canNext} onClick={() => go(i + 1)}>{c.next}</button>}
      </div>
    </div>
  )
}
