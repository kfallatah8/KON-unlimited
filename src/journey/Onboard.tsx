import { useRef, useState } from 'react'
import { sendLead } from '../lib/lead'
import { BOOKING_URL, WHATSAPP, type Copy, type Lang } from './content'

// The closing onboarding: the same questions KON opens every engagement with.
// One question per screen, answers kept as the visitor's own words, sent to /api/lead at the end.

export function Onboard({ c, lang }: { c: Copy; lang: Lang }) {
  const s = c.start
  const total = s.steps.length
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<Record<number, string[]>>({})
  const [note, setNote] = useState('')
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  const go = (n: number) => {
    setErr(false)
    setI(Math.max(0, Math.min(total - 1, n)))
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>('input,textarea')?.focus({ preventScroll: true }))
  }
  const choose = (step: number, o: string, multi?: boolean) => {
    setPick((p) => {
      const cur = p[step] ?? []
      if (!multi) return { ...p, [step]: [o] }
      return { ...p, [step]: cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o] }
    })
    if (!multi) window.setTimeout(() => go(step + 1), 260)
  }
  const send = () => {
    const digits = phone.replace(/[^\d+]/g, '')
    if (!name.trim() || digits.length < 9) { setErr(true); return }
    const brief = s.steps.slice(0, total - 1).map((st, k) => `${st.q} ${st.text ? note.trim() || '-' : (pick[k] ?? []).join(' / ') || '-'}`).join('\n')
    // A brand page (kon-brands) sends the visitor here with the system and parts they picked.
    const q = new URLSearchParams(location.search)
    const sol = (q.get('solution') || '').slice(0, 40)
    const from = sol ? `\nsolution: ${sol} ${(q.get('parts') || '').slice(0, 160)}` : ''
    sendLead({ kind: 'diagnosis', lang, name: name.trim(), phone: digits, company: company.trim(), title: (pick[0] ?? [])[0], priority: (pick[2] ?? []).join(' / '), brief: brief + from })
    setDone(true)
  }

  if (done) {
    return (
      <div className="ob is-done" ref={box} role="status">
        <h3>{s.okT}</h3>
        <p>{s.okB.split('\n').map((l, k) => <span className="l" key={k}>{l}</span>)}</p>
        <div className="ob-end">
          <a className="btn" href={BOOKING_URL} target="_blank" rel="noopener">{s.book}</a>
          <a className="go" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(s.waMsg)}`} target="_blank" rel="noopener">{s.wa}<i aria-hidden="true" /></a>
        </div>
      </div>
    )
  }

  const st = s.steps[i]
  const last = i === total - 1
  const canNext = st.options ? (pick[i] ?? []).length > 0 : true
  return (
    <div className="ob" ref={box} data-r>
      <div className="ob-top">
        <span dir="ltr">{s.step(i + 1, total)}</span>
        <div className="ob-bar" aria-hidden="true"><i style={{ transform: `scaleX(${(i + 1) / total})` }} /></div>
      </div>
      <div className="ob-step" key={i}>
        <h3 id="ob-q">{st.q}</h3>
        {st.hint && <p className="ob-hint">{st.hint}</p>}
        {st.options && (
          <div className="ob-opts" role={st.multi ? 'group' : 'radiogroup'} aria-labelledby="ob-q">
            {st.options.map((o) => {
              const on = (pick[i] ?? []).includes(o)
              return (
                <button key={o} type="button" role={st.multi ? 'checkbox' : 'radio'} aria-checked={on} className={on ? 'is-on' : undefined} onClick={() => choose(i, o, st.multi)}>
                  <i aria-hidden="true" />{o}
                </button>
              )
            })}
          </div>
        )}
        {st.text && (
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={s.notePh} aria-labelledby="ob-q" maxLength={600} />
        )}
        {last && (
          <div className="ob-fields">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={s.namePh} aria-label={s.namePh} autoComplete="name" />
            <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder={s.companyPh} aria-label={s.companyPh} autoComplete="organization" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={s.phonePh} aria-label={s.phonePh} inputMode="tel" autoComplete="tel" dir="ltr" />
            {err && <p className="ob-err" role="alert">{s.need}</p>}
          </div>
        )}
      </div>
      <div className="ob-nav">
        {i > 0 ? <button type="button" className="ob-back" onClick={() => go(i - 1)}>{s.back}</button> : <span />}
        {last
          ? <button type="button" className="btn" onClick={send}>{s.send}</button>
          : <button type="button" className="btn" disabled={!canNext} onClick={() => go(i + 1)}>{st.text && !note.trim() ? s.skipStep : s.next}</button>}
      </div>
    </div>
  )
}
