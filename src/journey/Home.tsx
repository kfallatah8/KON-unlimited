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

function Head({ k, t, id, center }: { k?: string; t: string[]; id: string; center?: boolean }) {
  return (
    <header className={`rx-head${center ? ' is-c' : ''}`} data-r>
      {k && <p className="rx-k">{k}</p>}
      <h2 id={id}>{t.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
    </header>
  )
}

export function Home({ c, lang, nodes, stone }: { c: Copy; lang: Lang; nodes: Node[]; stone: React.ReactNode }) {
  const x = hs[lang]
  const gc = c.cases.items[1]
  const tk = c.cases.items[0]
  const ar = lang === 'ar'
  return (
    <div className="rx">
      <section className="rx-hero" id="top" aria-labelledby="hero-t">
        <div className="wrap rx-hero-in">
          <div className="rx-hero-copy">
            <p className="rx-kick" data-r>{x.kick}</p>
            <h1 id="hero-t" data-r>{x.title.map((l, i) => <span className="l" key={i}>{l}</span>)}</h1>
            <p className="rx-sub" data-r><Lines t={x.sub} /></p>
            <p className="rx-cta" data-r>
              <a className="btn is-solid" href="#start">{x.go}</a>
              <a className="go" href="#how">{x.how}<i aria-hidden="true" /></a>
            </p>
          </div>
          <a className="rx-sample" href={`#/cases/${CASE_IDS[1]}`} data-r aria-label={`${gc.metric} ${gc.metricLabel} ${gc.name}`}>
            <span className="rx-sample-k">{ar ? 'من أعمالنا' : 'From our work'}</span>
            <b dir="ltr">{gc.metric}</b>
            <span className="rx-sample-l">{gc.metricLabel}</span>
            <span className="rx-bars" aria-hidden="true">
              <span style={{ ['--h' as string]: '38%' }}><em>{ar ? 'قبل' : 'Before'}</em></span>
              <span className="is-up" style={{ ['--h' as string]: '100%' }}><em>{ar ? 'بعد 30 يوما' : 'After 30 days'}</em></span>
            </span>
            <span className="rx-sample-n">{gc.name}</span>
          </a>
        </div>
      </section>

      <section className="rx-proof" aria-label={x.proofK}>
        <div className="wrap">
          <ul className="rx-ledger" data-r>
            <li className="is-big"><a href={`#/cases/${CASE_IDS[0]}`}><b dir="ltr">{tk.metric}</b><span>{tk.metricLabel}</span><em>{tk.name}</em></a></li>
            {x.led.map(([n, l], i) => (
              <li key={i}><a href={i === 0 ? '#/cases' : '#/who/founder'}><b dir="ltr">{n}</b><span>{l}</span></a></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rx-sec rx-lever" id="levers" aria-labelledby="lever-t">
        <div className="wrap">
          <Head k={x.leverK} t={x.leverT} id="lever-t" center />
          <ul className="rx-levers" data-r>
            {x.levers.map(([t, b], i) => (
              <li key={i}><h3>{t}</h3><p>{b}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rx-sec rx-what" id="what" aria-labelledby="what-t">
        <div className="wrap">
          <Head k={x.whatK} t={x.whatT} id="what-t" />
          <ul className="rx-houses" data-r>
            {W[lang].do.map(([t, s, g], i) => (
              <li key={i}>
                <h3>{t as string}</h3>
                <div><p>{s as string}</p><ul>{(g as string[]).map((y, j) => <li key={j}>{y}</li>)}</ul></div>
              </li>
            ))}
          </ul>
          <p className="rx-more" data-r><a className="go" href="#/who">{x.whoGo}<i aria-hidden="true" /></a></p>
        </div>
      </section>

      <section className="rx-moment" aria-label={x.voiceK}>
        <div className="rx-moment-stone" aria-hidden="true">{stone}</div>
        <div className="wrap">
          <figure data-r>
            <blockquote>{x.voice.map((l, i) => <span className="l" key={i}>{l}</span>)}</blockquote>
            <figcaption>{x.voiceBy}<a className="go" href="#/who/founder">{x.voiceGo}<i aria-hidden="true" /></a></figcaption>
          </figure>
        </div>
      </section>

      <section className="rx-sec rx-how" id="how" aria-labelledby="how-t">
        <div className="wrap">
          <Head k={x.howK} t={c.price.title} id="how-t" />
          <ol className="rx-steps" data-r style={{ ['--n' as string]: c.price.steps.length }}>
            {c.price.steps.map((p, i) => (
              <li key={i}><i aria-hidden="true" /><h3>{p.k}</h3><p>{p.b}</p></li>
            ))}
          </ol>
          <p className="rx-more" data-r>
            <a className="go" href="#/price/questions">{x.howGo[0]}<i aria-hidden="true" /></a>
            <a className="go" href="#/price/trust">{x.howGo[1]}<i aria-hidden="true" /></a>
          </p>
        </div>
      </section>

      <section className="rx-sec rx-for" id="for" aria-labelledby="for-t">
        <div className="wrap">
          <Head k={x.forK} t={x.forT} id="for-t" />
          <ul className="rx-doors" data-r aria-label={x.forL}>
            {c.doors.items.map((d) => <li key={d.id}><a href={`#/doors/${d.id}`}><span>{d.n}</span><i aria-hidden="true" /></a></li>)}
          </ul>
          <p className="rx-more" data-r><a className="go" href="#/own">{x.ownGo}<i aria-hidden="true" /></a></p>
        </div>
      </section>

      <section className="rx-sec rx-pick" aria-label={x.pickK}>
        <div className="wrap">
          <figure data-r>
            <p className="rx-k">{x.pickK}</p>
            <p className="rx-pick-t">{x.pick.map((l, i) => <span className="l" key={i}>{l}</span>)}</p>
            <a className="btn is-solid" href="#start">{x.pickGo}</a>
          </figure>
        </div>
      </section>

      <section className="rx-sec rx-net" aria-labelledby="net-t">
        <div className="wrap">
          <Head k={c.partner.q} t={x.netT} id="net-t" center />
          <Network lang={lang} bare />
          <p className="rx-more is-c" data-r>
            <a className="go" href="#/partner">{x.netGo}<i aria-hidden="true" /></a>
            <a className="go" href="#/all">{x.all}<em>{plural(nodes.length, lang)}</em><i aria-hidden="true" /></a>
          </p>
        </div>
      </section>
    </div>
  )
}
