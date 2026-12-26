import type React from 'react'
import { breathe, type Copy, type Lang } from './content'
import { Chapter, Lines } from './Kit'
import PD from './data/partners.json'
import LD from './data/lab.json'

/**
 * The forest (khalid 2026-12-22 16:46Z): the home stays short and proves nothing, and the depth
 * lives in pages that open inside pages. Every sector, system, platform, story and promise is
 * its own page, and each one leads to the pages it is truly related to, so a thorough reader can
 * keep going for as long as they want and never meets a dead end.
 * Nothing here is new content: every page is built from facts already in the copy.
 */

export interface Node { path: string; top: string; n: string; q: string; title: string }

const TOPS = ['who', 'need', 'doors', 'own', 'lab', 'talent', 'partner', 'community', 'cases', 'begin', 'price', 'team'] as const
export const CASE_IDS = ['telkomsel', 'gamesclub', 'rosella']

// What each sector is truly tied to: KON's own systems and platforms, a story, a senior lead.
const SECTOR: Record<string, { own?: string[]; cases?: string[]; team?: number }> = {
  realestate: { own: ['taqassi', 'atlas', 'mujassim'], team: 0 },
  auctions: { own: ['atlas', 'hasana'], team: 0 },
  investors: { own: ['mahfaza', 'hasana'] },
  companies: { own: ['sign'], cases: ['telkomsel'], team: 2 },
  people: { cases: ['gamesclub'] },
  founders: { cases: ['rosella'] },
  restaurants: { cases: ['gamesclub', 'rosella'], team: 1 },
  clinics: { own: ['sign'] },
  salons: { own: ['zeena'] },
  nurseries: {},
  charities: { own: ['athar'] },
  factories: { team: 2 },
  retail: { team: 3 },
  perfume: { own: ['aura'] },
  jewellery: { own: ['jewel'] },
  agencies: { own: ['marsam'], team: 6 },
  events: {},
  law: { own: ['diwan', 'sign'] },
}

// Each of KON's own brands carries its own colour and mark, so the list reads as a family, not a feature grid.
export const HUE: Record<string, string> = {
  taqassi: '214 160 112', aura: '190 170 236', wasifa: '232 182 190', jewel: '236 222 184',
}
export const MARK: Record<string, React.ReactNode> = {
  taqassi: <><circle cx="24" cy="24" r="15" /><path d="M24 4v9M24 35v9M4 24h9M35 24h9" /><circle cx="24" cy="24" r="2.2" /></>,
  aura: <><circle cx="24" cy="24" r="5" /><circle cx="24" cy="24" r="11" opacity=".7" /><circle cx="24" cy="24" r="17" opacity=".4" /><circle cx="24" cy="24" r="22" opacity=".2" /></>,
  wasifa: <><circle cx="18" cy="26" r="11" /><circle cx="30" cy="26" r="11" /><path d="M21 9l3-4 3 4-3 3z" /></>,
  jewel: <><path d="M12 16h24l8 8-20 20L4 24z" /><path d="M4 24h40M12 16l6 8 6-8 6 8 6-8M18 24l6 20 6-20" /></>,
}

const xs = {
  ar: breathe({
    inside: 'في الداخل', from: 'ومن هنا', all: 'كل كُن', back: 'رجوع',
    creedK: ['نتفق', 'ونرى', 'فنعمل هكذا'],
    creed: ['أنت أعرف الناس بعملك\nومن في الداخل لا يرى كل شيء', 'وراء كل رقم قرار\nووراء كل قرار إنسان', 'نسلّمك العمل أولا\nثم تقدّر أنت قيمته'],
    allT: ['كل ما في كُن', 'في صفحة واحدة'], allL: 'ادخل من أي باب\nوتضاف صفحات جديدة باستمرار',
    founderQ: 'كلمة المؤسس', founderT: 'من يقف وراء كُن',
    measuresQ: 'مؤشرات كُن', measuresT: ['ما نقرؤه معك', 'وما نضيفه نحن'],
    questionsQ: 'أسئلة القيمة', questionsT: ['ما قد تسأله', 'عن القيمة'],
    trustQ: 'الضمانات',
    sectorK: 'قطاعه', teamK: 'من معك فيه', fullGo: 'كيف نعمل معك', openGo: 'افتحه وجرّبه', story: 'اقرأ القصة',
    netK: 'من شبكتنا',
    net: { digetpay: 'الشريك المالي', telkomsel: 'دخول السوق السعودي', gamesclub: 'التشغيل والضيافة' } as Record<string, string>,
    dpQ: 'الشريك المالي', dpName: 'دجيت باي', dpT: ['حلولنا المالية', 'تمر عبر دجيت باي'],
    dpL: 'منصة دفع وإدارة أموال في السعودية\nومن خلالها نقدم لعملائنا الحلول المالية',
    dpK: 'ما يصل إليه عميلنا عبرها',
    dpGives: ['حساب أعمال تتابع منه المبيعات والتسويات', 'أجهزة نقاط بيع للمطاعم والمتاجر', 'دفع إلكتروني يركّب في موقعك أو نظامك'],
    dpGo: 'موقع دجيت باي',
  }),
  en: {
    inside: 'Inside', from: 'From here', all: 'All of KON', back: 'Back',
    creedK: ['We agree', 'We see', 'So we work like this'],
    creed: ['Nobody knows your business like you\nand nobody inside sees all of it', 'Behind every number is a decision\nand behind every decision a human', 'We hand you the work first\nthen you decide what it is worth'],
    allT: ['Everything in KON', 'on one page'], allL: 'Enter through any door\nNew pages are added all the time',
    founderQ: 'A note from the founder', founderT: 'Who stands behind KON',
    measuresQ: 'KON measures', measuresT: ['What we read with you', 'and what we add'],
    questionsQ: 'Questions on value', questionsT: ['What you may ask', 'about value'],
    trustQ: 'Assurances',
    sectorK: 'Its sector', teamK: 'With you on this', fullGo: 'How we work with you', openGo: 'Open and try it', story: 'Read the story',
    netK: 'From our network',
    net: { digetpay: 'Financial partner', telkomsel: 'Saudi market entry', gamesclub: 'Operations and hospitality' } as Record<string, string>,
    dpQ: 'Financial partner', dpName: 'DigetPay', dpT: ['Our financial solutions', 'run through DigetPay'],
    dpL: 'A payments and money management platform in Saudi Arabia\nThrough it we deliver financial solutions to our clients',
    dpK: 'What our client reaches through it',
    dpGives: ['A business account to follow sales and settlements', 'Point of sale devices for restaurants and stores', 'Online payment that plugs into your site or system'],
    dpGo: 'DigetPay website',
  },
}
export const X = (lang: Lang) => xs[lang]

/** Arabic counts: صفحة / صفحتان / 3-10 صفحات / 11+ صفحة. */
export const ar = (n: number, lang: Lang) =>
  lang === 'en' ? `${n} ${n === 1 ? 'page' : 'pages'}` : n === 1 ? 'صفحة واحدة' : n === 2 ? 'صفحتان' : n <= 10 ? `${n} صفحات` : `${n} صفحة`

const one = (t: string[], lang: Lang) => t.join(lang === 'ar' ? '\u2002' : ' ')

/** Every page of the site, in order: the nine doors and everything that opens inside them. */
export function forest(c: Copy, lang: Lang): Node[] {
  const x = X(lang)
  const out: Node[] = []
  TOPS.forEach((id, i) => {
    const n = String(i + 1).padStart(2, '0')
    const top = c[id] as { q: string; title: string[] }
    out.push({ path: id, top: id, n, q: top.q, title: one(top.title, lang) })
    const kid = (p: string, q: string, title: string) => out.push({ path: `${id}/${p}`, top: id, n, q, title })
    if (id === 'who') kid('founder', x.founderQ, x.founderT)
    if (id === 'doors') c.doors.items.forEach((d) => kid(d.id, d.n, d.line))
    if (id === 'begin') kid('measures', x.measuresQ, c.begin.oursB)
    if (id === 'price') { kid('questions', x.questionsQ, one(x.questionsT, lang)); kid('trust', x.trustQ, one(c.trust.title, lang)) }
    if (id === 'cases') c.cases.items.forEach((k, j) => kid(CASE_IDS[j], k.name, `${k.metric} ${k.metricLabel}`))
    if (id === 'own') [...c.own.ventures, ...c.own.systems].forEach((b) => kid(b.id, b.x, b.line))
    if (id === 'partner') {
      (PD.sectors as unknown as { slug: string; name: string; t1: string; t2: string }[]).forEach((s) => kid(s.slug, s.name, `${s.t1} ${s.t2}`))
      kid('digetpay', x.dpName, one(x.dpT, lang))
    }
    if (id === 'lab') {
      const r = lang === 'ar'
        ? [['files', 'الملفات', 'ملف واحد في جلسة واحدة'], ['ledger', 'سجل التوقعات', 'نكتب التوقع قبل وقوعه ونتركه للزمن'], ['frames', 'أطر كُن', 'أدوات تفكير تعيد ترتيب السؤال'], ['open', 'التجارب المفتوحة', 'تجارب مسجلة قبل أن تبدأ']]
        : [['files', 'Files', 'One file, one sitting'], ['ledger', 'Predictions ledger', 'Written before it happens, left to time'], ['frames', 'Frameworks', 'Thinking tools that reorder the question'], ['open', 'Open experiments', 'Registered before they start']]
      r.forEach(([p, q, t]) => kid(p, q, t));
      (LD.files as unknown as { slug: string; title: string; hook: string }[]).forEach((f) => kid(f.slug, f.title, f.hook))
    }
  })
  return out
}

export const childrenOf = (nodes: Node[], path: string) => nodes.filter((n) => n.path.startsWith(path + '/'))

const NEXT: Record<string, string[]> = {
  who: ['doors', 'begin', 'team'], doors: ['need', 'own', 'cases'], need: ['begin', 'price', 'own'], begin: ['price', 'cases', 'who'],
  price: ['cases', 'need', 'begin'], cases: ['own', 'price', 'doors'], own: ['doors', 'lab', 'need'], team: ['talent', 'who', 'cases'], partner: ['lab', 'talent', 'community'],
  lab: ['need', 'partner', 'community'], talent: ['team', 'community', 'lab'], community: ['talent', 'lab', 'partner'],
  'lab/files': ['lab/ledger', 'lab/frames', 'lab'], 'lab/ledger': ['lab/files', 'lab/open', 'lab'], 'lab/frames': ['lab/open', 'lab/files', 'lab'], 'lab/open': ['lab/frames', 'lab/ledger', 'lab'],
  'who/founder': ['team', 'begin', 'partner'], 'begin/measures': ['price/trust', 'cases', 'price'],
  'price/questions': ['price/trust', 'begin/measures', 'cases'], 'price/trust': ['price/questions', 'cases', 'team'],
  'partner/digetpay': ['partner', 'own/sign', 'doors/retail'],
}

/** Where a page leads: only pages it is really tied to, then the nearest general ones. */
export function onwardOf(nodes: Node[], path: string): Node[] {
  const [top, id] = path.split('/')
  let want = NEXT[path] || []
  if (top === 'doors' && id) {
    const s = SECTOR[id] || {}
    want = [...(s.own || []).map((o) => `own/${o}`), ...(s.cases || []).map((k) => `cases/${k}`), 'need', 'begin', 'price']
  }
  if (top === 'own' && id) {
    const sectors = Object.keys(SECTOR).filter((k) => SECTOR[k].own?.includes(id)).map((k) => `doors/${k}`)
    const sib = childrenOf(nodes, 'own').map((n) => n.path)
    const nextSib = sib[(sib.indexOf(path) + 1) % sib.length]
    want = [...sectors, nextSib, 'need', 'partner']
  }
  if (top === 'cases' && id) {
    const sectors = Object.keys(SECTOR).filter((k) => SECTOR[k].cases?.includes(id)).map((k) => `doors/${k}`)
    const sib = CASE_IDS.map((k) => `cases/${k}`)
    want = [sectors[0], sib[(sib.indexOf(path) + 1) % sib.length], 'price/trust', 'begin']
  }
  if (top === 'partner' && id && id !== 'digetpay') {
    const sib = childrenOf(nodes, 'partner').map((n) => n.path).filter((p) => p !== 'partner/digetpay')
    want = [sib[(sib.indexOf(path) + 1) % sib.length], 'partner', 'community']
  }
  if (top === 'lab' && id && !NEXT[path]) {
    const files = (LD.files as unknown as { slug: string }[]).map((f) => `lab/${f.slug}`)
    want = [files[(files.indexOf(path) + 1) % files.length], 'lab/ledger', 'lab/files']
  }
  const seen = new Set<string>([path])
  const out: Node[] = []
  for (const w of want) {
    const n = nodes.find((m) => m.path === w)
    if (n && !seen.has(w)) { seen.add(w); out.push(n) }
    if (out.length === 3) break
  }
  return out
}

/** Real marks only, each from the company's own site. Quiet ivory at rest, their own colour on touch. */
const NET = [
  { id: 'digetpay', src: '/partners/digetpay.png', alt: 'DigetPay', w: 240, h: 66, href: '#/partner/digetpay', keep: true },
  { id: 'telkomsel', src: '/partners/telkomsel.png', alt: 'Telkomsel', w: 720, h: 127, href: '#/cases/telkomsel' },
  { id: 'gamesclub', src: '/partners/gamesclub.webp', alt: 'Games Club', w: 1194, h: 64, href: '#/cases/gamesclub' },
]
export function Network({ lang, only, bare }: { lang: Lang; only?: string; bare?: boolean }) {
  const x = X(lang)
  const list = only ? NET.filter((p) => p.id === only) : NET
  return (
    <div className={`net${only ? ' is-one' : ''}`} data-r>
      {!only && !bare && <p className="lab">{x.netK}</p>}
      <ul>
        {list.map((p) => (
          <li key={p.id}>
            <a href={only ? undefined : p.href} className={p.keep ? 'is-keep' : undefined}>
              <img src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" decoding="async" className={`net-${p.id}`} />
              {!only && <span>{x.net[p.id]}</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Facts({ rows }: { rows: { k: string; b: React.ReactNode }[] }) {
  return (
    <dl className="facts" data-r>
      {rows.map((r, i) => <div key={i}><dt>{r.k}</dt><dd>{r.b}</dd></div>)}
    </dl>
  )
}

/** A page inside a page. `path` is "tree/branch"; returns null when the branch does not exist. */
export function Leaf({ path, c, lang, founder }: { path: string; c: Copy; lang: Lang; founder: React.ReactNode }) {
  const x = X(lang)
  const [top, id] = path.split('/')
  const n = String(TOPS.indexOf(top as typeof TOPS[number]) + 1).padStart(2, '0')
  const parent = (c[top as 'who'] as { q: string } | undefined)?.q || ''

  if (path === 'who/founder') return <>{founder}</>

  if (top === 'doors') {
    const d = c.doors.items.find((it) => it.id === id)
    if (!d) return null
    const m = SECTOR[id]?.team
    const lead = m === undefined ? null : c.team.members[m]
    return (
      <Chapter n={n} id="leaf" q={parent} title={[d.n]} lede={d.line}>
        {lead && <Facts rows={[{ k: x.teamK, b: <><b>{lead.name}</b><span>{lead.b}</span></> }]} />}
        <p className="leaf-go" data-r>
          <a className="btn" href="#start">{c.doors.tailGo}</a>
          <a className="go" href="#/need">{x.fullGo}<i aria-hidden="true" /></a>
        </p>
      </Chapter>
    )
  }

  if (top === 'own') {
    const b = [...c.own.ventures, ...c.own.systems].find((it) => it.id === id)
    if (!b) return null
    const rows = [
      ...(b.gap ? [{ k: c.own.gapK, b: b.gap }] : []),
      ...(b.why ? [{ k: c.own.whyK, b: b.why }] : []),
      ...(b.gives ? [{ k: c.own.givesK, b: <ul>{b.gives.map((g, i) => <li key={i}>{g}</li>)}</ul> }] : []),
      { k: x.sectorK, b: b.tag },
    ]
    return (
      <div style={HUE[b.id] ? { ['--hue' as string]: HUE[b.id] } : undefined}>
        <Chapter n={n} id="leaf" q={parent} title={[`${c.own.with} × ${b.x}`]} lede={b.line}>
          {MARK[b.id] && <svg className="own-mark leaf-mark" viewBox="0 0 48 48" aria-hidden="true" data-r>{MARK[b.id]}</svg>}
          <Facts rows={rows} />
          <p className="leaf-go" data-r>
            <span className="own-status"><i aria-hidden="true" />{b.status}</span>
            {b.links?.map((l) => (
              <a className="go" key={l.href} href={l.href} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>{b.gap ? l.label : x.openGo}<i aria-hidden="true" /></a>
            ))}
          </p>
        </Chapter>
      </div>
    )
  }

  if (top === 'cases') {
    const i = CASE_IDS.indexOf(id)
    const k = c.cases.items[i]
    if (!k) return null
    return (
      <Chapter n={n} id="leaf" q={parent} title={[k.name]} lede={k.tag}>
        <p className="leaf-m" data-r><b dir="ltr">{k.metric}</b><span>{k.metricLabel}</span></p>
        <Facts rows={[{ k: c.cases.wasK, b: k.was }, { k: c.cases.sawK, b: k.saw }, { k: c.cases.didK, b: k.did }]} />
        {id !== 'rosella' && <Network lang={lang} only={id} />}
        <aside className="yours" data-r>
          <p><Lines t={c.cases.yours} /></p>
          <a className="go" href="#start">{c.cases.yoursGo}<i aria-hidden="true" /></a>
        </aside>
      </Chapter>
    )
  }

  if (path === 'begin/measures') {
    const b = c.begin
    return (
      <Chapter n={n} id="leaf" q={parent} title={x.measuresT} lede={b.oursB}>
        <div className="reads">
          <div data-r>
            <p className="lab">{b.readsK}</p>
            <ol className="reads-l">{b.reads.map((r, i) => <li key={i}><b>{r.k}</b><span>{r.b}</span></li>)}</ol>
          </div>
          <div className="reads-ours" data-r>
            <p className="lab is-gold">{b.oursK}</p>
            <ol className="reads-l is-ours">
              {b.ours.map((r, i) => <li key={i}><i aria-hidden="true">{i + 1}</i><b>{r.k}</b><span>{r.b}</span></li>)}
            </ol>
          </div>
        </div>
      </Chapter>
    )
  }

  if (path === 'price/questions') {
    return (
      <Chapter n={n} id="leaf" q={parent} title={x.questionsT}>
        <div className="qa" data-r>
          {c.price.rows.map((r, i) => (
            <details key={i} name="kon-price" open={i === 0}>
              <summary><span>{r.k}</span><i aria-hidden="true" /></summary>
              <p>{r.b}</p>
            </details>
          ))}
        </div>
      </Chapter>
    )
  }

  if (path === 'price/trust') {
    return (
      <Chapter n={n} id="leaf" q={parent} title={c.trust.title} lede={c.trust.lede}>
        <Facts rows={c.trust.rows.map((r) => ({ k: r.k, b: r.b }))} />
      </Chapter>
    )
  }

  if (path === 'partner/digetpay') {
    return (
      <Chapter n={n} id="leaf" q={parent} title={x.dpT} lede={x.dpL}>
        <Network lang={lang} only="digetpay" />
        <Facts rows={[{ k: x.dpK, b: <ul>{x.dpGives.map((g, i) => <li key={i}>{g}</li>)}</ul> }]} />
        <p className="leaf-go" data-r>
          <a className="btn" href="#start">{c.meta.start}</a>
          <a className="go" href="https://digetpay.com" target="_blank" rel="noopener">{x.dpGo}<i aria-hidden="true" /></a>
        </p>
      </Chapter>
    )
  }
  return null
}
