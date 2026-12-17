// All copy lives here, outside the 3D layer. Nothing essential is rendered in WebGL.
// Arabic is the primary voice; English is a full parallel edition for international visitors.

export type Lang = 'ar' | 'en'

export type DimensionId =
  | 'strategy'
  | 'revenue'
  | 'marketing'
  | 'operations'
  | 'people'
  | 'finance'
  | 'cx'
  | 'technology'

export interface Dimension {
  id: DimensionId
  name: string
  latin: string
  question: string
  summary: string
  challenges: string[]
  kpis: string[]
  opportunities: string[]
}

const kpis: Record<DimensionId, string[]> = {
  strategy: ['Strategic Initiative Completion', 'Goal Alignment Score', 'Time to Decision', 'Portfolio ROI'],
  revenue: ['Win Rate', 'Sales Cycle Length', 'Average Deal Size', 'Revenue Concentration'],
  marketing: ['Customer Acquisition Cost', 'Marketing Qualified Leads', 'Channel ROI', 'Lead-to-Customer Rate'],
  operations: ['Cycle Time', 'Error Rate', 'Cost Per Operation', 'Resource Utilization', 'Automation Potential'],
  people: ['Employee Turnover', 'Revenue per Employee', 'Time to Productivity', 'Engagement Score'],
  finance: ['Gross Margin', 'Cash Conversion Cycle', 'Operating Expense Ratio', 'Forecast Accuracy'],
  cx: ['Net Promoter Score', 'Customer Retention Rate', 'First Response Time', 'Customer Lifetime Value'],
  technology: ['System Adoption Rate', 'Data Accuracy', 'Integration Coverage', 'Manual Data Entry Hours'],
}

const latin: Record<DimensionId, string> = {
  strategy: 'Strategy', revenue: 'Revenue', marketing: 'Marketing', operations: 'Operations',
  people: 'People', finance: 'Finance', cx: 'Customer Experience', technology: 'Technology',
}

type DimCopy = Omit<Dimension, 'id' | 'latin' | 'kpis'>

const dimAr: Record<DimensionId, DimCopy> = {
  strategy: {
    name: 'الاستراتيجية',
    question: 'كل فريق عندك يعرف وين رايحين، وليش؟',
    summary: 'اتجاه واضح، وأولويات محسومة، وقرارات يومية تخدم الهدف الكبير',
    challenges: ['أولويات متزاحمة بلا معيار واضح للاختيار', 'أهداف طموحة لا تتحول إلى خطط تشغيلية', 'قرارات مصيرية تُتخذ دون بيانات كافية'],
    opportunities: ['إطار موحّد لترتيب الأولويات', 'ربط كل هدف بمؤشر قابل للقياس', 'مراجعات أداء دورية مبنية على البيانات'],
  },
  revenue: {
    name: 'الإيرادات والمبيعات',
    question: 'تعرف بالضبط من وين يجي دخلك، ووين يتسرّب؟',
    summary: 'مسار البيع، والتسعير، ومصادر النمو اللي تتكرر',
    challenges: ['مسار مبيعات يعتمد على الأفراد لا على النظام', 'تركّز الإيرادات في عدد محدود من العملاء', 'تسعير لا يعكس القيمة الحقيقية'],
    opportunities: ['توحيد مراحل مسار المبيعات وقياسها', 'تحليل الربحية حسب العميل والمنتج', 'إعادة بناء نموذج التسعير على أساس القيمة'],
  },
  marketing: {
    name: 'التسويق',
    question: 'تعرف أي قناة تجيب لك عملاء فعلًا؟',
    summary: 'رسالة واضحة، وقنوات تستاهل صرفها، وفرص جاهزة توصل للمبيعات',
    challenges: ['إنفاق موزّع دون قياس واضح للعائد', 'رسالة تختلف من قناة إلى أخرى', 'فجوة قائمة بين التسويق والمبيعات'],
    opportunities: ['نموذج إسناد يربط الإنفاق بالنتائج', 'هوية ورسالة موحّدتان في كل نقطة تواصل', 'تعريف مشترك للعميل المؤهل'],
  },
  operations: {
    name: 'العمليات',
    question: 'شغلك اليومي يمشي بأفضل كفاءة ممكنة؟',
    summary: 'تدفق الشغل، ونقاط الاختناق، والهدر اللي ما يبان، وفرص الأتمتة',
    challenges: ['خطوات يدوية تتكرر كل يوم', 'اختناقات عند انتقال العمل بين الأقسام', 'غياب إجراءات موحّدة وموثّقة'],
    opportunities: ['رسم العمليات وحذف الخطوات غير الضرورية', 'أتمتة المهام المتكررة', 'مؤشرات تشغيلية يومية واضحة للجميع'],
  },
  people: {
    name: 'الفريق',
    question: 'كل واحد في فريقك في المكان اللي يطلّع فيه أفضل ما عنده؟',
    summary: 'الهيكل، ووضوح الأدوار، والقدرات، وثقافة الشغل',
    challenges: ['أدوار متداخلة ومسؤوليات غير محددة', 'معرفة حرجة محصورة في أشخاص بعينهم', 'فجوات مهارية غير مرصودة'],
    opportunities: ['إعادة تصميم الهيكل والصلاحيات', 'مصفوفة مهارات وخطط تطوير', 'توثيق المعرفة الحرجة ونقلها'],
  },
  finance: {
    name: 'المالية',
    question: 'أرقامك توصلك وقت ما تحتاجها للقرار؟',
    summary: 'الربحية، والسيولة، والتكاليف، ودقة التقارير',
    challenges: ['تقارير متأخرة أو موزعة على أكثر من مصدر', 'تكاليف غير مصنّفة بدقة', 'ضغط مستمر على التدفق النقدي'],
    opportunities: ['لوحة مالية موحّدة وفورية', 'تحليل التكاليف حسب النشاط', 'تخطيط نقدي استباقي'],
  },
  cx: {
    name: 'تجربة العملاء',
    question: 'تعرف ليش يرجع عميلك، وليش يروح؟',
    summary: 'رحلة العميل، ونقاط التواصل، والرضا، والولاء',
    challenges: ['رحلة عميل غير مرسومة من البداية للنهاية', 'ملاحظات العملاء لا تصل إلى صنّاع القرار', 'تجربة متفاوتة بين القنوات'],
    opportunities: ['رسم رحلة العميل الكاملة', 'نظام لجمع الملاحظات والعمل بها', 'معايير خدمة موحّدة في كل قناة'],
  },
  technology: {
    name: 'التقنية',
    question: 'أنظمتك تخدم شغلك، ولا شغلك يتكيّف معها؟',
    summary: 'الأنظمة، وربطها ببعض، ودقة البيانات، والأدوات الرقمية',
    challenges: ['أنظمة منفصلة لا تتبادل البيانات', 'جداول يدوية في قلب العمليات', 'أدوات مدفوعة لا تُستخدم كما يجب'],
    opportunities: ['خريطة شاملة للأنظمة والتكاملات', 'مصدر واحد موثوق للبيانات', 'حلول رقمية مصممة حول العملية'],
  },
}

const dimEn: Record<DimensionId, DimCopy> = {
  strategy: {
    name: 'Strategy',
    question: 'Does every team know where the company is heading, and why?',
    summary: 'Clear direction, decisive priorities, and daily decisions that serve the bigger goals.',
    challenges: ['Competing priorities with no rule for choosing', 'Ambitious goals that never become operating plans', 'Critical decisions made without enough data'],
    opportunities: ['One framework for setting priorities', 'Every goal tied to a measurable indicator', 'Regular, data-led performance reviews'],
  },
  revenue: {
    name: 'Revenue',
    question: 'Do you know exactly where your revenue comes from, and where it leaks?',
    summary: 'Sales pipeline, pricing policy, and sources of recurring growth.',
    challenges: ['A pipeline that depends on individuals, not a system', 'Revenue concentrated in a few clients', 'Pricing that undersells the value delivered'],
    opportunities: ['A standardised, measurable pipeline', 'Profitability by client and by product', 'Value-based pricing'],
  },
  marketing: {
    name: 'Marketing',
    question: 'Do you know which channel actually creates your customers?',
    summary: 'Message clarity, channel efficiency, and the quality of leads handed to sales.',
    challenges: ['Spend spread thin with no clear return', 'A message that changes from channel to channel', 'A persistent gap between marketing and sales'],
    opportunities: ['Attribution that links spend to results', 'One identity and message at every touchpoint', 'A shared definition of a qualified lead'],
  },
  operations: {
    name: 'Operations',
    question: 'Are your operations running at their best possible efficiency?',
    summary: 'Workflow, bottlenecks, hidden waste, and automation potential.',
    challenges: ['Manual steps repeated every day', 'Bottlenecks wherever work changes hands', 'No standard, documented procedures'],
    opportunities: ['Map processes and remove unnecessary steps', 'Automate repetitive work', 'Clear daily operating indicators for everyone'],
  },
  people: {
    name: 'People',
    question: 'Is every person on your team working where they make the greatest impact?',
    summary: 'Structure, role clarity, capabilities, and culture.',
    challenges: ['Overlapping roles and unclear accountability', 'Critical knowledge held by a few people', 'Skill gaps no one has measured'],
    opportunities: ['Redesigned structure and authority', 'A skills matrix with development plans', 'Critical knowledge documented and shared'],
  },
  finance: {
    name: 'Finance',
    question: 'Do your numbers reach you when you need them to decide?',
    summary: 'Profitability, cash flow, cost structure, and reporting quality.',
    challenges: ['Late reports scattered across sources', 'Costs that are not classified precisely', 'Constant pressure on cash flow'],
    opportunities: ['One real-time financial dashboard', 'Activity-based cost analysis', 'Proactive cash planning'],
  },
  cx: {
    name: 'Customer Experience',
    question: 'Do you know why customers return, and why they leave?',
    summary: 'The customer journey, touchpoints, satisfaction, and loyalty.',
    challenges: ['A journey no one has mapped end to end', 'Feedback that never reaches decision makers', 'An experience that varies by channel'],
    opportunities: ['A complete customer journey map', 'A system to capture and act on feedback', 'One service standard across channels'],
  },
  technology: {
    name: 'Technology',
    question: 'Do your systems serve the business, or does the business work around them?',
    summary: 'Systems, integration, data quality, and digital tools.',
    challenges: ['Disconnected systems that do not share data', 'Spreadsheets at the heart of operations', 'Paid tools that are barely used'],
    opportunities: ['A full map of systems and integrations', 'One trusted source of data', 'Digital solutions designed around the process'],
  },
}

const ORDER: DimensionId[] = ['strategy', 'revenue', 'marketing', 'operations', 'people', 'finance', 'cx', 'technology']
export const DIMENSION_IDS = ORDER

const buildDims = (src: Record<DimensionId, DimCopy>): Dimension[] =>
  ORDER.map((id) => ({ id, latin: latin[id], kpis: kpis[id], ...src[id] }))

export interface CaseStudy {
  id: 'aura' | 'realestate' | 'gamescraft' | 'digital'
  index: string
  client: string
  title: string
  body: string
  tags: string[]
  missing: string
}

const ar = {
  dir: 'rtl' as 'rtl' | 'ltr',
  meta: { switchTo: 'English', switchLabel: 'Switch to English', skip: 'تخطَّ إلى المحتوى', menu: 'القائمة', close: 'إغلاق' },
  nav: [
    { href: '#story', label: 'طريقتنا' },
    { href: '#services', label: 'مجالاتنا' },
    { href: '#framework', label: 'نقرأ شركتك' },
    { href: '#work', label: 'أعمالنا' },
  ],
  headerCta: 'قدّم ملفك',
  intro: 'نقرأ الصورة',
  hero: {
    eyebrow: 'كُن لحلول الأعمال · تطوير أعمال · استثمار · تشغيل · ابتكار',
    title: ['مو كل قيمة', 'تبان من أول نظرة'],
    lede: 'نقرأ الرقم مع الإنسان والسوق والتوقيت، ونوصل للقيمة اللي ما انتبه لها أحد',
    primary: 'قدّم ملفك للدراسة الأولية',
    secondary: 'شوف كيف نقرأ',
    meta: ['Any challenge · Any way · Anywhere', 'من النتيجة إلى اللي وراها'],
    scroll: 'انزل',
  },
  stages: ['النتيجة', 'المسار', 'الفرصة', 'المستثمر', 'القياس', 'الأولوية', 'الأثر'],
  stagesLabel: 'من النتيجة إلى اللي وراها',
  chaptersLabel: 'خمس قراءات',
  chapters: [
    {
      id: 'system', step: 'النتيجة',
      title: 'اللي تشوفه نتيجة، وراها تفاصيل صنعتها',
      body: 'المبيعات زادت بس الربح ما تحرك. الطلبات توصل بس كثير منها ما يكمل. الفريق يشتغل بس أثر الجهد مو واضح',
      note: 'ما يكفي نعرف إيش صار. لازم نفهم ليش صار، وإيش نقدر نغيّر',
    },
    {
      id: 'diagnosis', step: 'المسار',
      title: 'العميل ما يختفي فجأة',
      body: 'يوقف في نقطة معينة، وكل اللي بعدها يتأثر. قبل ما تزيد الصرف، اعرف وين يوقف المسار',
      list: ['الإعلان', 'الطلب', 'التواصل', 'العرض', 'المتابعة'],
    },
    {
      id: 'discovery', step: 'الفرصة',
      title: 'مو كل فرصة مناسبة، لمجرد إنها متاحة',
      body: 'الفرصة الجيدة مو أعلى رقم. هي المفهومة، في وقتها، والقابلة للتنفيذ. ما نسأل «كم بيطلع؟» بس. نسأل:',
      findings: [
        { k: 'فيه طلب واضح؟', v: 'مين يحتاجها فعلًا، وكم واحد' },
        { k: 'العائد يستاهل المخاطرة؟', v: 'نحسب على الحالة المحافظة، مو المتفائلة' },
        { k: 'تناسب المكان والتوقيت؟', v: 'الاستخدام الصح، في الوقت الصح' },
        { k: 'فيه تشغيل وخطة خروج؟', v: 'فريق ينفذ، وطريق واضح لو تغيّرت الظروف' },
      ],
    },
    {
      id: 'transformation', step: 'المستثمر',
      title: 'نكتشف الفرصة، قبل ما تنعرض على الكل',
      body: 'نلاقي الأصول والفجوات اللي ما انتبه لها أحد، نصمم لها نموذج عمل، نثبت الطلب عليها، وبعدها نوصلها للمستثمر المناسب',
    },
    {
      id: 'potential', step: 'القياس',
      title: 'نتفق على القياس، قبل ما يبدأ الشغل',
      body: 'خط البداية، والمؤشر، والنتيجة المقصودة، ومسؤولية كل طرف. وأحيانًا يرتبط جزء من أتعابنا بالربح الإضافي الفعلي، بعد ما يتحقق',
      cta: 'شوف كيف نقرأ شركتك',
    },
  ],
  services: {
    eyebrow: 'مجالات كُن',
    title: 'حلول مختلفة، تجمعها قراءة واحدة للصورة',
    items: [
      { k: 'تطوير أداء الشركات', v: 'المبيعات والتكاليف وتجربة العميل' },
      { k: 'الاستثمار والعقار', v: 'نكتشف الفرصة ونطابقها مع المستثمر المناسب' },
      { k: 'التسويق والمبيعات', v: 'رحلة العميل من الإعلان إلى الشراء' },
      { k: 'المشاريع ونماذج العمل', v: 'نموذج عمل يناسب السوق قبل التوسع' },
      { k: 'الحلول الرقمية والتشغيلية', v: 'مواقع وأنظمة وأتمتة، لما تكون هي الحل' },
    ],
  },
  process: {
    eyebrow: 'من الإمكان إلى الأثر',
    title: 'نفهم، نختار، ونشتغل على اللي يستاهل',
    steps: [
      { k: 'نفهم الهدف', v: 'إيش النتيجة اللي تهمك فعلًا؟' },
      { k: 'نحدد الأولوية', v: 'وين الفرصة، وإيش يحتاج اختبار قبل الصرف' },
      { k: 'نبني طريقة العمل', v: 'النطاق والمدة ومسؤولية كل طرف' },
      { k: 'نتابع الأثر', v: 'إيش تغيّر بعد التطبيق، بالأرقام' },
    ],
  },
  framework: {
    eyebrow: 'كيف نقرأ شركتك',
    title: 'ثمانية أبعاد، وصورة وحدة',
    lede: 'المشكلة نادرًا تكون في مكان واحد. اختر بُعد، وشوف الأسئلة اللي نطرحها، والمؤشرات اللي نقيسها، والفرص اللي ندوّر عليها',
    groupLabel: 'أبعاد القراءة',
    challenges: 'اللي نشوفه كثير',
    kpis: 'اللي نقيسه',
    opportunities: 'وين الفرصة',
    back: 'كل الأبعاد',
    hint: 'اختر بُعد من القائمة، أو من النموذج مباشرة',
  },
  humanAI: {
    eyebrow: 'طريقة كُن',
    title: 'نقرأ الإنسان والرقم، في نفس الوقت',
    body: 'مو المهم توصيات أكثر. المهم القرار اللي يستاهل يتحول لعمل. نجمع فهم الناس مع قراءة الأرقام، ونشوف أثر القرار على كل الأطراف',
    legend: ['الإنسان', 'الرقم'],
    joinedEyebrow: 'العدسات اللي نقرأ فيها',
    parts: [
      { k: 'الإنسان', v: 'إيش يحتاج العميل والموظف؟' },
      { k: 'الرقم', v: 'وين يتغيّر الأداء؟' },
      { k: 'السوق والتوقيت', v: 'إيش يطلب الناس، وإيش اللي تغيّر؟' },
      { k: 'التشغيل', v: 'يقدر الفريق ينفذ ويستمر؟' },
    ],
  },
  work: {
    eyebrow: 'من أعمال كُن',
    title: 'كل مشروع بدأ بسؤال مختلف',
    screens: 'شاشات التطبيق',
    screen: 'الشاشة',
    tourCta: 'ادخل الجولة الافتراضية 360°',
    tourBody: 'هنا تنعرض الجولة الافتراضية الحقيقية، وهي التجربة الأساسية',
    tourMissing: 'بانتظار رابط تضمين الجولة (مثل Matterport أو Kuula)',
    tourBack: 'رجوع للنموذج',
    tourRegion: 'الجولة الافتراضية',
    before: 'قبل: مسارات متفرقة',
    after: 'بعد: نظام مترابط',
    flowNodes: ['الطلبات', 'التخطيط', 'التنفيذ', 'المتابعة', 'التقارير'],
    chart: 'مؤشرات الأداء',
    illustrative: 'بيانات توضيحية',
    timeline: ['القراءة', 'إعادة التصميم', 'التنفيذ', 'القياس'],
    cases: [
      { id: 'aura', index: '01', client: 'Aura', title: 'منصة Aura', body: 'تطبيق ينعرض مثل ما يشوفه المستخدم: على الجهاز، وهو يتحرك. الشاشات الحالية مؤقتة لين توصل اللقطات الفعلية', tags: ['تطبيق جوال', 'تجربة مستخدم'], missing: 'بانتظار لقطات شاشة Aura الفعلية' },
      { id: 'realestate', index: '02', client: 'Real Estate', title: 'الجولات الافتراضية العقارية', body: 'المشتري يدخل العقار قبل ما يزوره. نموذج معماري يمهّد لجولة حقيقية بزاوية 360 درجة', tags: ['جولات 360°', 'تسويق عقاري'], missing: 'بانتظار رابط الجولة الافتراضية الفعلي' },
      { id: 'gamescraft', index: '03', client: 'GamesCraft Entertainment', title: 'GamesCraft Entertainment', body: 'من مسارات شغل متفرقة إلى نظام مترابط تقدر تقيسه', tags: ['تطوير التشغيل', 'مؤشرات أداء'], missing: 'بانتظار بيانات المشروع وأرقام الأداء الفعلية' },
      { id: 'digital', index: '04', client: 'Digital Business Solutions', title: 'حلول الأعمال الرقمية', body: 'مواقع ولوحات تحكم وواجهات منتجات، مصممة حول العملية اللي تخدمها، مو العكس', tags: ['مواقع', 'SaaS', 'منتجات رقمية'], missing: 'بانتظار صور المشاريع الفعلية' },
    ] as CaseStudy[],
  },
  marquee: ['تطوير أداء الشركات', 'الاستثمار والعقار', 'التسويق والمبيعات', 'نماذج العمل', 'الحلول الرقمية', 'المواهب والكفاءات'],
  contact: {
    eyebrow: 'الدراسة الأولية',
    title: 'الإمكان كان موجود، اللي يتغيّر هو طريقة النظر',
    body: 'قدّم ملفك، ونرجع لك بقراءة أولى. نراجع الحالات اللي فيها معلومات كافية، ومسألة واضحة، واستعداد للتغيير وقياس أثره',
    name: 'الاسم', company: 'الشركة أو المشروع', email: 'البريد الإلكتروني', challenge: 'وين تحس الصورة ناقصة؟',
    choose: 'اختر بُعد', unsure: 'مو متأكد بعد', cta: 'قدّم ملفك للدراسة الأولية',
    done: 'وصلنا. هذي نسخة معاينة، فالطلب ما انرسل فعليًا. ينربط النموذج بنظام الحجز عند الإطلاق',
  },
  footer: { tagline: 'مو كل قيمة تبان من أول نظرة', note: 'نسخة معاينة · العناصر المعلَّمة بانتظار المواد الفعلية', top: 'للأعلى' },
  dimensions: buildDims(dimAr),
}

const en: typeof ar = {
  dir: 'ltr',
  meta: { switchTo: 'العربية', switchLabel: 'التبديل إلى العربية', skip: 'Skip to content', menu: 'Menu', close: 'Close' },
  nav: [
    { href: '#story', label: 'How we read' },
    { href: '#services', label: 'Fields' },
    { href: '#framework', label: 'Your company' },
    { href: '#work', label: 'Work' },
  ],
  headerCta: 'Submit your case',
  intro: 'Reading the picture',
  hero: {
    eyebrow: 'KON Business Solutions · Development · Investment · Operations · Innovation',
    title: ['Not all value', 'shows at first sight'],
    lede: 'We read the numbers together with the people, the market and the timing, and find the value nobody noticed',
    primary: 'Submit your case for a first study',
    secondary: 'See how we read',
    meta: ['Any challenge · Any way · Anywhere', 'From the result to what made it'],
    scroll: 'Scroll',
  },
  stages: ['Result', 'Path', 'Opportunity', 'Investor', 'Measure', 'Priority', 'Impact'],
  stagesLabel: 'From the result to what made it',
  chaptersLabel: 'Five readings',
  chapters: [
    {
      id: 'system', step: 'The result',
      title: 'What you see is a result, made by details behind it',
      body: 'Sales went up, profit did not move. Requests arrive, many never finish. The team works hard, the impact is unclear',
      note: 'Knowing what happened is not enough. We need to know why, and what we can change',
    },
    {
      id: 'diagnosis', step: 'The path',
      title: 'Customers don’t vanish suddenly',
      body: 'They stop at one point, and everything after it suffers. Before you spend more, find where the path stops',
      list: ['Ad', 'Request', 'Contact', 'Offer', 'Follow-up'],
    },
    {
      id: 'discovery', step: 'The opportunity',
      title: 'Available is not the same as right',
      body: 'A good opportunity is not the highest number. It is understood, well timed and doable. We don’t only ask “how much will it make?” We ask:',
      findings: [
        { k: 'Is there clear demand?', v: 'Who actually needs it, and how many' },
        { k: 'Is the return worth the risk?', v: 'We model the cautious case, not the hopeful one' },
        { k: 'Right place, right time?', v: 'The right use, at the right moment' },
        { k: 'Operator and exit?', v: 'A team that delivers, and a clear way out if things change' },
      ],
    },
    {
      id: 'transformation', step: 'The investor',
      title: 'We find the opportunity before everyone sees it',
      body: 'We find assets and gaps nobody noticed, design a business model for them, prove the demand, then bring them to the right investor',
    },
    {
      id: 'potential', step: 'The measure',
      title: 'We agree on the measure before the work starts',
      body: 'The baseline, the indicator, the intended result and who owns what. Sometimes part of our fee is tied to the real extra profit, after it happens',
      cta: 'See how we read your company',
    },
  ],
  services: {
    eyebrow: 'KON fields',
    title: 'Different solutions, one reading of the whole picture',
    items: [
      { k: 'Company performance', v: 'Sales, costs and customer experience' },
      { k: 'Investment and real estate', v: 'We find the opportunity and match it with the right investor' },
      { k: 'Marketing and sales', v: 'The customer journey from ad to purchase' },
      { k: 'Projects and business models', v: 'A model that fits the market before you scale' },
      { k: 'Digital and operating solutions', v: 'Websites, systems and automation, when they are the answer' },
    ],
  },
  process: {
    eyebrow: 'From possibility to impact',
    title: 'We understand, choose, and work on what deserves it',
    steps: [
      { k: 'Understand the goal', v: 'Which result really matters to you?' },
      { k: 'Set the priority', v: 'Where the opportunity is, and what needs testing before spending' },
      { k: 'Build the way of working', v: 'Scope, timeline and who owns what' },
      { k: 'Track the impact', v: 'What changed after delivery, in numbers' },
    ],
  },
  framework: {
    eyebrow: 'How we read your company',
    title: 'Eight dimensions, one picture',
    lede: 'The problem rarely sits in one place. Pick a dimension to see the questions we ask, the indicators we measure and the opportunities we look for',
    groupLabel: 'Reading dimensions',
    challenges: 'What we often see',
    kpis: 'What we measure',
    opportunities: 'Where the opportunity is',
    back: 'All dimensions',
    hint: 'Pick a dimension from the list, or in the model itself',
  },
  humanAI: {
    eyebrow: 'The KON way',
    title: 'We read the person and the number, at the same time',
    body: 'More recommendations is not the point. The decision worth acting on is. We read people and numbers together, and weigh each decision’s effect on everyone involved',
    legend: ['The person', 'The number'],
    joinedEyebrow: 'The lenses we read through',
    parts: [
      { k: 'The person', v: 'What do customers and staff need?' },
      { k: 'The number', v: 'Where does performance change?' },
      { k: 'Market and timing', v: 'What do people want, and what has changed?' },
      { k: 'Operations', v: 'Can the team deliver and keep going?' },
    ],
  },
  work: {
    eyebrow: 'KON work',
    title: 'Every project started with a different question',
    screens: 'App screens',
    screen: 'Screen',
    tourCta: 'Enter the 360° virtual tour',
    tourBody: 'The real 360° virtual tour appears here, and remains the primary interactive experience.',
    tourMissing: 'Awaiting the tour embed link (e.g. Matterport or Kuula)',
    tourBack: 'Back to the model',
    tourRegion: 'Virtual tour',
    before: 'Before: scattered workflows',
    after: 'After: one connected system',
    flowNodes: ['Requests', 'Planning', 'Execution', 'Follow-up', 'Reporting'],
    chart: 'Performance indicators',
    illustrative: 'Illustrative data',
    timeline: ['Diagnosis', 'Redesign', 'Implementation', 'Measure & improve'],
    cases: [
      { id: 'aura', index: '01', client: 'Aura', title: 'Aura Platform', body: 'An app experience shown the way users meet it: on the device, in motion. Current screens are placeholders until the final screenshots arrive.', tags: ['Mobile app', 'User experience'], missing: 'Awaiting final Aura screenshots' },
      { id: 'realestate', index: '02', client: 'Real Estate', title: 'Real Estate Virtual Tours', body: 'An architectural model that leads into what matters most: a real 360° virtual tour that brings buyers inside a property before they visit.', tags: ['360° tours', 'Property marketing'], missing: 'Awaiting the live virtual tour link' },
      { id: 'gamescraft', index: '03', client: 'GamesCraft Entertainment', title: 'GamesCraft Entertainment', body: 'An operational transformation story: from scattered workflows to one connected, measurable system.', tags: ['Operational transformation', 'KPIs'], missing: 'Awaiting project data and performance figures' },
      { id: 'digital', index: '04', client: 'Digital Business Solutions', title: 'Digital Business Solutions', body: 'Websites, SaaS dashboards and digital product interfaces, designed around the process they serve.', tags: ['Websites', 'SaaS', 'Digital products'], missing: 'Awaiting final project visuals' },
    ] as CaseStudy[],
  },
  marquee: ['Company performance', 'Investment and real estate', 'Marketing and sales', 'Business models', 'Digital solutions', 'Talent'],
  contact: {
    eyebrow: 'First study',
    title: 'The value was always there, what changes is how you look',
    body: 'Submit your case and we come back with a first reading. We take cases with enough information, a clear question and readiness to change and measure it',
    name: 'Name', company: 'Company or project', email: 'Email', challenge: 'Where does the picture feel incomplete?',
    choose: 'Pick a dimension', unsure: 'Not sure yet', cta: 'Submit your case',
    done: 'Received. This is a preview, so nothing was sent. The form connects to booking at launch',
  },
  footer: { tagline: 'Not all value shows at first sight', note: 'Preview edition · marked items await final assets', top: 'Back to top' },
  dimensions: buildDims(dimEn),
}

export type Content = typeof ar
export const content: Record<Lang, Content> = { ar, en }

// Real assets go here. Empty values render clearly marked placeholders.
export const media = {
  /** Aura screenshots (portrait, ~1170×2532). */
  auraScreens: [] as string[],
  /** Embeddable 360° virtual tour URL (e.g. Matterport / Kuula share link). */
  tourUrl: '',
}
