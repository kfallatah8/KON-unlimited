import type React from 'react'
import { breathe, HALQA, type Lang } from './content'
import { Lines } from './Kit'
import { Steps } from './Parts'

/**
 * KON's departments (khalid 2026-12-31): R&D, the knowledge centre, the talent incubator and the
 * community, each a full page in the menu. One shape for all four, built on the «من نحن» bands so
 * the look stays the quiet antique one: what it is → its numbers → what it believes → its rooms →
 * what it studies or serves → how it works → the door in.
 * Numbers are the real counts of the lab and guide builds (kon-lab, kon-guide), nothing invented.
 */
export const LAB_URL = 'https://kon-lab.vercel.app'
export const GUIDE_URL = 'https://kon-guide.vercel.app'

type Room = [string, string, string[]]
export interface Dept {
  id: string; menu: string; q: string
  k: string; t: string[]; lede: string
  led?: [string, string][]
  beliefK: string; belief: string[]; beliefB: string
  roomsK: string; rooms: Room[]
  threeK: string; three: [string, string][]
  stepsK: string; steps: { k: string; b: string }[]
  go: string; goHref: string; go2: string; go2Href: string
}

/** Where every subsection leads (khalid 2026-12-31: make all subsections in R&D and the knowledge centre clickable) */
interface Links { led: string[]; rooms: string[]; bullets: string[][]; three: string[]; steps: string[] }
const L = (base: string, ps: string[]) => ps.map((x) => (x.startsWith('#') ? x : `${base}/${x}`))
export const LINKS: Record<string, Links> = {
  lab: {
    led: L(LAB_URL, ['files/', 'ledger/', 'frames/', 'open/']),
    rooms: L(LAB_URL, ['files/', 'ledger/', 'frames/', 'open/']),
    bullets: [L(LAB_URL, ['method/', 'files/silent-inventory/', 'files/peak-end/']), L(LAB_URL, ['ledger/', 'method/', 'ledger/']), L(LAB_URL, ['frames/', 'files/choice-overload/', 'frames/']), L(LAB_URL, ['open/', 'method/', '#start'])],
    three: L(LAB_URL, ['files/peak-end/', 'files/silent-inventory/', 'files/busy-but-invisible/']),
    steps: L(LAB_URL, ['files/', 'method/', 'open/', 'ledger/', '#/own']),
  },
  knowledge: {
    led: L(GUIDE_URL, ['sectors/', 'tools/', 'courses/', 'en/']),
    rooms: L(GUIDE_URL, ['articles/', 'tools/', 'courses/', 'saudi/']),
    bullets: [L(GUIDE_URL, ['articles/hidden-revenue/', 'articles/right-questions/', 'newsletters/']), L(GUIDE_URL, ['tools/rental-yield/', 'tools/ltv-cac/', 'articles/kpi-okr-plain/']), L(GUIDE_URL, ['courses/consumer-mind/', 'courses/read-the-numbers/', 'sectors/']), L(GUIDE_URL, ['saudi/residency/', 'saudi/cities/madinah/', 'sources/'])],
    three: L(GUIDE_URL, ['courses/read-the-numbers/', 'courses/', 'saudi/invest/']),
    steps: L(GUIDE_URL, ['articles/', 'tools/', 'courses/', '#start']),
  },
}
const A = ({ href, children, className }: { href?: string; children: React.ReactNode; className?: string }) =>
  href ? <a className={className} href={href} {...(ext(href) ? { target: '_blank', rel: 'noopener' } : {})}>{children}</a> : <>{children}</>

const AR: Dept[] = [
  {
    id: 'lab', menu: 'البحث والتطوير', q: 'كيف نصل إلى ما نقدمه',
    k: 'البحث والتطوير',
    t: ['مختبر كُن', 'نجرب قبل أن ننصح'],
    lede: 'قسم يدرس الإنسان والسوق والتشغيل بمنهج علمي\nوكل ما يصل إلى عملائنا مر من هنا أولا',
    led: [['15', 'ملفا بحثيا منشورا'], ['14', 'توقعا مختوما للسوق'], ['7', 'أطر عمل من كُن'], ['6', 'تجارب مفتوحة']],
    beliefK: 'منهجنا',
    belief: ['علم النفس عندنا مو كلام كتب', 'نقرأ اللي يشتري ونقرأ اللي يتعب'],
    beliefB: 'نراجع الدراسات المحكمة ونزن قوة دليلها\nثم نختبر الفكرة في السوق السعودي قبل أن تصل إلى أي عميل',
    roomsK: 'غرف المختبر',
    rooms: [
      ['الملفات', 'مراجعات علمية وقراءات من الميدان', ['لكل ملف درجة تبين قوة دليله', 'قراءات من أسواق نعمل فيها فعلا', 'تخمن الجواب أولا ثم تقرأ فيبقى معك']],
      ['سجل التوقعات', 'توقعات مختومة لا تعدل', ['كل توقع مختوم بتاريخه وبصمته', 'لكل توقع مدة وشرط يثبت خطأه', 'نعلن النتيجة في موعدها صحت أو لم تصح']],
      ['أطر كُن', 'أدوات تفكير نستخدمها كل يوم', ['تحويل الملاحظة إلى قرار', 'قراءة المشتري والموظف وصاحب القرار', 'وصل الفرص بالمال والناس والتوقيت']],
      ['التجارب المفتوحة', 'تجارب نسجلها قبل أن تبدأ', ['السؤال والطريقة مكتوبان مسبقا', 'نقيس ما حدث لا ما تمنيناه', 'يحق لك أن تشارك في التجربة']],
    ],
    threeK: 'ما ندرسه',
    three: [
      ['الإنسان', 'علم النفس وسلوك المستهلك والموظف  لماذا يشتري الناس ولماذا يترددون ولماذا يتعبون'],
      ['السوق', 'قراءة كلية للاقتصاد والقطاعات وقراءة جزئية لكل حي وكل منافس وكل سعر'],
      ['التشغيل', 'أين يضيع الوقت والمال داخل الشركة  وكيف تصبح الساعة الضائعة قيمة'],
    ],
    stepsK: 'كيف تولد الفكرة عندنا',
    steps: [
      { k: 'ملاحظة', b: 'شيء يتكرر في السوق\nولا يفسره أحد' },
      { k: 'مراجعة الدليل', b: 'ما تقوله الدراسات\nوما مدى قوته' },
      { k: 'تجربة صغيرة', b: 'نختبرها على أنفسنا\nقبل أي عميل' },
      { k: 'قياس', b: 'أرقام قبل وبعد\nبلا تجميل' },
      { k: 'نظام جاهز', b: 'ما صمد يصبح أداة\nتعمل من اليوم الأول' },
    ],
    go: 'ادخل المختبر', goHref: LAB_URL, go2: 'اطلب دراسة لعملك', go2Href: '#start',
  },
  {
    id: 'knowledge', menu: 'مركز المعرفة', q: 'أين تتعلم ما يحرك عملك',
    k: 'مركز المعرفة',
    t: ['مركز معرفة كُن', 'معرفة تتحول إلى قرار'],
    lede: 'مقالات وأدوات ودورات قصيرة ومسارات لكل قطاع\nبلغة واضحة يقرؤها صاحب القرار في دقائق',
    led: [['8', 'مسارات قطاعية'], ['7', 'أدوات حساب جاهزة'], ['4', 'دورات قصيرة بشهادة'], ['2', 'لغتان عربية وإنجليزية']],
    beliefK: 'ما نؤمن به',
    belief: ['المعرفة اللي ما توصلك لقرار', 'تظل معلومة وبس'],
    beliefB: 'لذلك ينتهي كل مقال بخطوة\nوتنتهي كل دورة بأداة تستخدمها في عملك من الغد',
    roomsK: 'ما في المركز',
    rooms: [
      ['المقالات', 'قراءات قصيرة في النمو والتشغيل', ['مكتوبة من التجربة لا من الكتب وحدها', 'كل مقال ينتهي بخطوة عملية', 'نشرات بريدية لمن يريد المزيد']],
      ['الأدوات', 'احسب قبل أن تقرر', ['العائد الإيجاري ونقطة التعادل', 'قيمة العميل مقابل تكلفة اكتسابه', 'الأهداف والنتائج الرئيسية لفريقك']],
      ['الدورات القصيرة', 'تعلم في دقائق كل يوم', ['نقاط وتتابع يومي يشجعك على الاستمرار', 'شهادة عند الإتمام', 'مسار لكل قطاع من قطاعاتنا']],
      ['دليل السعودية', 'للمستثمر والزائر القادم', ['الإقامة والتملك والاستثمار', 'دليل المدن الرئيسية', 'من المصادر الرسمية مباشرة']],
    ],
    threeK: 'لمن هذا المركز',
    three: [
      ['أصحاب الشركات', 'ليروا أعمالهم بالأرقام ويعرفوا السؤال الصحيح قبل أي قرار'],
      ['فرق العمل', 'ليتعلموا بسرعة ما يحتاجونه في يومهم دون محاضرات طويلة'],
      ['المستثمر القادم', 'ليعرف السوق السعودي وأنظمته قبل أن يضع ريالا واحدا'],
    ],
    stepsK: 'كيف تستفيد منه',
    steps: [
      { k: 'اقرأ', b: 'مقال واحد\nفي خمس دقائق' },
      { k: 'احسب', b: 'أداة تضع\nأرقامك أمامك' },
      { k: 'تعلم', b: 'دورة قصيرة\nبمستويات وشهادة' },
      { k: 'طبق', b: 'وإن احتجت يدا\nفنحن معك' },
    ],
    go: 'ادخل مركز المعرفة', goHref: GUIDE_URL, go2: 'اسألنا عن عملك', go2Href: '#start',
  },
  {
    id: 'talent', menu: 'حاضنة المواهب', q: 'من يبني معنا',
    k: 'حاضنة المواهب',
    t: ['حاضنة مواهب كُن', 'نكتشف موهبتك من طريقة تفكيرك'],
    lede: 'الفحم تحت الضغط يصير ألماس\nنلقى الموهبة المدفونة ونفتح لها طريق لشغل حقيقي',
    beliefK: 'ما نؤمن به',
    belief: ['الناس تقدر الألماس في الخواتم', 'وتنسى الألماس اللي في صدرها نايم'],
    beliefB: 'التغيير يبدأ من الداخل\nوأنت من يصنع قيمتك حين يجد من يرى ما فيك',
    roomsK: 'ما تقدمه الحاضنة',
    rooms: [
      ['للموهبة', 'طريق من الفحم إلى الألماس', ['نقرأ طريقة تفكيرك لا أوراقك', 'صقل بمهام في مشاريع حقيقية', 'فرص عمل وشراكة حين تكون جاهزا']],
      ['للشركات', 'فريق جاهز لمشروعك', ['ترشيح بحسب طريقة التفكير والمهارة', 'فريق يعرف منهج كُن من اليوم الأول', 'متابعة للأداء حتى تثبت النتيجة']],
      ['أكاديمية كُن', 'تأهيل شخصي لكل عضو', ['مستويات من الفحم إلى الألماس', 'مهام ميدانية لا اختبارات ورقية', 'تقرير واضح عن تقدمك']],
    ],
    threeK: 'من نبحث عنه',
    three: [
      ['المفكرون', 'من يرى ما لا يراه غيره ويسأل السؤال الذي لم يسأله أحد'],
      ['المبدعون', 'الكتاب والمصممون وصناع المحتوى والفنانون الذين يحتاجون من يدير طريقهم'],
      ['المنفذون', 'من يحول الخطة إلى يوم عمل وينجزها دون أن يطلب منه'],
    ],
    stepsK: 'الطريق داخل الحاضنة',
    steps: [
      { k: 'اكتشاف', b: 'حديث قصير\nنقرأ فيه طريقة تفكيرك' },
      { k: 'صقل', b: 'مهام ومستويات\nفي الأكاديمية' },
      { k: 'تجربة', b: 'دور حقيقي\nفي مشروع لعميل' },
      { k: 'انطلاق', b: 'عمل أو شراكة\nباسمك' },
    ],
    go: 'قدم موهبتك', goHref: '#start', go2: 'اطلب فريقا لمشروعك', go2Href: '#start',
  },
  {
    id: 'community', menu: 'مجتمع كُن', q: 'مع من تكبر',
    k: 'المجتمع',
    t: ['حلقة كُن', 'مجتمع من يبني'],
    lede: 'دوائر صغيرة لأصحاب الأعمال والمبدعين وفرق العمل\nيلتقي فيها من يملك السؤال بمن يملك التجربة',
    beliefK: 'ما نؤمن به',
    belief: ['النمو ما يصير لحاله', 'يصير بين الناس'],
    beliefB: 'علاقات حقيقية مع أناس حقيقيين\nهذه إحدى ثلاث رسائل تقوم عليها كُن',
    roomsK: 'دوائر الحلقة',
    rooms: [
      ['دائرة الملاك', 'لأصحاب الشركات', ['لقاءات مغلقة بعدد محدود', 'أسئلة حقيقية وأجوبة من التجربة', 'فرص تظهر للأعضاء أولا']],
      ['دائرة المبدعين', 'للمواهب وصناع المحتوى', ['مشاريع مشتركة مع علامات حقيقية', 'تعلم من أعمال منجزة', 'طريق إلى حاضنة المواهب']],
      ['دائرة الفرق', 'لفرق الشركات التي تعمل معنا', ['تأهيل الموظف الجديد', 'دورات قصيرة من مركز المعرفة', 'لغة عمل واحدة داخل الفريق']],
    ],
    threeK: 'ما تجده في الحلقة',
    three: [
      ['لقاءات', 'جلسات دورية صغيرة يعرف فيها كل عضو الآخر بالاسم'],
      ['معرفة', 'دورات ومكتبة وقراءات من مختبر كُن قبل أن تنشر للجميع'],
      ['فرص', 'شراكات وصفقات وفرق تتكون بين الأعضاء أنفسهم'],
    ],
    stepsK: 'كيف تنضم',
    steps: [
      { k: 'اختر دائرتك', b: 'الملاك أو المبدعين\nأو الفرق' },
      { k: 'عرف بنفسك', b: 'دقيقتان\nتكفيان' },
      { k: 'ابدأ', b: 'أول لقاء\nوأول فرصة' },
    ],
    go: 'ادخل الحلقة', goHref: HALQA, go2: 'تحدث معنا أولا', go2Href: '#start',
  },
]

const EN: Dept[] = [
  {
    id: 'lab', menu: 'Research & Development', q: 'How we arrive at what we offer',
    k: 'Research & Development',
    t: ['The KON Lab', 'We test before we advise'],
    lede: 'A department that studies people, markets and operations with scientific method\nEverything that reaches our clients passes through here first',
    led: [['15', 'published research files'], ['14', 'sealed market predictions'], ['7', 'KON frameworks'], ['6', 'open experiments']],
    beliefK: 'Our method',
    belief: ['An opinion without evidence is an impression', 'and evidence without a test is a hypothesis'],
    beliefB: 'We review peer-reviewed studies and weigh the strength of their evidence\nthen test the idea in the Saudi market before it reaches any client',
    roomsK: 'Rooms of the lab',
    rooms: [
      ['Files', 'Science reviews and field readings', ['Every file carries a grade for its evidence', 'Readings from markets we actually work in', 'Guess the answer first, then read, and it stays with you']],
      ['Prediction ledger', 'Sealed predictions that are never edited', ['Each prediction sealed with its date and fingerprint', 'Each has a horizon and a condition that proves it wrong', 'We publish the result on time, right or wrong']],
      ['KON frameworks', 'Thinking tools we use every day', ['Turning an observation into a decision', 'Reading the buyer, the employee and the decision maker', 'Plugging opportunity into money, people and timing']],
      ['Open experiments', 'Experiments registered before they begin', ['Question and method written in advance', 'We measure what happened, not what we hoped', 'You can take part']],
    ],
    threeK: 'What we study',
    three: [
      ['People', 'Psychology and consumer and employee behaviour: why people buy, why they hesitate, why they tire'],
      ['Markets', 'A macro reading of the economy and sectors, and a micro reading of every district, competitor and price'],
      ['Operations', 'Where time and money leak inside a company, and how a lost hour becomes value'],
    ],
    stepsK: 'How an idea is born here',
    steps: [
      { k: 'Observe', b: 'Something that repeats\nthat nobody explains' },
      { k: 'Review the evidence', b: 'What studies say\nand how strong it is' },
      { k: 'Small test', b: 'We test it on ourselves\nbefore any client' },
      { k: 'Measure', b: 'Numbers before and after\nunpolished' },
      { k: 'Ready system', b: 'What holds becomes a tool\nthat works from day one' },
    ],
    go: 'Enter the lab', goHref: LAB_URL, go2: 'Request a study', go2Href: '#start',
  },
  {
    id: 'knowledge', menu: 'Knowledge Centre', q: 'Where you learn what moves your business',
    k: 'Knowledge Centre',
    t: ['The KON Knowledge Centre', 'Knowledge that becomes a decision'],
    lede: 'Articles, tools, short courses and a track for every sector\nin clear language a decision maker reads in minutes',
    led: [['8', 'sector tracks'], ['7', 'ready calculators'], ['4', 'short courses with certificates'], ['2', 'languages, Arabic and English']],
    beliefK: 'What we believe',
    belief: ['Knowledge that never reaches a decision', 'stays information'],
    beliefB: 'So every article ends with a step\nand every course ends with a tool you use in your business tomorrow',
    roomsK: 'Inside the centre',
    rooms: [
      ['Articles', 'Short reads on growth and operations', ['Written from practice, not from books alone', 'Every article ends with a practical step', 'Newsletters for those who want more']],
      ['Tools', 'Calculate before you decide', ['Rental yield and break-even', 'Customer value against acquisition cost', 'Objectives and key results for your team']],
      ['Short courses', 'Learn in minutes a day', ['Points and daily streaks that keep you going', 'A certificate on completion', 'A track for each of our sectors']],
      ['Saudi guide', 'For the incoming investor and visitor', ['Residency, ownership and investment', 'A guide to the main cities', 'Straight from official sources']],
    ],
    threeK: 'Who it is for',
    three: [
      ['Business owners', 'To see their business in numbers and know the right question before any decision'],
      ['Teams', 'To learn fast what their day needs, without long lectures'],
      ['Incoming investors', 'To understand the Saudi market and its rules before spending a single riyal'],
    ],
    stepsK: 'How to use it',
    steps: [
      { k: 'Read', b: 'One article\nin five minutes' },
      { k: 'Calculate', b: 'A tool that puts\nyour numbers in front of you' },
      { k: 'Learn', b: 'A short course\nwith levels and a certificate' },
      { k: 'Apply', b: 'And if you need a hand\nwe are with you' },
    ],
    go: 'Enter the knowledge centre', goHref: GUIDE_URL, go2: 'Ask us about your business', go2Href: '#start',
  },
  {
    id: 'talent', menu: 'Talent Incubator', q: 'Who builds with us',
    k: 'Talent Incubator',
    t: ['The KON Talent Incubator', 'We discover your talent from the way you think'],
    lede: 'Pressure turns coal into diamond\nWe find buried talent and build its way into real work',
    beliefK: 'What we believe',
    belief: ['People value diamonds', 'and forget to value themselves'],
    beliefB: 'Change starts within\nand you create your own worth once someone sees what is in you',
    roomsK: 'What the incubator offers',
    rooms: [
      ['For talent', 'A path from coal to diamond', ['We read the way you think, not your paperwork', 'Polish through tasks in real projects', 'Work and partnership when you are ready']],
      ['For companies', 'A ready team for your project', ['Matched by way of thinking and skill', 'A team that knows the KON method from day one', 'Performance follow-up until the result holds']],
      ['KON Academy', 'Personal training for every member', ['Levels from coal to diamond', 'Field missions, not paper tests', 'A clear report on your progress']],
    ],
    threeK: 'Who we look for',
    three: [
      ['Thinkers', 'Those who see what others miss and ask the question nobody asked'],
      ['Creatives', 'Writers, designers, content makers and artists who need someone to manage their path'],
      ['Doers', 'Those who turn a plan into a working day and finish it without being asked'],
    ],
    stepsK: 'The path inside the incubator',
    steps: [
      { k: 'Discover', b: 'A short talk\nwhere we read how you think' },
      { k: 'Polish', b: 'Missions and levels\nin the academy' },
      { k: 'Try', b: 'A real role\nin a client project' },
      { k: 'Launch', b: 'Work or partnership\nin your name' },
    ],
    go: 'Submit your talent', goHref: '#start', go2: 'Request a team', go2Href: '#start',
  },
  {
    id: 'community', menu: 'KON Community', q: 'Who you grow with',
    k: 'Community',
    t: ['The KON Circle', 'A community of builders'],
    lede: 'Small circles for business owners, creatives and teams\nwhere whoever holds the question meets whoever holds the experience',
    beliefK: 'What we believe',
    belief: ['Growth does not happen alone', 'it happens between people'],
    beliefB: 'Real connections with real people\nOne of the three messages KON stands on',
    roomsK: 'Circles',
    rooms: [
      ['Owners circle', 'For company owners', ['Closed meetings with limited seats', 'Real questions and answers from experience', 'Opportunities members see first']],
      ['Creatives circle', 'For talent and content makers', ['Joint projects with real brands', 'Learning from finished work', 'A path into the talent incubator']],
      ['Teams circle', 'For teams of companies we work with', ['Onboarding new employees', 'Short courses from the knowledge centre', 'One working language inside the team']],
    ],
    threeK: 'What you find in the circle',
    three: [
      ['Meetings', 'Small regular sessions where every member knows the others by name'],
      ['Knowledge', 'Courses, a library and KON Lab readings before they go public'],
      ['Opportunities', 'Partnerships, deals and teams that form among the members themselves'],
    ],
    stepsK: 'How to join',
    steps: [
      { k: 'Pick your circle', b: 'Owners, creatives\nor teams' },
      { k: 'Introduce yourself', b: 'Two minutes\nare enough' },
      { k: 'Begin', b: 'Your first meeting\nand first opportunity' },
    ],
    go: 'Enter the circle', goHref: HALQA, go2: 'Talk to us first', go2Href: '#start',
  },
]

export const DEPTS: Record<Lang, Dept[]> = { ar: breathe(AR), en: EN }
export const DEPT_IDS = AR.map((d) => d.id)

const ext = (h: string) => h.startsWith('http')
const Go = ({ href, children, solid }: { href: string; children: React.ReactNode; solid?: boolean }) => (
  <a className={solid ? 'btn is-solid' : 'go'} href={href} {...(ext(href) ? { target: '_blank', rel: 'noopener' } : {})}>
    {children}{!solid && <i aria-hidden="true" />}
  </a>
)

export function DeptPage({ id, lang }: { id: string; lang: Lang }) {
  const x = DEPTS[lang].find((d) => d.id === id)
  if (!x) return null
  const lk = LINKS[id]
  const h = `dx-${id}`
  return (
    <div className="wx dx">
      <section className="wx-hero wrap" aria-labelledby={h}>
        <p className="wx-k" data-r>{x.k}</p>
        <h1 id={h} data-r>{x.t.map((l, i) => <span className="l" key={i}>{l}</span>)}</h1>
        <p className="wx-lede" data-r><Lines t={x.lede} /></p>
        {x.led && (
          <ul className="wx-led" data-r>
            {x.led.map(([n, l], i) => <li key={i}><A href={lk?.led[i]} className="dx-a"><b dir="ltr">{n}</b><span>{l}</span></A></li>)}
          </ul>
        )}
        <p className="wx-end dx-top" data-r>
          <Go href={x.goHref} solid>{x.go}</Go>
          <Go href={x.go2Href}>{x.go2}</Go>
        </p>
      </section>

      <section className="wx-belief" aria-label={x.beliefK}>
        <div className="wrap" data-r>
          <p className="wx-k">{x.beliefK}</p>
          <p className="wx-big">{x.belief.map((l, i) => <span className="l" key={i}>{l}</span>)}</p>
          <p className="wx-p"><Lines t={x.beliefB} /></p>
        </div>
      </section>

      <section className="wx-sec wrap" aria-labelledby={`${h}-rooms`}>
        <h2 className="sx-h2" id={`${h}-rooms`} data-r>{x.roomsK}</h2>
        <div className={`wx-do${x.rooms.length === 4 ? ' is-4' : ''}`}>
          {x.rooms.map(([t, s, g], i) => (
            <article key={i} data-r className={lk ? 'dx-card' : undefined}>
              <h3><A href={lk?.rooms[i]} className="dx-t">{t}{lk && <i aria-hidden="true">{lang === "ar" ? "‹" : "›"}</i>}</A></h3>
              <p className="wx-s">{s}</p>
              <ul>{g.map((y, j) => <li key={j}><A href={lk?.bullets[i]?.[j]} className="dx-li">{y}</A></li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className="wx-sec wrap" aria-labelledby={`${h}-three`}>
        <h2 className="sx-h2" id={`${h}-three`} data-r>{x.threeK}</h2>
        <ul className="wx-three" data-r>
          {x.three.map(([t, b], i) => <li key={i}><A href={lk?.three[i]} className="dx-a"><h3>{t}</h3><p>{b}</p></A></li>)}
        </ul>
      </section>

      <section className="wx-sec wrap" aria-labelledby={`${h}-steps`}>
        <h2 className="sx-h2" id={`${h}-steps`} data-r>{x.stepsK}</h2>
        <Steps steps={x.steps} gold hrefs={lk?.steps} />
        <p className="wx-end" data-r>
          <Go href={x.goHref} solid>{x.go}</Go>
          <Go href={x.go2Href}>{x.go2}</Go>
        </p>
      </section>

      <section className="wx-sec wrap" aria-label={lang === 'ar' ? 'أقسام كُن' : 'KON departments'}>
        <p className="wx-k" data-r>{lang === 'ar' ? 'أقسام كُن الأخرى' : 'Other KON departments'}</p>
        <ul className="dx-more" data-r>
          {DEPTS[lang].filter((d) => d.id !== id).map((d) => (
            <li key={d.id}><a href={`#/${d.id}`}><b>{d.menu}</b><span>{d.t[1]}</span></a></li>
          ))}
          <li><a href="#/partner"><b>{lang === 'ar' ? 'الشراكات' : 'Partnerships'}</b><span>{lang === 'ar' ? 'من تعمل معه لتكبرا معا' : 'Who you work with to grow together'}</span></a></li>
        </ul>
      </section>
    </div>
  )
}
