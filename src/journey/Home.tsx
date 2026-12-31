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
    kick: 'كُن · قسم البحث والتطوير الخارجي لشركتك',
    title: ['أغلب الشركات تعرف ما تريد', 'وقليل منها يعرف ما يمنعها'],
    sub: 'نقرأ عملاءك وفريقك وسوقك بعين نفسية وتشغيلية\nونبني معك ما يحول النية إلى نتيجة تقاس كل أسبوع',
    go: 'اطلب قراءة شركتك', how: 'كيف نقيس النتيجة',
    stone: 'ليست كل قيمة تظهر من أول نظرة',
    proofK: 'الأرقام قبل الكلام',
    proof: ['ريال إيرادات', 'نمو في 30 يوما', 'ريال إيراد يومي'],
    nutK: 'كُن باختصار',
    nutT: ['قسم بحث وتطوير كامل لشركتك', 'دون رواتب ودون مخاطرة'],
    nut: [
      ['فريق كامل', 'يقرأ عملاءك وسوقك وفريقك ويبني معك دون أن توظف أو تدرب أحدا'],
      ['أنت تحدد القيمة', 'ترى الخطة أولا ثم تقرر بنفسك كم يستحق عملنا'],
      ['كل شيء يبقى لك', 'الخطة والبيانات والأدوات لك سواء عملنا معا أم لا'],
    ],
    leverK: 'ما يمنع النمو',
    leverT: ['المشكلة نادرا ما تكون حيث تبحث', 'غالبا تسكن في لحظة لا يراها أحد'],
    levers: [
      ['لحظة القرار', 'العميل الذي أعجبه كل شيء ثم قال سأفكر'],
      ['الجهد الصامت', 'ساعات تدفع كل شهر ولا تعود بريال واحد'],
      ['الانطباع الأول', 'ما يقوله السوق عنك في غيابك'],
      ['القيمة النائمة', 'وقت ومساحة وعلاقات وبيانات تملكها ولا تعمل'],
    ],
    kpiK: 'مؤشرات كُن',
    kpiT: ['ثمانية أرقام', 'تقول ما لا تقوله التقارير'],
    kpiL: 'لم نجدها في كتب الإدارة فصغناها بأنفسنا\nمن قراءة الناس قبل الأرقام',
    kpis: [
      ['CoH', 'كلفة التردد', 'كم يضيع بين الإعجاب والقرار', 'قيمة الفرص التي توقفت عند لحظة القرار كل شهر'],
      ['DTY', 'المسافة إلى نعم', 'كم يوما يحتاج عميلك ليقتنع', 'الأيام من أول تواصل حتى أول دفعة وأين تطول'],
      ['TQ', 'حاصل الثقة', 'من يشتري دون خصم أو إلحاح', 'نسبة الصفقات التي تمت بالسعر المعلن ومن أول متابعة'],
      ['EtR', 'الجهد إلى العائد', 'أي ساعة تصنع مالا', 'نسبة الساعات المدفوعة التي تنتهي بإيراد يمكن تتبعه'],
      ['OI', 'استقلال المالك', 'هل تعمل الشركة في غيابك', 'نسبة القرارات اليومية التي تتم دون الرجوع إلى المالك'],
      ['PG', 'فجوة الانطباع', 'هل يراك السوق كما ترى نفسك', 'المسافة بين كلماتك عن نفسك وكلمات عملائك عنك'],
      ['WoM', 'حصة الكلمة', 'كم عميلا جاء لأن أحدا تكلم', 'نسبة العملاء الجدد القادمين من توصية عميل أو شريك'],
      ['DV', 'القيمة النائمة', 'ما تملكه ولا يعمل', 'قيمة الأصول غير المستغلة التي يمكن تحويلها إلى دخل أو شراكة'],
    ],
    kpiF: 'تعمل في العقار كما تعمل في العيادة والمطعم والمصنع\nلأنها تقيس الإنسان قبل القطاع',
    okrK: 'أهداف العام',
    okrT: ['عام واحد', 'وأربعة أهداف لا تكتمل إلا معا'],
    okrL: 'هكذا نكتب الأهداف في كُن\nثلاث نتائج لكل هدف ولا يكتمل حتى تتحقق الثلاث',
    okrM: ['مال', 'إنسان', 'سوق'],
    okrs: [
      ['الربع الأول', 'أن ترى شركتك كما يراها السوق', [
        'خط أساس لكلفة التردد والمسافة إلى نعم خلال 14 يوما',
        'كل فرد في الفريق يعرف رقمه الأسبوعي ولماذا يهم',
        'قراءة فجوة الانطباع من كلمات مئة عميل حقيقي',
      ]],
      ['الربع الثاني', 'فرق واحد يظهر في الأرقام', [
        'تقصير المسافة إلى نعم الثلث في مسار بيع واحد',
        'رد أول على كل طلب في أقل من عشر دقائق ليلا ونهارا',
        'رفع حاصل الثقة دون أي خصم جديد',
      ]],
      ['الربع الثالث', 'ما نجح في مكان يعمل في كل مكان', [
        'رفع الجهد إلى العائد بعد إغلاق أكبر تسرب',
        'استقلال المالك في أغلب القرارات اليومية',
        'حصة الكلمة تصبح مصدرا ثابتا للعملاء الجدد',
      ]],
      ['الربع الرابع', 'نظام يستمر دون أن نكون فيه', [
        'تحويل قيمة نائمة واحدة على الأقل إلى دخل جديد',
        'نقل المعرفة كاملة إلى فريقك مع أدوات القياس',
        'خطة العام التالي مبنية على أرقام السوق لا على الحدس',
      ]],
    ],
    okrNote: 'الأرقام تعاير بخط الأساس في أول أسبوعين لأن كل شركة تبدأ من مكان مختلف',
    whatK: 'أكبر من خدمة واحدة',
    whatT: ['ثلاث طرق', 'نصنع بها نموك'],
    whoGo: 'من نحن ومن معك',
    howK: 'كيف نتفق',
    howGo: ['أسئلة القيمة', 'الضمانات'],
    forK: 'لمن',
    forT: ['لكل قطاع بابه'],
    forL: 'اختر قطاعك وادخل',
    ownGo: 'وأنظمة جاهزة بنيناها',
    pickK: 'معيارنا',
    pick: ['نعمل مع عدد محدود من الشركات كل ربع', 'لأن من يقيس كل أسبوع يحتاج انتباها كاملا'],
    pickGo: 'هل يناسبك العمل معنا',
    netT: ['نكمل بعضنا'], netGo: 'قدم طلب الشراكة',
    all: 'كل كُن',
    led: [['+80', 'دراسة حالة منجزة'], ['+4,200', 'ساعة استشارية']],
    voiceK: 'كلمة المؤسس',
    voice: ['كلنا لدينا مشاكل', 'لكن المشكلة بداية الحل'],
    voiceBy: 'خالد · مؤسس كُن', voiceGo: 'القصة كاملة',
  }),
  en: {
    kick: 'KON · your outside R&D department',
    title: ['Most companies know what they want', 'few know what stops them'],
    sub: 'We read your customers, your team and your market through a psychological and operational lens\nand build with you what turns intent into a result measured every week',
    go: 'Request a reading of your company', how: 'How we measure the result',
    stone: 'Not every value shows at first sight',
    proofK: 'Numbers before words',
    proof: ['SAR revenue', 'growth in 30 days', 'SAR daily revenue'],
    nutK: 'KON in a nutshell',
    nutT: ['A full R&D department for your company', 'no salaries and no risk'],
    nut: [
      ['A complete team', 'It reads your customers, market and team and builds with you, without you hiring or training anyone'],
      ['You set the value', 'You see the plan first, then decide yourself what our work is worth'],
      ['Everything stays yours', 'The plan, the data and the tools are yours whether we work together or not'],
    ],
    leverK: 'What stops growth',
    leverT: ['The problem is rarely where you look', 'it usually lives in a moment nobody sees'],
    levers: [
      ['The moment of decision', 'The customer who liked everything and then said let me think'],
      ['Silent effort', 'Hours you pay for every month that return nothing'],
      ['First impression', 'What the market says about you when you are not in the room'],
      ['Sleeping value', 'Time, space, relationships and data you own that do not work'],
    ],
    kpiK: 'KON indicators',
    kpiT: ['Eight numbers', 'that say what reports do not'],
    kpiL: 'We did not find them in management books, so we shaped them ourselves\nby reading people before numbers',
    kpis: [
      ['CoH', 'Cost of hesitation', 'What is lost between interest and decision', 'Value of the opportunities that stopped at the moment of decision each month'],
      ['DTY', 'Distance to yes', 'How many days your customer needs to be convinced', 'Days from first contact to first payment, and where they stretch'],
      ['TQ', 'Trust quotient', 'Who buys without a discount or a push', 'Share of deals closed at the listed price on the first follow-up'],
      ['EtR', 'Effort to return', 'Which hour makes money', 'Share of paid hours that end in traceable revenue'],
      ['OI', 'Owner independence', 'Does the company run without you', 'Share of daily decisions made without going back to the owner'],
      ['PG', 'Perception gap', 'Does the market see you as you see yourself', 'Distance between your words about yourself and your customers\u2019 words about you'],
      ['WoM', 'Share of word', 'How many customers came because someone spoke', 'Share of new customers from a customer or partner recommendation'],
      ['DV', 'Dormant value', 'What you own that does not work', 'Value of unused assets that can become income or a partnership'],
    ],
    kpiF: 'They work in real estate as they do in a clinic, a restaurant or a factory\nbecause they measure people before sectors',
    okrK: 'Objectives for the year',
    okrT: ['One year', 'four objectives that only count together'],
    okrL: 'This is how objectives are written at KON\nthree results for each, and none is complete until all three are',
    okrM: ['Money', 'People', 'Market'],
    okrs: [
      ['Quarter one', 'See your company the way the market sees it', [
        'A baseline for cost of hesitation and distance to yes within 14 days',
        'Every team member knows their weekly number and why it matters',
        'A perception gap reading from the words of a hundred real customers',
      ]],
      ['Quarter two', 'One difference that shows in the numbers', [
        'Cut distance to yes by a third in one sales path',
        'A first reply to every request in under ten minutes, day and night',
        'Raise the trust quotient without a single new discount',
      ]],
      ['Quarter three', 'What worked in one place works everywhere', [
        'Raise effort to return after closing the biggest leak',
        'Owner independence in most daily decisions',
        'Share of word becomes a steady source of new customers',
      ]],
      ['Quarter four', 'A system that keeps running without us', [
        'Turn at least one dormant value into new income',
        'Full knowledge transfer to your team with the measuring tools',
        'Next year\u2019s plan built on market numbers, not on instinct',
      ]],
    ],
    okrNote: 'Targets are calibrated to the baseline in the first two weeks, because every company starts somewhere different',
    whatK: 'More than one service',
    whatT: ['Three ways', 'we build your growth'],
    whoGo: 'Who we are and who is with you',
    howK: 'How we agree',
    howGo: ['Questions on value', 'Assurances'],
    forK: 'For whom',
    forT: ['Every sector has its door'],
    forL: 'Choose your sector and enter',
    ownGo: 'And ready systems we built',
    pickK: 'Our standard',
    pick: ['We work with a limited number of companies each quarter', 'because measuring every week needs full attention'],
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
              <a className="go" href="#measure">{x.how}<i aria-hidden="true" /></a>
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

      <section className="h-sec h-nut" id="kon" aria-labelledby="nut-t">
        <div className="wrap">
          <Head k={x.nutK} t={x.nutT} id="nut-t" />
          <ol className="h-nuts" data-r>
            {x.nut.map(([t, b]) => <li key={t}><h3>{t}</h3><p>{b}</p></li>)}
          </ol>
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

      <section className="h-sec h-kpi" id="measure" aria-labelledby="kpi-t">
        <div className="wrap">
          <Head k={x.kpiK} t={x.kpiT} id="kpi-t" />
          <p className="h-lead" data-r><Lines t={x.kpiL} /></p>
          <ol className="h-kpis" data-r>
            {x.kpis.map(([code, name, q, how]) => (
              <li key={code}>
                <b className="hm" dir="ltr" aria-hidden="true"><span>{code}</span></b>
                <h3>{name}</h3>
                <p className="q">{q}</p>
                <p>{how}</p>
              </li>
            ))}
          </ol>
          <p className="h-note is-sig" data-r><Lines t={x.kpiF} /></p>
        </div>
      </section>

      <section className="h-sec h-okr" id="year" aria-labelledby="okr-t">
        <div className="wrap">
          <Head k={x.okrK} t={x.okrT} id="okr-t" />
          <p className="h-lead" data-r><Lines t={x.okrL} /></p>
          <ol className="h-okrs" data-r>
            {x.okrs.map(([qt, obj, krs]) => (
              <li key={qt as string}>
                <p className="h-k">{qt as string}</p>
                <h3>{obj as string}</h3>
                <dl>
                  {(krs as string[]).map((kr, j) => (
                    <div key={j}><dt>{x.okrM[j]}</dt><dd>{kr}</dd></div>
                  ))}
                </dl>
              </li>
            ))}
          </ol>
          <p className="h-note" data-r>{x.okrNote}</p>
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
