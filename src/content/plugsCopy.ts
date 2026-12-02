// khalid (2026-12-02): a homepage test version built on «كُن تشبك», KON plugs everything together:
// opportunity + money + people + brand + timing + positioning = value. The live design system and
// components, with the story re-cut around plugging. Arabic only.
// Markup in strings: **x** = key phrase, ++x++ = highlighted phrase (see Rich).
import type { IconId } from './site'
import { hv, HV_CTA, type Extra } from './hvCopy'

export type PlugId = 'opp' | 'money' | 'people' | 'brand' | 'time' | 'place'

export const PLUGS: { id: PlugId; name: string; line: string }[] = [
  { id: 'opp', name: 'الفرصة', line: 'اللي ما أحد انتبه لها' },
  { id: 'money', name: 'المال', line: 'اللي يدوّر مكان يستاهله' },
  { id: 'people', name: 'الناس', line: 'المواهب والفرق اللي تشغّل' },
  { id: 'brand', name: 'العلامة', line: 'الاسم اللي يخلي الناس تثق' },
  { id: 'time', name: 'التوقيت', line: 'متى يصير الشي يستاهل' },
  { id: 'place', name: 'التموضع', line: 'وين تقف في السوق' },
]

export type Side = { key: string; tab: string; has: PlugId; hasLabel: string; plugs: PlugId[]; give: string; result: string; href: string }

export const SIDES: Side[] = [
  {
    key: 'investor', tab: 'مستثمر', has: 'money', hasLabel: 'عندك المال',
    plugs: ['opp', 'time', 'people', 'place'],
    give: 'نشبكك بفرصة مدروسة، طلبها مثبت قبل ما تدخل، ومعها فريق يشغّلها',
    result: 'تدخل وأنت شايف الصورة كاملة',
    href: '#investors',
  },
  {
    key: 'talent', tab: 'موهبة', has: 'people', hasLabel: 'عندك الموهبة',
    plugs: ['opp', 'brand', 'place'],
    give: 'نكتشف موهبتك من طريقة تفكيرك، ونشبكك بأفضل جهات التوظيف، أو بمشروع نشغّله احنا ويناسبك',
    result: 'مكان يطلّع أحسن ما فيك',
    href: '#talent',
  },
  {
    key: 'company', tab: 'شركة', has: 'brand', hasLabel: 'عندك الشركة',
    plugs: ['opp', 'people', 'time', 'place'],
    give: 'نلقط الفرصة اللي عندك وما انتبهت لها، ونبني نتيجتها بأدواتنا، ونوريك إياها جاهزة',
    result: 'تشوف النتيجة قبل ما تقرر',
    href: '#results',
  },
  {
    key: 'owner', tab: 'صاحب أصل', has: 'opp', hasLabel: 'عندك الأصل',
    plugs: ['money', 'people', 'time', 'place'],
    give: 'نقرأ أصلك، ونصمم له استخدام أذكى، ونشبكه بمستثمر يموّله ومشغّل يديره',
    result: 'أصل واقف يصير دخل',
    href: '#investors',
  },
]


export const kp = {
  hero: {
    eyebrow: 'كُن تشبك · فرص · مال · مواهب · تشغيل',
    statement: ['كل شي موجود', 'ناقصه أحد يشبكه'],
    asks: [
      'مال يدوّر فرصة تستاهله',
      'فرصة تستنى مستثمرها',
      'موهبة ما لقت مكانها',
      'أصل ينتظر أحد يشغّله',
      'شركة جاهزة تكبر وناقصها قطعة',
      'توقيت يمر وما أحد انتبه له',
    ].map((q) => ({ who: 'يمكن فيه', q })),
    lede: 'الفرصة، والمال، والناس، والعلامة، والتوقيت، والتموضع. كل قطعة لحالها قيمتها محدودة. **كُن تشبكها ببعض وتشغّلها**، وتوريك النتيجة أول',
    primary: HV_CTA,
    secondary: '',
    micro: '',
    proof: [] as { n: string; l: string; s: string }[],
    scroll: 'انزل',
  },

  /* 01 · the gap */
  gap: {
    id: 'problem',
    eyebrow: 'وين تضيع القيمة',
    title: ['المشكلة غالبًا مو نقص', 'المشكلة إن القطع مو مشبوكة'],
    lines: [
      'عندك مال\nبس ما لقيت فرصة تستاهله',
      'عندك أصل\nبس ما أحد عرف يشغّله',
      'عندك موهبة\nبس ما لقيت المكان اللي يطلّعها',
      'عندك شركة تبيع\nبس النمو واقف عند حد',
    ],
    closing: 'كل طرف ماسك نص الحل. **والنص الثاني عند غيره**',
    hint: '',
  },

  /* 02 · the board */
  board: {
    id: 'plugs',
    eyebrow: 'كُن تشبك',
    title: ['ست قطع', 'لما تنشبك تصير قيمة'],
    lede: 'احنا ما نبدأ من خدمة جاهزة. نبدأ من القطعة اللي عندك، ونشبك لها اللي ناقصها',
    pick: 'إنت مين؟',
    youLabel: 'اللي عندك',
    giveLabel: 'إيش نشبك لك',
    resultLabel: 'النتيجة',
    center: 'كُن',
    equation: ['فرصة', 'مال', 'ناس', 'علامة', 'توقيت', 'تموضع'],
    equals: 'قيمة',
    cta: 'شوف كيف نشتغل معك',
  },

  /* 03 · investors (data from the investors round) */
  investors: {
    ...hv.investors,
    eyebrow: 'للمستثمرين وصناديق الاستثمار',
    title: ['نشبك مالك بفرصة', 'قبل ما تنعرض على الكل'],
  },
  scout: {
    ...hv.scout,
    title: 'كيف نشبك الفرصة لين توصلك',
  },

  /* 04 · talent */
  talent: {
    id: 'talent',
    eyebrow: 'للمواهب',
    title: ['موهبتك تستاهل', 'المكان اللي يطلّعها'],
    pillars: [
      { icon: 'mind' as IconId, title: 'نكتشفك', body: 'من طريقة تفكيرك، مو من ورقك. وش تشوف أسرع من غيرك؟ ووش يطلّع أحسن ما فيك؟' },
      { icon: 'company' as IconId, title: 'نشبكك بجهة توظيف', body: 'نوصلك بأفضل الجهات اللي تدوّر على مثلك، ونوريهم ليش تناسبهم قبل المقابلة' },
      { icon: 'layers' as IconId, title: 'أو بمشروع نشغّله', body: 'كل مشروع تشغّله كُن يحتاج فريق. لو تناسبك، تدخل فيه من البداية' },
      { icon: 'rise' as IconId, title: 'ونكمّل معك', body: 'ما نسلّمك ونمشي. نتابع إن المكان صح لك، وإنك صح للمكان' },
    ],
    bottom: {
      quote: 'الموهبة اللي ما انشبكت بمكانها ++تضيع على الكل++',
      go: { href: '#/talent', label: 'سجّل موهبتك' },
    } as Extra,
  },

  /* 05 · companies: results first */
  results: {
    id: 'results',
    eyebrow: 'للشركات',
    title: ['ما نقول لك إيش نقدر', 'نوريك النتيجة جاهزة'],
    pillars: [
      { icon: 'scan' as IconId, title: 'نلقط الفرصة', body: 'من موقعك، أو إعلانك، أو طريقة شغلك. الشي اللي عندك وما أخذ حقه' },
      { icon: 'ai' as IconId, title: 'نبني النتيجة', body: 'بأدواتنا وقوالبنا الجاهزة، فتطلع النتيجة بسرعة وبجودة ثابتة' },
      { icon: 'eye' as IconId, title: 'نوريك إياها', body: 'تشوفها شغالة على شغلك أنت، مو عرض عام ولا وعود' },
      { icon: 'check' as IconId, title: 'تقرر وأنت شايف', body: 'تبيها؟ نكمّل على باقي شغلك، وتختار الباقة اللي تناسبك' },
    ],
    bottom: {
      rowsNote: 'مثال للتوضيح',
      rows: [
        ['اللي لقيناه', 'مخطط شقق عادي في إعلان مشروع سكني'],
        ['اللي بنيناه', 'نموذج ثلاثي الأبعاد تدخل فيه الغرف، بمقاساتها وأسمائها، وتصميم داخلي واقعي'],
        ['اللي شافه المطوّر', 'مشروعه جاهز للعرض قبل ما يدفع ريال'],
        ['بعدها يختار', 'باقي مشاريعه، أو واقع معزّز، أو تجربة يغيّر فيها العميل الأثاث والألوان بنفسه'],
      ],
      quote: 'الثقة ما تنطلب بالكلام. ++تنبني لما تشوف النتيجة بعينك++',
      go: { href: '#start', label: HV_CTA },
    } as Extra,
  },

  /* 06 · we operate */
  operate: {
    id: 'operate',
    eyebrow: 'بعد ما نشبك',
    title: ['ما نسلّمك ورق', 'نشغّل معك'],
    items: [
      { icon: 'flow' as IconId, title: 'التشغيل', body: 'نمسك اليومي لين يمشي بدون ما يعتمد على شخص واحد' },
      { icon: 'people' as IconId, title: 'الفريق', body: 'نرشّح الناس من شبكة مواهب كُن، ونبني بينهم طريقة شغل' },
      { icon: 'systems' as IconId, title: 'الأنظمة', body: 'مواقع وأدوات وأتمتة تختصر الوقت وتقلل الغلط' },
      { icon: 'anchor' as IconId, title: 'الشراكات', body: 'نشبكك بالجهات اللي تكمّلك بدل ما تبني كل شي من الصفر' },
      { icon: 'rise' as IconId, title: 'القياس', body: 'نتفق على المؤشر قبل ما نبدأ، ونتابعه بعد ما نخلص' },
    ],
  },

  /* 07 · fields */
  fields: {
    ...hv.fields,
    title: ['مجالات مختلفة', 'تشبكها قراءة وحدة'],
  },

  /* 09 · work */
  work: hv.work,

  /* 10 · principles (six-party value standard) */
  principles: {
    ...hv.principles,
    eyebrow: 'مبادئنا',
    title: ['الشبكة اللي تصمد', 'تنفع كل طرف فيها'],
    lede: 'كل شي نشبكه لازم يكسب منه المستثمر، والمالك، والمشغّل، والعميل، والفريق، والمجتمع.',
  },

  founder: hv.founder,

  /* close */
  close: {
    id: 'closing',
    eyebrow: 'الخلاصة',
    title: ['ما نبيع لك خدمة', 'نشبك لك قيمة'],
    lede: '',
    lines: ['الفرصة موجودة، والمال موجود، والناس موجودين.'],
    closing: 'اللي كان ناقص أحد **يشوفهم مع بعض**، ويشبكهم، ويشغّلهم',
    hint: '',
  },
}

