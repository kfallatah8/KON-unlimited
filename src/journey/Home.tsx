import type React from 'react'
import { breathe, type Copy, type Lang } from './content'
import { CASE_IDS, Network, ar as plural, type Node } from './Forest'
import { Lines } from './Kit'
import { W } from './Who'

/**
 * The home as one story (khalid 2026-12-22 18:19Z: "storytelling, copywriting, positioning and
 * UI/UX/CX are all very bad... change the statement and framing fully"). In order: the promise,
 * the evidence, what we are, how we work (the reader sets the value), who it is for, who is
 * with us, and the start. One idea per screen, one alignment, one scale.
 */
const hs = {
  ar: breathe({
    title: ['مهما كان التحدي', 'نكون معك'],
    sub: 'نقرأ عملك ونبني معك ما ينقصه\nونبقى حتى تظهر النتيجة',
    go: 'ابدأ من وضعك', how: 'كيف نعمل',
    stone: 'ليست كل قيمة تظهر من أول نظرة',
    proofK: 'من الميدان',
    proof: ['ريال إيرادات', 'نمو في 30 يوما', 'ريال إيراد يومي'],
    whatK: 'من نحن',
    whatT: ['أنت أعرف الناس بعملك', 'ونحن نرى معك ما لا يظهر من الداخل'],
    whoGo: 'من نحن ومن معك',
    howK: 'كيف نعمل',
    howGo: ['أسئلة القيمة', 'الضمانات'],
    forK: 'لمن',
    forT: ['لكل قطاع بابه'],
    forL: 'اختر قطاعك وادخل',
    ownGo: 'وأنظمة جاهزة بنيناها',
    netT: ['نكمل بعضنا'], netGo: 'قدم طلب الشراكة',
    all: 'كل كُن',
    led: [['+80', 'دراسة حالة منجزة'], ['+4,200', 'ساعة استشارية']],
    voiceK: 'كلمة المؤسس',
    voice: ['كلنا لدينا مشاكل', 'لكن المشكلة بداية الحل'],
    voiceBy: 'خالد · مؤسس كُن', voiceGo: 'القصة كاملة',
  }),
  en: {
    title: ['Whatever the challenge', 'we will be there'],
    sub: 'We read your business, build what it is missing\nand stay until the result shows',
    go: 'Start from where you are', how: 'How we work',
    stone: 'Not every value shows at first sight',
    proofK: 'From the field',
    proof: ['SAR revenue', 'growth in 30 days', 'SAR daily revenue'],
    whatK: 'What we are',
    whatT: ['Nobody knows your business like you', 'We see with you what does not show from inside'],
    whoGo: 'Who we are and who is with you',
    howK: 'How we work',
    howGo: ['Questions on value', 'Assurances'],
    forK: 'For whom',
    forT: ['Every sector has its door'],
    forL: 'Choose your sector and enter',
    ownGo: 'And ready systems we built',
    netT: ['We complete each other'], netGo: 'Apply for partnership',
    all: 'All of KON',
    led: [['80+', 'case studies delivered'], ['4,200+', 'consulting hours']],
    voiceK: 'From the founder',
    voice: ['We all have problems', 'but a problem is where the solution begins'],
    voiceBy: 'Khalid · founder of KON', voiceGo: 'The full story',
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
            <p className="h-hero-k" data-r>{W[lang].t.join(' ')}</p>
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
            {x.led.map(([n, l], i) => (
              <li key={`l${i}`}>
                <a href={i === 0 ? '#/cases' : '#/who/founder'}>
                  <b dir="ltr">{n}</b>
                  <span>{l}</span>
                </a>
              </li>
            ))}
            {c.cases.items.slice(0, 2).map((k, i) => (
              <li key={i}>
                <a href={`#/cases/${CASE_IDS[i]}`}>
                  <b dir="ltr">{k.metric}</b>
                  <span>{x.proof[i]}</span>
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
            <ul className="h-rows is-houses" data-r>
              {W[lang].do.map(([t, s, g], i) => (
                <li key={i}><h3>{t as string}</h3><p>{s as string}</p><ul>{(g as string[]).map((y, j) => <li key={j}>{y}</li>)}</ul></li>
              ))}
            </ul>
            <p className="h-more" data-r><a className="go" href="#/who">{x.whoGo}<i aria-hidden="true" /></a></p>
          </div>
        </div>
      </section>

      <section className="h-sec" id="how" aria-labelledby="how-t">
        <div className="wrap h-split">
          <Head k={x.howK} t={c.price.title} id="how-t" />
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

      <section className="h-sec h-voice" aria-label={x.voiceK}>
        <div className="wrap">
          <figure data-r>
            <p className="h-k">{x.voiceK}</p>
            <blockquote>{x.voice.map((l, i) => <span className="l" key={i}>{l}</span>)}</blockquote>
            <figcaption>{x.voiceBy}<a className="go" href="#/who/founder">{x.voiceGo}<i aria-hidden="true" /></a></figcaption>
          </figure>
        </div>
      </section>

      <section className="h-sec h-net" aria-labelledby="net-t">
        <div className="wrap">
          <Head k={c.partner.q} t={x.netT} id="net-t" />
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
