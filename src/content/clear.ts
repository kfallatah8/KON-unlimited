// «كُن بوضوح» homepage, round 2 (khalid 2026-12-21: redesign look, layout and sales copy; settle how KON
// is framed; remove prices from the packages).
//
// Positioning, one sentence: KON is a complete business development department that works for your
// company from outside. Consulting, solutions, talent, operations and connections are not five
// different companies, they are the five desks of that one department. You take the whole
// department or start with one desk, pay monthly or share the result, and see the return in riyals.
//
// Only facts already on the site are used (30-minute free session, 4,200+ hours, 11+ sectors,
// approved 30-day promise, real built tools). Source keeps punctuation; scripts/arclean.mjs strips
// commas, full stops and tashkeel at build.
import type { DoorId } from './launch'

export interface ClearCopy {
  hero: { kicker: string; title: [string, string]; sub: string; cue: string }
  model: {
    k: string
    title: [string, string]
    lede: string
    roof: string
    desks: { v: string; n: string; line: string; inc: string[]; link?: { label: string; href: string } }[]
    analogy: string
    flex: string
  }
  signs: { k: string; title: string; lede: string; items: { pain: string; fix: string }[]; fixLabel: string }
  how: {
    k: string
    title: string
    lede: string
    steps: { when: string; title: string; body: string; get: string }[]
    getLabel: string
    promise: string
    cta: string
  }
  sectors: {
    k: string
    title: string
    lede: string
    starLabel: string
    families: { id: string; n: string; doors: DoorId[] }[]
    star: Partial<Record<DoorId, string>>
    tools: { label: string; href: string }
  }
  example: {
    k: string
    title: string
    note: string
    rows: { k: string; t: string }[]
    link: { label: string; href: string }
  }
  ways: {
    k: string
    title: string
    lede: string
    items: { n: string; tag: string; for: string; get: string[]; hot?: string }[]
    depthsK: string
    depths: { n: string; t: string }[]
    price: string
    promise: string
    cta: string
  }
  faq: { k: string; title: string; items: { q: string; a: string }[] }
  nav: { href: string; label: string }[]
}

const ar: ClearCopy = {
  hero: {
    kicker: 'مو كل قيمة تبان من أول نظرة',
    title: ['قسم تطوير كامل لشركتك', 'يشتغل من برّا وعلى النتيجة'],
    sub: 'نكتشف القيمة المخفية في شغلك ونحوّلها لدخل: نقرأ، نبني الأنظمة، نجهّز الناس، ونشغّل مع فريقك لين يبان الفرق بالريال',
    cue: 'شوف كيف',
  },
  model: {
    k: 'وش هي كُن',
    title: ['مو شركة استشارات، ولا وكالة، ولا شركة توظيف', 'قسم واحد فيه كل هذا'],
    lede: 'بدل ما تتعامل مع خمس جهات ما تعرف بعض، يجيك قسم تطوير كامل يشتغل لشركتك من برّا، ويحاسب نفسه على النتيجة',
    roof: 'قسم تطوير كُن',
    desks: [
      {
        v: 'نقرأ',
        n: 'الاستشارة والتشخيص',
        line: 'نشوف وين تضيع القيمة، بعين علم النفس وسلوك المستهلك',
        inc: ['قراءة كُن لشركتك', 'دراسات جدوى وأفضل استخدام', 'خطة 90 يوم بالأرقام'],
      },
      {
        v: 'نبني',
        n: 'الحلول والأنظمة',
        line: 'أدوات شغّالة تسكّر الثغرات، باسم شركتك',
        inc: ['مواقع وحجز ومتابعة عملاء', 'نظام تشغيل كامل لقطاعك', 'ثلاثي الأبعاد وواقع معزز وإعلانات بالذكاء الاصطناعي'],
        link: { label: 'شوف ابتكاراتنا', href: '#innovations' },
      },
      {
        v: 'نجهّز',
        n: 'الناس والمواهب',
        line: 'الشخص الصح في المكان الصح، وفريق يكمّل بعدنا',
        inc: ['نختار ونوظّف من حاضنة مواهب كُن', 'ندرّب فريقك الحالي', 'بيئة عمل تخلّي الموهبة تبقى'],
        link: { label: 'حاضنة المواهب', href: '#/talent' },
      },
      {
        v: 'نشغّل',
        n: 'التنفيذ والتشغيل',
        line: 'ننفّذ معك كل شهر لين يصير الجديد عادة',
        inc: ['تسويق ومبيعات', 'تشغيل أكفأ وتكلفة أقل', 'أرقامك على جوالك'],
      },
      {
        v: 'نربط',
        n: 'الفرص والشراكات',
        line: 'نوصلك بالعملاء والشركاء والفلوس في الوقت الصح',
        inc: ['فرص استثمار مدروسة', 'شراكات وقنوات بيع جديدة', 'دخول أسواق جديدة'],
        link: { label: 'للمستثمرين', href: '#/investors' },
      },
    ],
    analogy: 'فكّرها مثل مكتب المحاسبة الخارجي: المحاسب يرتّب فلوسك، وكُن يكبّرها',
    flex: 'تاخذ القسم كامل، أو تبدأ من مكتب واحد وتكبر معنا',
  },
  signs: {
    k: 'تعرف نفسك هنا؟',
    title: 'إذا وحدة من هذي تشبهك، احنا نقدر نساعدك',
    lede: 'جمل نسمعها من أصحاب الشركات في أول جلسة، وكل وحدة لها حل',
    fixLabel: 'وش نسوي',
    items: [
      { pain: 'المبيعات تزيد، والربح واقف مكانه', fix: 'نلاحق الربح في التكلفة والتسعير والتشغيل لين نلقى وين يتسرّب، ونسكّره' },
      { pain: 'العميل يجي مرة وما يرجع', fix: 'نقرأ رحلته بعين سلوك المستهلك، نلقى اللحظة اللي خسرناه فيها، ونبني اللي يرجّعه' },
      { pain: 'أصرف على الإعلانات وما أدري وش اللي جاب العميل', fix: 'نربط كل ريال إعلان بعميل وبيعة، وتشوف الصورة كاملة على جوالك' },
      { pain: 'كل شي يمشي علي، ولو غبت يوم وقف الشغل', fix: 'نحوّل اللي في راسك لأنظمة وإجراءات، ونجهّز الناس اللي يشغّلونها بدونك' },
      { pain: 'عندي فكرة توسّع أو فرع جديد، وما أدري من وين أبدأ', fix: 'ندرسها بالأرقام قبل ما تصرف ريال، ونربطك بالناس والتمويل الصح' },
      { pain: 'ما ألقى الموظف الصح، وإذا لقيته ما يطوّل', fix: 'نختاره من طريقة تفكيره ماهو من ورقه، ونبني له بيئة تخلّيه يبقى' },
    ],
  },
  how: {
    k: 'الرحلة معنا',
    title: 'من أول مكالمة لأول نتيجة',
    lede: 'خمس محطات، وفي كل محطة تعرف وين واقف ووش اللي بيدك',
    getLabel: 'تطلع بـ',
    steps: [
      { when: 'اليوم', title: 'جلسة القرار', body: '30 دقيقة مجانًا. تحكي لنا وين واقف، ونقول لك بصراحة إذا نقدر نفيدك أو لا', get: 'جواب صريح، وأول فكرة تقدر تبدأ فيها' },
      { when: 'بعد الجلسة', title: 'قراءة كُن', body: 'نقرأ شغلك من الداخل: أرقامك، عملاءك، فريقك، ومنافسينك', get: 'خريطة الثغرات والفرص بالأرقام' },
      { when: 'بعد القراءة', title: 'خطة 90 يوم', body: 'نختار معك المكاتب اللي تحتاجها، ونحط الهدف بالريال والخطوات أسبوع بأسبوع', get: 'خطة لكل خطوة فيها مسؤول وتاريخ' },
      { when: 'كل شهر', title: 'البناء والتشغيل', body: 'نبني الأنظمة، نجهّز الناس، وننفّذ مع فريقك. وجلسة قرار مع خالد كل شهر', get: 'أدوات شغّالة وفريق يعرف وش يسوي' },
      { when: 'آخر كل شهر', title: 'تقرير الريال', body: 'صفحة وحدة: كم دفعت، وكم رجع لك، ووش الخطوة الجاية', get: 'نتيجة تنقاس، مو إحساس' },
    ],
    promise: 'وإذا ما شفت نتيجة واضحة في أول 30 يوم، الشهر الثاني علينا',
    cta: 'احجز جلسة القرار المجانية',
  },
  sectors: {
    k: 'قطاعك',
    title: 'لكل قطاع حلول مفصّلة عليه',
    lede: 'اختر مجالك، وشوف بالضبط وش نسوي فيه، والحل المميز اللي بنيناه له',
    starLabel: 'الحل المميز',
    families: [
      { id: 'property', n: 'العقار والاستثمار', doors: ['realestate', 'auctions', 'investors', 'events'] },
      { id: 'care', n: 'الصحة والجمال والأطفال', doors: ['clinics', 'salons', 'nurseries'] },
      { id: 'brands', n: 'الأكل والتجزئة والعلامات', doors: ['restaurants', 'retail', 'perfume', 'jewellery', 'factories'] },
      { id: 'orgs', n: 'الشركات والمؤسسات', doors: ['companies', 'people', 'founders', 'agencies', 'law', 'charities'] },
    ],
    star: {
      realestate: 'مُجسّم كُن',
      investors: 'حصانة كُن',
      events: 'مدار كُن',
      clinics: 'مسار المراجع',
      salons: 'زينة كُن',
      jewellery: 'مِرآة كُن',
      agencies: 'مرسم كُن',
      law: 'ديوان كُن',
      charities: 'أثر كُن',
    },
    tools: { label: 'أدوات وحاسبات مجانية تقدر تجرّبها الحين', href: '#/tools' },
  },
  example: {
    k: 'مثال يوضح الصورة',
    title: 'صالون نسائي: العميلة تجي مرة وتختفي',
    note: 'مثال توضيحي لطريقة الشغل، مو قصة عميل',
    rows: [
      { k: 'اللي يبان', t: 'الصالون مليان في المواسم وفاضي باقي الشهر، والإعلانات ما تغيّر شي' },
      { k: 'نقرأ', t: 'العميلة ما نست الخدمة، نست الموعد. ومحد ذكّرها، ولا أحد يعرف متى آخر زيارة لها' },
      { k: 'نبني', t: 'حجز من الجوال بثواني، تذكير بموعدها الجاي، وشاشة تعرّفك مين غابت ومتى' },
      { k: 'نجهّز ونشغّل', t: 'ندرّب الاستقبال على المتابعة، ونراجع الأرقام معك كل شهر' },
      { k: 'بعد 90 يوم', t: 'تعرف كل عميلة ومتى موعد رجعتها، والمواعيد الفاضية لها خطة تعبّيها' },
    ],
    link: { label: 'شوف حل الصالونات كامل', href: '#/salons' },
  },
  ways: {
    k: 'طرق العمل معنا',
    title: 'ابدأ بالطريقة اللي تناسبك',
    lede: 'ثلاث طرق، وكلها تبدأ بجلسة قرار مجانية',
    items: [
      {
        n: 'قراءة كُن',
        tag: 'مرة وحدة',
        for: 'لو تبي تعرف وين واقف قبل أي التزام',
        get: ['قراءة كاملة لأرقامك وعملائك وفريقك', 'خريطة الثغرات والفرص بالأرقام', 'أول ثلاث خطوات، تنفّذها معنا أو بنفسك'],
      },
      {
        n: 'قسم التطوير الشهري',
        tag: 'اشتراك شهري',
        for: 'لو تبي قسم تطوير كامل بدون ما توظّف',
        get: ['جلسة قرار مع خالد كل شهر', 'فريق ينفّذ بساعات محسوبة', 'خطة 90 يوم وتقرير الريال كل شهر'],
        hot: 'الأكثر طلبًا',
      },
      {
        n: 'شراكة النتيجة',
        tag: 'على النتيجة',
        for: 'لو تبينا نشيل النتيجة معك',
        get: ['نتفق كتابيًا على رقم البداية', 'ناخذ حصة من الزيادة فوقه فقط', 'سقف واضح ما نتعدّاه'],
      },
    ],
    depthsK: 'القسم الشهري بثلاث درجات',
    depths: [
      { n: 'الأساس', t: 'لشركة قرارها بالإحساس: تعرف وين يضيع ربحك، وتاخذ أول قرار بالأرقام' },
      { n: 'النمو', t: 'لشركة عندها طلب وتبي تبيع أكثر: تسويق ومبيعات بدون ما توظّف' },
      { n: 'الشريك', t: 'لشركة تبينا معها على النتيجة: فريق قريب من موظف متفرّغ، وحصة من الربح الزايد فقط' },
    ],
    price: 'السعر يتحدد بعد جلسة القرار، حسب حجم شركتك والمكاتب اللي تحتاجها',
    promise: 'وإذا ما شفت نتيجة واضحة في أول 30 يوم، الشهر الثاني علينا',
    cta: 'احجز جلسة القرار',
  },
  faq: {
    k: 'أسئلة توضّح الصورة',
    title: 'اللي يسأله أغلب الناس قبل ما يبدون',
    items: [
      { q: 'طيب، انتم استشارات ولا حلول ولا توظيف؟', a: 'احنا قسم تطوير واحد فيه الثلاث، ومعها التشغيل والربط. تاخذ القسم كامل، أو تبدأ من المكتب اللي تحتاجه اليوم' },
      { q: 'يعني انتم وكالة تسويق؟', a: 'لا. التسويق جزء من شغلنا، بس نبدأ قبله. نشوف وين المشكلة فعلًا، وكثير مرات تكون في التسعير أو التشغيل أو تجربة العميل، مو في الإعلان' },
      { q: 'وش الفرق بينكم وبين المستشار؟', a: 'المستشار يعطيك رأي ويمشي. احنا نعطيك الرأي، ونبني الأدوات، ونجهّز الناس، وننفّذ مع فريقك، ونقيس النتيجة كل شهر' },
      { q: 'شركتي صغيرة، تناسبني؟', a: 'إذا عندك عملاء وشغلك يمشي، نعم. درجة الأساس معمولة لهذا. وإذا لسا فكرة، عندنا مسار خاص لروّاد الأعمال' },
      { q: 'لازم أوظّف أحد أو أغيّر فريقي؟', a: 'لا. نشتغل مع فريقك الحالي وندرّبه، واللي ناقص نكمّله من فريقنا أو من حاضنة مواهب كُن' },
      { q: 'كم التكلفة؟', a: 'الجلسة الأولى مجانية. بعدها السعر يتحدد حسب حجم شركتك والمكاتب اللي تحتاجها، وتعرفه كتابيًا قبل ما تبدأ' },
      { q: 'متى أشوف نتيجة؟', a: 'خطة الـ90 يوم تحدد أول نتيجة بالريال وموعدها من البداية. وإذا ما شفت نتيجة واضحة في أول 30 يوم، الشهر الثاني علينا' },
      { q: 'ليش حجر الفحم في أول الصفحة؟', a: 'الفحم والألماس من نفس المادة، والفرق ضغط صح وعين تعرف وش تشوف. هذا شغلنا: نكشف القيمة اللي موجودة في شغلك من الأساس' },
    ],
  },
  nav: [
    { href: '#model', label: 'وش هي كُن' },
    { href: '#how', label: 'الرحلة' },
    { href: '#work', label: 'أعمالنا' },
    { href: '#ways', label: 'طرق العمل' },
    { href: '#team', label: 'الفريق' },
    { href: '#faq', label: 'أسئلة' },
  ],
}

const en: ClearCopy = {
  hero: {
    kicker: 'Not all value shows at first glance',
    title: ['A complete development department', 'working from outside, on results'],
    sub: 'We find the hidden value in your business and turn it into income: we read, build the systems, prepare the people, and run it with your team until the difference shows in riyals',
    cue: 'See how',
  },
  model: {
    k: 'What KON is',
    title: ['Not a consultancy, an agency or a recruiter', 'One department that holds all of them'],
    lede: 'Instead of dealing with five parties who don\'t know each other, you get a complete development department that works for your company from outside and holds itself to the result',
    roof: 'The KON development department',
    desks: [
      { v: 'Read', n: 'Consulting and diagnosis', line: 'We see where value leaks, through psychology and consumer behaviour', inc: ['A KON reading of your company', 'Feasibility and best-use studies', 'A 90-day plan in numbers'] },
      { v: 'Build', n: 'Solutions and systems', line: 'Working tools that close the gaps, in your company\'s name', inc: ['Websites, booking and customer follow-up', 'A full operating system for your sector', '3D, AR and AI-made ads'], link: { label: 'See our innovations', href: '#innovations' } },
      { v: 'Staff', n: 'People and talent', line: 'The right person in the right seat, and a team that keeps going after us', inc: ['We select and hire from the KON talent bench', 'We train your current team', 'A workplace that keeps talent'], link: { label: 'KON Talent', href: '#/talent' } },
      { v: 'Run', n: 'Execution and operations', line: 'We execute with you every month until the new way is habit', inc: ['Marketing and sales', 'Leaner operations, lower cost', 'Your numbers on your phone'] },
      { v: 'Connect', n: 'Opportunities and partnerships', line: 'We bring you customers, partners and money at the right time', inc: ['Studied investment opportunities', 'Partnerships and new sales channels', 'Entry into new markets'], link: { label: 'For investors', href: '#/investors' } },
    ],
    analogy: 'Think of an outside accounting firm: the accountant organises your money, KON grows it',
    flex: 'Take the whole department, or start with one desk and grow with us',
  },
  signs: {
    k: 'Sound familiar?',
    title: 'If one of these sounds like you, we can help',
    lede: 'Sentences we hear from owners in the first session, and each one has a fix',
    fixLabel: 'What we do',
    items: [
      { pain: 'Sales go up and profit stays where it was', fix: 'We follow profit through cost, pricing and operations until we find the leak, and close it' },
      { pain: 'Customers come once and never return', fix: 'We read their journey through consumer behaviour, find the moment we lost them, and build what brings them back' },
      { pain: 'I spend on ads and don\'t know what brought the customer', fix: 'We tie every ad riyal to a customer and a sale, with the full picture on your phone' },
      { pain: 'Everything runs through me, one day off and work stops', fix: 'We turn what is in your head into systems, and prepare the people who run them without you' },
      { pain: 'I have an expansion idea and don\'t know where to start', fix: 'We study it in numbers before you spend a riyal, and connect you to the right people and funding' },
      { pain: 'I can\'t find the right hire, and when I do they don\'t stay', fix: 'We choose by the way they think, not their papers, and build a place that makes them stay' },
    ],
  },
  how: {
    k: 'The journey with us',
    title: 'From the first call to the first result',
    lede: 'Five stops, and at each one you know where you stand and what you hold',
    getLabel: 'You leave with',
    steps: [
      { when: 'Today', title: 'The decision session', body: '30 minutes, free. You tell us where you stand, and we tell you honestly whether we can help', get: 'A straight answer, and a first idea you can start with' },
      { when: 'After the session', title: 'The KON reading', body: 'We read your business from the inside: numbers, customers, team and competitors', get: 'A map of gaps and opportunities in numbers' },
      { when: 'After the reading', title: 'A 90-day plan', body: 'We choose the desks you need together, and set the goal in riyals and the steps week by week', get: 'A plan where every step has an owner and a date' },
      { when: 'Every month', title: 'Build and run', body: 'We build the systems, prepare the people and execute with your team, with a decision session with Khalid every month', get: 'Working tools and a team that knows what to do' },
      { when: 'End of each month', title: 'The riyal report', body: 'One page: what you paid, what came back, and the next step', get: 'A result you can measure, not a feeling' },
    ],
    promise: 'And if you see no clear result in the first 30 days, the second month is on us',
    cta: 'Book the free decision session',
  },
  sectors: {
    k: 'Your sector',
    title: 'Every sector has solutions made for it',
    lede: 'Pick your field and see exactly what we do there, and the signature solution we built for it',
    starLabel: 'Signature solution',
    families: [
      { id: 'property', n: 'Property and investment', doors: ['realestate', 'auctions', 'investors', 'events'] },
      { id: 'care', n: 'Health, beauty and children', doors: ['clinics', 'salons', 'nurseries'] },
      { id: 'brands', n: 'Food, retail and brands', doors: ['restaurants', 'retail', 'perfume', 'jewellery', 'factories'] },
      { id: 'orgs', n: 'Companies and institutions', doors: ['companies', 'people', 'founders', 'agencies', 'law', 'charities'] },
    ],
    star: {
      realestate: 'KON Mujassim',
      investors: 'KON Immunity',
      events: 'KON Orbit',
      clinics: 'Patient Path',
      salons: 'Zeena by KON',
      jewellery: 'KON Mirror',
      agencies: 'Marsam by KON',
      law: 'Diwan by KON',
      charities: 'Athar by KON',
    },
    tools: { label: 'Free tools and calculators you can try now', href: '#/tools' },
  },
  example: {
    k: 'An example that makes it clear',
    title: 'A women\'s salon: she comes once and disappears',
    note: 'An illustration of how we work, not a client story',
    rows: [
      { k: 'What shows', t: 'Full in the season, empty the rest of the month, and ads change nothing' },
      { k: 'We read', t: 'The client didn\'t forget the service, she forgot the appointment. Nobody reminded her or knew her last visit' },
      { k: 'We build', t: 'Booking from the phone in seconds, a reminder for her next visit, and a screen that shows who is missing and since when' },
      { k: 'We staff and run', t: 'We train reception to follow up, and review the numbers with you every month' },
      { k: 'After 90 days', t: 'You know every client and when she is due back, and the empty slots have a plan to fill them' },
    ],
    link: { label: 'See the full salon solution', href: '#/salons' },
  },
  ways: {
    k: 'Ways to work with us',
    title: 'Start the way that suits you',
    lede: 'Three ways, and all of them begin with a free decision session',
    items: [
      { n: 'The KON reading', tag: 'One time', for: 'If you want to know where you stand before any commitment', get: ['A full read of your numbers, customers and team', 'A map of gaps and opportunities in numbers', 'The first three steps, with us or on your own'] },
      { n: 'The monthly department', tag: 'Monthly', for: 'If you want a full development department without hiring', get: ['A decision session with Khalid every month', 'A team executing counted hours', 'A 90-day plan and the riyal report every month'], hot: 'Most chosen' },
      { n: 'The result partnership', tag: 'On results', for: 'If you want us to carry the result with you', get: ['We agree a starting number in writing', 'We take a share of the increase above it only', 'A clear cap we never pass'] },
    ],
    depthsK: 'The monthly department in three depths',
    depths: [
      { n: 'Foundation', t: 'For a company deciding by feel: know where profit leaks and make the first decision in numbers' },
      { n: 'Growth', t: 'For a company with demand that wants to sell more: marketing and sales without hiring' },
      { n: 'Partner', t: 'For a company that wants us on the result: close to a full-time team member, and a share of added profit only' },
    ],
    price: 'The price is set after the decision session, by your company\'s size and the desks you need',
    promise: 'And if you see no clear result in the first 30 days, the second month is on us',
    cta: 'Book the decision session',
  },
  faq: {
    k: 'Questions that clear it up',
    title: 'What most people ask before they start',
    items: [
      { q: 'So are you consulting, solutions or recruitment?', a: 'We are one development department that holds all three, plus execution and connections. Take the whole department, or start with the desk you need today' },
      { q: 'So you are a marketing agency?', a: 'No. Marketing is part of our work, but we start before it. We find where the problem really is, and often it sits in pricing, operations or customer experience, not in the ads' },
      { q: 'How are you different from a consultant?', a: 'A consultant gives an opinion and leaves. We give the opinion, build the tools, prepare the people, execute with your team and measure the result every month' },
      { q: 'My company is small, is this for me?', a: 'If you have customers and the business runs, yes. The Foundation depth is made for that. If it\'s still an idea, we have a path for founders' },
      { q: 'Do I need to hire or change my team?', a: 'No. We work with your current team and train it, and fill what is missing from ours or from the KON talent bench' },
      { q: 'What does it cost?', a: 'The first session is free. After that the price depends on your company\'s size and the desks you need, and you have it in writing before you start' },
      { q: 'When will I see a result?', a: 'The 90-day plan sets the first result in riyals and its date from day one. And if you see no clear result in the first 30 days, the second month is on us' },
      { q: 'Why a piece of coal at the top of the page?', a: 'Coal and diamond are the same matter. The difference is the right pressure and an eye that knows what to look for. That is our work: uncovering the value already in your business' },
    ],
  },
  nav: [
    { href: '#model', label: 'What KON is' },
    { href: '#how', label: 'The journey' },
    { href: '#work', label: 'Work' },
    { href: '#ways', label: 'Ways to work' },
    { href: '#team', label: 'Team' },
    { href: '#faq', label: 'FAQ' },
  ],
}

export const clear: Record<'ar' | 'en', ClearCopy> = { ar, en }
