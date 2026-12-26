import type React from 'react'
import { breathe, type Copy, type Lang } from './content'
import { CASE_IDS, Network, ar as plural, type Node } from './Forest'
import { Lines } from './Kit'
import { HOUSES, HOUSE_MARK, PARTNERS_URL } from './Depts'

/**
 * The home as one guided story (revamp 2026-12-26). The first screen says who KON is and what it
 * does in one breath; every screen after it answers the next question a careful reader asks, in the
 * order they ask it: is it real (proof), do they understand me (the truth we share), what exactly do
 * they do (four houses that plug into each other), how does it work and what does it cost (the reader
 * sets the value), is it for me (sectors), what have they built, who is behind it, who is with them,
 * and how do I start. A rail on wide screens shows where the reader is in the story.
 */
const hs = {
  ar: breathe({
    kicker: 'كُن  شركة سعودية لتطوير الأعمال',
    title: ['نكتشف القيمة المخفية في عملك', 'ونحولها إلى نتيجة'],
    sub: 'نقرأ عملك ونبني معك ما ينقصه\nونبقى معك حتى تظهر النتيجة',
    go: 'ابدأ من وضعك', how: 'كيف نعمل',
    stone: 'مو كل قيمة تبان من أول نظرة',
    proofK: 'من الميدان',
    proof: ['ريال إيرادات', 'نمو في 30 يوما', 'ريال إيراد يومي'],
    truthK: 'ما نتفق عليه',
    truthT: ['في كل عمل قيمة', 'لا تظهر من أول نظرة'],
    truth: [
      { k: 'من في الداخل لا يرى كل شيء', b: 'أنت أعرف الناس بعملك  ولهذا بالذات يصعب أن ترى ما اعتدت عليه' },
      { k: 'وراء كل رقم قرار', b: 'ووراء كل قرار إنسان  فنقرأ الناس قبل أن نقرأ الأرقام' },
      { k: 'أغلب الخسارة صامتة', b: 'عميل لم يجد رقمك  وموهبة في غير مكانها  وفرصة مر وقتها' },
    ],
    truthEnd: 'ولهذا بنينا كُن',
    housesK: 'ماذا نفعل',
    housesT: ['أربعة بيوت', 'تحت سقف واحد'],
    housesB: 'كل بيت يقف وحده  والقيمة الحقيقية حين تتصل',
    enter: 'ادخل',
    plugT: 'فرصة  مال  ناس  توقيت  تموضع',
    plugEq: 'قيمة',
    plugB: 'كُن تشبك ما لم يتصل بعد',
    howK: 'كيف نعمل',
    howGo: ['أسئلة القيمة', 'الضمانات'],
    forK: 'لمن',
    forT: ['لكل قطاع', 'بابه'],
    forL: 'اختر قطاعك وادخل',
    forGo: 'كل القطاعات',
    ownK: 'ما بنيناه',
    ownT: ['ما ننصح به', 'بنيناه أولا'],
    ownGo: 'كل الأنظمة والعلامات',
    teamK: 'من معك',
    teamT: ['أناس عاشوا القطاعات', 'لا قرأوا عنها'],
    teamGo: 'الفريق والمؤسس',
    netK: 'شبكة كُن',
    netT: ['نكمل بعضنا', 'ولا يكتمل أحد وحده'],
    netB: 'شركات وجهات حكومية ومستثمرون وأصحاب معرفة\nيضيف كل طرف ما لا يملكه الآخر',
    netGo: 'قدم طلب الشراكة', netGo2: 'شراكات القطاعات',
    all: 'كل كُن',
    rail: ['البداية', 'ما نتفق عليه', 'ماذا نفعل', 'كيف نعمل', 'لمن', 'ما بنيناه', 'من معك', 'الشبكة', 'ابدأ'],
  }),
  en: {
    kicker: 'KON · A Saudi business development firm',
    title: ['We find the hidden value in your business', 'and turn it into results'],
    sub: 'We read your business and build with you what it lacks\nand we stay until the result shows',
    go: 'Start from where you are', how: 'How we work',
    stone: 'Not every value shows at first sight',
    proofK: 'From the field',
    proof: ['SAR revenue', 'growth in 30 days', 'SAR daily revenue'],
    truthK: 'What we agree on',
    truthT: ['Every business holds value', 'that does not show at first sight'],
    truth: [
      { k: 'Nobody inside sees all of it', b: 'You know your business best, and that is exactly why the familiar is hard to see' },
      { k: 'Behind every number is a decision', b: 'and behind every decision a human, so we read people before numbers' },
      { k: 'Most losses are silent', b: 'A client who could not find your number, a talent in the wrong seat, an opportunity whose time passed' },
    ],
    truthEnd: 'That is why we built KON',
    housesK: 'What we do',
    housesT: ['Four houses', 'under one roof'],
    housesB: 'Each house stands alone, and the real value appears when they connect',
    enter: 'Enter',
    plugT: 'Opportunity · Money · People · Timing · Positioning',
    plugEq: 'Value',
    plugB: 'KON plugs together what has not been connected yet',
    howK: 'How we work',
    howGo: ['Questions on value', 'Assurances'],
    forK: 'For whom',
    forT: ['Every sector', 'has its door'],
    forL: 'Choose your sector and enter',
    forGo: 'All sectors',
    ownK: 'What we built',
    ownT: ['What we recommend', 'we built first'],
    ownGo: 'All systems and brands',
    teamK: 'Who is with you',
    teamT: ['People who lived the sectors', 'not read about them'],
    teamGo: 'The team and the founder',
    netK: 'The KON network',
    netT: ['We complete each other', 'nobody is complete alone'],
    netB: 'Companies, government entities, investors and people of knowledge\neach adding what the other lacks',
    netGo: 'Apply for partnership', netGo2: 'Sector partnerships',
    all: 'All of KON',
    rail: ['Opening', 'What we agree on', 'What we do', 'How we work', 'For whom', 'What we built', 'Who is with you', 'Network', 'Begin'],
  },
}

export const RAIL_IDS = ['top', 'truth', 'houses', 'how', 'for', 'built', 'with', 'net', 'start']

function Head({ k, t, id, b }: { k: string; t: string[]; id: string; b?: string }) {
  return (
    <header className="h-head" data-r>
      <p className="h-k">{k}</p>
      <h2 id={id}>{t.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
      {b && <p className="h-hb"><Lines t={b} /></p>}
    </header>
  )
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

export function Home({ c, lang, nodes, stone }: { c: Copy; lang: Lang; nodes: Node[]; stone: React.ReactNode }) {
  const x = hs[lang]
  const houses = HOUSES[lang]
  return (
    <>
      <section className="h-hero rv-hero" id="top" aria-labelledby="hero-t">
        <div className="wrap">
          <div className="h-copy">
            <p className="rv-kicker" data-r>{x.kicker}</p>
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
        <ul className="rv-strip" aria-label={x.housesK}>
          {houses.map((h) => <li key={h.id}><a href={h.href}><b>{h.k}</b><span>{h.b}</span></a></li>)}
        </ul>
      </section>

      <section className="h-proof" aria-label={x.proofK}>
        <div className="wrap">
          <ul data-r>
            {c.cases.items.map((k, i) => (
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

      <section className="h-sec rv-truth" id="truth" aria-labelledby="truth-t">
        <div className="wrap">
          <Head k={x.truthK} t={x.truthT} id="truth-t" />
          <ol className="rv-three" data-r>
            {x.truth.map((t, i) => <li key={i} style={{ ['--i' as string]: i }}><h3>{t.k}</h3><p>{t.b}</p></li>)}
          </ol>
          <p className="rv-turn" data-r>{x.truthEnd}</p>
        </div>
      </section>

      <section className="h-sec rv-houses" id="houses" aria-labelledby="houses-t">
        <div className="wrap">
          <Head k={x.housesK} t={x.housesT} id="houses-t" b={x.housesB} />
          <ul className="rv-house-list" data-r>
            {houses.map((h, i) => (
              <li key={h.id} style={{ ['--i' as string]: i }}>
                <a href={h.href}>
                  <svg viewBox="0 0 120 120" aria-hidden="true">{HOUSE_MARK[h.id]}</svg>
                  <h3>{h.k}</h3>
                  <p>{h.b}</p>
                  <span className="go">{x.enter}<i aria-hidden="true" /></span>
                </a>
              </li>
            ))}
          </ul>
          <div className="rv-plugline" data-r>
            <p><span>{x.plugT}</span><em aria-hidden="true">=</em><strong>{x.plugEq}</strong></p>
            <p className="rv-plugline-b">{x.plugB}</p>
          </div>
        </div>
      </section>

      <section className="h-sec" id="how" aria-labelledby="how-t">
        <div className="wrap h-split">
          <Head k={x.howK} t={c.price.title} id="how-t" b={c.price.lede} />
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
            <p className="h-more" data-r><a className="go" href="#/doors">{x.forGo}<i aria-hidden="true" /></a></p>
          </div>
        </div>
      </section>

      <section className="h-sec rv-built" id="built" aria-labelledby="built-t">
        <div className="wrap h-split">
          <Head k={x.ownK} t={x.ownT} id="built-t" b={c.own.lede} />
          <div>
            <ul className="rv-brands" data-r>
              {[...c.own.ventures, ...c.own.systems].slice(0, 10).map((b) => (
                <li key={b.id}><a href={`#/own/${b.id}`}><span className="rv-brand-n"><em>{c.own.with}</em><i aria-hidden="true">×</i><b>{b.x}</b></span><span className="rv-brand-l">{b.tag}</span></a></li>
              ))}
            </ul>
            <p className="h-more" data-r><a className="go" href="#/own">{x.ownGo}<i aria-hidden="true" /></a></p>
          </div>
        </div>
      </section>

      <section className="h-sec rv-with" id="with" aria-labelledby="with-t">
        <div className="wrap h-split">
          <Head k={x.teamK} t={x.teamT} id="with-t" b={c.team.lede} />
          <div>
            <ul className="rv-team" data-r>
              {c.team.members.map((m, i) => <li key={i}><b>{m.name}</b><span>{m.role}</span></li>)}
            </ul>
            <blockquote className="rv-punch" data-r><p>{c.founder.punch}</p><cite>{c.founder.name}{'\u2002·\u2002'}{c.founder.k}</cite></blockquote>
            <p className="h-more" data-r><a className="go" href="#/team">{x.teamGo}<i aria-hidden="true" /></a></p>
          </div>
        </div>
      </section>

      <section className="h-sec h-net rv-net" id="net" aria-labelledby="net-t">
        <div className="wrap">
          <Head k={x.netK} t={x.netT} id="net-t" b={x.netB} />
          <Network lang={lang} bare />
          <p className="h-more rv-net-cta" data-r>
            <a className="btn" href="#/partner">{x.netGo}</a>
            <a className="go" href={PARTNERS_URL} target="_blank" rel="noopener">{x.netGo2}<i aria-hidden="true" /></a>
            <a className="go" href="#/all">{x.all}<em>{plural(nodes.length, lang)}</em><i aria-hidden="true" /></a>
          </p>
        </div>
      </section>
    </>
  )
}
