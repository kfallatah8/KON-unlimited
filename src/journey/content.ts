// Journey homepage copy (branch kon-journey). The page is written as the visitor's own questions,
// in the order they come up while reading: every chapter opens with the question and answers it.
// Arabic is plain formal-friendly (khalid 2026-12-22: no street dialect, a board chairman reads it too),
// short lines, no commas or full stops (line breaks and breaths carry the rhythm).
// Facts only: cases, team and systems come from the live site copy; brands from khalid's own briefs.

export type Lang = 'ar' | 'en'

export interface Door { id: string; n: string; line: string }
export interface Case { tag: string; name: string; was: string; saw: string; did: string; metric: string; metricLabel: string }
export interface Brand {
  id: string; x: string; tag: string; line: string; status: string
  gap?: string; why?: string; gives?: string[]
  links?: { href: string; label: string }[]
}

export interface Copy {
  meta: { title: string; switchTo: string; switchLabel: string; start: string; skip: string }
  ask: string
  hero: { kicker: string; title: string[]; sub: string; hint: string; cue: string; gem: string }
  who: { q: string; title: string[]; lede: string; rows: { k: string; b: string }[]; anchor: string; pillarsK: string; pillars: { k: string; b: string }[] }
  need: {
    q: string; title: string[]; lede: string
    paths: { k: string; t: string; b: string; get: string }[]
    docsK: string; docs: { k: string; b: string }[]
    forK: string; outcomes: string[]
  }
  begin: {
    q: string; title: string[]; lede: string; questions: string[]
    quote: string[]
    readsK: string; reads: { k: string; b: string }[]
    oursK: string; oursB: string; ours: { k: string; b: string }[]
    stepsK: string; steps: { k: string; b: string }[]
  }
  craft: {
    q: string; title: string[]; lede: string
    threads: { k: string; b: string }[]; cols: string[]; anchor: string; hint: string
  }
  doors: { q: string; title: string[]; lede: string; open: string; prev: string; next: string; tail: string; tailGo: string; items: Door[] }
  own: {
    q: string; title: string[]; lede: string; with: string
    venturesK: string; ventures: Brand[]
    systemsK: string; systemsB: string; systems: Brand[]
    gapK: string; whyK: string; givesK: string; more: string; close: string
  }
  cases: { q: string; title: string[]; lede: string; wasK: string; sawK: string; didK: string; items: Case[]; all: string; yours: string; yoursGo: string }
  price: {
    q: string; title: string[]; lede: string
    steps: { k: string; b: string }[]
    rows: { k: string; b: string }[]
    anchor: string
  }
  trust: { q: string; title: string[]; lede: string; rows: { k: string; b: string }[] }
  team: {
    q: string; title: string[]; lede: string; members: { name: string; role: string; b: string }[]
    behind: string; talentK: string; talentT: string; talentB: string; talentGo: string
  }
  partner: {
    q: string; title: string[]; lede: string
    whoK: string; who: { k: string; b: string }[]
    rule: string
    formK: string; typeK: string; types: string[]; addPh: string; send: string; need: string
    okT: string; okB: string
    learnK: string; learnT: string; learnB: string; learnGo: string
  }
  founder: { k: string; paragraphs: string[]; punch: string; name: string; role: string; roleSub: string }
  start: {
    done: string; title: string[]; lede: string
    steps: { q: string; hint?: string; options?: string[]; multi?: boolean; text?: boolean }[]
    namePh: string; companyPh: string; phonePh: string; notePh: string
    next: string; back: string; send: string; skipStep: string
    okT: string; okB: string; book: string; wa: string; waMsg: string
    need: string; step: (a: number, b: number) => string
  }
  foot: { legal: string; links: { href: string; label: string }[]; rights: string }
}

const SLOGAN = 'Any challenge...Any way...Anywhere…We\'ll be there'
export const slogan = SLOGAN

const ATLAS = 'https://kon-atlas.vercel.app'
const VIEWER = 'https://kon-3d.vercel.app'

const ar: Copy = {
  meta: { title: 'كُن KON Unlimited · لا تكبر شركة أكبر من أهلها', switchTo: 'EN', switchLabel: 'Switch to English', start: 'ابدأ', skip: 'تخطَّ إلى المحتوى' },
  ask: 'قد تسأل',
  hero: {
    kicker: 'مو كل قيمة تبان من أول نظرة',
    title: ['لا تكبر شركة', 'أكبر من أهلها'],
    sub: 'كُن شركة تطوير أعمال تبدأ من الإنسان\nصاحب القرار وفريقه وعميله\nثم تبني معه ما يكبر به عمله',
    hint: 'القيمة هنا منذ الآن  تابع وستظهر',
    cue: 'الرحلة تبدأ بسؤال',
    gem: 'حجر فحم يتحول إلى ألماس كلما تقدمت في الصفحة',
  },
  who: {
    q: 'من أنتم؟',
    title: ['نرى عملك بعين ثانية', 'ونبني معك ما ينقصه'],
    lede: 'تطوير الأعمال عبارة كبيرة ومعناها بسيط\nنجد أين يستطيع عملك أن يكبر  ونمشي معك حتى يكبر فعلا',
    rows: [
      { k: 'نقرأ', b: 'أين أنت اليوم وأين تريد أن تصل\nأرقامك وفريقك وعميلك' },
      { k: 'نجد', b: 'الفجوة التي تأخذ منك بصمت\nوالفرصة التي أمامك ولم يقف عندها أحد' },
      { k: 'نبني ونشغّل', b: 'الخطة والنظام والشراكة\nوننفذ معك  لا نسلّمك ملفا ونمضي' },
    ],
    anchor: 'لديك محاسب للأرقام\nومحام للعقود\nونحن للنمو',
    pillarsK: 'ثلاثة في بيت واحد',
    pillars: [
      { k: 'مشورة', b: 'رأي مستقل يسبق القرار  نقول لك ما نراه لا ما تحب سماعه' },
      { k: 'بحث وتطوير', b: 'ندرس السوق وسلوك الناس  ونجرب الحل على أنفسنا قبل أن نقترحه عليك' },
      { k: 'تنفيذ', b: 'نبني ونشغّل معك  ونبقى حتى تظهر النتيجة' },
    ],
  },
  need: {
    q: 'وماذا تقدمون لي تحديدا؟',
    title: ['ما تحتاجه', 'لا أكثر ولا أقل'],
    lede: 'من يأتينا واحد من ثلاثة\nولكل واحد طريق واضح',
    paths: [
      {
        k: 'الطريق الأول', t: 'أعرف ما أحتاج',
        b: 'أخبرنا وننفذه\nخطة أو دراسة أو هوية أو نظام أو فريق',
        get: 'تبدأ مباشرة بما طلبت',
      },
      {
        k: 'الطريق الثاني', t: 'لا أعرف أين الخلل',
        b: 'وهذا طبيعي\nمن يقف داخل الصورة يصعب عليه أن يرى إطارها\nنشخّص أولا  ثم نفصّل لك حلا على مقاسك',
        get: 'تبدأ بدراسة حالة لوضعك  تريك أين يذهب دخلك وأين فرصتك',
      },
      {
        k: 'الطريق الثالث', t: 'أريد حلا جاهزا',
        b: 'أنظمة بنيناها لقطاعات بعينها\nتركّبها في عملك وتبدأ\nالنظام كاملا أو الجزء الذي تحتاجه فقط',
        get: 'تختار نظام قطاعك وتراه يعمل قبل أن تقرر',
      },
    ],
    docsK: 'ومما نعدّه لك',
    docs: [
      { k: 'دراسة حالة', b: 'أين عملك اليوم  وأين يمكن أن يكون' },
      { k: 'خطة نمو', b: 'من أين يأتي الدخل القادم وبأي ترتيب' },
      { k: 'استراتيجية دخول سوق', b: 'كيف تدخل مدينة أو شريحة جديدة بأقل مخاطرة' },
      { k: 'خطة استدامة', b: 'كيف يستمر العمل ويربح بعد سنوات  لا هذا العام فقط' },
      { k: 'ملف استثماري', b: 'عملك مكتوبا بلغة يفهمها المستثمر' },
      { k: 'دراسة أفضل استخدام', b: 'ما أنفع ما يفعل بأرض أو أصل تملكه' },
      { k: 'خطة تخارج', b: 'كيف تبيع حصتك أو تسلّم العمل بأعلى قيمة' },
      { k: 'صورة العلامة ومكانتها', b: 'كيف يراك عميلك  ولماذا يختارك أنت' },
    ],
    forK: 'وما يخرج به عملاؤنا',
    outcomes: [
      'ربح أعلى من الموارد نفسها',
      'مخاطرة محسوبة قبل القرار',
      'عمل يسير بنظام حتى في غيابك',
      'علامة لها صورة ومكانة',
      'شراكة تصنع قيمة من يومها الأول',
      'ذهن أهدأ ووقت يعود إليك',
    ],
  },
  begin: {
    q: 'ومن أين تبدأون؟',
    title: ['منك أنت', 'قبل عملك'],
    lede: 'قبل أي خطة نسألك خمسة أسئلة\nثم نقرأ معك ما تقوله أرقامك',
    questions: ['أين أنت اليوم؟', 'أين تريد أن تصل؟', 'ما الأرقام التي تتابعها؟', 'ما الذي يوقفك؟', 'ما طموحك لو لم تكن هناك حدود؟'],
    quote: ['وراء كل رقم في شركتك قرار', 'ووراء كل قرار إنسان'],
    readsK: 'ما نقرؤه معك',
    reads: [
      { k: 'مؤشرات الأداء KPIs', b: 'الأرقام التي تقيس بها عملك اليوم' },
      { k: 'الأهداف والنتائج OKRs', b: 'ما تريد بلوغه وكيف تعرف أنك بلغته' },
      { k: 'نموذج العمل', b: 'من أين يأتي دخلك وإلى أين يذهب' },
      { k: 'البيانات المالية', b: 'ما تختار مشاركته فقط' },
      { k: 'الفكرة وصاحبها', b: 'إن كنت في البداية  نبدأ منك ومن فكرتك' },
    ],
    oursK: 'ولنا مؤشراتنا الخاصة',
    oursB: 'خمسة أرقام نقرأ بها أي عمل في أسبوع  ولا تظهر في التقارير المعتادة',
    ours: [
      { k: 'المال القريب', b: 'دخل تستطيع تحصيله مما تملكه اليوم  قبل أي إنفاق جديد' },
      { k: 'فجوة الوضوح', b: 'الفرق بين ما يفهمه عميلك منك وما تقدمه له فعلا' },
      { k: 'كلفة الانتظار', b: 'ما يكلفك كل يوم يتأخر فيه القرار' },
      { k: 'الاستقلال عن المالك', b: 'كم يوما يسير العمل دون صاحبه' },
      { k: 'تركّز الدخل', b: 'كم من دخلك معلّق بعميل واحد أو قناة واحدة' },
    ],
    stepsK: 'ثم',
    steps: [
      { k: 'نشخّص', b: 'نقرأ الأرقام والناس والعميل  ونكتب لك ما رأيناه' },
      { k: 'نفهم', b: 'لماذا حدث ذلك  السلوك الذي وراء الرقم' },
      { k: 'نخطط', b: 'أولويات واضحة  ما يبدأ الآن وما ينتظر' },
      { k: 'ننفذ', b: 'نبني وندرّب ونشغّل معك' },
      { k: 'نقيس', b: 'رقم بداية مكتوب  ونتيجة تقاس عليه' },
    ],
  },
  craft: {
    q: 'تخدمون قطاعات كثيرة  فهل أنتم متخصصون؟',
    title: ['متخصصون', 'لكن تخصصنا ليس قطاعا'],
    lede: 'المطعم والمصنع والعيادة تختلف في المنتج\nوتتشابه في كل ما عداه\nوتخصصنا هو هذا المتشابه  ما يتكرر في كل قطاع\nومعنا في كل قطاع من عاش فيه',
    threads: [
      { k: 'سلوك الإنسان', b: 'لماذا يشتري العميل ولماذا يغادر  ولماذا يعطي الموظف أو ينطفئ' },
      { k: 'تطوير الأعمال', b: 'أسواق جديدة ومصادر دخل وصفقات تبنى على أساس صحيح' },
      { k: 'التشغيل والأتمتة', b: 'عمل يسير بنظام  لا باجتهاد شخص واحد' },
      { k: 'قراءة الفجوات', b: 'أين يتسرب الربح والوقت دون أن ينتبه أحد' },
      { k: 'الفرص والشراكات', b: 'من إذا عملت معه كبرتما معا' },
    ],
    cols: ['عقار', 'مطاعم', 'عيادات', 'مصانع', 'تجزئة', 'محاماة', 'ضيافة', 'استثمار', 'جمعيات'],
    anchor: 'المحاسب يخدم المطعم والمصنع\nولا يقول له أحد إنه غير متخصص\nلأن تخصصه الأرقام\nوتخصصنا النمو والإنسان الذي وراءه',
    hint: 'اضغط أي خيط',
  },
  doors: {
    q: 'وقطاعي أنا؟',
    title: ['لكل قطاع بابه'],
    lede: 'أدر القرص وقف عند قطاعك',
    open: 'افتح الباب', prev: 'السابق', next: 'التالي',
    tail: 'لم تجد قطاعك؟ الأبواب أكثر مما يكتب',
    tailGo: 'أخبرنا عن عملك',
    items: [
      { id: 'realestate', n: 'العقار والتطوير', line: 'جدوى وأفضل استخدام وأفضل نموذج عمل' },
      { id: 'auctions', n: 'المزادات العقارية', line: 'أصل مقروء ومزايدون مؤهلون مع شريك مرخص' },
      { id: 'investors', n: 'المستثمرون', line: 'فرص مدروسة قبل أن تعرض على الجميع' },
      { id: 'companies', n: 'الشركات', line: 'تشغيل أكفأ وربح أعلى بالموارد نفسها' },
      { id: 'people', n: 'تجربة الموظف', line: 'فريق مرتاح يصنع عميلا يعود' },
      { id: 'founders', n: 'روّاد الأعمال', line: 'من الفكرة إلى أول عميل يدفع' },
      { id: 'restaurants', n: 'المطاعم والكافيهات', line: 'إعلانات بالقطعة وقائمة ثلاثية الأبعاد وأرقام التوصيل' },
      { id: 'clinics', n: 'العيادات ومراكز التجميل', line: 'خطط علاج تكتمل وكرسي لا يبرد' },
      { id: 'salons', n: 'الصالونات والأندية', line: 'للسيدات  موقعك وحجوزاتك وعميلات يعدن' },
      { id: 'nurseries', n: 'الحضانات ورعاية الأطفال', line: 'مقاعد ممتلئة وأم مطمئنة طوال اليوم' },
      { id: 'charities', n: 'الجمعيات الخيرية', line: 'كل ريال يصل وكل متبرع يعود' },
      { id: 'factories', n: 'المصانع', line: 'إنتاج أكثر من الآلات نفسها' },
      { id: 'retail', n: 'الجملة والتجزئة', line: 'بضاعة تتحرك وعملاء يعودون' },
      { id: 'perfume', n: 'شركات العطور', line: 'عطرك في اليد الصحيحة والأثر بالأرقام' },
      { id: 'jewellery', n: 'الذهب والمجوهرات', line: 'تجرّبها على نفسها قبل أن تشتريها' },
      { id: 'agencies', n: 'وكالات التسويق', line: 'قسم تقني باسمك وعملاء يجددون' },
      { id: 'events', n: 'المعارض والفعاليات', line: 'قاعة دائمة ومواسم حية ولقاءات مؤهلة' },
      { id: 'law', n: 'مكاتب المحاماة', line: 'وقتك للقضايا  لا للمكالمات' },
    ],
  },
  own: {
    q: 'وهل تبنون لأنفسكم ما تنصحون به غيركم؟',
    title: ['ما ننصح به', 'بنيناه أولا'],
    lede: 'هذا مختبرنا  نبحث ونجرب على أنفسنا قبل أن ننصح أحدا\nوبعض ما نؤمن به لم ننتظر عميلا ليطلبه\nبنيناه علامات ومنصات وأنظمة  لكل واحدة اسمها وشخصيتها',
    with: 'كُن',
    venturesK: 'منصاتنا ومشاريعنا',
    ventures: [
      {
        id: 'taqassi', x: 'تقصّي', tag: 'العقار', status: 'شراكة · قيد التطوير',
        line: 'منصة تختصر على الباحث طريقه إلى المكان الصحيح',
        gap: 'من يبحث عن عقار يجمع معلوماته من عشرة أماكن  ثم يقرر وهو غير متأكد',
        why: 'لأن قرارا بهذا الحجم يستحق أن يرى صاحبه المكان ويفهمه قبل أن يزوره',
        gives: ['خريطة تفاعلية للمخطط وقطعه', 'مخطط الشقة مجسما تتجول فيه', 'معلومات المكان في صفحة واحدة'],
        links: [{ href: ATLAS, label: 'شاهد الخريطة التفاعلية' }, { href: VIEWER, label: 'شاهد المخطط المجسم' }],
      },
      {
        id: 'aura', x: 'أورا', tag: 'العطور', status: 'علامة من كُن · قيد التأسيس',
        line: 'لكل إنسان هالة ولكل عطر هالة  ونحن نجمع بينهما',
        gap: 'دور العطور تنفق كثيرا لتصل  والعطر لا يفهم من صورة',
        why: 'لأننا نرى أنه لا يوجد عطر سيئ  يوجد عطر لم يصل بعد إلى صاحبه ومكانه',
        gives: ['عينات مرقمة تجرَّب قبل أن يعرف اسمها', 'تقييم ثم كشف  والأثر يصل الدار بالأرقام', 'هالة لكل مكان  بيت ومتجر ومجلس'],
      },
      {
        id: 'wasifa', x: 'وصيفة', tag: 'الأعراس', status: 'علامة من كُن · قيد التأسيس',
        line: 'ليلة العمر بضيافة تليق بها  من الدعوة إلى آخر ضيف',
        gap: 'أهل العرس يقضون ليلتهم في التنظيم بدل أن يعيشوها',
        why: 'لأن أجمل ليلة في العمر لا يصح أن يديرها أصحابها',
        gives: ['دعوة رقمية وبطاقة دخول تبقى ذكرى', 'وصيفات ضيافة لكل طاولة عائلة', 'تنسيق المقاعد والوصول من أوله إلى آخره'],
      },
      {
        id: 'jewel', x: 'المجوهرات', tag: 'الذهب والمجوهرات', status: 'منصة من كُن · قيد البناء',
        line: 'منصة تسأل لمن الهدية وما المناسبة  ثم تريك القطعة التي تليق',
        gap: 'من يشتري قطعة ذهب يدور بين المحلات ولا يسأله أحد لمن هي',
        why: 'لأن المجوهرات تشترى لإنسان ومناسبة  والبحث يجب أن يبدأ منهما',
        gives: ['بحث يبدأ من المناسبة وصاحب الهدية', 'تجربة القطعة قبل شرائها', 'دور المجوهرات تعرض ونحن نوصل المشتري'],
      },
    ],
    systemsK: 'أنظمة جاهزة تركّبها في عملك',
    systemsB: 'النظام كاملا أو الجزء الذي تحتاجه',
    systems: [
      { id: 'diwan', x: 'ديوان', tag: 'مكاتب المحاماة', status: 'نسخة عاملة', line: 'المكتب من أول حجز إلى آخر فاتورة  وكل قضية في ملف واحد', links: [{ href: 'https://kon-brands.vercel.app/diwan', label: 'افتح' }] },
      { id: 'zeena', x: 'زينة', tag: 'الصالونات والأندية النسائية', status: 'نسخة عاملة', line: 'موقع باسم الصالون وحجز ودفع وبطاقة ولاء في الجوال', links: [{ href: 'https://kon-brands.vercel.app/zeena', label: 'افتح' }] },
      { id: 'athar', x: 'أثر', tag: 'الجمعيات الخيرية', status: 'نسخة عاملة', line: 'المتبرع والمستفيد والمانح والمتطوع في نظام واحد', links: [{ href: 'https://kon-brands.vercel.app/athar', label: 'افتح' }] },
      { id: 'marsam', x: 'مرسم', tag: 'وكالات التسويق', status: 'نسخة عاملة', line: 'إدارة الوكالة كلها  وفي قلبها استوديو إعلانات', links: [{ href: '/site.html#/agencies', label: 'افتح' }] },
      { id: 'mahfaza', x: 'محفظة', tag: 'المستثمرون', status: 'نسخة عاملة', line: 'استثماراتك في صورة واحدة  والمخاطرة تقاس قبل القرار', links: [{ href: 'https://kon-brands.vercel.app/mahfaza', label: 'افتح' }] },
      { id: 'miemar', x: 'معمار', tag: 'المكاتب الهندسية', status: 'نسخة عاملة', line: 'نظام المكتب وموقع لعملائه بحاسباته وبوابته', links: [{ href: 'https://kon-brands.vercel.app/miemar', label: 'افتح' }] },
      { id: 'rental', x: 'زمام', tag: 'مكاتب تأجير السيارات', status: 'نسخة عاملة', line: 'العقود والمخالفات والأسطول  وحجز العميل من موقعك', links: [{ href: 'https://kon-brands.vercel.app/zimam', label: 'افتح' }] },
      { id: 'hasana', x: 'حصانة', tag: 'حماية المستثمر', status: 'يعمل الآن', line: 'سبع حصانات تمر بها كل فرصة قبل أن تعرض عليك', links: [{ href: 'https://kon-brands.vercel.app/hasana', label: 'افتح' }] },
      { id: 'atlas', x: 'أطلس', tag: 'المخططات والأراضي', status: 'يعمل الآن', line: 'خريطة ثلاثية الأبعاد للمخطط وقطعه', links: [{ href: ATLAS, label: 'افتح' }] },
      { id: 'mujassim', x: 'مجسّم', tag: 'المخططات السكنية', status: 'يعمل الآن', line: 'مخطط الشقة يصير مجسما تتجول فيه', links: [{ href: VIEWER, label: 'افتح' }] },
      { id: 'sign', x: 'توقيع', tag: 'لأي نظام', status: 'يعمل الآن', line: 'توقيع إلكتروني يركّب في أي نظام وأي عقد', links: [{ href: 'https://kon-brands.vercel.app/tawqee', label: 'افتح' }] },
    ],
    gapK: 'الفجوة', whyK: 'لماذا بنيناها', givesK: 'ما تقدمه', more: 'التفاصيل', close: 'إغلاق',
  },
  cases: {
    q: 'أرني شيئا حدث فعلا',
    title: ['ثلاث قصص', 'كل واحدة من عالم'],
    lede: 'اتصالات وترفيه وعصير\nثلاثة قطاعات لا يجمعها شيء  إلا طريقة القراءة',
    wasK: 'ما كان', sawK: 'كيف رأيناه', didK: 'ما صار',
    items: [
      {
        tag: 'الاتصالات · دخول سوق', name: 'Telkomsel في السعودية',
        was: 'شركة اتصالات إندونيسية تريد دخول السوق السعودي',
        saw: 'دخول سوق جديد يبدأ من الطريق إلى العميل قبل المنتج  فبنينا استراتيجية الدخول ونفذناها معهم خطوة خطوة',
        did: 'تطوير أعمال من أول لقاء إلى أول إيراد',
        metric: '14M', metricLabel: 'ريال إيرادات تحققت',
      },
      {
        tag: 'الترفيه والضيافة · تشغيل', name: 'Games Club',
        was: 'مكان ترفيه وضيافة يعمل  ودخله أقل مما يستطيع',
        saw: 'بدأنا من الداخل قبل أي شيء آخر  القائمة والفريق وتجربة الضيف',
        did: 'هندسة القائمة · تدريب الفريق · إجراءات تشغيل · شراكات جديدة',
        metric: '+161%', metricLabel: 'نمو الإيرادات في 30 يوما',
      },
      {
        tag: 'الأغذية والمشروبات · من الصفر', name: 'روسـيـلا',
        was: 'فكرة عصير  بلا منتج ولا اسم ولا عميل',
        saw: 'العلامة تبنى مع المنتج لا بعده  فسار الاسم والتشغيل والبيع معا',
        did: 'علامة كاملة من مجرد فكرة حتى صارت تبيع كل يوم',
        metric: '4K', metricLabel: 'ريال إيراد يومي',
      },
    ],
    all: 'كل أعمالنا',
    yours: 'ونكتب لشركتك دراسة حالتها  أين هي اليوم وأين يمكن أن تكون',
    yoursGo: 'اطلب دراسة حالتك',
  },
  price: {
    q: 'وكم يكلفني هذا؟',
    title: ['لا نضع رقما', 'أنت من يحدده'],
    lede: 'القيمة تختلف من شركة إلى أخرى\nوأنت أعرف الناس بما أضافه العمل إليك\nلذلك نسلّمك العمل أولا  ثم تقدّر أنت قيمته',
    steps: [
      { k: 'نلتقي ونفهم', b: 'تجيب عن الأسئلة ونجلس معك  ونقرأ وضعك وأرقامك وما تريد بلوغه' },
      { k: 'نسلّمك العمل', b: 'دراسة الحالة أو الخطة أو الاستراتيجية  مكتوبة وكاملة' },
      { k: 'تقرؤه مع فريقك', b: 'خذ وقتك  ناقشه مع شركائك وانظر ما فتحه أمامك' },
      { k: 'تحدد قيمته', b: 'نرسل لك رابطا  تكتب فيه الرقم الذي تراه وتدفع' },
    ],
    rows: [
      { k: 'ولماذا لا تضعون سعرا؟', b: 'لأن الرقم الواحد يظلم أحد الطرفين  ولأننا لا نريد أن يبدأ عملنا معك بمفاوضة' },
      { k: 'هل هو مجاني إذن؟', b: 'لا  لكل قيمة مقابل  والفرق أنك أنت من يقدّره بعد أن تراه' },
      { k: 'والتنفيذ معكم؟', b: 'كذلك  أنت من يحدد المبلغ أو النسبة  ونكتبه في الاتفاق قبل أن نبدأ' },
      { k: 'وهل تعملون مع كل شركة؟', b: 'لا  نعمل مع من لديه إمكانيات حقيقية واستعداد للتغيير  ونقول ذلك بوضوح من أول لقاء' },
      { k: 'وما يدفع لطرف آخر؟', b: 'الاستضافة والإعلانات وما يشبهها تبقى بتكلفتها كما هي  وتراها مكتوبة قبل أن نبدأ' },
    ],
    anchor: 'نصنع القيمة من فكرة ومهارة\nومن إنسان وتوقيت وصلة\nوما يصنع هكذا لا يوضع في جدول أسعار',
  },
  trust: {
    q: 'كلام جميل  لكن ما الذي يضمن لي؟',
    title: ['من حقك أن تشك', 'وهذه إجاباتنا'],
    lede: 'من يعرف قيمة عمله لا يطلب منك أن تصدقه  يدعك تتأكد',
    rows: [
      { k: 'تبدأ دون أي التزام', b: 'لقاء أول نسمع فيه وضعك ونقول رأينا  والقرار لك' },
      { k: 'ترى العمل قبل أن تدفع', b: 'تقرأ ما سلّمناه مع فريقك  ثم تحدد أنت قيمته' },
      { k: 'النتيجة مكتوبة قبل التنفيذ', b: 'رقم البداية والنتيجة وطريقة القياس كلها في الاتفاق' },
      { k: 'لا نعد بما لا نملك', b: 'نقول لك ما نقدر عليه وما لا نقدر  وإن كان عملك لا يحتاجنا قلنا لك' },
      { k: 'لا نأخذ كل أحد', b: 'عدد محدود من الشركات كل ربع سنة  لتأخذ كل شركة حقها كاملا' },
      { k: 'شركة سعودية مسجلة', b: 'شركة كون أنليميتيد  سجل تجاري نشط' },
    ],
  },
  team: {
    q: 'ومن سيعمل معي؟',
    title: ['أناس عاشوا القطاعات', 'لا قرأوا عنها'],
    lede: 'لا نأتي لنعلّمك عملك\nنأتي لنرى معك ما يصعب أن يظهر وأنت داخله',
    members: [
      { name: 'فهد الشريف', role: 'العقار', b: 'أكثر من 20 سنة  دراسات أفضل استخدام والمبيعات والتسويق العقاري' },
      { name: 'موسى البرناوي', role: 'الضيافة والسياحة', b: 'تشغيل المنتجعات والفنادق والاستثمار الفندقي' },
      { name: 'عمار تكر', role: 'التشغيل', b: 'مدير عمليات  رفع الكفاءة والتطوير' },
      { name: 'يحيى ربيع', role: 'التجزئة', b: 'قطاع التجزئة ونماذج الأعمال' },
      { name: 'عبدالرحمن بيلدر', role: 'التقنية', b: 'الذكاء الاصطناعي والأتمتة والأنظمة الداخلية' },
      { name: 'بشار تكر', role: 'تجربة العميل', b: 'يرفع تجربة العميل إلى أعلى مستوياتها' },
      { name: 'سعيد عواتي', role: 'الإبداع', b: 'مخرج إبداعي سينمائي للإعلانات' },
      { name: 'البراء', role: 'صناعة القيمة', b: 'صناعة القيمة وبناء العلامة' },
    ],
    behind: 'هؤلاء مدراء الخبرة\nووراءهم مدراء مشاريع وشبكة مواهب نختار منها لكل مشروع من يشبهه',
    talentK: 'حاضنة مواهب كُن',
    talentT: 'تعرف أنك قادر على أكثر  ولم يسألك أحد؟',
    talentB: 'نكتشف موهبتك من طريقة تفكيرك\nسجّل  وإذا جاء مشروع يشبهك تواصلنا معك',
    talentGo: 'سجّل موهبتك',
  },
  partner: {
    q: 'وهل أستطيع أن أكون جزءا من هذا؟',
    title: ['نكمل بعضنا', 'ولا يكتمل أحد وحده'],
    lede: 'مجتمع كُن شركاء يضيف كل واحد منهم ما لا يملكه الآخر\nخبرة وتقنية ومال وعلاقات ومعرفة  تجتمع فتصنع قيمة لم تكن عند أحد منهم',
    whoK: 'من ينضم إلينا',
    who: [
      { k: 'خبراء القطاعات', b: 'من عاش قطاعا ويعرف ما لا يكتب عنه' },
      { k: 'شركات الخدمات والتقنية', b: 'من يملك حلا ينقصه الطريق إلى عميله' },
      { k: 'المستثمرون والصناديق', b: 'من يبحث عن فرص مدروسة قبل أن تعرض' },
      { k: 'العلامات والرعاة', b: 'من يريد أن يصل إلى مجتمع يثق به' },
      { k: 'صناع المعرفة والمحتوى', b: 'من لديه علم يستحق مجتمعا حوله' },
    ],
    rule: 'قاعدتنا واحدة\nلا شراكة إلا إذا خرج منها كل طرف بأكثر مما دخل',
    formK: 'قدّم طلب الشراكة',
    typeK: 'من أنت بينهم؟',
    types: ['خبير قطاع', 'شركة خدمات أو تقنية', 'مستثمر أو صندوق', 'علامة أو راع', 'صانع معرفة ومحتوى'],
    addPh: 'ماذا تضيف  وماذا تبحث عنه؟',
    send: 'أرسل الطلب', need: 'نحتاج اسمك ورقم جوالك',
    okT: 'وصل طلبك', okB: 'نقرؤه ثم نتواصل معك لنرى أين نكمل بعضنا',
    learnK: 'كُن × حلقة',
    learnT: 'مجتمع التعلم',
    learnB: 'مجتمعات ودروس يجتمع فيها صناع المعرفة والمتعلمون',
    learnGo: 'ادخل حلقة',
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
    done: 'كانت هنا منذ البداية',
    title: ['الآن دورك', 'أخبرنا أين أنت'],
    lede: 'الأسئلة نفسها التي نبدأ بها مع كل عميل\nدقيقتان  ونأتيك ونحن نفهم وضعك',
    steps: [
      { q: 'من أنت؟', options: ['صاحب شركة', 'مدير تنفيذي أو مدير قسم', 'مستثمر', 'رائد أعمال في البداية'] },
      { q: 'أين أنت اليوم؟', options: ['أبدأ من فكرة', 'أعمل والدخل ثابت في مكانه', 'أكبر والفوضى تكبر معي', 'لدي فرصة وأريد دراستها', 'أعرف ما أحتاج تحديدا'] },
      { q: 'أين تريد أن تصل؟', hint: 'اختر كل ما يهمك', multi: true, options: ['ربح أعلى', 'عملاء أكثر', 'تشغيل بلا فوضى', 'علامة ومكانة', 'سوق جديد', 'شراكة أو استثمار', 'وقت يعود إلي'] },
      { q: 'ما الأرقام التي تتابعها اليوم؟', hint: 'اختر ما ينطبق', multi: true, options: ['الإيراد', 'هامش الربح', 'العملاء الجدد', 'عودة العميل', 'تكلفة اكتساب العميل', 'أهداف ونتائج مكتوبة OKRs', 'لا أتابع أرقاما محددة بعد'] },
      { q: 'ما أكبر ما يوقفك؟', hint: 'بكلماتك أنت  سطر يكفي', text: true },
      { q: 'كيف نصل إليك؟' },
    ],
    namePh: 'الاسم', companyPh: 'الشركة أو النشاط', phonePh: 'رقم الجوال', notePh: 'اكتب هنا',
    next: 'التالي', back: 'رجوع', send: 'أرسل', skipStep: 'تخطي',
    okT: 'وصلت',
    okB: 'نقرأ إجاباتك قبل أن نتواصل معك\nوإن أردت اختصار الطريق فاحجز لقاءك الآن',
    book: 'احجز لقاء 30 دقيقة', wa: 'أو راسلنا على واتساب',
    waMsg: 'السلام عليكم  أجبت عن الأسئلة في موقع كُن وأود أن أكمل معكم',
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
    pillarsK: 'Three under one roof',
    pillars: [
      { k: 'Advisory', b: 'An independent view before the decision. We tell you what we see, not what is pleasant to hear' },
      { k: 'Research and development', b: 'We study the market and how people behave, and test a solution on ourselves before we propose it to you' },
      { k: 'Execution', b: 'We build and run it with you, and stay until the result shows' },
    ],
  },
  need: {
    q: 'And what exactly do you offer me?',
    title: ['What you need', 'no more, no less'],
    lede: 'Everyone who comes to us is one of three\nand each has a clear road',
    paths: [
      {
        k: 'The first road', t: 'I know what I need',
        b: 'Tell us and we deliver it\nA plan, a study, a brand, a system or a team',
        get: 'You start right away with what you asked for',
      },
      {
        k: 'The second road', t: 'I can’t tell where the problem is',
        b: 'That is normal\nIt is hard to see the frame from inside the picture\nWe diagnose first, then tailor a solution to you',
        get: 'You start with a case study of your own situation: where your income goes and where your opportunity is',
      },
      {
        k: 'The third road', t: 'I want something ready',
        b: 'Systems we built for specific sectors\nYou plug one into your business and start\nThe whole system, or only the part you need',
        get: 'You pick your sector’s system and see it working before you decide',
      },
    ],
    docsK: 'What we prepare for you',
    docs: [
      { k: 'Case study', b: 'Where your business stands today and where it could be' },
      { k: 'Growth plan', b: 'Where the next income comes from, and in what order' },
      { k: 'Market entry strategy', b: 'How to enter a new city or segment with the least risk' },
      { k: 'Sustainability plan', b: 'How the business keeps earning years from now, not only this year' },
      { k: 'Investment file', b: 'Your business written in the language an investor reads' },
      { k: 'Highest and best use study', b: 'The most valuable thing to do with a land or asset you own' },
      { k: 'Exit plan', b: 'How to sell your share or hand over at the highest value' },
      { k: 'Brand image and standing', b: 'How your client sees you, and why they choose you' },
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
    lede: 'Before any plan we ask you five questions\nthen we read with you what your numbers say',
    questions: ['Where are you today?', 'Where do you want to be?', 'Which numbers matter to you?', 'What is holding you back?', 'What would you aim for with no limits?'],
    quote: ['Behind every number in your company is a decision', 'and behind every decision is a human'],
    readsK: 'What we read with you',
    reads: [
      { k: 'KPIs', b: 'The numbers you measure your business by today' },
      { k: 'OKRs', b: 'What you want to reach, and how you will know you reached it' },
      { k: 'Business model', b: 'Where your income comes from and where it goes' },
      { k: 'Financial data', b: 'Only what you choose to share' },
      { k: 'The idea and its owner', b: 'If you are at the start, we begin with you and your idea' },
    ],
    oursK: 'And we have our own measures',
    oursB: 'Five numbers we read any business by in a week. They do not appear in the usual reports',
    ours: [
      { k: 'Near money', b: 'Income you can collect from what you already own, before any new spending' },
      { k: 'Clarity gap', b: 'The distance between what your customer understands and what you actually offer' },
      { k: 'Cost of waiting', b: 'What each day of a delayed decision costs you' },
      { k: 'Owner independence', b: 'How many days the business runs without its owner' },
      { k: 'Income concentration', b: 'How much of your income hangs on one client or one channel' },
    ],
    stepsK: 'Then',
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
    lede: 'A restaurant, a factory and a clinic differ in the product and are alike in everything else\nThat everything else is our specialty: what repeats in every sector\nAnd in every sector we have someone who lived it',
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
  own: {
    q: 'Do you build for yourselves what you advise others to build?',
    title: ['What we advise', 'we built first'],
    lede: 'This is our lab: we research and test on ourselves before we advise anyone\nSome of what we believe in did not wait for a client to ask\nWe built it as brands, platforms and systems, each with its own name and character',
    with: 'KON',
    venturesK: 'Our platforms and ventures',
    ventures: [
      {
        id: 'taqassi', x: 'Taqassi', tag: 'Real estate', status: 'Partnership · in development',
        line: 'A platform that shortens the search for the right place',
        gap: 'Someone looking for property gathers facts from ten places, then decides without being sure',
        why: 'A decision this large deserves to see and understand the place before visiting it',
        gives: ['An interactive map of the plan and its plots', 'The apartment plan as a 3D model you walk through', 'Everything about the place on one page'],
        links: [{ href: ATLAS, label: 'See the interactive map' }, { href: VIEWER, label: 'See the 3D plan' }],
      },
      {
        id: 'aura', x: 'Aura', tag: 'Perfume', status: 'A KON brand · being founded',
        line: 'Every person has an aura and so does every scent. We bring them together',
        gap: 'Perfume houses spend heavily to be seen, and a scent cannot be understood from a picture',
        why: 'We believe there is no bad perfume. There is a perfume that has not yet reached its person and its place',
        gives: ['Numbered samples tried before the name is known', 'Rate, then reveal. The effect reaches the house in numbers', 'An aura for every place: a home, a store, a majlis'],
      },
      {
        id: 'wasifa', x: 'Waseefa', tag: 'Weddings', status: 'A KON brand · being founded',
        line: 'The night of a lifetime, hosted as it deserves, from the invitation to the last guest',
        gap: 'The family spends its own wedding night organising it instead of living it',
        why: 'The most beautiful night of a life should not be managed by the people it belongs to',
        gives: ['A digital invitation and an entry pass that stays as a keepsake', 'Hostesses for every family table', 'Seating and arrivals arranged from start to finish'],
      },
      {
        id: 'jewel', x: 'Jewellery', tag: 'Gold and jewellery', status: 'A KON platform · being built',
        line: 'A platform that asks who the gift is for and what the occasion is, then shows the piece that fits',
        gap: 'A buyer walks from shop to shop and nobody asks who the piece is for',
        why: 'Jewellery is bought for a person and an occasion, so the search should start there',
        gives: ['A search that starts from the occasion and the person', 'Trying the piece on before buying', 'Jewellery houses display, and we bring the buyer'],
      },
    ],
    systemsK: 'Ready systems you plug into your business',
    systemsB: 'The whole system, or only the part you need',
    systems: [
      { id: 'diwan', x: 'Diwan', tag: 'Law firms', status: 'Working version', line: 'The office from the first booking to the last invoice, every case in one file', links: [{ href: 'https://kon-brands.vercel.app/diwan', label: 'Open' }] },
      { id: 'zeena', x: 'Zeena', tag: 'Women’s salons and clubs', status: 'Working version', line: 'A site under the salon’s name, booking, payment and a loyalty card in the phone', links: [{ href: 'https://kon-brands.vercel.app/zeena', label: 'Open' }] },
      { id: 'athar', x: 'Athar', tag: 'Charities', status: 'Working version', line: 'Donor, beneficiary, grant maker and volunteer in one system', links: [{ href: 'https://kon-brands.vercel.app/athar', label: 'Open' }] },
      { id: 'marsam', x: 'Marsam', tag: 'Marketing agencies', status: 'Working version', line: 'The whole agency, with an ad studio at its heart', links: [{ href: '/site.html#/agencies', label: 'Open' }] },
      { id: 'mahfaza', x: 'Mahfaza', tag: 'Investors', status: 'Working version', line: 'Your investments in one picture, risk measured before the decision', links: [{ href: 'https://kon-brands.vercel.app/mahfaza', label: 'Open' }] },
      { id: 'miemar', x: 'Miemar', tag: 'Engineering offices', status: 'Working version', line: 'The office system, and a client site with its calculators and portal', links: [{ href: 'https://kon-brands.vercel.app/miemar', label: 'Open' }] },
      { id: 'rental', x: 'Zimam', tag: 'Car rental offices', status: 'Working version', line: 'Contracts, fines and fleet, with client booking from your own site', links: [{ href: 'https://kon-brands.vercel.app/zimam', label: 'Open' }] },
      { id: 'hasana', x: 'Hasana', tag: 'Investor protection', status: 'Live', line: 'Seven immunities every opportunity passes before it reaches you', links: [{ href: 'https://kon-brands.vercel.app/hasana', label: 'Open' }] },
      { id: 'atlas', x: 'Atlas', tag: 'Plans and land', status: 'Live', line: 'A 3D map of the plan and its plots', links: [{ href: ATLAS, label: 'Open' }] },
      { id: 'mujassim', x: 'Mujassim', tag: 'Residential plans', status: 'Live', line: 'The apartment plan becomes a model you walk through', links: [{ href: VIEWER, label: 'Open' }] },
      { id: 'sign', x: 'Tawqee', tag: 'For any system', status: 'Live', line: 'E-signature that plugs into any system and any contract', links: [{ href: 'https://kon-brands.vercel.app/tawqee', label: 'Open' }] },
    ],
    gapK: 'The gap', whyK: 'Why we built it', givesK: 'What it gives', more: 'Details', close: 'Close',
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
    yours: 'We write your company its own case study: where it is today and where it could be',
    yoursGo: 'Request your case study',
  },
  price: {
    q: 'And what will this cost me?',
    title: ['We do not set a number', 'you do'],
    lede: 'Value differs from one company to another\nand nobody knows better than you what the work added\nSo we deliver the work first, then you decide what it is worth',
    steps: [
      { k: 'We meet and understand', b: 'You answer the questions and we sit with you. We read your situation, your numbers and what you want to reach' },
      { k: 'We deliver the work', b: 'The case study, the plan or the strategy, written and complete' },
      { k: 'You read it with your team', b: 'Take your time. Discuss it with your partners and see what it opened up' },
      { k: 'You set its value', b: 'We send you a link. You write the number you see fit, and pay' },
    ],
    rows: [
      { k: 'Why no price?', b: 'Because one number is unfair to one of us, and we would rather not begin with a negotiation' },
      { k: 'So is it free?', b: 'No. Every value has a return. The difference is that you set it, after you have seen the work' },
      { k: 'And execution?', b: 'The same. You set the amount or the percentage, and we write it into the agreement before we start' },
      { k: 'Do you work with every company?', b: 'No. We work with those who have real potential and are ready to change, and we say so plainly at the first meeting' },
      { k: 'And what is paid to others?', b: 'Hosting, advertising and the like stay at their own cost, and you see them in writing before we start' },
    ],
    anchor: 'We make value from an idea and a skill\nfrom a person, a moment and a connection\nWhat is made this way does not fit a price list',
  },
  trust: {
    q: 'Sounds good. But what guarantees it?',
    title: ['You are right to doubt', 'here are our answers'],
    lede: 'Someone who knows the worth of their work does not ask you to believe. They let you check',
    rows: [
      { k: 'You start with no commitment', b: 'A first meeting where we hear your situation and give our view. The decision is yours' },
      { k: 'You see the work before you pay', b: 'You read what we delivered with your team, then you set its value' },
      { k: 'The result is written before execution', b: 'The starting number, the result and how it is measured are all in the agreement' },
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
  partner: {
    q: 'Can I be part of this?',
    title: ['We complete each other', 'nobody is complete alone'],
    lede: 'The KON community is partners who each add what the other lacks\nExpertise, technology, capital, relationships and knowledge, brought together into value none of them held alone',
    whoK: 'Who joins us',
    who: [
      { k: 'Sector experts', b: 'Those who lived a sector and know what is never written about it' },
      { k: 'Service and technology companies', b: 'Those with a solution that lacks the road to its customer' },
      { k: 'Investors and funds', b: 'Those looking for studied opportunities before they are offered' },
      { k: 'Brands and sponsors', b: 'Those who want to reach a community that trusts them' },
      { k: 'Knowledge and content creators', b: 'Those whose knowledge deserves a community around it' },
    ],
    rule: 'We have one rule\nNo partnership unless every side leaves with more than it brought',
    formK: 'Apply for partnership',
    typeK: 'Which one are you?',
    types: ['Sector expert', 'Service or technology company', 'Investor or fund', 'Brand or sponsor', 'Knowledge and content creator'],
    addPh: 'What do you add, and what are you looking for?',
    send: 'Send application', need: 'We need your name and mobile number',
    okT: 'Application received', okB: 'We read it, then reach out to see where we complete each other',
    learnK: 'KON × Halqa',
    learnT: 'The learning community',
    learnB: 'Communities and lessons where knowledge creators and learners meet',
    learnGo: 'Enter Halqa',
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
      { q: 'Which numbers do you track today?', hint: 'Pick what applies', multi: true, options: ['Revenue', 'Profit margin', 'New customers', 'Returning customers', 'Customer acquisition cost', 'Written OKRs', 'No specific numbers yet'] },
      { q: 'What is the biggest thing holding you back?', hint: 'In your own words. One line is enough', text: true },
      { q: 'How do we reach you?' },
    ],
    namePh: 'Name', companyPh: 'Company or business', phonePh: 'Mobile number', notePh: 'Write here',
    next: 'Next', back: 'Back', send: 'Send', skipStep: 'Skip',
    okT: 'Received',
    okB: 'We read your answers before we call\nTo shorten the road, book your session now',
    book: 'Book a 30 minute meeting', wa: 'Or message us on WhatsApp',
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

// Two spaces in the Arabic copy are a breath (where a comma would sit): shown as an en space.
const breathe = <T,>(v: T): T => {
  if (typeof v === 'string') return v.replace(/ {2}/g, '\u2002') as T
  if (Array.isArray(v)) return v.map(breathe) as T
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, breathe(x)])) as T
  return v
}

export const copy: Record<Lang, Copy> = { ar: breathe(ar), en }
export const BOOKING_URL = 'https://calendly.com/k-fallatah8/30min'
export const WHATSAPP = '966562399592'
export const HALQA = 'https://kon-halqa.vercel.app'
export const EMAIL = 'info@kon-unlimited.com'
