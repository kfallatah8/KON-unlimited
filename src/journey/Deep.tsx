import { useEffect, useMemo, useState } from 'react'
import type React from 'react'
import type { Lang } from './content'
import { Lines } from './Kit'
import { Apply } from './Apply'
import { Open, Part, Rows, MARKS, T, ac } from './Depts'
import P from './data/partners.json'
import L from './data/lab.json'

/**
 * The deep rooms of the site (khalid 2026-12-26: one link that feels like the finished website,
 * every sub-page inside it). The eighteen sector partnership pages and the lab's files, sealed
 * predictions, frameworks and open experiments used to live on their own sites; they now open here,
 * in the same house, with the same menu and the same way back.
 * The content is Arabic first; the English pages keep the Arabic body and say so in one line.
 */

type Pair = [string, string]
interface Sector {
  slug: string; group: string; name: string; who: string; t1: string; t2: string; lede: string; before: string; after: string
  gaps: Pair[]; truth: Pair; modules: Pair[]; demo: Pair; wins: Pair[]
  calc: { q: string; unit: string; inputs: [string, number][]; f: string; out: string }
  kpis: string[]; bring: string[]; limit: string; msg: string; doors?: [string, string, boolean][]
}
export const SECTORS = P.sectors as unknown as Sector[]
const GROUPS = P.groups as unknown as Pair[]
const DOORS = P.doors as unknown as [string, string, boolean][]

interface LabFile {
  slug: string; code: string; kind: string; grade: string; minutes: number; topic: string; title: string; hook: string
  guess: { q: string; options: string[]; answer: number; reveal: string }
  tldr: string[]; body: [string, string[]][]; saudi: string[]; apply: string[]; limits: string[]; sources: Pair[]
}
interface Pred { id: string; sector: string; horizon: string; conf: number; claim: string; facts: Pair[]; logic: string[]; signals: string[]; wrong_if: string; act: string[] }
interface Frame { slug: string; name: string; line: string; parts: Pair[]; example: string; use: string }
interface Proto { id: string; title: string; q: string; hyp: string; design: string; measure: string[]; base: string; ethic: string }
export const FILES = L.files as unknown as LabFile[]
export const PREDS = L.preds as unknown as Pred[]
export const FRAMES = L.frames as unknown as Frame[]
export const PROTOS = L.protocols as unknown as Proto[]
const SEALED = L.sealed as string

/** Which client door (sector page) shares its reading with which sector partnership page. */
export const DOOR_SECTOR: Record<string, string> = {
  realestate: 'developers', investors: 'investment', restaurants: 'restaurants', clinics: 'clinics', salons: 'salons',
  nurseries: 'nurseries', charities: 'charities', jewellery: 'jewellery', events: 'events', law: 'law',
}

const W = {
  ar: {
    arOnly: '',
    sectorK: 'شراكة قطاع', go: 'قدم طلب الشراكة', go2: 'ما لاحظناه',
    beforeK: 'اليوم', afterK: 'بعد أول شهر',
    gapsK: 'ما لاحظناه', gapsT: ['أربع فجوات', 'ولكل فجوة ثمن'],
    truthK: 'الحقيقة التي نبني عليها',
    sysK: 'المنظومة', sysT: ['ستة أجزاء', 'تعمل باسمكم'], demo: 'جرب نسخة عاملة',
    winsK: 'من يكسب', winsT: ['كل من حولكم', 'يخرج بأكثر'],
    calcK: 'احسبوها', calcB: 'الأرقام أمثلة  ضعوا أرقامكم',
    pilotK: 'أول 90 يوما', pilotT: ['تجربة بنتيجة', 'مكتوبة قبل أن نبدأ'], kpiK: 'ثلاثة أرقام نحكم بها', bringK: 'ما نحتاجه منكم', limitK: 'متى لا نبدأ بالمنظومة كاملة',
    doorsK: 'شكل الشراكة', doorsT: ['ثلاثة أبواب', 'اختاروا ما يناسبكم'], rec: 'نوصي بالبدء به',
    payK: 'القيمة', pay: 'لا نضع رقما  القيمة تحدد بعد أن تروا النتيجة\nوما يدفع للتشغيل يتفق عليه كتابة قبل أن نبدأ',
    otherK: 'قطاعات أخرى', allK: 'كل شراكات القطاعات',
    applyK: (n: string) => `طلب شراكة · ${n}`,
    // lab
    labK: 'مختبر كُن', filesK: 'الملفات', filesT: ['ملف واحد', 'في جلسة واحدة'], filesB: 'مراجعات علمية بدرجة دليلها  وقراءات ميدانية من بيانات كُن',
    min: 'دقائق', guessK: 'قبل أن تقرأ  خمن', reveal: 'هكذا كان', tldrK: 'باختصار', saudiK: 'في السوق السعودي', applyLabK: 'كيف تستعمله غدا', limitsK: 'حدود ما نعرف', srcK: 'المصادر',
    gradeK: 'درجة الدليل', prev: 'الملف السابق', next: 'الملف التالي',
    ledgerK: 'سجل التوقعات', ledgerT: ['نكتب التوقع قبل وقوعه', 'ونتركه للزمن'], ledgerB: 'لكل توقع درجة ثقة وتاريخ حسم وسلسلة حقائق  وشرط واضح يثبت خطأنا\nختمت هذه الدفعة في 26 ديسمبر 2026  وكل توقع خاطئ سينشر بالوضوح نفسه',
    open: 'مفتوح', conf: 'الثقة', horizon: 'يحسم في', seal: 'الختم', chain: 'السلسلة كاملة', factsK: 'الحقائق', logicK: 'المنطق', sigK: 'إشارات نراقبها', wrongK: 'يثبت خطؤنا إذا', actK: 'ماذا تفعل الآن', src: 'المصدر',
    framesK: 'أطر كُن', framesT: ['أدوات تفكير', 'تعيد ترتيب السؤال'], framesB: 'ولدت من الميدان ومن علم النفس والسلوك  وكل إطار يستعمل في دقائق', exK: 'مثال', useK: 'كيف تستعمله',
    protoK: 'التجارب المفتوحة', protoT: ['تجارب مسجلة', 'قبل أن تبدأ'], protoB: 'نكتب الفرضية وطريقة القياس قبل التجربة  حتى لا نرى في النتيجة ما نريد', qK: 'السؤال', hypK: 'الفرضية', designK: 'التصميم', measureK: 'ما نقيسه', baseK: 'الأساس العلمي', ethicK: 'الضوابط', joinExp: 'شارك بمتجرك أو منشأتك',
    rooms: [['files', 'الملفات'], ['ledger', 'سجل التوقعات'], ['frames', 'أطر كُن'], ['open', 'التجارب المفتوحة']] as Pair[],
  },
  en: {
    arOnly: 'This page reads in Arabic for now',
    sectorK: 'Sector partnership', go: 'Apply for partnership', go2: 'What we noticed',
    beforeK: 'Today', afterK: 'After the first month',
    gapsK: 'What we noticed', gapsT: ['Four gaps', 'each with its price'],
    truthK: 'The truth we build on',
    sysK: 'The system', sysT: ['Six parts', 'under your name'], demo: 'Try a working version',
    winsK: 'Who wins', winsT: ['Everyone around you', 'leaves with more'],
    calcK: 'Do the sum', calcB: 'The numbers are examples, put in yours',
    pilotK: 'The first 90 days', pilotT: ['A pilot with a result', 'written before we start'], kpiK: 'Three numbers we judge by', bringK: 'What we need from you', limitK: 'When not to start with the whole system',
    doorsK: 'Shape of the partnership', doorsT: ['Three doors', 'choose what fits'], rec: 'We suggest starting here',
    payK: 'Value', pay: 'We set no number, the value is set after you see the result\nAnything paid for running it is agreed in writing before we start',
    otherK: 'Other sectors', allK: 'All sector partnerships',
    applyK: (n: string) => `Partnership · ${n}`,
    labK: 'KON Lab', filesK: 'Files', filesT: ['One file', 'one sitting'], filesB: 'Science reviews graded by their evidence, and field readings from KON data',
    min: 'min', guessK: 'Before you read, guess', reveal: 'What happened', tldrK: 'In short', saudiK: 'In the Saudi market', applyLabK: 'Use it tomorrow', limitsK: 'Limits of what we know', srcK: 'Sources',
    gradeK: 'Evidence grade', prev: 'Previous file', next: 'Next file',
    ledgerK: 'Predictions ledger', ledgerT: ['We write the prediction before it happens', 'and leave it to time'], ledgerB: 'Each prediction has a confidence, a date it is settled and a clear condition that proves us wrong\nThis batch was sealed on 26 December 2026, and every wrong call will be published just as clearly',
    open: 'Open', conf: 'Confidence', horizon: 'Settles', seal: 'Seal', chain: 'The full chain', factsK: 'Facts', logicK: 'Logic', sigK: 'Signals we watch', wrongK: 'We are wrong if', actK: 'What to do now', src: 'Source',
    framesK: 'KON frameworks', framesT: ['Thinking tools', 'that reorder the question'], framesB: 'Born in the field and in psychology, each used in minutes', exK: 'Example', useK: 'How to use it',
    protoK: 'Open experiments', protoT: ['Experiments registered', 'before they start'], protoB: 'We write the hypothesis and the measure before the experiment, so the result cannot be read to taste', qK: 'Question', hypK: 'Hypothesis', designK: 'Design', measureK: 'What we measure', baseK: 'Science behind it', ethicK: 'Safeguards', joinExp: 'Take part with your store or business',
    rooms: [['files', 'Files'], ['ledger', 'Predictions ledger'], ['frames', 'Frameworks'], ['open', 'Open experiments']] as Pair[],
  },
}

const GRADE: Record<string, { ar: [string, string]; en: [string, string] }> = {
  A: { ar: ['أ', 'مثبت ومكرر'], en: ['A', 'Proven and repeated'] },
  B: { ar: ['ب', 'قوي بشروط'], en: ['B', 'Strong, with conditions'] },
  C: { ar: ['ج', 'واعد'], en: ['C', 'Promising'] },
  D: { ar: ['د', 'لم يصمد كما يروى'], en: ['D', 'Did not hold as told'] },
  M: { ar: ['م', 'قراءة ميدانية'], en: ['F', 'Field reading'] },
}
const Grade = ({ g, lang }: { g: string; lang: Lang }) => {
  const [l, n] = GRADE[g]?.[lang] ?? ['', '']
  return <span className={`dp-grade g${g}`}><b>{l}</b>{n}</span>
}

/** The Arabic body keeps its own direction inside an English page. */
const Body = ({ lang, children }: { lang: Lang; children: React.ReactNode }) =>
  lang === 'en' ? <div dir="rtl" lang="ar" className="dp-ar">{children}</div> : <>{children}</>
const ArNote = ({ lang }: { lang: Lang }) => (lang === 'en' ? <p className="dp-note" data-r>{W.en.arOnly}</p> : null)

/* ------------------------------------------------------------ sector partnership */

function Calc({ c }: { c: Sector['calc'] }) {
  const [v, setV] = useState(() => c.inputs.map(([, n]) => n))
  const out = useMemo(() => {
    try {
      // the formulas are our own static data: a, b, c are the visitor's numbers
      const f = new Function('a', 'b', 'c', `return ${c.f}`) as (a: number, b: number, c: number) => number
      const r = f(v[0] || 0, v[1] || 0, v[2] || 0)
      return Number.isFinite(r) ? Math.round(r) : 0
    } catch { return 0 }
  }, [c.f, v])
  return (
    <div className="dp-calc" data-r>
      <p className="dp-calc-q">{c.q}</p>
      <div className="dp-calc-in">
        {c.inputs.map(([k], i) => (
          <label key={k}><span>{k}</span>
            <input inputMode="decimal" dir="ltr" value={String(v[i])} onChange={(e) => { const n = parseFloat(e.target.value.replace(/[^\d.]/g, '')); setV((o) => o.map((x, j) => (j === i ? (Number.isFinite(n) ? n : 0) : x))) }} />
          </label>
        ))}
      </div>
      <p className="dp-calc-out"><b dir="ltr">{out.toLocaleString('en-US')}</b><span>{c.unit}</span><small>{c.out}</small></p>
    </div>
  )
}

export function SectorPage({ slug, lang, door }: { slug: string; lang: Lang; door?: { title: string; lede: string; go: string } }) {
  const w = W[lang]
  const s = SECTORS.find((x) => x.slug === slug)
  if (!s) return null
  const group = GROUPS.find(([g]) => g === s.group)?.[1] || ''
  const doors = s.doors?.length ? s.doors : DOORS
  const others = SECTORS.filter((x) => x.group === s.group && x.slug !== s.slug)
  const pa = T[lang].partner.apply
  const asks = [pa.asks[1], pa.asks[2], pa.asks[3]].map((a, i) => (i === 0 && a.fields ? { ...a, fields: a.fields.map((f) => (f.k === 'sector' ? { ...f, ph: s.name } : f)) } : a))
  return (
    <article className="rv-house dp" data-h="partner" aria-labelledby="sp-h">
      <Open id="sp-h" k={door ? door.title : `${w.sectorK} · ${group}`} title={[s.t1, s.t2]} lede={s.lede} go={door ? door.go : w.go} hrefGo={door ? '#start' : '#apply-sector'} go2={w.go2} href2="#gaps" mark={MARKS.partner} />
      <ArNote lang={lang} />
      <Body lang={lang}>
        <section className="dp-ba" aria-label={`${w.beforeK} · ${w.afterK}`}>
          <div className="wrap">
            <div className="dp-ba-g" data-r>
              <div className="is-before"><small>{w.beforeK}</small><p>{s.before}</p></div>
              <i aria-hidden="true" />
              <div className="is-after"><small>{w.afterK}</small><p>{s.after}</p></div>
            </div>
          </div>
        </section>

        <Part k={w.gapsK} t={w.gapsT} id="gaps">
          <Rows rows={s.gaps.map(([k, b]) => ({ k, b }))} />
        </Part>

        <section className="rv-plug" aria-label={w.truthK}>
          <div className="wrap">
            <p className="rv-k" data-r>{w.truthK}</p>
            <h2 className="rv-h2" data-r><span className="l">{s.truth[0]}</span><span className="l">{s.truth[1]}</span></h2>
          </div>
        </section>

        <Part k={w.sysK} t={w.sysT} wide>
          <ul className="rv-grid is-3" data-r>{s.modules.map(([k, b]) => <li key={k}><div><h3>{k}</h3><p>{b}</p></div></li>)}</ul>
          {s.demo?.[0] && <p className="rv-more" data-r><a className="go" href={s.demo[0]} target="_blank" rel="noopener">{w.demo} · {s.demo[1]}<i aria-hidden="true" /></a></p>}
        </Part>

        <Part k={w.winsK} t={w.winsT}>
          <Rows n={false} rows={s.wins.map(([k, b]) => ({ k, b }))} />
        </Part>

        <Part k={w.calcK} t={[s.calc.q]} b={w.calcB}>
          <Calc c={s.calc} />
        </Part>

        <Part k={w.pilotK} t={w.pilotT}>
          <div className="dp-pilot" data-r>
            <div><h3>{w.kpiK}</h3><ol>{s.kpis.map((k) => <li key={k}>{k}</li>)}</ol></div>
            <div><h3>{w.bringK}</h3><ul>{s.bring.map((k) => <li key={k}>{k}</li>)}</ul></div>
            <div className="is-limit"><h3>{w.limitK}</h3><p>{s.limit}</p></div>
          </div>
        </Part>

        <Part k={w.doorsK} t={w.doorsT}>
          <ol className="dp-doors" data-r>
            {doors.map(([k, b, rec]) => <li key={k} className={rec ? 'is-rec' : ''}>{rec && <em>{w.rec}</em>}<h3>{k}</h3><p>{b}</p></li>)}
          </ol>
          <p className="rv-rule" data-r><Lines t={w.pay} /></p>
        </Part>
      </Body>

      {!door && <section className="rv-apply-sec" aria-label={w.go}>
        <div className="wrap">
          <Apply id="apply-sector" c={ac(lang, { k: w.applyK(s.name), asks, okT: pa.okT, okB: pa.okB })} lang={lang} kind="partner" title={w.applyK(s.name)} />
        </div>
      </section>}

      <Part k={w.otherK} t={[group]}>
        <ul className="rv-links" data-r>
          {others.map((o) => <li key={o.slug}><a href={`#/partner/${o.slug}`}>{o.name}<i aria-hidden="true" /></a></li>)}
          <li><a href="#/partner#sectors">{w.allK}<i aria-hidden="true" /></a></li>
        </ul>
      </Part>
    </article>
  )
}

/* ------------------------------------------------------------ lab rooms */

function Rooms({ lang, at }: { lang: Lang; at: string }) {
  return (
    <nav className="dp-rooms" aria-label={W[lang].labK}>
      <div className="wrap">
        <a href="#/lab" className="dp-rooms-home">{W[lang].labK}</a>
        {W[lang].rooms.map(([id, n]) => <a key={id} href={`#/lab/${id}`} aria-current={at === id ? 'page' : undefined}>{n}</a>)}
      </div>
    </nav>
  )
}

function RoomHead({ k, t, b, lang, mark = MARKS.lab }: { k: string; t: string[]; b: string; lang: Lang; mark?: React.ReactNode }) {
  return (
    <header className="rv-open is-room">
      <div className="wrap">
        <div className="rv-open-t">
          <p className="rv-k" data-r>{k}</p>
          <h1 className="rv-h1" data-r>{t.map((l, i) => <span className="l" key={i}>{l}</span>)}</h1>
          <p className="rv-lede" data-r><Lines t={b} /></p>
          <ArNote lang={lang} />
        </div>
        <svg className="rv-open-m" viewBox="0 0 120 120" aria-hidden="true" data-r>{mark}</svg>
      </div>
    </header>
  )
}

export function LabFiles({ lang }: { lang: Lang }) {
  const w = W[lang]
  return (
    <article className="rv-house dp" data-h="lab">
      <Rooms lang={lang} at="files" />
      <RoomHead k={w.labK} t={w.filesT} b={w.filesB} lang={lang} />
      <section className="rv-part is-wide"><div className="wrap">
        <Body lang={lang}>
          <ul className="dp-files" data-r>
            {FILES.map((f) => (
              <li key={f.slug}>
                <a href={`#/lab/${f.slug}`}>
                  <span className="dp-files-m"><bdi dir="ltr">{f.code}</bdi><span>{f.topic}</span><span>{f.minutes} {W.ar.min}</span></span>
                  <h3>{f.title}</h3><p>{f.hook}</p>
                  <Grade g={f.grade} lang="ar" />
                </a>
              </li>
            ))}
          </ul>
        </Body>
      </div></section>
    </article>
  )
}

function Guess({ g }: { g: LabFile['guess'] }) {
  const [pick, setPick] = useState<number | null>(null)
  return (
    <div className="dp-guess" data-r>
      <p className="dp-guess-q">{g.q}</p>
      <div className="dp-guess-o" role="radiogroup">
        {g.options.map((o, i) => (
          <button type="button" key={o} role="radio" aria-checked={pick === i} disabled={pick !== null}
            className={pick === null ? '' : i === g.answer ? 'is-right' : i === pick ? 'is-wrong' : 'is-dim'} onClick={() => setPick(i)}>{o}</button>
        ))}
      </div>
      {pick !== null && <p className="dp-guess-r">{g.reveal}</p>}
    </div>
  )
}

export function LabFile({ slug, lang }: { slug: string; lang: Lang }) {
  const w = W[lang]
  const i = FILES.findIndex((f) => f.slug === slug)
  const f = FILES[i]
  useEffect(() => { /* each file opens at its top, guess first */ }, [slug])
  if (!f) return null
  const prev = FILES[(i - 1 + FILES.length) % FILES.length]
  const next = FILES[(i + 1) % FILES.length]
  return (
    <article className="rv-house dp is-file" data-h="lab">
      <Rooms lang={lang} at="files" />
      <header className="dp-file-h">
        <div className="wrap is-read">
          <Body lang={lang}>
            <p className="dp-files-m" data-r><bdi dir="ltr">{f.code}</bdi><span>{f.topic}</span><span>{f.minutes} {W.ar.min}</span><Grade g={f.grade} lang="ar" /></p>
            <h1 className="rv-h1" data-r>{f.title}</h1>
            <p className="rv-lede" data-r>{f.hook}</p>
          </Body>
          <ArNote lang={lang} />
        </div>
      </header>
      <div className="wrap is-read">
        <Body lang={lang}>
          <section className="dp-sec"><p className="rv-k" data-r>{W.ar.guessK}</p><Guess g={f.guess} /></section>
          <section className="dp-sec is-tldr" data-r><p className="rv-k">{W.ar.tldrK}</p><ul>{f.tldr.map((t) => <li key={t}>{t}</li>)}</ul></section>
          {f.body.map(([h, ps]) => (
            <section className="dp-sec" key={h}><h2 data-r>{h}</h2>{ps.map((p) => <p key={p} data-r>{p}</p>)}</section>
          ))}
          {f.saudi?.length > 0 && <section className="dp-sec is-box" data-r><p className="rv-k">{W.ar.saudiK}</p><ul>{f.saudi.map((t) => <li key={t}>{t}</li>)}</ul></section>}
          {f.apply?.length > 0 && <section className="dp-sec" data-r><p className="rv-k">{W.ar.applyLabK}</p><ol className="dp-ol">{f.apply.map((t) => <li key={t}>{t}</li>)}</ol></section>}
          {f.limits?.length > 0 && <section className="dp-sec is-limits" data-r><p className="rv-k">{W.ar.limitsK}</p><ul>{f.limits.map((t) => <li key={t}>{t}</li>)}</ul></section>}
          {f.sources?.length > 0 && <section className="dp-sec is-src" data-r><p className="rv-k">{W.ar.srcK}</p><ol>{f.sources.map(([t, u]) => <li key={t} dir="ltr">{u ? <a href={u} target="_blank" rel="noopener">{t}</a> : t}</li>)}</ol></section>}
        </Body>
        <nav className="dp-pn" aria-label={w.filesK}>
          <a href={`#/lab/${prev.slug}`}><small>{w.prev}</small><span>{prev.title}</span></a>
          <a href={`#/lab/${next.slug}`}><small>{w.next}</small><span>{next.title}</span></a>
        </nav>
      </div>
    </article>
  )
}

const DIAC = /[\u064B-\u0652\u0670]/g
const clean = (s: string) => s.replace(/كُن/g, '\u0001').replace(DIAC, '').replace(/\u0001/g, 'كُن')
function useSeal(p: Pred) {
  const [h, setH] = useState('')
  useEffect(() => {
    const t = clean(`${p.id}|${p.claim}|${p.horizon}|${p.conf}|${SEALED}`)
    crypto.subtle?.digest('SHA-256', new TextEncoder().encode(t)).then((b) => setH([...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''))).catch(() => {})
  }, [p])
  return h
}
function PredCard({ p, lang }: { p: Pred; lang: Lang }) {
  const w = W.ar
  const s = useSeal(p)
  return (
    <article className="dp-pred" id={`p${p.id}`} data-r>
      <p className="dp-pred-t"><bdi dir="ltr">{p.id}</bdi><span>{p.sector}</span><em>{w.open}</em></p>
      <p className="dp-pred-c">{p.claim}</p>
      <div className="dp-pred-m">
        <span>{w.conf} <b dir="ltr">{p.conf}%</b><i className="dp-conf" style={{ ['--c' as string]: `${p.conf}%` }}><i /></i></span>
        <span>{w.horizon} <b>{p.horizon}</b></span>
        <span>{w.seal} <bdi dir="ltr" className="dp-seal" title={s}>{s.slice(0, 10)}</bdi></span>
      </div>
      <details>
        <summary>{w.chain}</summary>
        <h3>{w.factsK}</h3><ul>{p.facts.map(([t, u]) => <li key={t}>{t} {u && !u.startsWith('#') && (u.startsWith('files/') ? <a href={`#/lab/${u.replace(/^files\/|\/$/g, '')}`}>{w.src}</a> : <a href={u} target="_blank" rel="noopener">{w.src}</a>)}</li>)}</ul>
        <h3>{w.logicK}</h3>{p.logic.map((t) => <p key={t}>{t}</p>)}
        <h3>{w.sigK}</h3><ul>{p.signals.map((t) => <li key={t}>{t}</li>)}</ul>
        <h3>{w.wrongK}</h3><p>{p.wrong_if}</p>
        <h3>{w.actK}</h3><ol>{p.act.map((t) => <li key={t}>{t}</li>)}</ol>
        <p className="dp-seal-full" dir="ltr">SHA-256 · {s}</p>
      </details>
      {lang === 'en' && null}
    </article>
  )
}

export function LabLedger({ lang }: { lang: Lang }) {
  const w = W[lang]
  return (
    <article className="rv-house dp" data-h="lab">
      <Rooms lang={lang} at="ledger" />
      <RoomHead k={w.ledgerK} t={w.ledgerT} b={w.ledgerB} lang={lang} />
      <section className="rv-count"><div className="wrap"><ul data-r>
        <li><b dir="ltr">{PREDS.length}</b><span>{lang === 'ar' ? 'توقع مفتوح' : 'open'}</span></li>
        <li><b dir="ltr">0</b><span>{lang === 'ar' ? 'محسوم' : 'settled'}</span></li>
        <li><b>{lang === 'ar' ? 'مارس' : 'March'}</b><span>{lang === 'ar' ? 'أول حسم علني في 2027' : 'first public settlement, 2027'}</span></li>
      </ul></div></section>
      <section className="rv-part is-wide"><div className="wrap"><Body lang={lang}><div className="dp-preds">{PREDS.map((p) => <PredCard key={p.id} p={p} lang={lang} />)}</div></Body></div></section>
    </article>
  )
}

export function LabFrames({ lang }: { lang: Lang }) {
  const w = W[lang]
  return (
    <article className="rv-house dp" data-h="lab">
      <Rooms lang={lang} at="frames" />
      <RoomHead k={w.framesK} t={w.framesT} b={w.framesB} lang={lang} />
      <section className="rv-part is-wide"><div className="wrap"><Body lang={lang}>
        <div className="dp-frames">
          {FRAMES.map((f, i) => (
            <article key={f.slug} id={f.slug} className="dp-frame" data-r>
              <p className="dp-frame-n" dir="ltr">{String(i + 1).padStart(2, '0')}</p>
              <h2>{f.name}</h2><p className="dp-frame-l">{f.line}</p>
              <ol>{f.parts.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ol>
              <p className="dp-frame-x"><small>{W.ar.exK}</small>{f.example}</p>
              <p className="dp-frame-x"><small>{W.ar.useK}</small>{f.use}</p>
            </article>
          ))}
        </div>
      </Body></div></section>
    </article>
  )
}

export function LabOpen({ lang }: { lang: Lang }) {
  const w = W[lang]
  return (
    <article className="rv-house dp" data-h="lab">
      <Rooms lang={lang} at="open" />
      <RoomHead k={w.protoK} t={w.protoT} b={w.protoB} lang={lang} />
      <section className="rv-part is-wide"><div className="wrap"><Body lang={lang}>
        <div className="dp-protos">
          {PROTOS.map((p) => (
            <article key={p.id} className="dp-proto" data-r>
              <p className="dp-pred-t"><bdi dir="ltr">{p.id}</bdi><em>{W.ar.open}</em></p>
              <h2>{p.title}</h2>
              <dl>
                <div><dt>{W.ar.qK}</dt><dd>{p.q}</dd></div>
                <div><dt>{W.ar.hypK}</dt><dd>{p.hyp}</dd></div>
                <div><dt>{W.ar.designK}</dt><dd>{p.design}</dd></div>
                <div><dt>{W.ar.measureK}</dt><dd>{p.measure.join(' · ')}</dd></div>
                <div><dt>{W.ar.baseK}</dt><dd>{p.base}</dd></div>
                <div><dt>{W.ar.ethicK}</dt><dd>{p.ethic}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </Body>
      <p className="rv-more" data-r><a className="btn is-solid" href="#/lab#apply-lab">{w.joinExp}</a></p>
      </div></section>
    </article>
  )
}

/* ------------------------------------------------------------ community */

const HALQA_APP = 'https://kon-halqa.vercel.app/app/'
const C = {
  ar: {
    k: 'مجتمع كُن · حلقة',
    title: ['تعلم مع من يسبقك', 'بخطوة'],
    lede: 'مجتمعات تعلم يقودها أصحاب الخبرة ويمولها شركاء يكمل بعضهم بعضا\nمجانا أو بأقل تكلفة  ويرافق فيها الذكاء الاصطناعي كل متعلم',
    go: 'انضم إلى الحلقة', go2: 'ادخل الحلقة من الداخل',
    whyK: 'لماذا بنيناها', whyT: ['المجتمع أصل', 'لا يملكه إلا من يجمعه'],
    why: [
      { k: 'قيمة تضيع في المحادثة', b: 'أفضل إجابة كتبت قبل شهر ولا أحد يجدها اليوم' },
      { k: 'دروس بلا متابعة', b: 'المحتوى موجود ولا أحد يعرف من أكمل ومن توقف في المنتصف' },
      { k: 'عضو يغادر بصمت', b: 'يقل حضوره أسبوعا بعد أسبوع ثم يغيب دون أن يسأله أحد' },
      { k: 'جمهور على منصة غيرك', b: 'إذا تغيرت قواعد التطبيق خسرت الوصول إلى أعضائك' },
    ],
    threeK: 'ثلاثة أطراف', threeT: ['كل طرف يأخذ', 'ما جاء من أجله'],
    three: [
      { k: 'المتعلم', b: 'مقعد مجاني أو برعاية شريك  ومساعد يجيب من الدرس نفسه  ومراجعة دقيقتين تحفظ ما تعلمه  ويظهر للشركات بإنجازه إن أراد' },
      { k: 'صاحب الحلقة', b: 'يبني دروسه في دقائق  وكل لقاء يصبح ملخصا ودرسا  ودخله من أثره في أعضائه لا من عدد متابعيه' },
      { k: 'الشركات والشركاء', b: 'رعاية حلقة أو موسم أو تحد  وأكاديمية خاصة لتهيئة الموظفين  وتوظيف ممن أثبتوا أنفسهم' },
    ],
    circlesK: 'الحلقات الأولى', circlesT: ['أين تبدأ', 'اليوم'],
    circles: [
      { k: 'حلقة أصحاب الأعمال', b: 'ملاك ومديرون يتبادلون ما نجح فعلا  ولقاء شهري مع فريق كُن' },
      { k: 'حلقة البحث والتطوير', b: 'ملفات مختبر كُن ودروس قصيرة في سلوك العميل وعلم النفس' },
      { k: 'حلقة المواهب', b: 'من دخل حاضنة كُن يتعلم ويتدرب ويظهر بإنجازه' },
      { k: 'حلقات القطاعات', b: 'لكل قطاع حلقته  العيادات والصالونات والمطورون والجمعيات وغيرها' },
    ],
    levelsK: 'كيف تتقدم', levelsT: ['من الفحم', 'إلى الماس'],
    levels: ['فحم', 'خام', 'مصقول', 'ماس', 'خاتم'],
    levelsB: 'مهام يومية وسلسلة أيام وأوسمة ومواسم\nوكل مستوى يفتح ما بعده',
    fundK: 'كيف يبقى التعلم في متناول الجميع', fund: 'المتعلم لا يدفع الثمن وحده\nالشركاء والرعاة يمولون المقاعد والتحديات والمواسم لأن جمهور الحلقات هو جمهورهم',
    apply: {
      k: 'الانضمام إلى الحلقة',
      asks: [
        { q: 'كيف تريد أن تكون معنا؟', options: ['متعلم يبحث عن حلقته', 'صاحب خبرة يريد حلقة باسمه', 'شركة تريد أكاديمية لفريقها', 'راع أو شريك يمول المقاعد'] },
        { q: 'ما الذي يهمك أكثر؟', hint: 'اختر كل ما يناسب', multi: true, options: ['إدارة الأعمال', 'التسويق والمبيعات', 'علم النفس والسلوك', 'التقنية والذكاء الاصطناعي', 'العقار والاستثمار', 'ريادة الأعمال', 'القيادة والفرق', 'الإبداع والمحتوى'] },
        { q: 'كيف نصل إليك؟', fields: [{ k: 'name', ph: 'الاسم', need: true }, { k: 'company', ph: 'الجهة إن وجدت' }, { k: 'phone', ph: 'رقم الجوال', type: 'tel' }, { k: 'email', ph: 'البريد الإلكتروني', type: 'email' }] },
      ],
      okT: 'مقعدك محجوز', okB: 'نرسل لك رابط حلقتك حين يفتح الموسم\nوشارك الرابط مع من تريد أن تتعلم معه',
    },
  },
  en: {
    k: 'KON community · Halqa',
    title: ['Learn with someone', 'one step ahead'],
    lede: 'Learning communities led by people of experience and funded by partners who complete each other\nFree or close to it, with AI beside every learner',
    go: 'Join the circle', go2: 'See the circle from inside',
    whyK: 'Why we built it', whyT: ['A community is an asset', 'owned only by who gathers it'],
    why: [
      { k: 'Value lost in the chat', b: 'The best answer was written a month ago and nobody can find it today' },
      { k: 'Lessons nobody follows', b: 'The content exists and nobody knows who finished and who stopped halfway' },
      { k: 'A member who leaves quietly', b: 'Attendance drops week after week until they are gone and nobody asked' },
      { k: 'An audience on someone else’s platform', b: 'When the app changes its rules you lose your members' },
    ],
    threeK: 'Three parties', threeT: ['Each takes', 'what they came for'],
    three: [
      { k: 'The learner', b: 'A free or sponsored seat, an assistant that answers from the lesson itself, two-minute reviews, and visibility to companies by achievement if they choose' },
      { k: 'The circle owner', b: 'Builds lessons in minutes, every session becomes a summary and a lesson, and earns by impact on members, not followers' },
      { k: 'Companies and partners', b: 'Sponsor a circle, a season or a challenge, run a private academy for staff, and hire people who proved themselves' },
    ],
    circlesK: 'The first circles', circlesT: ['Where to start', 'today'],
    circles: [
      { k: 'Business owners circle', b: 'Owners and managers sharing what really worked, with a monthly session with KON' },
      { k: 'R&D circle', b: 'KON Lab files and short lessons in customer behaviour and psychology' },
      { k: 'Talent circle', b: 'Everyone in the KON talent incubator learns, trains and shows their work' },
      { k: 'Sector circles', b: 'A circle per sector: clinics, salons, developers, charities and more' },
    ],
    levelsK: 'How you grow', levelsT: ['From coal', 'to diamond'],
    levels: ['Coal', 'Rough', 'Polished', 'Diamond', 'Ring'],
    levelsB: 'Daily quests, streaks, badges and seasons\nEach level opens the next',
    fundK: 'How learning stays within reach', fund: 'The learner does not pay alone\nPartners and sponsors fund seats, challenges and seasons because the circles’ audience is their audience',
    apply: {
      k: 'Join the circle',
      asks: [
        { q: 'How would you like to join?', options: ['A learner looking for a circle', 'An expert who wants a circle of their own', 'A company that wants an academy', 'A sponsor or partner funding seats'] },
        { q: 'What matters most to you?', hint: 'Pick all that fit', multi: true, options: ['Management', 'Marketing and sales', 'Psychology and behaviour', 'Technology and AI', 'Real estate and investment', 'Entrepreneurship', 'Leadership and teams', 'Creativity and content'] },
        { q: 'How do we reach you?', fields: [{ k: 'name', ph: 'Name', need: true }, { k: 'company', ph: 'Organisation, if any' }, { k: 'phone', ph: 'Mobile', type: 'tel' }, { k: 'email', ph: 'Email', type: 'email' }] },
      ],
      okT: 'Your seat is held', okB: 'We will send your circle’s link when the season opens\nShare this page with whoever you want to learn with',
    },
  },
}

export const COMMUNITY_MARK = <><circle cx="60" cy="60" r="40" /><circle cx="60" cy="20" r="7" /><circle cx="94.6" cy="80" r="7" /><circle cx="25.4" cy="80" r="7" /><circle cx="60" cy="60" r="14" opacity=".55" /></>

export function CommunityPage({ lang }: { lang: Lang }) {
  const c = C[lang]
  return (
    <article className="rv-house" data-h="community" aria-labelledby="cm-h">
      <Open id="cm-h" k={c.k} title={c.title} lede={c.lede} go={c.go} hrefGo="#apply-community" go2={c.go2} href2={HALQA_APP} mark={COMMUNITY_MARK} />
      <Part k={c.whyK} t={c.whyT}><Rows rows={c.why} /></Part>
      <Part k={c.threeK} t={c.threeT} wide>
        <ul className="rv-grid is-3" data-r>{c.three.map((x) => <li key={x.k}><div><h3>{x.k}</h3><p>{x.b}</p></div></li>)}</ul>
      </Part>
      <Part k={c.circlesK} t={c.circlesT}><Rows n={false} rows={c.circles} /></Part>
      <section className="rv-plug" aria-label={c.levelsK}>
        <div className="wrap">
          <p className="rv-k" data-r>{c.levelsK}</p>
          <h2 className="rv-h2" data-r>{c.levelsT.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
          <ol className="dp-levels" data-r>{c.levels.map((l, i) => <li key={l} style={{ ['--i' as string]: i }}><i aria-hidden="true" /><span>{l}</span></li>)}</ol>
          <p className="rv-b" data-r><Lines t={c.levelsB} /></p>
        </div>
      </section>
      <Part k={c.fundK} t={[]}><p className="rv-rule" data-r><Lines t={c.fund} /></p></Part>
      <section className="rv-apply-sec" aria-label={c.apply.k}>
        <div className="wrap"><Apply id="apply-community" c={ac(lang, c.apply)} lang={lang} kind="community" title={c.apply.k} /></div>
      </section>
    </article>
  )
}

/* ------------------------------------------------------------ doors without a partnership page */

interface DoorRead { gaps: Pair[]; truth: Pair; build: Pair[] }
const DOOR_READ: Record<string, DoorRead> = {
  auctions: {
    gaps: [['أصل يعرض قبل أن يقرأ', 'المزايد يدفع أقل في ما لا يفهمه  والبائع يخسر الفرق'], ['مزايدون غير مؤهلين', 'جلسة مزدحمة لا تعني سعرا أعلى  وكثير منهم لا يملك القرار'], ['ما بعد المزاد بلا متابعة', 'من خسر اليوم مشتر جاهز للمزاد القادم ولا أحد يحفظه']],
    truth: ['السعر في المزاد', 'يصنع قبل الجلسة'],
    build: [['قراءة الأصل', 'أفضل استخدام وجدوى وقيمة مقروءة قبل العرض'], ['قائمة مزايدين مؤهلين', 'من يملك القرار والسيولة والاهتمام الحقيقي'], ['خريطة تفاعلية للقطع', 'يرى المزايد ما يشتريه قبل أن يحضر'], ['شريك مرخص', 'نعمل مع جهة مرخصة في كل مزاد']],
  },
  companies: {
    gaps: [['جهد كثير ونتيجة أقل', 'الفريق مشغول طوال اليوم ولا أحد يعرف أين يضيع الوقت'], ['أرقام لا تقرأ', 'التقارير موجودة لكن القرار يتخذ بالإحساس'], ['عميل يغادر بصمت', 'خسارة عميل قديم أغلى من كسب عميل جديد ولا تظهر في أي تقرير']],
    truth: ['الشركة لا تحتاج دائما موارد أكثر', 'تحتاج أن ترى ما لديها'],
    build: [['قراءة كاملة للعمل', 'أين ينمو وأين يتسرب وما الذي ينقصه'], ['مؤشرات تقود القرار', 'خمسة أرقام يقرؤها المدير كل صباح'], ['أنظمة تشغيل', 'عمل يجري بلا اعتماد على شخص واحد'], ['تنفيذ معك', 'نبقى حتى تظهر النتيجة في الأرقام']],
  },
  people: {
    gaps: [['موظف حاضر وغائب', 'الطاقة تذهب في ما لا يراه أحد والإنتاج ينخفض بصمت'], ['استقالة لم يتوقعها أحد', 'كل رحيل يأخذ معه معرفة وعلاقات وعملاء'], ['تهيئة الموظف الجديد بالصدفة', 'أول تسعين يوما تحدد هل يبقى أم يرحل']],
    truth: ['الفريق المرتاح', 'يصنع عميلا يعود'],
    build: [['قراءة بيئة العمل', 'ما يرهق الفريق وما يحركه بلغة علم النفس'], ['تهيئة ممتعة لكل موظف', 'رحلة أول تسعين يوما بمستويات ومهام'], ['نبض الفريق', 'إشارات مبكرة قبل أن يغادر أحد'], ['مواهب من الحاضنة', 'حين يحتاج الفريق من يكمله']],
  },
  founders: {
    gaps: [['فكرة بلا اختبار', 'شهور من البناء قبل أن يدفع أحد ريالا واحدا'], ['منتج قبل العميل', 'يبنى ما يحبه المؤسس لا ما يدفع له العميل'], ['تمويل قبل الدليل', 'المستثمر يسأل عن أول عميل لا عن العرض']],
    truth: ['أول عميل يدفع', 'أصدق من أي خطة'],
    build: [['اختبار الطلب', 'نثبت أن أحدا سيدفع قبل أن تبني'], ['أول عرض وأول عميل', 'من الفكرة إلى أول دفعة'], ['نموذج عمل ومؤشرات', 'ما يحتاج المستثمر أن يراه'], ['وصل بالمستثمر المناسب', 'حين يكون الدليل جاهزا']],
  },
  factories: {
    gaps: [['آلات تعمل ونصف طاقتها ضائع', 'التوقف والتبديل والانتظار لا تظهر في الفاتورة'], ['مخزون يأكل السيولة', 'مواد خام متكدسة ومنتج جاهز لا يتحرك'], ['قرار بلا بيانات من الخط', 'المشكلة تعرف بعد أن تكلف']],
    truth: ['الإنتاج الأعلى', 'يبدأ من الآلات نفسها'],
    build: [['قراءة الخط', 'أين تضيع الدقائق بين محطة وأخرى'], ['لوحة الإنتاج اليومية', 'كفاءة التشغيل والتوقف والهدر في صفحة واحدة'], ['تخطيط مخزون', 'ما يكفي دون أن يحبس المال'], ['قناة بيع مباشرة', 'منتجك يصل إلى من يشتري بالجملة']],
  },
  retail: {
    gaps: [['بضاعة لا تتحرك', 'كل رف راكد مال محبوس ومساحة مدفوعة'], ['عميل يشتري مرة', 'لا أحد يعرف من هو ولا متى يعود'], ['أسعار تقارن ولا تفهم', 'المنافسة على السعر وحده تنتهي بخسارة الطرفين']],
    truth: ['العميل لا يعود للبضاعة', 'يعود لمن يتذكره'],
    build: [['قراءة المخزون والمبيعات', 'ما يتحرك وما يحبس المال'], ['ولاء يعرف عميله', 'سبب واضح للعودة لا خصم عشوائي'], ['متجر مباشر باسمك', 'بيع بلا عمولة تطبيقات'], ['عروض من الراكد', 'بضاعة نائمة تتحول إلى مبيعات']],
  },
  perfume: {
    gaps: [['العطر لا يفهم من صورة', 'إعلان جميل لا ينقل رائحة ولا يقنع بشراء'], ['عينات توزع بلا أثر', 'تكلفة كبيرة ولا أحد يعرف من اشترى بعدها'], ['تشابه في السوق', 'العطور كثيرة والقصة التي تميزك غائبة']],
    truth: ['العطر يباع في اليد الصحيحة', 'لا في الإعلان الأوسع'],
    build: [['عينة في اليد الصحيحة', 'تجربة تصل لمن يشتري فعلا وتقاس بالأرقام'], ['قصة لكل عطر', 'لكل إنسان هالة ولكل عطر هالة'], ['محتوى بالذكاء الاصطناعي', 'إعلانات بصرية بتكلفة أقل وسرعة أعلى'], ['قياس الأثر', 'من جرب ومن عاد ومن اشترى']],
  },
  agencies: {
    gaps: [['تبني لعملائها وتنسى نفسها', 'كثير من الوكالات بلا موقع يعرض أعمالها'], ['عميل يقيس بالإعجابات', 'إذا لم تقس النتيجة بالمبيعات لم يجدد العقد'], ['فريق يعمل يدويا', 'الوقت يذهب في التنسيق لا في الإبداع']],
    truth: ['الوكالة التي تثبت النتيجة', 'يجدد معها العميل'],
    build: [['قسم تقني باسمك', 'مواقع وأنظمة وأدوات تبيعها لعملائك'], ['استوديو إعلانات', 'محتوى بالذكاء الاصطناعي في قلب الوكالة'], ['قياس يصل إلى المبيعات', 'تقرير يفهمه صاحب العمل'], ['عملاء من شبكتنا', 'إحالات متبادلة في 18 قطاعا']],
  },
}
export const HAS_DOOR_READ = (id: string) => !!DOOR_READ[id]

export function DoorPage({ id, lang, name, line, k, go }: { id: string; lang: Lang; name: string; line: string; k: string; go: string }) {
  const d = DOOR_READ[id]
  const w = W[lang]
  if (!d) return null
  const t = lang === 'ar'
    ? { gapsK: 'ما نراه في القطاع', gapsT: ['ثلاث فجوات', 'ولكل فجوة ثمن'], buildK: 'ما نبنيه معك', buildT: ['من القراءة', 'إلى النتيجة'], how: 'كيف نعمل معك' }
    : { gapsK: 'What we see in the sector', gapsT: ['Three gaps', 'each with its price'], buildK: 'What we build with you', buildT: ['From the reading', 'to the result'], how: 'How we work with you' }
  return (
    <article className="rv-house dp" aria-labelledby="dr-h">
      <Open id="dr-h" k={k} title={[name]} lede={line} go={go} hrefGo="#start" go2={t.how} href2="#/need" mark={MARKS.partner} />
      <ArNote lang={lang} />
      <Body lang={lang}>
        <Part k={t.gapsK} t={t.gapsT}><Rows rows={d.gaps.map(([a, b]) => ({ k: a, b }))} /></Part>
        <section className="rv-plug" aria-label={w.truthK}>
          <div className="wrap">
            <p className="rv-k" data-r>{w.truthK}</p>
            <h2 className="rv-h2" data-r><span className="l">{d.truth[0]}</span><span className="l">{d.truth[1]}</span></h2>
          </div>
        </section>
        <Part k={t.buildK} t={t.buildT} wide>
          <ul className="rv-grid" data-r>{d.build.map(([a, b]) => <li key={a}><div><h3>{a}</h3><p>{b}</p></div></li>)}</ul>
          <p className="rv-rule" data-r><Lines t={w.pay} /></p>
        </Part>
      </Body>
    </article>
  )
}

/* ------------------------------------------------------------ who we are */

const WHO = {
  ar: {
    k: 'من نحن', title: ['شركة سعودية لتطوير الأعمال', 'تبدأ من الإنسان'],
    lede: 'نرى عملك بعين ثانية  ونبني معك ما ينقصه\nثم نبقى معك حتى تظهر النتيجة في الأرقام',
    go: 'ابدأ من وضعك', go2: 'كلمة المؤسس',
    beliefK: 'ما نؤمن به', beliefT: ['ثلاث قناعات', 'في كل ما نبنيه'],
    belief: [
      { k: 'رفع الوعي', b: 'من يرى عمله بوضوح يقرر أفضل  ولهذا نبدأ بالقراءة قبل أي حل' },
      { k: 'علاقات حقيقية مع أناس حقيقيين', b: 'كل صفقة تبدأ بإنسان يثق  ونحن نبني الثقة قبل العقد' },
      { k: 'إطلاق كامل الإمكانيات', b: 'في كل شركة وكل إنسان قيمة لم تظهر بعد  وعملنا أن نظهرها' },
    ],
    lensK: 'عدستنا', lensT: ['علم النفس', 'في قلب العمل'],
    lensB: 'نقرأ السوق كما يقرأ عالم النفس الإنسان\nسلوك العميل ودافعه وما لا يقوله  ثم نبني على ما نفهمه',
    doK: 'كيف نعمل', doT: ['ثلاثة في بيت واحد'],
    powersK: 'ما نتقنه', powersT: ['نكتشف ونصل', 'ونرتقي بما نجده'],
    powers: [
      { k: 'الاكتشاف', b: 'الفرص المخفية والفجوات والمواهب التي لم يرها أحد' },
      { k: 'الوصل', b: 'نشبك الفرصة بالمال والناس والتوقيت والتموضع الصحيح' },
      { k: 'الارتقاء', b: 'بالمنتج والخدمة والتجربة والصورة حتى تليق بقيمتها' },
      { k: 'التفاوض والتواصل', b: 'نجلس على الطاولة معك ونترجم لغة كل طرف للآخر' },
      { k: 'الاستدامة', b: 'نمو يبقى بعد أن نغادر  لا قفزة تنتهي مع الحملة' },
    ],
    housesK: 'بيوت كُن', housesT: ['أربعة بيوت', 'وباب واحد'],
  },
  en: {
    k: 'About', title: ['A Saudi business development firm', 'that starts with people'],
    lede: 'We see your business with a second pair of eyes and build what it lacks\nthen stay with you until the result shows in the numbers',
    go: 'Start from where you are', go2: 'The founder’s word',
    beliefK: 'What we believe', beliefT: ['Three convictions', 'in everything we build'],
    belief: [
      { k: 'Raising awareness', b: 'Whoever sees their business clearly decides better, so we read before any solution' },
      { k: 'Real relationships with real people', b: 'Every deal starts with a person who trusts, and we build trust before the contract' },
      { k: 'Unlocking full potential', b: 'Every company and every person holds value not yet seen, and our work is to show it' },
    ],
    lensK: 'Our lens', lensT: ['Psychology', 'at the heart of business'],
    lensB: 'We read a market the way a psychologist reads a person\nbehaviour, motive and what goes unsaid, then we build on what we understand',
    doK: 'How we work', doT: ['Three under one roof'],
    powersK: 'What we master', powersT: ['We discover, connect', 'and elevate what we find'],
    powers: [
      { k: 'Discovery', b: 'Hidden opportunities, gaps and talent nobody has seen' },
      { k: 'Connection', b: 'We plug the opportunity into money, people, timing and the right position' },
      { k: 'Elevation', b: 'Of product, service, experience and image until they match their value' },
      { k: 'Negotiation and communication', b: 'We sit at the table with you and translate each side to the other' },
      { k: 'Sustainability', b: 'Growth that stays after we leave, not a jump that ends with the campaign' },
    ],
    housesK: 'The houses of KON', housesT: ['Four houses', 'one door'],
  },
}
export const WHO_MARK = <><circle cx="60" cy="60" r="38" /><path d="M60 22v76M22 60h76" opacity=".3" /><circle cx="60" cy="60" r="10" /></>

export function WhoPage({ lang, pillars, houses }: { lang: Lang; pillars: { k: string; b: string }[]; houses: { id: string; k: string; b: string; href: string }[] }) {
  const t = WHO[lang]
  return (
    <article className="rv-house" aria-labelledby="who-h">
      <Open id="who-h" k={t.k} title={t.title} lede={t.lede} go={t.go} hrefGo="#start" go2={t.go2} href2="#/who/founder" mark={WHO_MARK} />
      <Part k={t.beliefK} t={t.beliefT}><Rows rows={t.belief} /></Part>
      <section className="rv-plug" aria-label={t.lensK}>
        <div className="wrap">
          <p className="rv-k" data-r>{t.lensK}</p>
          <h2 className="rv-h2" data-r>{t.lensT.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
          <p className="rv-b" data-r><Lines t={t.lensB} /></p>
        </div>
      </section>
      <Part k={t.doK} t={t.doT} wide>
        <ul className="rv-grid is-3" data-r>{pillars.map((p) => <li key={p.k}><div><h3>{p.k}</h3><p>{p.b}</p></div></li>)}</ul>
      </Part>
      <Part k={t.powersK} t={t.powersT}><Rows n={false} rows={t.powers} /></Part>
      <Part k={t.housesK} t={t.housesT}>
        <ul className="rv-grid" data-r>{houses.map((h) => <li key={h.id}><a href={h.href}><h3>{h.k}</h3><p>{h.b}</p></a></li>)}</ul>
      </Part>
    </article>
  )
}
