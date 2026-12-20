// Round 45 (khalid: «ضيف قسم لفلسفة كُن و ابتكاراتنا»). Philosophy from his own beliefs (coal → diamond,
// value you create yourself, «كُن تشبك» said as نربط, raising awareness, real people, full potential).
// Innovations list only tools KON has really built, each with an honest status label.
export interface PhilosophyCopy {
  k: string; title: [string, string]; lede: string
  plugs: string[]; plugsEq: string; core: string
  tenets: { t: string; b: string }[]
}
export interface InnovationsCopy {
  k: string; title: [string, string]; lede: string
  items: { n: string; status: string; live?: boolean; b: string; href?: string; cta?: string }[]
  note: string
}

export const philosophy: Record<'ar' | 'en', PhilosophyCopy> = {
  ar: {
    k: 'فلسفة كُن',
    title: ['القيمة موجودة', 'ناقصها اللي يربطها'],
    lede: 'الفحم والألماس من نفس المادة. الفرق ضغط ووقت وعين تعرف وش تشوف',
    plugs: ['الفرصة', 'الفلوس', 'الناس', 'العلامة', 'التوقيت', 'التموضع'],
    plugsEq: 'كل وحدة لحالها رقم عادي، ولما تنربط صح تصير قيمة',
    core: 'قيمة',
    tenets: [
      { t: 'نبدأ من الإنسان', b: 'ورا كل رقم قرار إنسان. نقرأ القرار قبل ما نلمس الرقم، ونرفع الوعي قبل ما نرفع المبيعات' },
      { t: 'نربط اللي محد ربطه', b: 'أغلب الفرص ماهي ناقصة، هي متفرقة. شغلنا نجمع الأطراف الصح في الوقت الصح' },
      { t: 'علاقات حقيقية مع ناس حقيقيين', b: 'نجلس معك كشريك ماهو كمورّد. اللي يبقى بعد المشروع هو الثقة' },
      { t: 'الإمكانات كاملة', b: 'في كل شركة وكل شخص شي مدفون ما انكشف. نكشفه ونخليه يشتغل' },
    ],
  },
  en: {
    k: 'The KON philosophy',
    title: ['The value is already there', 'it needs someone to connect it'],
    lede: 'Coal and diamond are the same matter. The difference is pressure, time and an eye that knows what to look for',
    plugs: ['Opportunity', 'Money', 'People', 'Brand', 'Timing', 'Positioning'],
    plugsEq: 'Each one alone is an ordinary number. Connected right, they become value',
    core: 'Value',
    tenets: [
      { t: 'We start with the person', b: 'Behind every number is a human decision. We read the decision before we touch the number, and raise awareness before we raise sales' },
      { t: 'We connect what nobody connected', b: 'Most opportunities aren’t missing, they’re scattered. Our work is bringing the right parties together at the right time' },
      { t: 'Real relationships with real people', b: 'We sit with you as a partner, not a vendor. What stays after the project is trust' },
      { t: 'Full potential', b: 'Every company and every person holds something buried. We uncover it and put it to work' },
    ],
  },
}

export const innovations: Record<'ar' | 'en', InnovationsCopy> = {
  ar: {
    k: 'ابتكاراتنا',
    title: ['إذا ما لقينا الأداة', 'نبنيها'],
    lede: 'أدوات بنيناها في كُن لمشاكل حقيقية في السوق السعودي، وبعضها تقدر تجرّبه الحين',
    items: [
      { n: 'مُجسِّم كُن', status: 'يعمل الآن', live: true, b: 'المخطط الورقي للشقة يصير مجسّم ثلاثي الأبعاد يتجوّل فيه المشتري من جواله، والمطور يبيع على الخارطة بثقة', href: 'https://kon-3d.vercel.app', cta: 'جرّبه' },
      { n: 'أطلس كُن', status: 'نسخة تجريبية', live: true, b: 'خريطة ثلاثية الأبعاد للمخطط كامل: كل قطعة بحالتها وسعرها، والأرض الخام تنقرأ بالأرقام قبل الشراء', href: 'https://kon-atlas.vercel.app', cta: 'شوف النسخة' },
      { n: 'زينة كُن', status: 'نسخة تجريبية', live: true, b: 'نظام كامل للصالونات والأندية النسائية: موقع باسم الصالون، حجز من الجوال، وتذكير يرجّع العميلة', href: 'https://kon-zeena.vercel.app/site/?t=lujain', cta: 'شوف النسخة' },
      { n: 'مِرآة كُن', status: 'نسخة تجريبية', b: 'العميلة تجرّب القطعة على نفسها بالواقع المعزز قبل ما تشتريها، من موقع المحل أو فلتر في جوالها' },
      { n: 'مرسم كُن', status: 'قيد البناء', b: 'صورة منتجك وهوية علامتك تصير إعلان سينمائي بجودة استوديو، بدون تصوير ولا مصوّر' },
      { n: 'نظام مسار المراجع', status: 'قيد البناء', b: 'نظام للعيادات يلحق خطط العلاج اللي وقفت في نصها، ويقول للمدير كل صباح وين راح الإيراد' },
    ],
    note: 'ونبتكر حل على مقاس تحديك إذا ما كان موجود',
  },
  en: {
    k: 'Our innovations',
    title: ['When we can’t find the tool', 'we build it'],
    lede: 'Tools we built at KON for real problems in the Saudi market, and some you can try now',
    items: [
      { n: 'KON Mujassim', status: 'Live now', live: true, b: 'A paper floor plan becomes a 3D apartment buyers walk through on their phones, so developers sell off-plan with confidence', href: 'https://kon-3d.vercel.app', cta: 'Try it' },
      { n: 'KON Atlas', status: 'Demo', live: true, b: 'A 3D map of a whole subdivision: every plot with its status and price, and raw land read in numbers before purchase', href: 'https://kon-atlas.vercel.app', cta: 'See the demo' },
      { n: 'Zeena by KON', status: 'Demo', live: true, b: 'A full system for women’s salons and clubs: a site in the salon’s name, booking from the phone, and reminders that bring clients back', href: 'https://kon-zeena.vercel.app/site/?t=lujain', cta: 'See the demo' },
      { n: 'KON Mirror', status: 'Demo', b: 'She tries the piece on herself in augmented reality before buying, on the shop’s site or as a filter on her phone' },
      { n: 'Marsam by KON', status: 'In progress', b: 'Your product photo and brand file become a studio-grade cinematic ad, with no shoot and no photographer' },
      { n: 'Patient Path', status: 'In progress', b: 'A clinic system that follows up treatment plans stopped halfway and tells the manager every morning where revenue went' },
    ],
    note: 'And if your challenge has no tool yet, we design one for it',
  },
}

import { SHIELD_NAME as SN } from './shieldName'

export interface ShieldCopy {
  k: string; name: string; title: [string, string]; lede: string
  gates: { t: string; b: string }[]; go: string
  engine: { k: string; b: string }; align: { k: string; b: string }
  mindK: string; minds: [string, string][]
  exitK: string; exitT: string; exits: { k: string; t: string; b: string }[]; exitNote: string
  disclaimer: string
}
// Round 47/48: the investor shield (name in shieldName.ts), the KON investor protection system (public-safe part of
// /mnt/project-files/kon-investor-protection/system.md section 9). Home shows the seven shields; #/investors shows all.
export const shield: Record<'ar' | 'en', ShieldCopy> = {
  ar: {
    k: `${SN.ar.name} · نظام حماية المستثمر`,
    name: SN.ar.name,
    title: ['نحمي رأس المال أول', 'وبعدين ننمّيه'],
    lede: `سبع ${SN.ar.unit} تمر عليها كل فرصة قبل ما يدخلها ريال واحد`,
    gates: [
      { t: 'اقرأ الإنسان قبل الصفقة', b: 'نقرأ تحيزات القرار ودوافع الطرف الثاني قبل الأرقام' },
      { t: 'الحقيقة قبل الحماس', b: 'كل معلومة في العرض نوثّقها من مصدرها أو نعلن إنها غير موثّقة' },
      { t: 'الطلب قبل الريال', b: 'نثبت إن فيه أحد بيدفع قبل ما يدفع المستثمر' },
      { t: 'الأرقام تحت الضغط', b: 'نختبر كل فرصة في أسوأ سنة لها، ماهو في أحسنها' },
      { t: 'هيكل يحمي رأس المال', b: 'الدفعات على مراحل، والمستثمر أول من يرجع له العائد' },
      { t: 'عين ما تنام', b: 'مؤشرات حية وإنذار مبكر وتقارير منتظمة' },
      { t: 'المخرج قبل المدخل', b: 'الخطة ب والخطة ج مكتوبة قبل التوقيع' },
    ],
    go: `شوف ${SN.ar.name} كامل`,
    engine: { k: 'محرك القيمة', b: 'نلقى أفضل استخدام للفرصة، ونربط معها العميل والتمويل والتوقيت' },
    align: { k: 'أجرنا من النتيجة', b: 'جزء من أجرنا يرتبط بالنتيجة، فمصلحتنا من مصلحتك' },
    mindK: 'أدوات القرار اللي نستخدمها',
    minds: [
      ['تحليل ما قبل الفشل', 'نتخيل إن الصفقة فشلت، ونكتب ليش، قبل ما تبدأ'],
      ['التفكير العكسي', 'نسأل وش اللي يضمن الخسارة، ونبعد عنه'],
      ['النظرة من الخارج', 'نقارن الفرصة بمئات مثلها، ماهو بقصتها لحالها'],
      ['الفريق المعارض', 'فريق مهمته يهدم الفرضية قبل ما يهدمها السوق'],
      ['تهدئة 48 ساعة', 'ما فيه قرار كبير في نفس يوم الحماس'],
      ['شروط الإيقاف المسبقة', 'نكتب متى نوقف قبل ما نبدأ'],
      ['سجل القرار', 'كل قرار مكتوب بسببه، نرجع له ونتعلم'],
      ['خريطة الدوافع', 'وش يبي الطرف الثاني فعلًا، ووش يخاف منه'],
    ],
    exitK: 'المخرج مكتوب قبل الدخول',
    exitT: 'ثلاث خطط لكل فرصة',
    exits: [
      { k: 'الخطة أ', t: 'المسار المستهدف', b: 'الطريق اللي بنينا عليه الفرصة' },
      { k: 'الخطة ب', t: 'نفس الأصل بطريقة ثانية', b: 'إذا تغيّر الطلب، يتغيّر الاستخدام' },
      { k: 'الخطة ج', t: 'خروج محسوب', b: 'خروج منظم بأقل خسارة ممكنة' },
    ],
    exitNote: 'نقاط الانتقال بين الخطط أرقام متفق عليها قبل التوقيع',
    disclaimer: 'نعرض العوائد كسيناريوهات ماهي وعود، وأي استثمار جماعي يتم عبر جهة مرخصة من هيئة السوق المالية',
  },
  en: {
    k: `${SN.en.name} · investor protection`,
    name: SN.en.name,
    title: ['We protect the capital first', 'then we grow it'],
    lede: `Seven ${SN.en.unit} every opportunity passes before a single riyal goes in`,
    gates: [
      { t: 'Read the people before the deal', b: 'We read decision biases and the other side’s motive before the numbers' },
      { t: 'Facts before excitement', b: 'Every claim in the offer is verified at the source or flagged' },
      { t: 'Prove demand before the riyal', b: 'We prove someone will pay before the investor pays' },
      { t: 'Numbers under pressure', b: 'We test every deal in its worst year, not its best' },
      { t: 'A structure that guards the capital', b: 'Money in stages, the investor paid first' },
      { t: 'An eye that never sleeps', b: 'Live indicators, early warnings, regular reports' },
      { t: 'Write the exit before the entry', b: 'Plans B and C are written before signing' },
    ],
    go: `See the full ${SN.en.name}`,
    engine: { k: 'The value engine', b: 'We find the best use of the opportunity and connect the client, the funding and the timing to it' },
    align: { k: 'Our fee follows the result', b: 'Part of our fee is tied to the result, so our interest is yours' },
    mindK: 'The decision tools we use',
    minds: [
      ['Pre-mortem', 'We imagine the deal failed and write down why, before it starts'],
      ['Inversion', 'We ask what would guarantee a loss, and stay away from it'],
      ['The outside view', 'We compare the deal with hundreds like it, not with its own story'],
      ['Red team', 'A team whose job is to break the thesis before the market does'],
      ['48-hour cooling rule', 'No big decision on the day of the excitement'],
      ['Kill criteria', 'We write down when we stop before we start'],
      ['Decision journal', 'Every decision written with its reason, to revisit and learn'],
      ['Motive map', 'What the other side really wants, and what it fears'],
    ],
    exitK: 'The exit is written before the entry',
    exitT: 'Three plans for every opportunity',
    exits: [
      { k: 'Plan A', t: 'The target path', b: 'The route the opportunity was built on' },
      { k: 'Plan B', t: 'The same asset, another way', b: 'If demand changes, the use changes' },
      { k: 'Plan C', t: 'A controlled exit', b: 'An orderly exit with the smallest possible loss' },
    ],
    exitNote: 'The triggers between plans are numbers agreed before signing',
    disclaimer: 'Returns are shown as scenarios, not promises; any pooled investment goes through an entity licensed by the Capital Market Authority',
  },
}
