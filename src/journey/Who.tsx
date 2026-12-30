import { breathe, type Copy, type Lang } from './content'
import { Network } from './Forest'
import { Lines } from './Kit'

/**
 * من نحن, rebuilt 2026-12-30 (khalid: "the من نحن is bad"). Each band answers one new question a
 * careful reader has about KON, with evidence, and the scale changes midway:
 * what is it → how much has it done → what does it believe → what does it work for →
 * what does it do → how does it make value → how does it work → who is behind it → who is with it.
 */
export const W = {
  ar: breathe({
    k: 'من نحن',
    t: ['كُن شركة سعودية', 'لتطوير الأعمال'],
    lede: 'نرى عملك بعين ثانية ونبني معك ما ينقصه\nثم نبقى معك حتى تظهر النتيجة',
    led: [['+80', 'دراسة حالة منجزة'], ['+4,200', 'ساعة استشارية'], ['18', 'قطاعا نعمل فيه'], ['8', 'سنوات من قراءة الأسواق']],
    beliefK: 'ما نؤمن به',
    belief: ['وراء كل رقم قرار', 'ووراء كل قرار إنسان'],
    beliefB: 'لذلك نبدأ من الإنسان قبل الجدول  من يشتري ولماذا يتردد  ومن يعمل ولماذا يتعب\nعلم النفس وسلوك المستهلك في قلب كل ما نبنيه',
    forK: 'ما نعمل من أجله',
    for: [
      ['رفع الوعي', 'أن يرى صاحب القرار عمله كما هو  بالأرقام والحقائق لا بالانطباع'],
      ['علاقات حقيقية', 'أن يلتقي الشريك والمستثمر والموهبة والعميل في المكان الصحيح والوقت الصحيح'],
      ['إطلاق كامل الإمكانيات', 'في كل شركة وكل إنسان قدرة لم تستخدم بعد  نجدها ونبني لها الطريق'],
    ],
    doK: 'ما نقدمه',
    do: [
      ['مشورة', 'رأي مستقل يسبق القرار', ['قراءة لعملك وأرقامه وفريقه', 'توصية مكتوبة بما يحرك النتيجة', 'رأي ثان قبل أي صفقة']],
      ['بحث وتطوير', 'حلول نجربها على أنفسنا أولا', ['نظام تشغيل جاهز لكل قطاع', 'دراسات وتجارب في سلوك المستهلك', 'أدوات تعمل من اليوم الأول']],
      ['تنفيذ', 'نبني ونشغل معك حتى النتيجة', ['مواقع وأنظمة وحملات باسمك', 'تشغيل يومي حتى يثبت الأثر', 'فريق من حاضنة مواهب كُن']],
    ],
    plugK: 'كيف نصنع القيمة',
    plug: ['الفرصة', 'المال', 'الناس', 'العلامة', 'التوقيت', 'التموضع'],
    plugEq: 'قيمة',
    plugB: 'قيمتنا أن نصل ما لم يصله أحد\nفرصة تنتظر مالا ومال ينتظر فريقا وفريق ينتظر توقيته',
    howK: 'كيف نعمل',
    anchor: 'لديك محاسب للأرقام\nومحام للعقود\nونحن للنمو',
    teamK: 'من معك',
    teamB: 'مدراء خبرة عاشوا القطاعات ولم يقرؤوا عنها فقط',
    teamGo: 'الفريق كاملا',
    voiceK: 'كلمة المؤسس',
    voice: ['كلنا لدينا مشاكل', 'لكن المشكلة بداية الحل'],
    voiceBy: 'خالد · مؤسس كُن', voiceGo: 'القصة كاملة',
    netK: 'من شبكتنا',
    endT: 'ابدأ من وضعك', endGo: 'كيف نتفق على القيمة',
  }),
  en: {
    k: 'About KON',
    t: ['KON is a Saudi', 'business development company'],
    lede: 'We see your business with a second eye and build what it is missing\nthen we stay with you until the result shows',
    led: [['80+', 'case studies delivered'], ['4,200+', 'consulting hours'], ['18', 'sectors we work in'], ['8', 'years of reading markets']],
    beliefK: 'What we believe',
    belief: ['Behind every number is a decision', 'and behind every decision a human'],
    beliefB: 'So we start with people before spreadsheets: who buys and why they hesitate, who works and why they tire.\nPsychology and consumer behaviour sit at the heart of everything we build',
    forK: 'What we work for',
    for: [
      ['Raising awareness', 'So the decision maker sees the business as it is, in numbers and facts rather than impressions'],
      ['Real connections', 'So the partner, the investor, the talent and the customer meet in the right place at the right time'],
      ['Unlocking full potential', 'Every company and every person holds unused capacity. We find it and build its way out'],
    ],
    doK: 'What we offer',
    do: [
      ['Advisory', 'An independent view before the decision', ['A reading of your business, numbers and team', 'A written recommendation on what moves the result', 'A second opinion before any deal']],
      ['Research and development', 'Solutions we test on ourselves first', ['A ready operating system for each sector', 'Studies and experiments in consumer behaviour', 'Tools that work from day one']],
      ['Execution', 'We build and run it with you until the result', ['Sites, systems and campaigns in your name', 'Daily operation until the impact holds', 'A team from the KON talent incubator']],
    ],
    plugK: 'How we make value',
    plug: ['Opportunity', 'Money', 'People', 'Brand', 'Timing', 'Positioning'],
    plugEq: 'Value',
    plugB: 'Our value is connecting what nobody has connected yet:\nan opportunity waiting for money, money waiting for a team, a team waiting for its moment',
    howK: 'How we work',
    anchor: 'You have an accountant for the numbers\na lawyer for the contracts\nand us for growth',
    teamK: 'Who is with you',
    teamB: 'Senior people who lived these sectors, not only read about them',
    teamGo: 'The full team',
    voiceK: 'From the founder',
    voice: ['We all have problems', 'but a problem is where the solution begins'],
    voiceBy: 'Khalid · founder of KON', voiceGo: 'The full story',
    netK: 'From our network',
    endT: 'Start from where you are', endGo: 'How we agree on value',
  },
}

export function WhoPage({ c, lang }: { c: Copy; lang: Lang }) {
  const x = W[lang]
  return (
    <div className="wx">
      <section className="wx-hero wrap" aria-labelledby="wx-t">
        <p className="wx-k" data-r>{x.k}</p>
        <h1 id="wx-t" data-r>{x.t.map((l, i) => <span className="l" key={i}>{l}</span>)}</h1>
        <p className="wx-lede" data-r><Lines t={x.lede} /></p>
        <ul className="wx-led" data-r>
          {x.led.map(([n, l], i) => <li key={i}><b dir="ltr">{n}</b><span>{l}</span></li>)}
        </ul>
      </section>

      <section className="wx-belief" aria-label={x.beliefK}>
        <div className="wrap" data-r>
          <p className="wx-k">{x.beliefK}</p>
          <p className="wx-big">{x.belief.map((l, i) => <span className="l" key={i}>{l}</span>)}</p>
          <p className="wx-p"><Lines t={x.beliefB} /></p>
        </div>
      </section>

      <section className="wx-sec wrap" aria-labelledby="wx-for">
        <h2 className="sx-h2" id="wx-for" data-r>{x.forK}</h2>
        <ul className="wx-three" data-r>
          {x.for.map(([t, b], i) => <li key={i}><h3>{t}</h3><p>{b}</p></li>)}
        </ul>
      </section>

      <section className="wx-sec wrap" aria-labelledby="wx-do">
        <h2 className="sx-h2" id="wx-do" data-r>{x.doK}</h2>
        <div className="wx-do">
          {x.do.map(([t, s, g], i) => (
            <article key={i} data-r>
              <h3>{t as string}</h3>
              <p className="wx-s">{s as string}</p>
              <ul>{(g as string[]).map((y, j) => <li key={j}>{y}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className="wx-sec wx-plug" aria-labelledby="wx-plug">
        <div className="wrap">
          <h2 className="sx-h2" id="wx-plug" data-r>{x.plugK}</h2>
          <p className="wx-eq" data-r>
            {x.plug.map((p, i) => <span key={i}>{p}{i < x.plug.length - 1 && <i aria-hidden="true">+</i>}</span>)}
            <span className="is-v"><i aria-hidden="true">=</i>{x.plugEq}</span>
          </p>
          <p className="wx-p" data-r><Lines t={x.plugB} /></p>
        </div>
      </section>

      <section className="wx-sec wrap" aria-labelledby="wx-how">
        <h2 className="sx-h2" id="wx-how" data-r>{x.howK}</h2>
        <ol className="wx-how" data-r>
          {c.who.rows.map((r, i) => <li key={i}><h3>{r.k}</h3><p><Lines t={r.b} /></p></li>)}
        </ol>
        <p className="wx-anchor" data-r><Lines t={x.anchor} /></p>
      </section>

      <section className="wx-sec wrap" aria-labelledby="wx-team">
        <header className="wx-head" data-r>
          <h2 className="sx-h2" id="wx-team">{x.teamK}</h2>
          <p className="wx-p">{x.teamB}</p>
        </header>
        <ul className="wx-team" data-r>
          {c.team.members.map((m, i) => <li key={i}><b>{m.name}</b><span>{m.role}</span></li>)}
        </ul>
        <p className="wx-more" data-r><a className="go" href="#/team">{x.teamGo}<i aria-hidden="true" /></a></p>
      </section>

      <section className="wx-sec wx-voice" aria-label={x.voiceK}>
        <div className="wrap">
          <figure data-r>
            <p className="wx-k">{x.voiceK}</p>
            <blockquote>{x.voice.map((l, i) => <span className="l" key={i}>{l}</span>)}</blockquote>
            <figcaption>{x.voiceBy}<a className="go" href="#/who/founder">{x.voiceGo}<i aria-hidden="true" /></a></figcaption>
          </figure>
        </div>
      </section>

      <section className="wx-sec wrap" aria-label={x.netK}>
        <p className="wx-k" data-r>{x.netK}</p>
        <Network lang={lang} bare />
        <p className="wx-end" data-r>
          <a className="btn is-solid" href="#start">{x.endT}</a>
          <a className="go" href="#/price">{x.endGo}<i aria-hidden="true" /></a>
        </p>
      </section>
    </div>
  )
}
