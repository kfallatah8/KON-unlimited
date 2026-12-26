import type React from 'react'
import { breathe, type Copy, type Lang } from './content'
import { CASE_IDS, Network } from './Forest'
import { Lines } from './Kit'
import { HOUSES } from './Depts'
import './home2.css'

/**
 * The home, third cut (2026-12-26). One idea per screen, set like a monograph: a poster-scale claim
 * that says who KON is in one breath, a ledger of what is already done, then the reading in the order
 * a careful owner asks: how do you see (method), have you done it (80 case studies), what do you do
 * (four houses), what is the idea under all of it (the plug), what does it cost (you set the value),
 * is it for me (sectors), who is behind it (the founder), who is with you (network), how do I start.
 * Type carries the page. Hairlines instead of boxes. One gold accent. The silk stays underneath.
 */
const hs = {
  ar: breathe({
    kicker: 'كُن  شركة سعودية لتطوير الأعمال',
    title: ['كل عمل يخفي', 'قيمة أكبر مما يظهر'],
    sub: 'نجدها  ونبنيها معك  ونبقى حتى تصير نتيجة',
    go: 'ابدأ محادثة', see: 'شاهد أعمالنا',
    ledger: [
      { n: '80+', l: 'دراسة حالة منجزة' },
      { n: '4,200+', l: 'ساعة استشارية' },
      { n: '18', l: 'قطاعا لكل منها بابه' },
    ],
    methodK: 'كيف نرى',
    methodT: ['نقرأ الإنسان', 'قبل أن نقرأ الأرقام'],
    method: [
      { k: 'نقرأ', b: 'عملك كما هو  أرقامك وفريقك وعميلك\nوما يقال عنك حين لا تكون في الغرفة' },
      { k: 'نجد', b: 'الفجوة التي تأخذ منك بصمت\nوالفرصة التي أمامك ولم يقف عندها أحد' },
      { k: 'نبني', b: 'الخطة والنظام والشراكة\nوننفذها معك  لا نسلمك ملفا ونمضي' },
    ],
    casesK: 'دراسات الحالة',
    casesN: '80+',
    casesT: 'دراسة حالة منجزة',
    casesB: 'كل واحدة بدأت بسؤال صادق  وانتهت بنتيجة تقاس',
    casesGo: 'كل الأعمال', casesMine: 'اطلب دراسة حالتك',
    housesK: 'ماذا نفعل',
    housesT: ['أربعة بيوت', 'تحت سقف واحد'],
    housesB: 'كل بيت يقف وحده  والقيمة الحقيقية حين تتصل',
    plugK: 'الفكرة تحت كل ما نفعل',
    plug: ['فرصة', 'مال', 'ناس', 'توقيت', 'تموضع'],
    plugEq: 'قيمة',
    plugB: 'كُن تشبك ما لم يتصل بعد',
    valueK: 'القيمة',
    valueGo: ['أسئلة القيمة', 'ما يطمئنك'],
    forK: 'لمن',
    forT: ['لكل قطاع', 'بابه'],
    forGo: 'كل القطاعات',
    founderK: 'كلمة المؤسس',
    punch: 'كلنا لدينا مشاكل\nلكن المشكلة بداية الحل',
    founderRole: 'أخصائي نفسي  ورائد أعمال  ومطور أعمال',
    founderGo: 'الفريق والمؤسس',
    netK: 'من معنا',
    netT: ['نكمل بعضنا', 'ولا يكتمل أحد وحده'],
    netGo: 'قدم طلب الشراكة', netGo2: 'شراكات القطاعات',
    rail: ['البداية', 'كيف نرى', 'دراسات الحالة', 'ماذا نفعل', 'الفكرة', 'القيمة', 'لمن', 'المؤسس', 'من معنا', 'ابدأ'],
  }),
  en: {
    kicker: 'KON · A Saudi business development firm',
    title: ['Every business hides', 'more value than it shows'],
    sub: 'We find it, build it with you, and stay until it becomes a result',
    go: 'Start a conversation', see: 'See our work',
    ledger: [
      { n: '80+', l: 'case studies delivered' },
      { n: '4,200+', l: 'consulting hours' },
      { n: '18', l: 'sectors, each with its door' },
    ],
    methodK: 'How we see',
    methodT: ['We read people', 'before we read numbers'],
    method: [
      { k: 'Read', b: 'Your business as it is: numbers, team and clients, and what is said about you when you are not in the room' },
      { k: 'Find', b: 'The gap that quietly costs you, and the opportunity nobody has stopped at yet' },
      { k: 'Build', b: 'The plan, the system and the partnership, run with you, not handed over as a file' },
    ],
    casesK: 'Case studies',
    casesN: '80+',
    casesT: 'case studies delivered',
    casesB: 'Each began with an honest question and ended with a result you can measure',
    casesGo: 'All our work', casesMine: 'Request your case study',
    housesK: 'What we do',
    housesT: ['Four houses', 'under one roof'],
    housesB: 'Each house stands alone, and the real value appears when they connect',
    plugK: 'The idea under everything we do',
    plug: ['Opportunity', 'Money', 'People', 'Timing', 'Positioning'],
    plugEq: 'Value',
    plugB: 'KON plugs together what has not been connected yet',
    valueK: 'Value',
    valueGo: ['Questions on value', 'What reassures you'],
    forK: 'For whom',
    forT: ['Every sector', 'has its door'],
    forGo: 'All sectors',
    founderK: 'From the founder',
    punch: 'We all have problems\nbut the problem is the beginning of the solution',
    founderRole: 'Psychologist, entrepreneur and business developer',
    founderGo: 'The team and the founder',
    netK: 'Who is with us',
    netT: ['We complete each other', 'nobody is complete alone'],
    netGo: 'Apply for partnership', netGo2: 'Sector partnerships',
    rail: ['Opening', 'How we see', 'Case studies', 'What we do', 'The idea', 'Value', 'For whom', 'Founder', 'With us', 'Begin'],
  },
}

export const RAIL_IDS = ['top', 'method', 'cases', 'houses', 'plug', 'value', 'for', 'founder', 'net', 'start']

const NUM = (i: number) => String(i + 1).padStart(2, '0')

function Head({ k, t, id, b }: { k: string; t: string[]; id: string; b?: string }) {
  return (
    <header className="hx-head" data-r>
      <p className="hx-k">{k}</p>
      <h2 id={id}>{t.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
      {b && <p className="hx-b"><Lines t={b} /></p>}
    </header>
  )
}

function Go({ href, children }: { href: string; children: React.ReactNode }) {
  return <a className="hx-go" href={href}>{children}<i aria-hidden="true" /></a>
}

export function Rail({ lang }: { lang: Lang }) {
  const x = hs[lang]
  return (
    <nav className="rv-rail" aria-label={lang === 'ar' ? 'مراحل الصفحة' : 'Page chapters'}>
      <ol>
        {RAIL_IDS.map((id, i) => <li key={id}><a href={`#${id}`} data-rail={id}><i aria-hidden="true" /><span>{x.rail[i]}</span></a></li>)}
      </ol>
    </nav>
  )
}

export function Home({ c, lang, stone }: { c: Copy; lang: Lang; nodes?: unknown; stone: React.ReactNode }) {
  const x = hs[lang]
  const houses = HOUSES[lang]
  const cases = c.cases.items.slice(0, 2)
  return (
    <div className="hx">
      <section className="hx-hero" id="top" aria-labelledby="hero-t">
        <div className="hx-stone" data-r aria-hidden="true">{stone}</div>
        <p className="hx-kicker" data-r><span>{x.kicker}</span></p>
        <h1 id="hero-t" data-r>{x.title.map((l, i) => <span className="l" key={i}>{l}</span>)}</h1>
        <p className="hx-sub" data-r>{x.sub}</p>
        <p className="hx-cta" data-r>
          <a className="hx-btn" href="#start">{x.go}</a>
          <Go href="#cases">{x.see}</Go>
        </p>
        <ul className="hx-ledger" data-r>
          {x.ledger.map((l) => <li key={l.l}><b dir="ltr">{l.n}</b><span>{l.l}</span></li>)}
        </ul>
      </section>

      <section className="hx-sec" id="method" aria-labelledby="method-t">
        <Head k={x.methodK} t={x.methodT} id="method-t" />
        <ol className="hx-method" data-r>
          {x.method.map((m, i) => (
            <li key={m.k} style={{ ['--i' as string]: i }}>
              <span className="hx-n" dir="ltr">{NUM(i)}</span>
              <h3>{m.k}</h3>
              <p><Lines t={m.b} /></p>
            </li>
          ))}
        </ol>
      </section>

      <section className="hx-sec hx-cases" id="cases" aria-labelledby="cases-t">
        <p className="hx-k" data-r>{x.casesK}</p>
        <h2 id="cases-t" className="hx-big" data-r><b dir="ltr">{x.casesN}</b><span>{x.casesT}</span></h2>
        <p className="hx-b" data-r>{x.casesB}</p>
        <ul className="hx-case-list" data-r>
          {cases.map((k, i) => (
            <li key={k.name}>
              <a href={`#/cases/${CASE_IDS[i]}`}>
                <span className="hx-case-tag">{k.tag}</span>
                <b className="hx-case-n" dir="ltr">{k.metric}</b>
                <span className="hx-case-l">{k.metricLabel}</span>
                <span className="hx-case-name">{k.name}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="hx-more" data-r>
          <a className="hx-btn is-line" href="#start">{x.casesMine}</a>
          <Go href="#/cases">{x.casesGo}</Go>
        </p>
      </section>

      <section className="hx-sec" id="houses" aria-labelledby="houses-t">
        <Head k={x.housesK} t={x.housesT} id="houses-t" b={x.housesB} />
        <ol className="hx-index" data-r>
          {houses.map((h, i) => (
            <li key={h.id}>
              <a href={h.href}>
                <span className="hx-n" dir="ltr">{NUM(i)}</span>
                <h3>{h.k}</h3>
                <p>{h.b}</p>
                <i className="hx-arrow" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="hx-sec hx-plug" id="plug" aria-labelledby="plug-t">
        <p className="hx-k" data-r>{x.plugK}</p>
        <h2 id="plug-t" className="hx-eq" data-r>
          <span className="hx-eq-terms">{x.plug.map((p, i) => <span key={p}>{i > 0 && <em aria-hidden="true">+</em>}{p}</span>)}</span>
          <span className="hx-eq-sum"><em className="is-eq" aria-hidden="true">=</em><strong>{x.plugEq}</strong></span>
        </h2>
        <p className="hx-b" data-r>{x.plugB}</p>
      </section>

      <section className="hx-sec" id="value" aria-labelledby="value-t">
        <Head k={x.valueK} t={c.price.title} id="value-t" b={c.price.lede} />
        <ol className="hx-steps" data-r>
          {c.price.steps.map((p, i) => (
            <li key={p.k}><span className="hx-n" dir="ltr">{NUM(i)}</span><h3>{p.k}</h3><p>{p.b}</p></li>
          ))}
        </ol>
        <p className="hx-more" data-r>
          <Go href="#/price/questions">{x.valueGo[0]}</Go>
          <Go href="#/price/trust">{x.valueGo[1]}</Go>
        </p>
      </section>

      <section className="hx-sec" id="for" aria-labelledby="for-t">
        <Head k={x.forK} t={x.forT} id="for-t" />
        <ul className="hx-doors" data-r>
          {c.doors.items.map((d) => <li key={d.id}><a href={`#/doors/${d.id}`}>{d.n}</a></li>)}
        </ul>
        <p className="hx-more" data-r><Go href="#/doors">{x.forGo}</Go></p>
      </section>

      <section className="hx-sec hx-founder" id="founder" aria-labelledby="founder-t">
        <p className="hx-k" data-r>{x.founderK}</p>
        <blockquote data-r><p id="founder-t"><Lines t={x.punch} /></p></blockquote>
        <p className="hx-sign" data-r><b>{c.founder.name}</b><span>{x.founderRole}</span></p>
        <p className="hx-more" data-r><Go href="#/team">{x.founderGo}</Go></p>
      </section>

      <section className="hx-sec hx-net" id="net" aria-labelledby="net-t">
        <Head k={x.netK} t={x.netT} id="net-t" />
        <Network lang={lang} bare />
        <p className="hx-more" data-r>
          <a className="hx-btn is-line" href="#/partner">{x.netGo}</a>
          <Go href="#/partner#sectors">{x.netGo2}</Go>
        </p>
      </section>
    </div>
  )
}
