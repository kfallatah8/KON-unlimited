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
    lede: 'أدوات صممناها في كُن لمشاكل حقيقية في السوق السعودي',
    items: [
      { n: 'مُجسِّم كُن', status: 'يعمل الآن', live: true, b: 'المخطط الورقي للشقة يصير مجسّم ثلاثي الأبعاد يتجوّل فيه المشتري من جواله، والمطور يبيع على الخارطة بثقة', href: 'https://kon-3d.vercel.app', cta: 'جرّبه' },
      { n: 'أطلس كُن', status: 'نسخة تجريبية', live: true, b: 'خريطة ثلاثية الأبعاد للمخطط كامل: كل قطعة بحالتها وسعرها، والأرض الخام تنقرأ بالأرقام قبل الشراء', href: 'https://kon-atlas.vercel.app', cta: 'شوف النسخة' },
      { n: 'مِرآة كُن', status: 'نسخة تجريبية', b: 'العميلة تجرّب القطعة على نفسها بالواقع المعزز قبل ما تشتريها، من موقع المحل أو فلتر في جوالها' },
      { n: 'سينما العطر', status: 'قيد البناء', b: 'محرك يحوّل مكونات العطر لإعلان بصورة وحركة وضوء، بهوية العلامة' },
      { n: 'نظام مسار المراجع', status: 'قيد البناء', b: 'نظام للعيادات يلحق خطط العلاج اللي وقفت في نصها، ويقول للمدير كل صباح وين راح الإيراد' },
    ],
    note: 'ونبتكر حل على مقاس تحديك إذا ما كان موجود',
  },
  en: {
    k: 'Our innovations',
    title: ['When we can’t find the tool', 'we build it'],
    lede: 'Tools we designed at KON for real problems in the Saudi market',
    items: [
      { n: 'KON Mujassim', status: 'Live now', live: true, b: 'A paper floor plan becomes a 3D apartment buyers walk through on their phones, so developers sell off-plan with confidence', href: 'https://kon-3d.vercel.app', cta: 'Try it' },
      { n: 'KON Atlas', status: 'Demo', live: true, b: 'A 3D map of a whole subdivision: every plot with its status and price, and raw land read in numbers before purchase', href: 'https://kon-atlas.vercel.app', cta: 'See the demo' },
      { n: 'KON Mirror', status: 'Demo', b: 'She tries the piece on herself in augmented reality before buying, on the shop’s site or as a filter on her phone' },
      { n: 'Scent Cinema', status: 'In progress', b: 'An engine that turns a perfume’s notes into an ad of image, motion and light in the brand’s identity' },
      { n: 'Patient Path', status: 'In progress', b: 'A clinic system that follows up treatment plans stopped halfway and tells the manager every morning where revenue went' },
    ],
    note: 'And if your challenge has no tool yet, we design one for it',
  },
}
