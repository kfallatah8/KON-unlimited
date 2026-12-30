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
    title: ['الضغط اللي تحسه ما هو نهاية', 'الفحم تحت الضغط يصير ألماس'],
    sub: 'واحنا نعرف كيف نحول الشكاية\nلقيمة تلمع قدام كل الناس',
    go: 'حول ضغطك لقيمة', how: 'شف شغلك بعين ثانية',
    stone: 'الفحم ما يدري إن في قلبه ألماس',
    proofK: 'الأرقام تتكلم عنا',
    proof: ['ريال إيرادات', 'نمو في 30 يوما', 'ريال إيراد يومي'],
    leverK: 'المراية',
    leverT: ['العين تشوف الكل إلا نفسها', 'والشركة تشوف السوق وتنسى ذاتها'],
    leverV: ['احنا المراية اللي توريها عكسها', 'وتوريها وين قوتها ووين هفواتها'],
    leverB: 'علم النفس عندنا مو كلام كتب  نقرأ اللي يشتري ونقرأ اللي يتعب',
    levers: [
      ['الطلب', 'مين يشتري منك وليش اللي ما اشترى للحين متردد'],
      ['التشغيل', 'وقت وجهد تدفع حقه وما يرجع لك بشي'],
      ['الانطباع', 'كيف يشوفك السوق قبل لا يسمع منك'],
      ['الشراكات', 'اللي ناقصك عند غيرك واللي ناقصه موجود عندك'],
    ],
    whatK: 'اللي نصنعه',
    whatT: ['ثلاث طرق', 'نكبر فيها شغلك'],
    whoGo: 'مين احنا ومين معك',
    howK: 'كيف نتفق',
    howT: ['تشوف الشغل أول', 'وبعدين أنت تقدر قيمته'],
    howGo: ['أسئلة القيمة', 'الضمانات'],
    forK: 'لمين',
    forT: ['كل قطاع له باب'],
    forL: 'اختار قطاعك وادخل',
    ownGo: 'وأنظمة جاهزة بنيناها',
    pickK: 'النخلة',
    pick: ['النخلة ما تطلع بليلة وضحاها', 'تمد عروقها قبل لا تعطي ثمرها', 'واحنا نبني لشغلك عروق في ثراها', 'لين إذا هبت الريح ما تكسرها'],
    pickB: 'ما نزرع في كل أرض تجينا  نزرع في أرض نعرف إنها بتعطينا',
    pickGo: 'ازرع نموك صح',
    netT: ['نكمل بعض'], netGo: 'قدم طلب الشراكة',
    all: 'كل كُن',
    led: [['+80', 'دراسة حالة منجزة'], ['+4,200', 'ساعة استشارية']],
    voiceK: 'كلمة المؤسس',
    voice: ['كلنا لدينا مشاكل', 'لكن المشكلة بداية الحل'],
    voiceBy: 'خالد · مؤسس كُن', voiceGo: 'القصة كاملة',
  }),
  en: {
    kick: 'KON · Growth experts',
    title: ['The pressure you feel is not the end', 'under pressure coal becomes diamond'],
    sub: 'And we know how to turn the complaint\ninto value that shines in front of everyone',
    go: 'Turn your pressure into value', how: 'See your business with new eyes',
    stone: 'Not every value shows at first sight',
    proofK: 'Numbers before words',
    proof: ['SAR revenue', 'growth in 30 days', 'SAR daily revenue'],
    leverV: ['We are the mirror that shows it back', 'where its strength lies and where it slips'],
    leverB: 'Psychology here is not book talk  we read the buyer and we read the tired',
    howT: ['You see the work first', 'then you set its value'],
    pickB: 'We do not plant in every land that comes  we plant where we know it will give',
    leverK: 'The mirror',
    leverT: ['The eye sees everything but itself', 'a company sees the market and forgets itself'],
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
    pickK: 'The palm',
    pick: ['A palm does not rise overnight', 'it sends its roots before it gives fruit', 'we build roots for your business in its soil', 'so when the wind blows it does not break'],
    pickGo: 'Plant your growth right',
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
          <p className="h-verse" data-r>{x.leverV.map((l, i) => <span className="l" key={i}>{l}</span>)}</p>
          <p className="h-verse-b" data-r>{x.leverB}</p>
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

      <section className="h-sec h-pick" aria-label={x.pickK}>
        <div className="wrap">
          <figure data-r>
            <p className="h-k">{x.pickK}</p>
            <p className="h-pick-t is-verse">{x.pick.map((l, i) => <span className="l" key={i}>{l}</span>)}</p>
            <p className="h-verse-b">{x.pickB}</p>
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
