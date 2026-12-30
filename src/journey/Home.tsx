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
    kick: 'كُن · خبراء النمو',
    title: ['النمو الذي يدوم', 'لا يأتي صدفة'],
    sub: 'ثماني سنوات نقرأ الأسواق والناس والتشغيل\nنجد أين يختبئ نموك ونبنيه معك حتى يظهر في أرقامك',
    go: 'ابدأ قراءة نموك', how: 'كيف نصنع النمو',
    stone: 'ليست كل قيمة تظهر من أول نظرة',
    proofK: 'الأرقام قبل الكلام',
    proof: ['ريال إيرادات', 'نمو في 30 يوما', 'ريال إيراد يومي'],
    leverK: 'أين يختبئ النمو',
    leverT: ['أغلب الشركات لا ينقصها جهد', 'ينقصها من يرى أين يضيع'],
    levers: [
      ['الطلب', 'من يشتري منك ولماذا يتردد من لم يشتر بعد'],
      ['التشغيل', 'الوقت والجهد الذي يدفع ولا يعود بشيء'],
      ['الانطباع', 'كيف يراك السوق قبل أن يسمع منك'],
      ['الشراكات', 'ما ينقصك موجود عند غيرك وما ينقصه عندك'],
    ],
    whatK: 'ما نصنعه',
    whatT: ['ثلاث طرق', 'نصنع بها نموك'],
    whoGo: 'من نحن ومن معك',
    howK: 'كيف نتفق',
    howGo: ['أسئلة القيمة', 'الضمانات'],
    forK: 'لمن',
    forT: ['لكل قطاع بابه'],
    forL: 'اختر قطاعك وادخل',
    ownGo: 'وأنظمة جاهزة بنيناها',
    pickK: 'معيارنا',
    pick: ['نعمل مع عدد محدود من الشركات كل ربع', 'لأن النمو الحقيقي يحتاج انتباها كاملا'],
    pickGo: 'هل يناسبك العمل معنا',
    netT: ['نكمل بعضنا'], netGo: 'قدم طلب الشراكة',
    all: 'كل كُن',
    led: [['+80', 'دراسة حالة منجزة'], ['+4,200', 'ساعة استشارية']],
    voiceK: 'كلمة المؤسس',
    voice: ['كلنا لدينا مشاكل', 'لكن المشكلة بداية الحل'],
    voiceBy: 'خالد · مؤسس كُن', voiceGo: 'القصة كاملة',
  }),
  en: {
    kick: 'KON · Growth experts',
    title: ['Growth that lasts', 'is never an accident'],
    sub: 'Eight years reading markets, people and operations\nWe find where your growth is hiding and build it with you until it shows in your numbers',
    go: 'Start your growth reading', how: 'How we build growth',
    stone: 'Not every value shows at first sight',
    proofK: 'Numbers before words',
    proof: ['SAR revenue', 'growth in 30 days', 'SAR daily revenue'],
    leverK: 'Where growth hides',
    leverT: ['Most companies do not lack effort', 'they lack someone who sees where it is lost'],
    levers: [
      ['Demand', 'Who buys from you and why the rest still hesitate'],
      ['Operations', 'The time and effort you pay for that returns nothing'],
      ['Perception', 'How the market sees you before it hears you'],
      ['Partnerships', 'What you lack sits with someone else and what they lack sits with you'],
    ],
    whatK: 'What we build',
    whatT: ['Three ways', 'we build your growth'],
    whoGo: 'Who we are and who is with you',
    howK: 'How we agree',
    howGo: ['Questions on value', 'Assurances'],
    forK: 'For whom',
    forT: ['Every sector has its door'],
    forL: 'Choose your sector and enter',
    ownGo: 'And ready systems we built',
    pickK: 'Our standard',
    pick: ['We work with a limited number of companies each quarter', 'because real growth needs full attention'],
    pickGo: 'Is working with us right for you',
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
            <p className="h-hero-k" data-r>{x.kick}</p>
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
          <p className="h-k h-proof-k" data-r>{x.proofK}</p>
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

      <section className="h-sec h-lever" id="levers" aria-labelledby="lever-t">
        <div className="wrap">
          <Head k={x.leverK} t={x.leverT} id="lever-t" />
          <ol className="h-levers" data-r>
            {x.levers.map(([t, b], i) => (
              <li key={i}><h3>{t}</h3><p>{b}</p></li>
            ))}
          </ol>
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

      <section className="h-sec h-pick" aria-label={x.pickK}>
        <div className="wrap">
          <figure data-r>
            <p className="h-k">{x.pickK}</p>
            <p className="h-pick-t">{x.pick.map((l, i) => <span className="l" key={i}>{l}</span>)}</p>
            <a className="go" href="#start">{x.pickGo}<i aria-hidden="true" /></a>
          </figure>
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
