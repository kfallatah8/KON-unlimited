// Journey homepage copy (branch kon-journey). The page is written as the visitor's own questions,
// in the order they come up while reading: every chapter opens with the question and answers it.
// White Saudi dialect, short lines. No commas or full stops in the Arabic (line breaks and spaces
// carry the rhythm). Facts only: cases, promises and team come from the live site copy.

export type Lang = 'ar' | 'en'

export interface Door { id: string; n: string; line: string }
export interface Case { tag: string; name: string; was: string; saw: string; did: string; metric: string; metricLabel: string }

export interface Copy {
  meta: { title: string; switchTo: string; switchLabel: string; start: string; skip: string }
  ask: string
  hero: { kicker: string; title: string[]; sub: string; hint: string; cue: string; gem: string }
  who: { q: string; title: string[]; lede: string; rows: { k: string; b: string }[]; anchor: string }
  need: {
    q: string; title: string[]; lede: string
    paths: { k: string; t: string; b: string; get: string }[]
    forK: string; outcomes: string[]
  }
  begin: {
    q: string; title: string[]; lede: string; questions: string[]
    quote: string[]; stepsK: string; steps: { k: string; b: string }[]
  }
  craft: {
    q: string; title: string[]; lede: string
    threads: { k: string; b: string }[]; cols: string[]; anchor: string; hint: string
  }
  doors: { q: string; title: string[]; lede: string; open: string; prev: string; next: string; tail: string; tailGo: string; items: Door[] }
  cases: { q: string; title: string[]; lede: string; wasK: string; sawK: string; didK: string; items: Case[]; all: string }
  trust: { q: string; title: string[]; lede: string; rows: { k: string; b: string }[] }
  team: {
    q: string; title: string[]; lede: string; members: { name: string; role: string; b: string }[]
    behind: string; talentK: string; talentT: string; talentB: string; talentGo: string
  }
  founder: { k: string; paragraphs: string[]; punch: string; name: string; role: string; roleSub: string }
  start: {
    done: string; title: string[]; lede: string
    steps: { q: string; hint?: string; options?: string[]; multi?: boolean }[]
    namePh: string; companyPh: string; phonePh: string; notePh: string
    next: string; back: string; send: string; skipStep: string
    okT: string; okB: string; book: string; wa: string; waMsg: string
    need: string; step: (a: number, b: number) => string
  }
  foot: { legal: string; links: { href: string; label: string }[]; rights: string }
}

const SLOGAN = 'Any challenge...Any way...Anywhere…We\'ll be there'
export const slogan = SLOGAN

const ar: Copy = {
  meta: { title: 'كُن KON Unlimited · الشركة ما تكبر أكبر من أهلها', switchTo: 'EN', switchLabel: 'Switch to English', start: 'ابدأ', skip: 'تخطَّ إلى المحتوى' },
  ask: 'يمكن تسأل',
  hero: {
    kicker: 'مو كل قيمة تبان من أول نظرة',
    title: ['الشركة ما تكبر', 'أكبر من أهلها'],
    sub: 'كُن شركة تطوير أعمال تبدأ من الإنسان\nصاحب القرار وفريقه وعميله\nثم تبني معه اللي يكبّر شغله',
    hint: 'القيمة هنا من الحين  كمّل وشوفها تبان',
    cue: 'الرحلة تبدأ بسؤال',
    gem: 'حجر فحم يتحول إلى ألماس كلما تقدمت في الصفحة',
  },
  who: {
    q: 'طيب  مين أنتم؟',
    title: ['نشوف شغلك بعين ثانية', 'ونبني معك اللي ناقصه'],
    lede: 'تطوير الأعمال كلمة كبيرة ومعناها بسيط\nنلقى وين شغلك يقدر يكبر  ونمشي معك لين يكبر فعلا',
    rows: [
      { k: 'نقرأ', b: 'وين انت اليوم ووين تبي توصل\nأرقامك وناسك وعميلك' },
      { k: 'نلقى', b: 'الفجوة اللي تسحب منك بصمت\nوالفرصة اللي قدامك وما أحد وقف عندها' },
      { k: 'نبني ونشغّل', b: 'الخطة والنظام والشراكة\nوننفذ معك  ما نسلّمك ملف ونمشي' },
    ],
    anchor: 'عندك محاسب للأرقام\nومحامي للعقود\nواحنا للنمو',
  },
  need: {
    q: 'ووش تقدمون لي أنا بالضبط؟',
    title: ['اللي تحتاجه', 'لا أكثر ولا أقل'],
    lede: 'كل اللي يجوننا واحد من اثنين\nوالاثنين لهم طريق واضح',
    paths: [
      {
        k: 'الطريق الأول', t: 'أعرف وش أحتاج',
        b: 'قل لنا وننفذه\nموقع · نظام تشغيل · دراسة جدوى · هوية · حملة · أتمتة · فريق مبيعات',
        get: 'تختار من حلول جاهزة لقطاعك وتبدأ بسرعة',
      },
      {
        k: 'الطريق الثاني', t: 'ما أدري وين الخلل',
        b: 'وهذا الطبيعي\nاللي داخل الصورة صعب يشوف إطارها\nنشخّص أول  ثم نفصّل لك حل على مقاسك',
        get: 'تبدأ بقراءة كُن  تشخيص مكتوب يوريك وين يروح دخلك ووين فرصتك',
      },
    ],
    forK: 'واللي يطلعون به من عندنا',
    outcomes: [
      'ربح أعلى من نفس الموارد',
      'مخاطرة محسوبة قبل القرار',
      'شغل يمشي بنظام حتى وانت غايب',
      'علامة لها صورة ومكانة',
      'شراكة تصنع قيمة من أول يوم',
      'راس أهدى ووقت يرجع لك',
    ],
  },
  begin: {
    q: 'ومن وين تبدون؟',
    title: ['منك انت', 'قبل شغلك'],
    lede: 'قبل أي خطة نسألك خمسة أسئلة\nوكل اللي بعدها ينبني على إجاباتك',
    questions: ['وين انت اليوم؟', 'وين تبي توصل؟', 'وش الأرقام اللي تهمك؟', 'وش اللي موقفك؟', 'وش طموحك لو ما في حدود؟'],
    quote: ['كل رقم في شركتك وراه قرار', 'وكل قرار وراه إنسان'],
    stepsK: 'وبعد إجاباتك',
    steps: [
      { k: 'نشخّص', b: 'نقرأ الأرقام والناس والعميل  ونكتب لك اللي شفناه' },
      { k: 'نفهم', b: 'ليش صار كذا  السلوك اللي ورا الرقم' },
      { k: 'نخطط', b: 'أولويات واضحة  وش أول ووش يتأجل' },
      { k: 'ننفذ', b: 'نبني وندرّب ونشغّل معك' },
      { k: 'نقيس', b: 'رقم بداية مكتوب  ونتيجة تنقاس عليه' },
    ],
  },
  craft: {
    q: 'بس تخدمون قطاعات كثيرة  يعني مو متخصصين؟',
    title: ['متخصصين', 'بس تخصصنا مو قطاع'],
    lede: 'المطعم والمصنع والعيادة يختلفون في المنتج\nويتشابهون في الباقي\nوتخصصنا هو هذا الباقي  اللي يتكرر في كل قطاع',
    threads: [
      { k: 'سلوك الإنسان', b: 'ليش العميل يشتري وليش يمشي  وليش الموظف يعطي أو ينطفي' },
      { k: 'تطوير الأعمال', b: 'أسواق جديدة  مصادر دخل  وصفقات تنبني صح' },
      { k: 'التشغيل والأتمتة', b: 'شغل يمشي بنظام  مو باجتهاد شخص واحد' },
      { k: 'قراءة الفجوات', b: 'وين يتسرب الربح والوقت بدون ما أحد ينتبه' },
      { k: 'الفرص والشراكات', b: 'مين لو اشتغلت معه كبرتوا اثنينكم' },
    ],
    cols: ['عقار', 'مطاعم', 'عيادات', 'مصانع', 'تجزئة', 'محاماة', 'ضيافة', 'استثمار', 'جمعيات'],
    anchor: 'المحاسب يخدم المطعم والمصنع\nوما أحد يقول له مو متخصص\nلأن تخصصه الأرقام\nوتخصصنا النمو والإنسان اللي وراه',
    hint: 'اضغط على أي خيط',
  },
  doors: {
    q: 'وقطاعي أنا؟',
    title: ['لكل قطاع بابه'],
    lede: 'لف القرص ووقف عند قطاعك',
    open: 'افتح الباب', prev: 'السابق', next: 'التالي',
    tail: 'ما لقيت قطاعك؟ الأبواب أكثر من اللي ينكتب',
    tailGo: 'قل لنا وش شغلك',
    items: [
      { id: 'realestate', n: 'العقار والتطوير', line: 'جدوى وأفضل استخدام وأفضل نموذج عمل' },
      { id: 'auctions', n: 'المزادات العقارية', line: 'أصل مقروء ومزايدين مؤهلين مع شريك مرخص' },
      { id: 'investors', n: 'المستثمرون', line: 'فرص مدروسة قبل ما تنعرض على الكل' },
      { id: 'companies', n: 'الشركات', line: 'تشغيل أكفأ وربح أعلى بنفس الموارد' },
      { id: 'people', n: 'تجربة الموظف', line: 'فريق مرتاح يصنع عميل يرجع' },
      { id: 'founders', n: 'روّاد الأعمال', line: 'من الفكرة لأول عميل يدفع' },
      { id: 'restaurants', n: 'المطاعم والكافيهات', line: 'إعلانات بالقطعة ومنيو ثلاثي الأبعاد وأرقام التوصيل' },
      { id: 'clinics', n: 'العيادات ومراكز التجميل', line: 'خطط علاج تكتمل وكرسي ما يبرد' },
      { id: 'salons', n: 'الصالونات والأندية', line: 'للسيدات  موقعك وحجوزاتك وعميلات يرجعون' },
      { id: 'nurseries', n: 'الحضانات ورعاية الأطفال', line: 'مقاعد ممتلئة وأم مطمئنة طول اليوم' },
      { id: 'charities', n: 'الجمعيات الخيرية', line: 'كل ريال يوصل وكل متبرع يرجع' },
      { id: 'factories', n: 'المصانع', line: 'إنتاج أكثر من نفس الآلات' },
      { id: 'retail', n: 'الجملة والتجزئة', line: 'بضاعة تتحرك وعملاء يرجعون' },
      { id: 'perfume', n: 'شركات العطور', line: 'عطرك في اليد الصح والأثر بالأرقام' },
      { id: 'jewellery', n: 'الذهب والمجوهرات', line: 'تجرّبها على نفسها قبل ما تشتريها' },
      { id: 'agencies', n: 'وكالات التسويق', line: 'قسم تقني باسمك وعملاء يجددون' },
      { id: 'events', n: 'المعارض والفعاليات', line: 'قاعة دائمة ومواسم حية ولقاءات مؤهلة' },
      { id: 'law', n: 'مكاتب المحاماة', line: 'وقتك للقضايا  ماهو للمكالمات' },
    ],
  },
  cases: {
    q: 'وريني شي صار فعلا',
    title: ['ثلاث قصص', 'كل وحدة من عالم'],
    lede: 'اتصالات وترفيه وعصير\nثلاث قطاعات ما يجمعها شي  إلا طريقة القراءة',
    wasK: 'اللي كان', sawK: 'كيف شفناه', didK: 'اللي صار',
    items: [
      {
        tag: 'الاتصالات · دخول سوق', name: 'Telkomsel في السعودية',
        was: 'شركة اتصالات إندونيسية تبي تدخل السوق السعودي',
        saw: 'دخول سوق جديد يبدأ من الطريق للعميل قبل المنتج  فبنينا استراتيجية الدخول ونفذناها معهم خطوة خطوة',
        did: 'تطوير أعمال من أول لقاء لأول إيراد',
        metric: '14M', metricLabel: 'ريال إيرادات تحققت',
      },
      {
        tag: 'الترفيه والضيافة · تشغيل', name: 'Games Club',
        was: 'مكان ترفيه وضيافة شغال  ودخله أقل من اللي يقدر عليه',
        saw: 'بدأنا من الداخل قبل أي شي ثاني  القائمة والفريق وتجربة الضيف',
        did: 'هندسة القائمة · تدريب الفريق · إجراءات تشغيل · شراكات جديدة',
        metric: '+161%', metricLabel: 'نمو الإيرادات في 30 يوم',
      },
      {
        tag: 'الأغذية والمشروبات · من الصفر', name: 'روسـيـلا',
        was: 'فكرة عصير  بدون منتج ولا اسم ولا زبون',
        saw: 'العلامة تنبني مع المنتج مو بعده  فمشينا الاسم والتشغيل والبيع مع بعض',
        did: 'علامة كاملة من مجرد فكرة لين صارت تبيع كل يوم',
        metric: '4K', metricLabel: 'ريال إيراد يومي',
      },
    ],
    all: 'كل أعمالنا',
  },
  trust: {
    q: 'كلام حلو  بس وش يضمن لي؟',
    title: ['حقك تشك', 'وهذي إجاباتنا'],
    lede: 'اللي يعرف قيمة شغله ما يطلب منك تصدقه  يخليك تتأكد',
    rows: [
      { k: 'تبدأ بدون أي التزام', b: 'جلسة أولى مجانية  تسمع رأينا في وضعك وانت اللي تقرر' },
      { k: 'النتيجة مكتوبة قبل ما نبدأ', b: 'رقم البداية والنتيجة وطريقة القياس كلها في العقد' },
      { k: 'ثلاثين يوم والنتيجة تبان', b: 'إذا ما شفت نتيجة واضحة في أول 30 يوم  الشهر الثاني علينا' },
      { k: 'ما نعد بشي ما نملكه', b: 'نقول لك اللي نقدر عليه واللي ما نقدر  وإذا شغلك ما يحتاجنا قلنا لك' },
      { k: 'ما ناخذ كل أحد', b: 'عدد محدود من الشركات كل ربع سنة  عشان كل شركة تاخذ حقها كامل' },
      { k: 'شركة سعودية مسجلة', b: 'شركة كون أنليميتيد  سجل تجاري نشط' },
    ],
  },
  team: {
    q: 'ومين اللي بيشتغل معي؟',
    title: ['ناس عاشوا القطاعات', 'مو قرأوا عنها'],
    lede: 'ما نجي نعلّمك شغلك\nنجي نشوف معك اللي صعب يبان وانت داخله',
    members: [
      { name: 'فهد الشريف', role: 'العقار', b: 'أكثر من 20 سنة  دراسات أفضل استخدام والمبيعات والتسويق العقاري' },
      { name: 'موسى البرناوي', role: 'الضيافة والسياحة', b: 'تشغيل المنتجعات والفنادق والاستثمار الفندقي' },
      { name: 'عمار تكر', role: 'التشغيل', b: 'مدير عمليات  رفع الكفاءة والتطوير' },
      { name: 'يحيى ربيع', role: 'التجزئة', b: 'قطاع التجزئة ونماذج الأعمال' },
      { name: 'عبدالرحمن بيلدر', role: 'التقنية', b: 'الذكاء الاصطناعي والأتمتة والأنظمة الداخلية' },
      { name: 'بشار تكر', role: 'تجربة العميل', b: 'يرفع تجربة العميل لأعلى مستوياتها' },
      { name: 'سعيد عواتي', role: 'الإبداع', b: 'مخرج إبداعي سينمائي للإعلانات' },
      { name: 'البراء', role: 'صناعة القيمة', b: 'صناعة القيمة وبناء العلامة' },
    ],
    behind: 'هذول مدراء الخبرة\nووراهم مدراء مشاريع وشبكة مواهب نختار منها لكل مشروع اللي يشبهه',
    talentK: 'حاضنة مواهب كُن',
    talentT: 'تعرف أنك قادر على أكثر  لكن محد سألك؟',
    talentB: 'نكتشف موهبتك من طريقة تفكيرك\nسجّل  وإذا جا مشروع يشبهك كلمناك',
    talentGo: 'سجّل موهبتك',
  },
  founder: {
    k: 'كلمة المؤسس',
    paragraphs: [
      'أنا خالد، منذ عام 2007 وأنا تحت إشراف الإدارة العامة لتربية الموهوبين بالمدينة المنورة',
      'أخصائي نفسي، ورائد أعمال، ومطوّر أعمال',
      'عملت في مناصب مختلفة وقطاعات مختلفة، وقدّمت أكثر من 4,200 ساعة استشارية لروّاد أعمال ومشاريع متنوعة، وخضت مشاريع لم تنجح، فكانت أصدق مدرسة مررت بها',
      'شغفي الابتكار، وأؤمن بقدرتي على إضافة قيمة حقيقية لأي كيان تجاري ولأي رائد أعمال',
    ],
    punch: 'كلّنا لدينا مشاكل، لكن المشكلة بداية الحل',
    name: 'خالد', role: 'مدير أول  نقل كبار الشخصيات', roleSub: 'كأس آسيا 2027 · ضمن اللجنة المنظمة المحلية',
  },
  start: {
    done: 'كانت هنا من البداية',
    title: ['الحين دورك', 'قل لنا وين انت'],
    lede: 'نفس الأسئلة اللي نبدأ فيها مع كل عميل\nدقيقتين  ونجيك واحنا فاهمين وضعك',
    steps: [
      { q: 'مين انت؟', options: ['صاحب شركة', 'مدير تنفيذي أو مدير قسم', 'مستثمر', 'رائد أعمال في البداية'] },
      { q: 'وين انت اليوم؟', options: ['أبدأ من فكرة', 'شغال والدخل واقف مكانه', 'أكبر والفوضى تكبر معي', 'عندي فرصة وأبي أدرسها', 'أعرف وش أحتاج بالضبط'] },
      { q: 'وين تبي توصل؟', hint: 'اختر كل اللي يهمك', multi: true, options: ['ربح أعلى', 'عملاء أكثر', 'تشغيل بدون فوضى', 'علامة ومكانة', 'سوق جديد', 'شراكة أو استثمار', 'وقت يرجع لي'] },
      { q: 'وش أكبر شي موقفك؟', hint: 'بكلامك انت  سطر يكفي' },
      { q: 'كيف نوصلك؟' },
    ],
    namePh: 'الاسم', companyPh: 'الشركة أو النشاط', phonePh: 'رقم الجوال', notePh: 'اكتب هنا',
    next: 'التالي', back: 'رجوع', send: 'أرسل', skipStep: 'تخطي',
    okT: 'وصلت',
    okB: 'نقرأ إجاباتك قبل ما نكلمك\nوإذا تبي تختصر الطريق احجز جلستك الحين',
    book: 'احجز جلسة 30 دقيقة', wa: 'أو كلمنا واتساب',
    waMsg: 'السلام عليكم  عبّيت الأسئلة في موقع كُن وأبي أكمل معكم',
    need: 'نحتاج اسمك ورقم جوالك',
    step: (a, b) => `${a} من ${b}`,
  },
  foot: {
    legal: 'شركة كون أنليميتيد',
    links: [
      { href: '/site.html#/work', label: 'أعمالنا' },
      { href: '/site.html#/talent', label: 'المواهب' },
      { href: '/site.html#/tools', label: 'الأدوات والحاسبات' },
    ],
    rights: 'جميع الحقوق محفوظة',
  },
}

const en: Copy = {
  meta: { title: 'KON Unlimited · No company outgrows its people', switchTo: 'ع', switchLabel: 'التحويل إلى العربية', start: 'Begin', skip: 'Skip to content' },
  ask: 'You may be asking',
  hero: {
    kicker: 'Not all value shows at first sight',
    title: ['No company outgrows', 'its people'],
    sub: 'KON is a business development firm that starts with the human\nthe decision maker, the team and the customer\nthen builds what makes the business grow',
    hint: 'The value is already here. Read on and watch it show',
    cue: 'The journey starts with a question',
    gem: 'A piece of coal that turns into a diamond as you move through the page',
  },
  who: {
    q: 'So, who are you?',
    title: ['A second pair of eyes on your business', 'and the hands to build what is missing'],
    lede: 'Business development is a big phrase with a simple meaning\nWe find where your business can grow, and walk with you until it does',
    rows: [
      { k: 'We read', b: 'Where you are today and where you want to be\nYour numbers, your people and your customer' },
      { k: 'We find', b: 'The gap that quietly drains you\nand the opportunity in front of you that nobody stopped at' },
      { k: 'We build and run', b: 'The plan, the system and the partnership\nand we execute with you. We do not hand over a file and leave' },
    ],
    anchor: 'You have an accountant for the numbers and a lawyer for the contracts\nWe are for growth',
  },
  need: {
    q: 'And what exactly do you offer me?',
    title: ['What you need', 'no more, no less'],
    lede: 'Everyone who comes to us is one of two\nand both have a clear road',
    paths: [
      {
        k: 'The first road', t: 'I know what I need',
        b: 'Tell us and we deliver it\nA website, an operating system, a feasibility study, a brand, a campaign, automation, a sales team',
        get: 'You pick from solutions made for your sector and start fast',
      },
      {
        k: 'The second road', t: 'I can’t tell where the problem is',
        b: 'That is normal\nIt is hard to see the frame from inside the picture\nWe diagnose first, then tailor a solution to you',
        get: 'You start with a KON Reading: a written diagnosis of where your income leaks and where your opportunity is',
      },
    ],
    forK: 'What people leave with',
    outcomes: [
      'More profit from the same resources',
      'Risk measured before the decision',
      'A business that runs on a system, even when you are away',
      'A brand with an image and a standing',
      'A partnership that creates value from day one',
      'A calmer head, and your time back',
    ],
  },
  begin: {
    q: 'Where do you start?',
    title: ['With you', 'before your business'],
    lede: 'Before any plan we ask you five questions\nEverything after is built on your answers',
    questions: ['Where are you today?', 'Where do you want to be?', 'Which numbers matter to you?', 'What is holding you back?', 'What would you aim for with no limits?'],
    quote: ['Behind every number in your company is a decision', 'and behind every decision is a human'],
    stepsK: 'After your answers',
    steps: [
      { k: 'Diagnose', b: 'We read the numbers, the people and the customer, and write down what we saw' },
      { k: 'Understand', b: 'Why it happened. The behaviour behind the number' },
      { k: 'Plan', b: 'Clear priorities. What comes first and what waits' },
      { k: 'Execute', b: 'We build, train and run it with you' },
      { k: 'Measure', b: 'A written starting number, and a result measured against it' },
    ],
  },
  craft: {
    q: 'You serve many sectors. So you are not specialised?',
    title: ['We are specialised', 'just not in a sector'],
    lede: 'A restaurant, a factory and a clinic differ in the product and are alike in everything else\nThat everything else is our specialty: what repeats in every sector',
    threads: [
      { k: 'Human behaviour', b: 'Why a customer buys and why they leave. Why an employee gives or switches off' },
      { k: 'Business development', b: 'New markets, new income, and deals built right' },
      { k: 'Operations and automation', b: 'Work that runs on a system, not on one person’s effort' },
      { k: 'Gap reading', b: 'Where profit and time leak without anyone noticing' },
      { k: 'Opportunities and partnerships', b: 'Who you should work with so that you both grow' },
    ],
    cols: ['Real estate', 'Food', 'Clinics', 'Factories', 'Retail', 'Law', 'Hospitality', 'Investment', 'Charities'],
    anchor: 'An accountant serves the restaurant and the factory, and nobody calls him unspecialised\nbecause his specialty is numbers\nOurs is growth, and the human behind it',
    hint: 'Tap any thread',
  },
  doors: {
    q: 'And my sector?',
    title: ['Every sector has its door'],
    lede: 'Turn the dial and stop at yours',
    open: 'Open the door', prev: 'Previous', next: 'Next',
    tail: 'Can’t find your sector? There are more doors than we can list',
    tailGo: 'Tell us what you do',
    items: [
      { id: 'realestate', n: 'Real estate', line: 'Feasibility, best use and the best business model' },
      { id: 'auctions', n: 'Real estate auctions', line: 'A read asset and qualified bidders, with a licensed partner' },
      { id: 'investors', n: 'Investors', line: 'Studied opportunities before everyone sees them' },
      { id: 'companies', n: 'Companies', line: 'Leaner operations, more profit, same resources' },
      { id: 'people', n: 'Employee experience', line: 'A cared-for team makes customers return' },
      { id: 'founders', n: 'Founders', line: 'From the idea to the first paying customer' },
      { id: 'restaurants', n: 'Restaurants and cafés', line: 'Ads by the piece, a 3D menu, and delivery numbers' },
      { id: 'clinics', n: 'Clinics and beauty', line: 'Treatment plans that finish, chairs that stay full' },
      { id: 'salons', n: 'Salons and gyms', line: 'For women: your own site, your bookings, clients who return' },
      { id: 'nurseries', n: 'Nurseries', line: 'Full places, and a mother at ease all day' },
      { id: 'charities', n: 'Charities', line: 'Every riyal arrives, every donor returns' },
      { id: 'factories', n: 'Factories', line: 'More output from the same machines' },
      { id: 'retail', n: 'Wholesale and retail', line: 'Stock that moves, customers who return' },
      { id: 'perfume', n: 'Perfume houses', line: 'Your scent in the right hands, the effect in numbers' },
      { id: 'jewellery', n: 'Gold and jewellery', line: 'She tries it on before she buys it' },
      { id: 'agencies', n: 'Marketing agencies', line: 'A tech team under your name, and clients who renew' },
      { id: 'events', n: 'Exhibitions and events', line: 'A permanent hall, live seasons and qualified meetings' },
      { id: 'law', n: 'Law firms', line: 'Your time for cases, not for calls' },
    ],
  },
  cases: {
    q: 'Show me something that actually happened',
    title: ['Three stories', 'each from a different world'],
    lede: 'Telecom, entertainment and juice\nThree sectors with nothing in common, except how they were read',
    wasK: 'What was there', sawK: 'How we saw it', didK: 'What happened',
    items: [
      {
        tag: 'Telecom · market entry', name: 'Telkomsel in Saudi Arabia',
        was: 'An Indonesian telecom company wanting to enter the Saudi market',
        saw: 'Entering a new market starts with the road to the customer, before the product. We built the entry strategy and executed it with them step by step',
        did: 'Business development from the first meeting to the first revenue',
        metric: '14M', metricLabel: 'SAR in revenue',
      },
      {
        tag: 'Entertainment · operations', name: 'Games Club',
        was: 'A working entertainment venue earning less than it could',
        saw: 'We started from the inside before anything else: the menu, the team and the guest experience',
        did: 'Menu engineering, team training, operating procedures and new partnerships',
        metric: '+161%', metricLabel: 'revenue growth in 30 days',
      },
      {
        tag: 'Food and beverage · from zero', name: 'Rosella',
        was: 'An idea for a juice. No product, no name, no customer',
        saw: 'A brand is built with the product, not after it. So the name, the operation and the selling moved together',
        did: 'A full brand, from an idea to selling every day',
        metric: '4K', metricLabel: 'SAR daily revenue',
      },
    ],
    all: 'All our work',
  },
  trust: {
    q: 'Sounds good. But what guarantees it?',
    title: ['You are right to doubt', 'here are our answers'],
    lede: 'Someone who knows the worth of their work does not ask you to believe. They let you check',
    rows: [
      { k: 'You start with no commitment', b: 'A free first session. You hear our view of your situation, and you decide' },
      { k: 'The result is written before we begin', b: 'The starting number, the result and how it is measured are all in the contract' },
      { k: 'Thirty days to see it', b: 'If you see no clear result in the first 30 days, the second month is on us' },
      { k: 'We do not promise what we do not own', b: 'We tell you what we can and cannot do. If your business does not need us, we say so' },
      { k: 'We do not take everyone', b: 'A limited number of companies each quarter, so each one gets our full attention' },
      { k: 'A registered Saudi company', b: 'KON Unlimited Company, active commercial registration' },
    ],
  },
  team: {
    q: 'And who will work with me?',
    title: ['People who lived these sectors', 'not read about them'],
    lede: 'We do not come to teach you your business\nWe come to see with you what is hard to see from inside',
    members: [
      { name: 'Fahad Al-Sharif', role: 'Real estate', b: '20+ years. Highest and best use studies, real estate sales and marketing' },
      { name: 'Mousa Al-Barnawi', role: 'Hospitality and tourism', b: 'Resort and hotel operations, hotel investment' },
      { name: 'Ammar Takar', role: 'Operations', b: 'Operations manager. Efficiency and development' },
      { name: 'Yahya Rabie', role: 'Retail', b: 'Retail and business models' },
      { name: 'Abdulrahman Builder', role: 'Technology', b: 'AI, automation and internal systems' },
      { name: 'Bashar Takar', role: 'Customer experience', b: 'Raises customer experience to its highest level' },
      { name: 'Saeed Awati', role: 'Creative', b: 'Cinematic creative director for ads' },
      { name: 'Al-Baraa', role: 'Value creation', b: 'Value creation and brand building' },
    ],
    behind: 'These are the senior leads\nBehind them are project managers and a talent network, from which each project gets the people who fit it',
    talentK: 'KON talent incubator',
    talentT: 'You know you can do more. But nobody asked?',
    talentB: 'We discover your talent from the way you think\nSign up, and when a project fits you we will call',
    talentGo: 'Register your talent',
  },
  founder: {
    k: 'A note from the founder',
    paragraphs: [
      'I am Khalid. Since 2007 I have been under the General Directorate for Gifted Education in Madinah',
      'A psychologist, an entrepreneur and a business developer',
      'I have worked in different roles and different sectors, and given more than 4,200 consulting hours to entrepreneurs and projects of many kinds. I also ran projects that did not succeed, and they were the most honest school I went through',
      'Innovation drives me, and I believe I can add real value to any business and any founder',
    ],
    punch: 'We all have problems. But the problem is where the solution begins',
    name: 'Khalid', role: 'Senior Manager, VIP Transportation', roleSub: 'AFC Asian Cup 2027 · Local Organising Committee',
  },
  start: {
    done: 'It was here from the beginning',
    title: ['Now it is your turn', 'tell us where you are'],
    lede: 'The same questions we begin with for every client\nTwo minutes, and we arrive already understanding your situation',
    steps: [
      { q: 'Who are you?', options: ['Business owner', 'Executive or department head', 'Investor', 'Founder at the start'] },
      { q: 'Where are you today?', options: ['Starting from an idea', 'Running, but income is flat', 'Growing, and the chaos grows with me', 'I have an opportunity to study', 'I know exactly what I need'] },
      { q: 'Where do you want to be?', hint: 'Pick all that matter', multi: true, options: ['More profit', 'More customers', 'Operations without chaos', 'Brand and standing', 'A new market', 'Partnership or investment', 'My time back'] },
      { q: 'What is the biggest thing holding you back?', hint: 'In your own words. One line is enough' },
      { q: 'How do we reach you?' },
    ],
    namePh: 'Name', companyPh: 'Company or business', phonePh: 'Mobile number', notePh: 'Write here',
    next: 'Next', back: 'Back', send: 'Send', skipStep: 'Skip',
    okT: 'Received',
    okB: 'We read your answers before we call\nTo shorten the road, book your session now',
    book: 'Book a 30 minute session', wa: 'Or message us on WhatsApp',
    waMsg: 'Hello, I filled in the questions on the KON site and would like to continue',
    need: 'We need your name and mobile number',
    step: (a, b) => `${a} of ${b}`,
  },
  foot: {
    legal: 'KON Unlimited Company',
    links: [
      { href: '/site.html#/work', label: 'Our work' },
      { href: '/site.html#/talent', label: 'Talent' },
      { href: '/site.html#/tools', label: 'Tools and calculators' },
    ],
    rights: 'All rights reserved',
  },
}

// Two spaces in the Arabic copy are a breath (where a comma would sit): shown as a wide space.
const breathe = <T,>(v: T): T => {
  if (typeof v === 'string') return v.replace(/ {2}/g, '\u2003') as T
  if (Array.isArray(v)) return v.map(breathe) as T
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, breathe(x)])) as T
  return v
}

export const copy: Record<Lang, Copy> = { ar: breathe(ar), en }
export const BOOKING_URL = 'https://calendly.com/k-fallatah8/30min'
export const WHATSAPP = '966562399592'
export const EMAIL = 'info@kon-unlimited.com'
