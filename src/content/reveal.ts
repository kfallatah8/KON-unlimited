// Copy for «الكشف / The Reveal» homepage (branch kon-reveal).
// Headline is khalid's own line («مو كل قيمة تبان من أول نظرة»). Numbers, cases, services and the
// founder's words come from site.ts unchanged; only the framing around them is new here.
// White dialect, short lines, no full stop at the end of display lines.

export interface RevealPlace {
  id: string
  label: string
  see: string
  read: string
  key: string
}

export interface RevealCopy {
  hero: {
    kicker: string
    title: [string, string]
    sub: string
    cta: string
    micro: string
    hintPointer: string
    turnHint: string
    turnHintTouch: string
    hintTouch: string
    hintDone: string
    scroll: string
    gemLabel: string
  }
  proof: { n: string; l: string; s?: string }[]
  lens: {
    eyebrow: string
    title: string
    lede: string
    seeLabel: string
    readLabel: string
    places: RevealPlace[]
    cta: string
  }
  work: { eyebrow: string; title: string; lede: string; all: string }
  method: {
    eyebrow: string
    title: string
    steps: { k: string; title: string; body: string }[]
    promise: string
    fine: string
  }
  services: { eyebrow: string }
  founder: { eyebrow: string }
  finale: { kicker: string }
}

const ar: RevealCopy = {
  hero: {
    kicker: 'القراءة الثانية لمشروعك',
    title: ['مو كل قيمة', 'تبان من أول نظرة'],
    sub: 'تشتغل أكثر، والنتيجة ما تشبه تعبك؟ الجواب غالبًا قدّامك، ويبي له قراءة ثانية',
    cta: 'احجز جلستك المجانية',
    micro: '30 دقيقة · مجانًا · وبلا أي التزام',
    hintPointer: 'حرّك المؤشر على الحجر',
    turnHint: 'امسك الألماسة ولفّها بأي اتجاه',
    turnHintTouch: 'المس الألماسة ولفّها بإصبعك',
    hintTouch: 'حرّك إصبعك على الحجر',
    hintDone: 'كانت هنا من البداية',
    scroll: 'انزل',
    gemLabel: 'حجر فحم يتكشّف عن ألماسة كلما حرّكته',
  },
  proof: [
    { n: '+4,200', l: 'ساعة استشارية' },
    { n: '+11', l: 'قطاعًا' },
    { n: '14M', l: 'ريال إيرادات', s: 'Telkomsel' },
    { n: '+161%', l: 'نمو في 30 يومًا', s: 'Games Club' },
  ],
  lens: {
    eyebrow: 'وين ربحك مختفي؟',
    title: 'نفس المشروع، قراءتين',
    lede: 'اختر مكان، وشف الفرق لما نقراه بعين سلوك المستهلك',
    seeLabel: 'اللي يبان',
    readLabel: 'اللي نقراه',
    places: [
      { id: 'customer', label: 'العميل', see: 'العميل ما رجع، يمكن السعر غالي', read: 'العميل يقرر بقلبه ويبرّر بعقله. نلقى اللحظة اللي خلّته يتردد، ونعدّلها', key: 'اللحظة اللي خلّته يتردد' },
      { id: 'team', label: 'الفريق', see: 'الفريق مشغول طول اليوم', read: 'الانشغال ماهو إنتاجية. نشيل اللي يعطّله، ونخلّي الجديد عادة يومية', key: 'عادة يومية' },
      { id: 'ops', label: 'التشغيل', see: 'المبيعات تزيد، والربح واقف مكانه', read: 'الربح يتسرّب من تفاصيل صغيرة تتكرر كل يوم. نلقاها ونسكّرها', key: 'تفاصيل صغيرة تتكرر كل يوم' },
      { id: 'decision', label: 'القرار', see: 'القرار واضح، بس محد ينفّذه', read: 'الفريق ما يعاند التغيير، يعاند الغموض. نوضّح القرار لين يصير كل واحد جزء منه', key: 'يعاند الغموض' },
      { id: 'chance', label: 'الفرصة', see: 'السوق زحمة، والفرص كلها مأخوذة', read: 'الفرص موجودة بس ماهي معروضة. نكتشفها، ونربطها بالناس والفلوس والتوقيت الصح', key: 'ماهي معروضة' },
    ],
    cta: 'خلّنا نقرأ مشروعك',
  },
  work: {
    eyebrow: 'أعمالنا',
    title: 'أرقام من الميدان',
    lede: 'كل رقم هنا صار فعلًا',
    all: 'كل أعمالنا، وجولة افتراضية داخل واحد منها',
  },
  method: {
    eyebrow: 'طريقتنا',
    title: 'نقرأ، نربط، نشغّل',
    steps: [
      { k: 'نقرأ', title: 'نبدأ من الإنسان', body: 'ورا كل رقم قرار إنسان. نقراه بعين أخصائي نفسي، بأدوات علم النفس التسويقي وسلوك المستهلك، ونعالج السبب ماهو العَرَض' },
      { k: 'نربط', title: 'نوصّل القطع ببعض', body: 'الفرصة، والناس، والفلوس، والتوقيت. نربطها ببعض لين تمشي كأنها قطعة وحدة' },
      { k: 'نشغّل', title: 'ننزل الميدان معك', body: 'ما نسلّمك تقرير ونختفي. نبني الأنظمة اللي تقفل الثغرات، وندرّب فريقك، ونتابع بمسؤولية لين يصير الجديد عادة تكمل حتى بعدنا' },
    ],
    promise: 'ونربح يوم تربح',
    fine: 'أتعابنا مربوطة بالنتائج اللي نحققها لك، ونتفق على طريقة الربط كتابيًا قبل ما نبدأ',
  },
  services: { eyebrow: 'خدماتنا' },
  founder: { eyebrow: 'كلمة المؤسس' },
  finale: { kicker: 'من فحم إلى ألماس' },
}

const en: RevealCopy = {
  hero: {
    kicker: 'A second reading of your business',
    title: ['Not all value', 'shows at first glance'],
    sub: 'Working harder, and the results don\'t reflect it? The answer is usually in front of you. It needs a second reading',
    cta: 'Book your free diagnosis',
    micro: '30 minutes · Free · No commitment',
    hintPointer: 'Move your cursor over the stone',
    turnHint: 'Hold the diamond and turn it any way',
    turnHintTouch: 'Touch the diamond and turn it',
    hintTouch: 'Run your finger over the stone',
    hintDone: 'It was there all along',
    scroll: 'Scroll',
    gemLabel: 'A piece of coal that turns into a diamond as you move it',
  },
  proof: [
    { n: '4,200+', l: 'advisory hours' },
    { n: '11+', l: 'sectors' },
    { n: '14M', l: 'SAR revenue', s: 'Telkomsel' },
    { n: '+161%', l: 'growth in 30 days', s: 'Games Club' },
  ],
  lens: {
    eyebrow: 'Where is your profit hiding?',
    title: 'One business, two readings',
    lede: 'Pick a place, and see the difference through the lens of consumer behaviour',
    seeLabel: 'What shows',
    readLabel: 'What we read',
    places: [
      { id: 'customer', label: 'Customers', see: 'The customer never came back. Maybe the price is too high', read: 'Customers decide with feelings and justify with logic. We find the moment that made them hesitate, and fix it', key: 'the moment that made them hesitate' },
      { id: 'team', label: 'Team', see: 'The team is busy all day', read: 'Busy isn’t productive. We remove what slows them down and make the new way a daily habit', key: 'a daily habit' },
      { id: 'ops', label: 'Operations', see: 'Sales are growing, profit isn’t', read: 'Profit leaks through small details that repeat every day. We find them and close them', key: 'small details that repeat every day' },
      { id: 'decision', label: 'Decisions', see: 'The decision is clear, it just doesn’t happen', read: 'Teams don’t resist change, they resist ambiguity. We make the decision clear until everyone owns it', key: 'they resist ambiguity' },
      { id: 'chance', label: 'Opportunity', see: 'The market is crowded and every opportunity is taken', read: 'Opportunities exist, they just aren’t on display. We find them and plug them into the right people, money and timing', key: 'aren’t on display' },
    ],
    cta: 'Let us read your business',
  },
  work: {
    eyebrow: 'Work',
    title: 'Numbers from the field',
    lede: 'Every number here happened',
    all: 'All our work, and a virtual tour inside one of them',
  },
  method: {
    eyebrow: 'How we work',
    title: 'Read. Connect. Run.',
    steps: [
      { k: 'Read', title: 'We start with people', body: 'Behind every number is a human decision. We read it with a psychologist’s eye, through marketing psychology and consumer behaviour, and treat the cause, not the symptom' },
      { k: 'Connect', title: 'We plug the pieces together', body: 'Opportunity, people, money and timing. We connect them until they work as one piece' },
      { k: 'Run', title: 'We work on the ground with you', body: 'No report and goodbye. We build the systems that close the gaps, train your team and follow through responsibly until the new way is a habit that lasts after we leave' },
    ],
    promise: 'And we win when you win',
    fine: 'Our fees are tied to the results we deliver, and we agree how in writing before we start',
  },
  services: { eyebrow: 'Services' },
  founder: { eyebrow: 'A note from the founder' },
  finale: { kicker: 'From coal to diamond' },
}

export const reveal: Record<'ar' | 'en', RevealCopy> = { ar, en }
