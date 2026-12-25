import type React from 'react'
import { breathe, type Copy, type Lang } from './content'
import { CASE_IDS, Network, ar as plural, type Node } from './Forest'
import { Lines } from './Kit'

/**
 * Version "prestige" (khalid 2026-12-25): a different home structure for the live teal site.
 * Elite and effortless, as if the house were long established, without proving anything.
 * Order: one statement → a quiet ledger of numbers (80+ case studies first) → three beliefs →
 * what we do → sectors as an index → selected work → how value is set → network → close.
 * No cards, no badges: type, space and hairlines carry the page.
 */
const hs = {
  ar: breathe({
    title: ['نعمل بهدوء', 'مع من يبني ما يبقى'],
    sub: 'مشورة وبحث وتطوير وتنفيذ\nلعدد محدود من الشركات',
    go: 'اطلب لقاء', how: 'تعرف علينا',
    stone: 'مو كل قيمة تبان من أول نظرة',
    ledger: 'بالأرقام',
    led: [
      { n: '80+', k: 'دراسة حالة سلمناها' },
      { n: '', k: 'قطاعا نعمل فيه' },
      { n: '4,200+', k: 'ساعة استشارية منذ 2007' },
    ],
    beliefK: 'ما نؤمن به',
    beliefs: ['نقرأ قبل أن نقترح', 'ونبني ما ننصح به  ونجربه على أنفسنا أولا', 'ونبقى حتى تظهر النتيجة'],
    doK: 'ما نقدمه',
    doGo: 'الطرق الثلاثة إلينا',
    forK: 'القطاعات',
    forL: 'اختر قطاعك',
    ownGo: 'وأنظمة جاهزة بنيناها',
    workK: 'من أعمالنا',
    workGo: 'كل أعمالنا',
    valK: 'القيمة',
    val: ['لا نضع سعرا', 'يحدد العميل قيمة العمل بعد أن يراه'],
    valGo: ['أسئلة القيمة', 'التزاماتنا'],
    netK: 'من شبكتنا', netGo: 'قدّم طلب الشراكة',
    closeT: ['نختار من نعمل معه', 'كما يختارنا'],
    closeB: 'نعمل مع من لديه إمكانيات حقيقية واستعداد للتغيير',
    all: 'كل كُن',
  }),
  en: {
    title: ['We work quietly', 'with those who build what lasts'],
    sub: 'Advisory, research and development, and execution\nfor a limited number of companies',
    go: 'Request a meeting', how: 'Get to know us',
    stone: 'Not every value shows at first sight',
    ledger: 'In numbers',
    led: [
      { n: '80+', k: 'case studies delivered' },
      { n: '', k: 'sectors we work in' },
      { n: '4,200+', k: 'advisory hours since 2007' },
    ],
    beliefK: 'What we believe',
    beliefs: ['We read before we propose', 'We build what we advise and test it on ourselves first', 'And we stay until the result shows'],
    doK: 'What we do',
    doGo: 'The three ways in',
    forK: 'Sectors',
    forL: 'Choose your sector',
    ownGo: 'And ready systems we built',
    workK: 'Selected work',
    workGo: 'All our work',
    valK: 'Value',
    val: ['We set no price', 'the client sets the value of the work after seeing it'],
    valGo: ['Questions on value', 'Our commitments'],
    netK: 'From our network', netGo: 'Apply for partnership',
    closeT: ['We choose who we work with', 'as they choose us'],
    closeB: 'We work with those who have real potential and are ready for change',
    all: 'All of KON',
  },
}

export function Home({ c, lang, nodes, stone }: { c: Copy; lang: Lang; nodes: Node[]; stone: React.ReactNode }) {
  const x = hs[lang]
  const led = x.led.map((l) => (l.n ? l : { ...l, n: String(c.doors.items.length) }))
  return (
    <div className="pv">
      <section className="h-hero pv-hero" id="top" aria-labelledby="hero-t">
        <div className="wrap">
          <figure className="h-stone" data-r>{stone}</figure>
          <h1 id="hero-t" data-r>{x.title.map((l, i) => <span className="l" key={i}>{l}</span>)}</h1>
          <p className="h-sub" data-r><Lines t={x.sub} /></p>
          <p className="h-cta" data-r>
            <a className="btn is-solid" href="#start">{x.go}</a>
            <a className="go" href="#what">{x.how}<i aria-hidden="true" /></a>
          </p>
          <p className="pv-cap" data-r>{x.stone}</p>
        </div>
      </section>

      <section className="pv-ledger" aria-label={x.ledger}>
        <div className="wrap">
          <dl data-r>
            {led.map((l, i) => (
              <div key={i}><dt dir="ltr">{l.n}</dt><dd>{l.k}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pv-sec" id="what" aria-labelledby="bel-t">
        <div className="wrap">
          <p className="pv-k" id="bel-t">{x.beliefK}</p>
          <ol className="pv-beliefs" data-r>
            {x.beliefs.map((b, i) => <li key={i}>{b}</li>)}
          </ol>
        </div>
      </section>

      <section className="pv-sec" aria-labelledby="do-t">
        <div className="wrap">
          <p className="pv-k" id="do-t">{x.doK}</p>
          <ul className="pv-three" data-r>
            {c.who.pillars.map((p, i) => <li key={i}><h3>{p.k}</h3><p>{p.b}</p></li>)}
          </ul>
          <p className="h-more" data-r><a className="go" href="#/need">{x.doGo}<i aria-hidden="true" /></a></p>
        </div>
      </section>

      <section className="pv-sec" aria-labelledby="for-t">
        <div className="wrap">
          <p className="pv-k" id="for-t">{x.forK}</p>
          <ul className="pv-index" data-r aria-label={x.forL}>
            {c.doors.items.map((d) => <li key={d.id}><a href={`#/doors/${d.id}`}>{d.n}</a></li>)}
          </ul>
          <p className="h-more" data-r><a className="go" href="#/own">{x.ownGo}<i aria-hidden="true" /></a></p>
        </div>
      </section>

      <section className="pv-sec" aria-labelledby="work-t">
        <div className="wrap">
          <p className="pv-k" id="work-t">{x.workK}</p>
          <ul className="pv-work" data-r>
            {c.cases.items.map((k, i) => (
              <li key={i}>
                <a href={`#/cases/${CASE_IDS[i]}`}>
                  <span className="pv-w-n">{k.name}</span>
                  <span className="pv-w-t">{k.tag}</span>
                  <span className="pv-w-d">{k.did}</span>
                  <b dir="ltr">{k.metric}</b>
                </a>
              </li>
            ))}
          </ul>
          <p className="h-more" data-r><a className="go" href="#/cases">{x.workGo}<i aria-hidden="true" /></a></p>
        </div>
      </section>

      <section className="pv-sec pv-val" aria-labelledby="val-t">
        <div className="wrap">
          <p className="pv-k">{x.valK}</p>
          <h2 id="val-t" data-r>{x.val.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
          <p className="h-more" data-r>
            <a className="go" href="#/price/questions">{x.valGo[0]}<i aria-hidden="true" /></a>
            <a className="go" href="#/price/trust">{x.valGo[1]}<i aria-hidden="true" /></a>
          </p>
        </div>
      </section>

      <section className="pv-sec" aria-labelledby="net-t">
        <div className="wrap">
          <p className="pv-k" id="net-t">{x.netK}</p>
          <Network lang={lang} bare />
          <p className="h-more" data-r>
            <a className="go" href="#/partner">{x.netGo}<i aria-hidden="true" /></a>
            <a className="go" href="#/all">{x.all}<em>{plural(nodes.length, lang)}</em><i aria-hidden="true" /></a>
          </p>
        </div>
      </section>

      <section className="pv-sec pv-close" aria-labelledby="close-t">
        <div className="wrap">
          <h2 id="close-t" data-r>{x.closeT.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
          <p className="pv-close-b" data-r>{x.closeB}</p>
        </div>
      </section>
    </div>
  )
}
