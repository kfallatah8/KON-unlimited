import type React from 'react'
import { breathe, type Copy, type Lang } from './content'
import { CASE_IDS, Network, ar as plural, type Node } from './Forest'
import { Lines } from './Kit'

/**
 * Version "advisory house" (khalid 2026-12-25): the live structure, written in the voice of a
 * leading global advisory firm, and the first number is the case studies delivered (80+).
 * The home as one story (khalid 2026-12-22 18:19Z: "storytelling, copywriting, positioning and
 * UI/UX/CX are all very bad... change the statement and framing fully"). In order: the promise,
 * the evidence, what we are, how we work (the reader sets the value), who it is for, who is
 * with us, and the start. One idea per screen, one alignment, one scale.
 */
const hs = {
  ar: breathe({
    title: ['نعمل مع من يقود', 'على ما يدوم'],
    sub: 'مشورة وبحث وتطوير وتنفيذ للشركات وقادتها\nمن القراءة الأولى حتى نتيجة تقاس',
    go: 'ناقش تحديك معنا', how: 'منهجنا',
    stone: 'مو كل قيمة تبان من أول نظرة',
    proofK: 'أثر يقاس',
    cases: 'دراسة حالة سلمناها', casesEm: 'في قطاعات مختلفة',
    proof: ['ريال إيرادات', 'نمو في 30 يوما', 'ريال إيراد يومي'],
    whatK: 'من نحن',
    whatT: ['نرى ما يراه القادة', 'ومعه ما لا يظهر من الداخل'],
    whoGo: 'عن كُن وفريقها',
    howK: 'منهجنا',
    howT: ['أتعابنا تتبع الأثر', 'ويحددها العميل'],
    howGo: ['أسئلة حول الأتعاب', 'التزاماتنا'],
    forK: 'القطاعات',
    forT: ['خبرة تتكرر', 'في كل قطاع'],
    forL: 'اختر قطاعك',
    ownGo: 'حلول جاهزة للقطاعات',
    netK: 'شبكتنا',
    netT: ['شركاء نعمل معهم'], netGo: 'انضم إلى شبكة الشركاء',
    all: 'كل كُن',
  }),
  en: {
    title: ['We work with those who lead', 'on what lasts'],
    sub: 'Advisory, research and development, and execution for companies and their leaders\nfrom the first reading to a measured result',
    go: 'Discuss your challenge', how: 'Our approach',
    stone: 'Not every value shows at first sight',
    proofK: 'Measured impact',
    cases: 'case studies delivered', casesEm: 'across sectors',
    proof: ['SAR revenue', 'growth in 30 days', 'SAR daily revenue'],
    whatK: 'Who we are',
    whatT: ['We see what leaders see', 'and what does not show from inside'],
    whoGo: 'About KON and its people',
    howK: 'Our approach',
    howT: ['Our fees follow the impact', 'and the client sets them'],
    howGo: ['Questions on fees', 'Our commitments'],
    forK: 'Sectors',
    forT: ['Experience that repeats', 'in every sector'],
    forL: 'Choose your sector',
    ownGo: 'Ready solutions by sector',
    netK: 'Our network',
    netT: ['Partners we work with'], netGo: 'Join the partner network',
    all: 'All of KON',
  },
}

function Head({ k, t, id }: { k: string; t: string[]; id: string }) {
  return (
    <header className="h-head" data-r>
      <p className="h-k">{k}</p>
      <h2 id={id}>{t.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
    </header>
  )
}

export function Home({ c, lang, nodes, stone }: { c: Copy; lang: Lang; nodes: Node[]; stone: React.ReactNode }) {
  const x = hs[lang]
  return (
    <>
      <section className="h-hero" id="top" aria-labelledby="hero-t">
        <div className="wrap">
          <div className="h-copy">
            <h1 id="hero-t" data-r>{x.title.map((l, i) => <span className="l" key={i}>{l}</span>)}</h1>
            <p className="h-sub" data-r><Lines t={x.sub} /></p>
            <p className="h-cta" data-r>
              <a className="btn is-solid" href="#start">{x.go}</a>
              <a className="go" href="#how">{x.how}<i aria-hidden="true" /></a>
            </p>
          </div>
          <figure className="h-stone" data-r>
            {stone}
            <figcaption>{x.stone}</figcaption>
          </figure>
        </div>
      </section>

      <section className="h-proof" aria-label={x.proofK}>
        <div className="wrap">
          <ul data-r>
            <li>
              <a href="#/cases">
                <b dir="ltr">80+</b>
                <span>{x.cases}</span>
                <em>{x.casesEm}</em>
              </a>
            </li>
            {c.cases.items.slice(1).map((k, i) => (
              <li key={i}>
                <a href={`#/cases/${CASE_IDS[i + 1]}`}>
                  <b dir="ltr">{k.metric}</b>
                  <span>{x.proof[i + 1]}</span>
                  <em>{k.name}</em>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="h-sec" id="what" aria-labelledby="what-t">
        <div className="wrap h-split">
          <Head k={x.whatK} t={x.whatT} id="what-t" />
          <div>
            <ol className="h-rows" data-r>
              {c.who.pillars.map((p, i) => (
                <li key={i}><i aria-hidden="true">{i + 1}</i><h3>{p.k}</h3><p>{p.b}</p></li>
              ))}
            </ol>
            <p className="h-more" data-r><a className="go" href="#/who">{x.whoGo}<i aria-hidden="true" /></a></p>
          </div>
        </div>
      </section>

      <section className="h-sec" id="how" aria-labelledby="how-t">
        <div className="wrap h-split">
          <Head k={x.howK} t={x.howT} id="how-t" />
          <div>
            <ol className="h-rows is-gold" data-r>
              {c.price.steps.map((p, i) => (
                <li key={i}><i aria-hidden="true">{i + 1}</i><h3>{p.k}</h3><p>{p.b}</p></li>
              ))}
            </ol>
            <p className="h-more" data-r>
              <a className="go" href="#/price/questions">{x.howGo[0]}<i aria-hidden="true" /></a>
              <a className="go" href="#/price/trust">{x.howGo[1]}<i aria-hidden="true" /></a>
            </p>
          </div>
        </div>
      </section>

      <section className="h-sec" id="for" aria-labelledby="for-t">
        <div className="wrap h-split">
          <Head k={x.forK} t={x.forT} id="for-t" />
          <div>
            <ul className="h-doors" data-r aria-label={x.forL}>
              {c.doors.items.map((d) => <li key={d.id}><a href={`#/doors/${d.id}`}>{d.n}</a></li>)}
            </ul>
            <p className="h-more" data-r><a className="go" href="#/own">{x.ownGo}<i aria-hidden="true" /></a></p>
          </div>
        </div>
      </section>

      <section className="h-sec h-net" aria-labelledby="net-t">
        <div className="wrap">
          <Head k={x.netK} t={x.netT} id="net-t" />
          <Network lang={lang} bare />
          <p className="h-more" data-r>
            <a className="go" href="#/partner">{x.netGo}<i aria-hidden="true" /></a>
            <a className="go" href="#/all">{x.all}<em>{plural(nodes.length, lang)}</em><i aria-hidden="true" /></a>
          </p>
        </div>
      </section>
    </>
  )
}
