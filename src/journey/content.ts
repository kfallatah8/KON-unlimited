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
    docsK: string; docs: string[]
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
    q: string; title: string[]; lede: string; members: { name: string; role: string; b: string; photo?: string }[]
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
  meta: { title: 'كُن KON Unlimited · لا تكبر شركة أكبر من أهلها', switchTo: 'EN', switchLabel: 'Switch to English', start: 'ابدأ', skip: 'تخط إلى المحتوى' },
  ask: 'قد تسأل',
  hero: {
    kicker: 'ليست كل قيمة تظهر من أول نظرة',
    title: ['لا تكبر شركة', 'أكبر من أهلها'],
    sub: 'تطوير أعمال يبدأ من الإنسان',
    hint: 'القيمة هنا منذ الآن  تابع وستظهر',
    cue: 'الرحلة تبدأ بسؤال',
    gem: 'حجر فحم يتحول إلى ألماس كلما تقدمت في الصفحة',
  },
  who: {
    q: 'من نحن',
    title: ['نرى عملك بعين ثانية', 'ونبني معك ما ينقصه'],
    lede: 'نجد أين يستطيع عملك أن يكبر\nونمشي معك حتى يكبر فعلا',
    rows: [
      { k: 'نقرأ', b: 'أين أنت اليوم وأين تريد أن تصل\nأرقامك وفريقك وعميلك' },
      { k: 'نجد', b: 'الفجوة التي تأخذ منك بصمت\nوالفرصة التي أمامك ولم يقف عندها أحد' },
      { k: 'نبني ونشغل', b: 'الخطة والنظام والشراكة\nوننفذ معك  لا نسلمك ملفا ونمضي' },
    ],
    anchor: 'لديك محاسب للأرقام\nومحام للعقود\nونحن للنمو',
    pillarsK: 'ثلاثة في بيت واحد',
    pillars: [
      { k: 'مشورة', b: 'رأي مستقل يسبق القرار' },
      { k: 'بحث وتطوير', b: 'حلول نجربها على أنفسنا أولا' },
      { k: 'تنفيذ', b: 'نبني ونشغل معك حتى النتيجة' },
    ],
  },
  need: {
    q: 'طريقك',
    title: ['ما تحتاجه', 'لا أكثر ولا أقل'],
    lede: 'ثلاثة طرق  وأنت من يختار',
    paths: [
      {
        k: 'الطريق الأول', t: 'أعرف ما أحتاج',
        b: 'أخبرنا وننفذه\nخطة أو دراسة أو هوية أو نظام أو فريق',
        get: 'تبدأ مباشرة بما طلبت',
      },
      {
        k: 'الطريق الثاني', t: 'لا أعرف أين الخلل',
        b: 'نشخص أولا\nثم نفصل لك حلا على مقاسك',
        get: 'تبدأ بدراسة حالة لوضعك',
      },
      {
        k: 'الطريق الثالث', t: 'أريد حلا جاهزا',
        b: 'أنظمة بنيناها لقطاعات بعينها\nكاملة أو الجزء الذي تحتاجه',
        get: 'تختار نظام قطاعك وتراه يعمل قبل أن تقرر',
      },
    ],
    docsK: 'مما نعده',
    docs: ['دراسة حالة', 'خطة نمو', 'دخول سوق جديد', 'خطة استدامة', 'ملف للمستثمر', 'أفضل استخدام لأصل تملكه', 'خطة تخارج', 'مكانة العلامة'],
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
    q: 'طريقتنا',
    title: ['منك أنت', 'قبل عملك'],
    lede: 'نقرأ أرقامك وفريقك وعميلك\nثم نبني',
    questions: ['أين أنت اليوم؟', 'أين تريد أن تصل؟', 'ما الأرقام التي تتابعها؟', 'ما الذي يوقفك؟', 'ما طموحك لو لم تكن هناك حدود؟'],
    quote: ['وراء كل رقم في شركتك قرار', 'ووراء كل قرار إنسان'],
    readsK: 'نقرأ معك',
    reads: [
      { k: 'مؤشرات الأداء KPIs', b: 'الأرقام التي تقيس بها عملك اليوم' },
      { k: 'الأهداف والنتائج OKRs', b: 'ما تريد بلوغه وكيف تعرف أنك بلغته' },
      { k: 'نموذج العمل', b: 'من أين يأتي دخلك وإلى أين يذهب' },
      { k: 'البيانات المالية', b: 'ما تختار مشاركته فقط' },
      { k: 'الفكرة وصاحبها', b: 'إن كنت في البداية  نبدأ منك ومن فكرتك' },
    ],
    oursK: 'ومؤشرات كُن',
    oursB: 'خمسة أرقام لا تظهر في التقارير المعتادة',
    ours: [
      { k: 'المال القريب', b: 'دخل تستطيع تحصيله مما تملكه اليوم  قبل أي إنفاق جديد' },
      { k: 'فجوة الوضوح', b: 'الفرق بين ما يفهمه عميلك منك وما تقدمه له فعلا' },
      { k: 'كلفة الانتظار', b: 'ما يكلفك كل يوم يتأخر فيه القرار' },
      { k: 'الاستقلال عن المالك', b: 'كم يوما يسير العمل دون صاحبه' },
      { k: 'تركز الدخل', b: 'كم من دخلك معلق بعميل واحد أو قناة واحدة' },
    ],
    stepsK: 'ثم',
    steps: [
      { k: 'نشخص', b: 'نقرأ الأرقام والناس والعميل  ونكتب لك ما رأيناه' },
      { k: 'نفهم', b: 'لماذا حدث ذلك  السلوك الذي وراء الرقم' },
      { k: 'نخطط', b: 'أولويات واضحة  ما يبدأ الآن وما ينتظر' },
      { k: 'ننفذ', b: 'نبني وندرب ونشغل معك' },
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
    q: 'قطاعك',
    title: ['لكل قطاع بابه'],
    lede: 'تخصصنا ما يتكرر في كل قطاع\nالنمو والإنسان الذي وراءه',
    open: 'افتح الباب', prev: 'السابق', next: 'التالي',
    tail: 'لم تجد قطاعك؟ الأبواب أكثر مما يكتب',
    tailGo: 'أخبرنا عن عملك',
    items: [
      { id: 'realestate', n: 'العقار والتطوير', line: 'جدوى وأفضل استخدام وأفضل نموذج عمل' },
      { id: 'auctions', n: 'المزادات العقارية', line: 'أصل مقروء ومزايدون مؤهلون مع شريك مرخص' },
      { id: 'investors', n: 'المستثمرون', line: 'فرص مدروسة قبل أن تعرض على الجميع' },
      { id: 'companies', n: 'الشركات', line: 'تشغيل أكفأ وربح أعلى بالموارد نفسها' },
      { id: 'people', n: 'تجربة الموظف', line: 'فريق مرتاح يصنع عميلا يعود' },
      { id: 'founders', n: 'رواد الأعمال', line: 'من الفكرة إلى أول عميل يدفع' },
      { id: 'restaurants', n: 'المطاعم والكافيهات', line: 'إعلانات بالقطعة وقائمة ثلاثية الأبعاد وأرقام التوصيل' },
      { id: 'clinics', n: 'العيادات ومراكز التجميل', line: 'خطط علاج تكتمل وكرسي لا يبرد' },
      { id: 'salons', n: 'الصالونات والأندية', line: 'للسيدات  موقعك وحجوزاتك وعميلات يعدن' },
      { id: 'nurseries', n: 'الحضانات ورعاية الأطفال', line: 'مقاعد ممتلئة وأم مطمئنة طوال اليوم' },
      { id: 'charities', n: 'الجمعيات الخيرية', line: 'كل ريال يصل وكل متبرع يعود' },
      { id: 'factories', n: 'المصانع', line: 'إنتاج أكثر من الآلات نفسها' },
      { id: 'retail', n: 'الجملة والتجزئة', line: 'بضاعة تتحرك وعملاء يعودون' },
      { id: 'perfume', n: 'شركات العطور', line: 'عطرك في اليد الصحيحة والأثر بالأرقام' },
      { id: 'jewellery', n: 'الذهب والمجوهرات', line: 'تجربها على نفسها قبل أن تشتريها' },
      { id: 'agencies', n: 'وكالات التسويق', line: 'قسم تقني باسمك وعملاء يجددون' },
      { id: 'events', n: 'المعارض والفعاليات', line: 'قاعة دائمة ومواسم حية ولقاءات مؤهلة' },
      { id: 'law', n: 'مكاتب المحاماة', line: 'وقتك للقضايا  لا للمكالمات' },
    ],
  },
  own: {
    q: 'ما بنيناه',
    title: ['ما ننصح به', 'بنيناه أولا'],
    lede: 'مختبرنا\nنجرب على أنفسنا قبل أن ننصح أحدا',
    with: 'كُن',
    venturesK: 'منصاتنا ومشاريعنا',
    ventures: [
      {
        id: 'taqassi', x: 'تقصي', tag: 'العقار', status: 'شراكة · قيد التطوير',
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
        gives: ['عينات مرقمة تجرب قبل أن يعرف اسمها', 'تقييم ثم كشف  والأثر يصل الدار بالأرقام', 'هالة لكل مكان  بيت ومتجر ومجلس'],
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
    systemsK: 'أنظمة جاهزة تركبها في عملك',
    systemsB: 'النظام كاملا أو الجزء الذي تحتاجه',
    systems: [
      { id: 'diwan', x: 'ديوان', tag: 'مكاتب المحاماة', gap: 'العميل يتصل ليسأل عن قضيته  والمحامي يقضي يومه في المكالمات والأوراق', why: 'لأن وقت المحامي يجب أن يذهب للقضايا لا للمتابعة', gives: ['موقع باسم المكتب يحجز ويدفع منه العميل', 'ملف واحد لكل قضية بجلساتها ومستنداتها', 'ملخص بعد كل جلسة يراجعه المحامي ويرسله'], status: 'نسخة عاملة', line: 'المكتب من أول حجز إلى آخر فاتورة  وكل قضية في ملف واحد', links: [{ href: 'https://kon-brands.vercel.app/diwan', label: 'افتحه وجربه' }] },
      { id: 'zeena', x: 'زينة', tag: 'الصالونات والأندية النسائية', gap: 'الحجوزات في الواتساب والإلغاء في آخر لحظة  والعميلة تأتي مرة ولا تعود', why: 'لأن العميلة تعود إلى المكان الذي يتذكرها لا إلى الأرخص', gives: ['موقع باسمك تحجز منه العميلة وتدفع عربونها', 'باقات واشتراكات وبطاقة ولاء في جوالها', 'أداء كل موظفة بالأرقام'], status: 'نسخة عاملة', line: 'موقع باسم الصالون وحجز ودفع وبطاقة ولاء في الجوال', links: [{ href: 'https://kon-brands.vercel.app/zeena', label: 'افتحه وجربه' }] },
      { id: 'athar', x: 'أثر', tag: 'الجمعيات الخيرية', gap: 'المتبرع يعطي مرة ولا يسمع شيئا  وتقارير المانحين تجمع من الأوراق', why: 'لأن الأثر الذي يراه المتبرع هو ما يعيده', gives: ['جمع تبرعات عبر قنواتكم المعتمدة', 'رسالة أثر تعيد المتبرع واستقطاع شهري', 'تقارير مانحين جاهزة دون سهر'], status: 'نسخة عاملة', line: 'المتبرع والمستفيد والمانح والمتطوع في نظام واحد', links: [{ href: 'https://kon-brands.vercel.app/athar', label: 'افتحه وجربه' }] },
      { id: 'marsam', x: 'مرسم', tag: 'وكالات التسويق', gap: 'العميل يرى إعجابات ويريد مبيعات  والوكالة تخسره بعد الشهر الثالث', why: 'لأن الوكالة التي تري عميلها البيعة تحتفظ به', gives: ['لوحة تربط الإعلان بالعميل المحتمل بالبيعة', 'استوديو إعلانات بالذكاء الاصطناعي بهوية العميل', 'ربحية كل عميل أمامك كل أسبوع'], status: 'نسخة عاملة', line: 'إدارة الوكالة كلها  وفي قلبها استوديو إعلانات', links: [{ href: '/site.html#/agencies', label: 'افتحه وجربه' }] },
      { id: 'mahfaza', x: 'محفظة', tag: 'المستثمرون', gap: 'الاستثمارات موزعة بين ملفات ومستشارين  والمخاطرة تظهر بعد القرار', why: 'لأن المستثمر يستحق صورة واحدة قبل أن يوقع', gives: ['كل استثماراتك في لوحة واحدة', 'قياس المخاطرة قبل الدخول في أي فرصة', 'سجل لما وعدت به كل فرصة وما حققته'], status: 'نسخة عاملة', line: 'استثماراتك في صورة واحدة  والمخاطرة تقاس قبل القرار', links: [{ href: 'https://kon-brands.vercel.app/mahfaza', label: 'افتحه وجربه' }] },
      { id: 'miemar', x: 'معمار', tag: 'المكاتب الهندسية', gap: 'المكتب الهندسي يدير مشاريعه في جداول متفرقة  والعميل لا يعرف أين وصل مشروعه', why: 'لأن العميل الذي يرى تقدم مشروعه لا يحتاج أن يتصل', gives: ['نظام للمكتب بمشاريعه ومراحلها وفواتيرها', 'موقع للعملاء بحاسبات تفيدهم قبل أن يتصلوا', 'بوابة يتابع منها العميل مشروعه'], status: 'نسخة عاملة', line: 'نظام المكتب وموقع لعملائه بحاسباته وبوابته', links: [{ href: 'https://kon-brands.vercel.app/miemar', label: 'افتحه وجربه' }] },
      { id: 'rental', x: 'زمام', tag: 'مكاتب تأجير السيارات', gap: 'العقود ورقية والمخالفات تصل متأخرة  والسيارة الواقفة لا يعرف أحد لماذا', why: 'لأن كل يوم تقف فيه السيارة خسارة لا تظهر في أي تقرير', gives: ['عقود إلكترونية موقعة من الجوال', 'متابعة الأسطول والمخالفات والصيانة', 'حجز العميل ودفعه من موقعك'], status: 'نسخة عاملة', line: 'العقود والمخالفات والأسطول  وحجز العميل من موقعك', links: [{ href: 'https://kon-brands.vercel.app/zimam', label: 'افتحه وجربه' }] },
      { id: 'hasana', x: 'حصانة', tag: 'حماية المستثمر', gap: 'الفرص تصل إلى المستثمر بأرقام جميلة  والمخاطر مكتوبة بخط صغير أو غير مكتوبة', why: 'لأن حماية المستثمر يجب أن تسبق العرض لا أن تأتي بعده', gives: ['سبعة اختبارات تمر بها كل فرصة', 'درجة واضحة لكل فرصة قبل عرضها', 'تقرير مكتوب بما يحميك وما يهددك'], status: 'يعمل الآن', line: 'سبع حصانات تمر بها كل فرصة قبل أن تعرض عليك', links: [{ href: 'https://kon-brands.vercel.app/hasana', label: 'افتحه وجربه' }] },
      { id: 'atlas', x: 'أطلس', tag: 'المخططات والأراضي', gap: 'المشتري يرى المخطط على ورق ولا يعرف موقع قطعته ولا ما حولها', why: 'لأن من يرى قطعته في مكانها يقرر أسرع وبثقة أكبر', gives: ['خريطة ثلاثية الأبعاد للمخطط وكل قطعة فيه', 'حالة كل قطعة متاحة أو محجوزة أو مباعة', 'رابط واحد يرسله فريق المبيعات للمشتري'], status: 'يعمل الآن', line: 'خريطة ثلاثية الأبعاد للمخطط وقطعه', links: [{ href: ATLAS, label: 'افتحه وجربه' }] },
      { id: 'mujassim', x: 'مجسم', tag: 'المخططات السكنية', gap: 'مخطط الشقة على الورق لا يبيع  والمشتري لا يتخيل المساحة', why: 'لأن من يتجول في بيته قبل أن يبنى يشتريه بثقة', gives: ['مخطط الشقة مجسما يتجول فيه المشتري من جواله', 'جولة جاهزة لفريق المبيعات', 'يعمل في الموقع وفي المعارض'], status: 'يعمل الآن', line: 'مخطط الشقة يصير مجسما تتجول فيه', links: [{ href: VIEWER, label: 'افتحه وجربه' }] },
      { id: 'sign', x: 'توقيع', tag: 'لأي نظام', gap: 'العقود تطبع وترسل وتنتظر  والصفقة تبرد في الطريق', why: 'لأن العقد الذي يوقع في دقيقة لا يضيع', gives: ['توقيع من الجوال برابط واحد', 'نسخة مختومة يمكن التحقق منها', 'يركب في أي نظام من أنظمتنا أو أنظمتك'], status: 'يعمل الآن', line: 'توقيع إلكتروني يركب في أي نظام وأي عقد', links: [{ href: 'https://kon-brands.vercel.app/tawqee', label: 'افتحه وجربه' }] },
    ],
    gapK: 'الفجوة', whyK: 'لماذا بنيناها', givesK: 'ما تقدمه', more: 'التفاصيل', close: 'إغلاق',
  },
  cases: {
    q: 'شواهد',
    title: ['ثلاث قصص', 'كل واحدة من عالم'],
    lede: 'اتصالات وترفيه وعصير',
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
    q: 'القيمة',
    title: ['لا نضع رقما', 'أنت من يحدده'],
    lede: 'نسلمك العمل أولا\nثم تقدر أنت قيمته',
    steps: [
      { k: 'نلتقي ونفهم', b: 'وضعك وأرقامك وما تريد بلوغه' },
      { k: 'نسلمك العمل', b: 'دراسة الحالة أو الخطة أو الاستراتيجية  مكتوبة وكاملة' },
      { k: 'تقرؤه مع فريقك', b: 'خذ وقتك' },
      { k: 'تحدد قيمته', b: 'تكتب الرقم الذي تراه' },
    ],
    rows: [
      { k: 'ولماذا لا تضعون سعرا؟', b: 'لأن الرقم الواحد يظلم أحد الطرفين  ولأننا لا نريد أن يبدأ عملنا معك بمفاوضة' },
      { k: 'هل هو مجاني إذن؟', b: 'لا  لكل قيمة مقابل  والفرق أنك أنت من يقدره بعد أن تراه' },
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
      { k: 'ترى العمل قبل أن تدفع', b: 'تقرأ ما سلمناه مع فريقك  ثم تحدد أنت قيمته' },
      { k: 'النتيجة مكتوبة قبل التنفيذ', b: 'رقم البداية والنتيجة وطريقة القياس كلها في الاتفاق' },
      { k: 'لا نعد بما لا نملك', b: 'نقول لك ما نقدر عليه وما لا نقدر  وإن كان عملك لا يحتاجنا قلنا لك' },
      { k: 'لا نأخذ كل أحد', b: 'عدد محدود من الشركات كل ربع سنة  لتأخذ كل شركة حقها كاملا' },
      { k: 'شركة سعودية مسجلة', b: 'شركة كون أنليميتيد  سجل تجاري نشط' },
    ],
  },
  team: {
    q: 'من معك',
    title: ['أناس عاشوا القطاعات', 'لا قرأوا عنها'],
    lede: 'نرى معك ما يصعب أن يظهر وأنت داخله',
    members: [
      { name: 'فهد الشريف', role: 'العقار', b: 'أكثر من 20 سنة  دراسات أفضل استخدام والمبيعات والتسويق العقاري' },
      { name: 'موسى البرناوي', role: 'الضيافة والسياحة', b: 'تشغيل المنتجعات والفنادق والاستثمار الفندقي', photo: '/team/mousa.webp' },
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
    talentB: 'نكتشف موهبتك من طريقة تفكيرك\nسجل  وإذا جاء مشروع يشبهك تواصلنا معك',
    talentGo: 'سجل موهبتك',
  },
  partner: {
    q: 'الشراكة',
    title: ['نكمل بعضنا', 'ولا يكتمل أحد وحده'],
    lede: 'مجتمع كُن\nشركاء يضيف كل واحد منهم ما لا يملكه الآخر',
    whoK: 'من ينضم إلينا',
    who: [
      { k: 'خبراء القطاعات', b: 'من عاش قطاعا ويعرف ما لا يكتب عنه' },
      { k: 'شركات الخدمات والتقنية', b: 'من يملك حلا ينقصه الطريق إلى عميله' },
      { k: 'المستثمرون والصناديق', b: 'من يبحث عن فرص مدروسة قبل أن تعرض' },
      { k: 'العلامات والرعاة', b: 'من يريد أن يصل إلى مجتمع يثق به' },
      { k: 'صناع المعرفة والمحتوى', b: 'من لديه علم يستحق مجتمعا حوله' },
    ],
    rule: 'قاعدتنا واحدة\nلا شراكة إلا إذا خرج منها كل طرف بأكثر مما دخل',
    formK: 'قدم طلب الشراكة',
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
      'أخصائي نفسي، ورائد أعمال، ومطور أعمال',
      'عملت في مناصب مختلفة وقطاعات مختلفة، وقدمت أكثر من 4,200 ساعة استشارية لرواد أعمال ومشاريع متنوعة، وخضت مشاريع لم تنجح، فكانت أصدق مدرسة مررت بها',
      'شغفي الابتكار، وأؤمن بقدرتي على إضافة قيمة حقيقية لأي كيان تجاري ولأي رائد أعمال',
    ],
    punch: 'كلنا لدينا مشاكل، لكن المشكلة بداية الحل',
    name: 'خالد', role: 'مدير أول  نقل كبار الشخصيات', roleSub: '',
  },
  start: {
    done: 'كانت هنا منذ البداية',
    title: ['الآن دورك', 'أخبرنا أين أنت'],
    lede: 'دقيقتان  ونأتيك ونحن نفهم وضعك',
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
    sub: 'Business development that starts with the human',
    hint: 'The value is already here. Read on and watch it show',
    cue: 'The journey starts with a question',
    gem: 'A piece of coal that turns into a diamond as you move through the page',
  },
  who: {
    q: 'Who we are',
    title: ['A second pair of eyes on your business', 'and the hands to build what is missing'],
    lede: 'We find where your business can grow\nand walk with you until it does',
    rows: [
      { k: 'We read', b: 'Where you are today and where you want to be\nYour numbers, your people and your customer' },
      { k: 'We find', b: 'The gap that quietly drains you\nand the opportunity in front of you that nobody stopped at' },
      { k: 'We build and run', b: 'The plan, the system and the partnership\nand we execute with you. We do not hand over a file and leave' },
    ],
    anchor: 'You have an accountant for the numbers and a lawyer for the contracts\nWe are for growth',
    pillarsK: 'Three under one roof',
    pillars: [
      { k: 'Advisory', b: 'An independent view before the decision' },
      { k: 'Research and development', b: 'Solutions we test on ourselves first' },
      { k: 'Execution', b: 'We build and run it with you, through to the result' },
    ],
  },
  need: {
    q: 'Your road',
    title: ['What you need', 'no more, no less'],
    lede: 'Three roads. You choose',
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
    docsK: 'What we prepare',
    docs: ['Case study', 'Growth plan', 'New market entry', 'Sustainability plan', 'Investor file', 'Best use of an asset you own', 'Exit plan', 'Brand standing'],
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
    q: 'Our method',
    title: ['With you', 'before your business'],
    lede: 'We read your numbers, your team and your client\nThen we build',
    questions: ['Where are you today?', 'Where do you want to be?', 'Which numbers matter to you?', 'What is holding you back?', 'What would you aim for with no limits?'],
    quote: ['Behind every number in your company is a decision', 'and behind every decision is a human'],
    readsK: 'We read with you',
    reads: [
      { k: 'KPIs', b: 'The numbers you measure your business by today' },
      { k: 'OKRs', b: 'What you want to reach, and how you will know you reached it' },
      { k: 'Business model', b: 'Where your income comes from and where it goes' },
      { k: 'Financial data', b: 'Only what you choose to share' },
      { k: 'The idea and its owner', b: 'If you are at the start, we begin with you and your idea' },
    ],
    oursK: 'And KON’s own measures',
    oursB: 'Five numbers the usual reports do not show',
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
    q: 'Your sector',
    title: ['Every sector has its door'],
    lede: 'Our specialty is what repeats in every sector\ngrowth, and the human behind it',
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
    q: 'What we built',
    title: ['What we advise', 'we built first'],
    lede: 'Our lab\nWe test on ourselves before we advise anyone',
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
      { id: 'diwan', x: 'Diwan', tag: 'Law firms', gap: 'Clients call to ask about their case, and the lawyer spends the day on calls and paper', why: 'Because a lawyer\'s time belongs to cases, not chasing', gives: ['A site in the firm\'s name where clients book and pay', 'One file per case with its hearings and documents', 'A summary after every hearing, reviewed by the lawyer and sent'], status: 'Working version', line: 'The office from the first booking to the last invoice, every case in one file', links: [{ href: 'https://kon-brands.vercel.app/diwan', label: 'Open and try it' }] },
      { id: 'zeena', x: 'Zeena', tag: 'Women’s salons and clubs', gap: 'Bookings live in WhatsApp, cancellations come last minute, and clients come once', why: 'Because she returns to the place that remembers her, not the cheapest one', gives: ['A site in your name where she books and pays a deposit', 'Packages, subscriptions and a loyalty card in her phone', 'Each stylist\'s results in numbers'], status: 'Working version', line: 'A site under the salon’s name, booking, payment and a loyalty card in the phone', links: [{ href: 'https://kon-brands.vercel.app/zeena', label: 'Open and try it' }] },
      { id: 'athar', x: 'Athar', tag: 'Charities', gap: 'Donors give once and hear nothing, and funder reports are dug out of paper', why: 'Because the impact a donor sees is what brings them back', gives: ['Donations through your approved channels', 'Impact messages that bring donors back, and monthly giving', 'Funder reports ready without late nights'], status: 'Working version', line: 'Donor, beneficiary, grant maker and volunteer in one system', links: [{ href: 'https://kon-brands.vercel.app/athar', label: 'Open and try it' }] },
      { id: 'marsam', x: 'Marsam', tag: 'Marketing agencies', gap: 'Clients see likes and want sales, and agencies lose them after month three', why: 'Because an agency that shows the sale keeps the client', gives: ['A board linking each ad to the lead and the sale', 'An AI ad studio in each client\'s identity', 'Every client\'s margin in front of you each week'], status: 'Working version', line: 'The whole agency, with an ad studio at its heart', links: [{ href: '/site.html#/agencies', label: 'Open and try it' }] },
      { id: 'mahfaza', x: 'Mahfaza', tag: 'Investors', gap: 'Investments are spread across files and advisers, and risk shows after the decision', why: 'Because an investor deserves one picture before signing', gives: ['All your investments on one board', 'Risk measured before entering any opportunity', 'A record of what each opportunity promised and delivered'], status: 'Working version', line: 'Your investments in one picture, risk measured before the decision', links: [{ href: 'https://kon-brands.vercel.app/mahfaza', label: 'Open and try it' }] },
      { id: 'miemar', x: 'Miemar', tag: 'Engineering offices', gap: 'Engineering offices run projects in scattered sheets, and clients never know where theirs stands', why: 'Because a client who sees progress does not need to call', gives: ['An office system with projects, stages and invoices', 'A client site with calculators that help before they call', 'A portal where clients follow their project'], status: 'Working version', line: 'The office system, and a client site with its calculators and portal', links: [{ href: 'https://kon-brands.vercel.app/miemar', label: 'Open and try it' }] },
      { id: 'rental', x: 'Zimam', tag: 'Car rental offices', gap: 'Contracts are on paper, fines arrive late, and nobody knows why a car sits idle', why: 'Because every idle day is a loss no report shows', gives: ['Electronic contracts signed from a phone', 'Fleet, fines and maintenance in one place', 'Customer booking and payment from your site'], status: 'Working version', line: 'Contracts, fines and fleet, with client booking from your own site', links: [{ href: 'https://kon-brands.vercel.app/zimam', label: 'Open and try it' }] },
      { id: 'hasana', x: 'Hasana', tag: 'Investor protection', gap: 'Opportunities reach investors with beautiful numbers and risks in small print, or none', why: 'Because investor protection should come before the pitch, not after it', gives: ['Seven tests every opportunity passes', 'A clear score for each opportunity before it is shown', 'A written report of what protects you and what threatens you'], status: 'Live', line: 'Seven immunities every opportunity passes before it reaches you', links: [{ href: 'https://kon-brands.vercel.app/hasana', label: 'Open and try it' }] },
      { id: 'atlas', x: 'Atlas', tag: 'Plans and land', gap: 'Buyers see the plan on paper and cannot tell where their plot sits or what surrounds it', why: 'Because a buyer who sees the plot in place decides faster and with more confidence', gives: ['A 3D map of the plan and every plot in it', 'Each plot\'s status: available, held or sold', 'One link the sales team sends to buyers'], status: 'Live', line: 'A 3D map of the plan and its plots', links: [{ href: ATLAS, label: 'Open and try it' }] },
      { id: 'mujassim', x: 'Mujassim', tag: 'Residential plans', gap: 'An apartment plan on paper does not sell, and buyers cannot picture the space', why: 'Because someone who walks through their home before it is built buys with confidence', gives: ['The apartment plan as a model buyers walk through on their phone', 'A ready tour for the sales team', 'Works on the site and at exhibitions'], status: 'Live', line: 'The apartment plan becomes a model you walk through', links: [{ href: VIEWER, label: 'Open and try it' }] },
      { id: 'sign', x: 'Tawqee', tag: 'For any system', gap: 'Contracts get printed, sent and waited on, and the deal cools on the way', why: 'Because a contract signed in a minute does not get lost', gives: ['Signing from a phone with one link', 'A sealed copy anyone can verify', 'Plugs into any of our systems or yours'], status: 'Live', line: 'E-signature that plugs into any system and any contract', links: [{ href: 'https://kon-brands.vercel.app/tawqee', label: 'Open and try it' }] },
    ],
    gapK: 'The gap', whyK: 'Why we built it', givesK: 'What it gives', more: 'Details', close: 'Close',
  },
  cases: {
    q: 'Evidence',
    title: ['Three stories', 'each from a different world'],
    lede: 'Telecom, entertainment and juice',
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
    q: 'Value',
    title: ['We do not set a number', 'you do'],
    lede: 'We deliver the work first\nThen you decide what it is worth',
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
    q: 'Who is with you',
    title: ['People who lived these sectors', 'not read about them'],
    lede: 'We see with you what is hard to see from inside',
    members: [
      { name: 'Fahad Al-Sharif', role: 'Real estate', b: '20+ years. Highest and best use studies, real estate sales and marketing' },
      { name: 'Mousa Al-Barnawi', role: 'Hospitality and tourism', b: 'Resort and hotel operations, hotel investment', photo: '/team/mousa.webp' },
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
    q: 'Partnership',
    title: ['We complete each other', 'nobody is complete alone'],
    lede: 'The KON community\nPartners who each add what the other lacks',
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
    name: 'Khalid', role: 'Senior Manager, VIP Transportation', roleSub: '',
  },
  start: {
    done: 'It was here from the beginning',
    title: ['Now it is your turn', 'tell us where you are'],
    lede: 'Two minutes, and we arrive already understanding your situation',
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
export const breathe = <T,>(v: T): T => {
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
