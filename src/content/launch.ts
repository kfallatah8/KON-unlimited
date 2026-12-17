// Official launch copy (branch kon-launch-a / kon-launch-b): solution doors, the solution pages,
// the team, and the founder's current role. White dialect, short lines, benefits before features,
// no Arabic full stop at the end of display lines. Nothing here promises a feature KON doesn't
// deliver; tools that exist are linked, everything else is a service KON builds and runs.

export type DoorId = 'realestate' | 'investors' | 'companies' | 'people' | 'founders' | 'salons' | 'law' | 'tools'

export interface Door {
  id: DoorId
  n: string // short name for the nav and the door
  line: string // one line on the door
}

export interface DoorPage {
  id: DoorId
  eyebrow: string
  title: [string, string]
  lede: string
  gainsK: string
  gains: { t: string; b: string }[]
  stepsK?: string
  steps?: { t: string; b: string }[]
  compare?: { k: string; title: string; us: string; them: string; rows: [string, string, string][]; note: string }
  extra?: { k: string; t: string; b: string; href: string; cta: string; note?: string }
  rules?: string[]
  quote?: string // one closing thought, set large
  tools?: { sector: string; cta: string }
  cta: string
}

export interface LaunchCopy {
  doorsK: string
  doorsTitle: string
  doorsLede: string
  doorsNav: string
  nav: { href: string; label: string }[]
  more: { href: string; label: string }[]
  doors: Door[]
  pages: Record<DoorId, DoorPage>
  team: {
    eyebrow: string
    title: string
    lede: string
    members: { name: string; role: string; b: string; initials: string }[]
    purposeK: string
    purpose: string[]
    seal: string
  }
  founderRole: { k: string; t: string; s: string }
  pageCta: { t: string; b: string; go: string }
  solK: string
  solMore: { t: string; b: string; go: string }
  back: string
  toolsK: string
}

const ar: LaunchCopy = {
  doorsK: 'ادخل من بابك',
  doorsTitle: 'كل قطاع له قراءته',
  doorsLede: 'اختر الباب اللي يشبهك، وكمل القراءة من هناك',
  doorsNav: 'الحلول',
  nav: [
    { href: '#/tools', label: 'الأدوات' },
    { href: '#work', label: 'أعمالنا' },
    { href: '#approach', label: 'طريقتنا' },
    { href: '#team', label: 'الفريق' },
    { href: '#founder', label: 'المؤسس' },
  ],
  more: [
    { href: '#/talent', label: 'المواهب' },
    { href: '#/work', label: 'كل الأعمال' },
  ],
  doors: [
    { id: 'realestate', n: 'العقار والتطوير', line: 'جدوى، أفضل استخدام، وأفضل نموذج عمل' },
    { id: 'investors', n: 'المستثمرون', line: 'فرص مدروسة قبل ما تنعرض على الكل' },
    { id: 'companies', n: 'الشركات', line: 'تشغيل أكفأ وربح أعلى من نفس الموارد' },
    { id: 'people', n: 'تجربة الموظف', line: 'فريق مرتاح يصنع عميل يرجع' },
    { id: 'founders', n: 'روّاد الأعمال', line: 'من الفكرة لأول عميل يدفع' },
    { id: 'salons', n: 'الصالونات والأندية', line: 'للسيدات: موقعك، حجوزاتك، وعميلات يرجعون' },
    { id: 'law', n: 'مكاتب المحاماة', line: 'وقتك للقضايا، مو للمكالمات' },
    { id: 'tools', n: 'الأدوات والحاسبات', line: 'احسبها بنفسك، مجانًا' },
  ],
  pages: {
    realestate: {
      id: 'realestate',
      eyebrow: 'العقار والتطوير',
      title: ['كل أرض فيها قيمة', 'بس مو كل أحد يشوفها'],
      lede: 'نقرأ الأرض والسوق والتوقيت، ونطلّع لك أفضل استخدام وأفضل نموذج عمل قبل ما تصرف ريال',
      gainsK: 'حلولنا العقارية',
      gains: [
        { t: 'دراسة جدوى تقدر تقدّمها', b: 'أرقام واقعية محسوبة على الحالة المحافظة، تقدّمها لبنك أو شريك أو مستثمر وانت واثق' },
        { t: 'أفضل استخدام للأرض', b: 'سكني، تجاري، مختلط، ضيافة. نقارن الخيارات بالأرقام ونختار اللي يعطي أعلى قيمة بأقل مخاطرة' },
        { t: 'أفضل نموذج عمل', b: 'بيع، تأجير، تطوير ذاتي، أو شراكة. تعرف إيش تكسب وإيش تخاطر فيه في كل طريق' },
        { t: 'تقسيم الأرض الخام', b: 'تبيعها خام، تمسكها، تطوّرها، أو تدخل بشراكة. كل طريق بأرقامه، مع اختبار ضغط وتدفق نقدي' },
        { t: 'مشروعك مجسّم قبل ما ينبني', b: 'نحوّل المخطط لنموذج ثلاثي الأبعاد يتصفحه عميلك من جواله، ويقرّب قرار الشراء' },
        { t: 'بيع وتسويق المشروع', b: 'خبرة أكثر من 20 سنة في المبيعات والتسويق العقاري، من التموضع لين آخر وحدة' },
      ],
      stepsK: 'كيف نمشي',
      steps: [
        { t: 'نقرأ', b: 'الموقع، الطلب، المنافسين، والأنظمة' },
        { t: 'نقارن', b: 'سيناريوهات بالأرقام، مع اختبار ضغط لكل واحد' },
        { t: 'نقرر معك', b: 'توصية واضحة وخطة تنفيذ بمراحل' },
        { t: 'ننزل الميدان', b: 'نكمل معك للتطوير أو البيع أو الشريك المناسب' },
      ],
      extra: {
        k: 'أطلس كُن',
        t: 'شوف مخططك من فوق، قطعة قطعة',
        b: 'خريطة ثلاثية الأبعاد للمخططات والأراضي الخام: بحث ذكي، مطابقة كروكي أرضك بالموقع الحقيقي، وسيناريوهات تقسيم الأرض الخام',
        href: 'https://kon-atlas.vercel.app',
        cta: 'افتح العرض التجريبي',
        note: 'عرض تجريبي ببيانات توضيحية',
      },
      tools: { sector: 're', cta: 'حاسبات العقار' },
      cta: 'خلّنا نقرأ أرضك أو مشروعك',
    },
    investors: {
      id: 'investors',
      eyebrow: 'للمستثمرين وصناديق الاستثمار',
      title: ['نكتشف الفرصة', 'قبل ما تنعرض على الكل'],
      lede: 'نلاقي الأصول والفجوات اللي ما انتبه لها أحد، نصمم لها نموذج عمل بمؤشراتها، نثبت الطلب، ونوصلها للمستثمر المناسب',
      gainsK: 'حلولنا للمستثمرين',
      gains: [
        { t: 'دخل ثابت ومخاطرة أقل', b: 'أصول عليها طلب مثبت أو عقود طويلة. الاستقرار قبل حجم العائد' },
        { t: 'نمو أعلى', b: 'نماذج عمل تسد فجوة واضحة، ومجرّبة قبل ما تكبر لأكثر من مدينة' },
        { t: 'قطاع محدد', b: 'فنادق، منتجعات، سكني، تجاري، إدارة أملاك. اللي يطابق معاييرك بس، مع قراءة كاملة للموقع والتشغيل' },
        { t: 'صفقة وصلتك', b: 'رأي ثاني قبل ما تلتزم: المخاطر، العائد الواقعي، وكيف ترتفع قيمتها' },
      ],
      stepsK: 'كيف توصلك الفرصة من كُن',
      steps: [
        { t: 'نكتشف', b: 'أصول ما أخذت فرصتها، من الميدان ومن شبكتنا' },
        { t: 'نقرأ المكان', b: 'مين يحتاجه، وإيش الفجوة والتوقيت' },
        { t: 'نصمم النموذج', b: 'الاستخدام الأعلى عائدًا والأقل مخاطرة، ومعه فريق التشغيل' },
        { t: 'نثبت الطلب', b: 'اتفاق مبدئي أو شريك تشغيل أو عملاء جاهزين، قبل العرض' },
        { t: 'نطابقها معك', b: 'بحسب هدفك وقطاعك والمخاطرة اللي تقبلها' },
      ],
      rules: ['نحسب على الحالة المحافظة', 'نوعد بالواقعي، ونشتغل على الأفضل'],
      cta: 'قل لنا إيش تدوّر عليه',
    },
    companies: {
      id: 'companies',
      eyebrow: 'الشركات',
      title: ['نفس الفريق ونفس الموارد', 'بنتيجة مختلفة'],
      lede: 'نبدأ من احتياجك وأهدافك، ونشتغل على اللي يحرّك الأرقام فعلًا: الكفاءة، الربحية، تجربة العميل، والمخاطر',
      gainsK: 'حلولنا للشركات',
      gains: [
        { t: 'مؤشرات أداء ترتفع', b: 'نربط كل تغيير بمؤشر واضح، ونتابعه لين يثبت' },
        { t: 'ربحية وعائد أعلى', b: 'نلاقي التسرّب في التفاصيل اليومية ونقفله، ونرفع العائد على كل ريال تصرفه' },
        { t: 'تجربة عميل ترجّع العميل', b: 'نقرأ رحلة عميلك من أول لحظة، ونصلّح اللحظات اللي تخسّرك' },
        { t: 'تموضع أوضح', b: 'مكانك في السوق ورسالتك، بشكل يفهمه عميلك من أول نظرة' },
        { t: 'مخاطر أقل', b: 'نحدد المخاطر قبل ما تصير مشكلة، وندير الباقي بخطة' },
      ],
      stepsK: 'كيف نشتغل',
      steps: [
        { t: 'نقرأ', b: 'الإنسان والرقم والسوق في نفس الوقت' },
        { t: 'نشبك', b: 'الفرصة والناس والفلوس والتوقيت' },
        { t: 'نشغّل', b: 'نبني وندرّب ونتابع لين يصير الجديد عادة' },
      ],
      tools: { sector: 'all', cta: 'أدوات لكل الأعمال' },
      cta: 'ابدأ بقراءة مجانية لشركتك',
    },
    people: {
      id: 'people',
      eyebrow: 'تجربة الموظف واستقطاب المواهب',
      title: ['الموظف المرتاح', 'هو أول تجربة عميل'],
      lede: 'في الضيافة كثير من الفرق تشتغل تحت ضغط يستنزفها، والعميل يحس فيه قبل الإدارة. في كُن نعطي تجربة الموظف نفس أهمية تجربة العميل، لأن الموظف هو الأساس',
      gainsK: 'حلولنا لتجربة الموظف',
      gains: [
        { t: 'استقطاب المواهب الصح', b: 'نحدد إيش يحتاج الدور فعلًا، ونوصلك بالشخص اللي يناسبه في المهارة والشخصية' },
        { t: 'بداية تحسّسه إنه في مكانه', b: 'استقبال وتدريب ومتابعة في أول 90 يوم، عشان ما يترك بدري' },
        { t: 'بيئة عمل ما تستنزف', b: 'نقرأ الورديات والجداول وضغط المواسم، ونرتبها بشكل يحمي الفريق والخدمة مع بعض' },
        { t: 'قراءة نفسية للفريق', b: 'بخبرة أخصائي نفسي: نسمع الفريق، ونعرف إيش يرفع طاقته وإيش يطفيها' },
        { t: 'ولاء أعلى ودوران أقل', b: 'نقيس الرضا والدوران والإنتاجية، ونتابعها لين تثبت' },
      ],
      stepsK: 'كيف نمشي',
      steps: [
        { t: 'نسمع الفريق', b: 'جلسات قصيرة وسرية مع الموظفين قبل الإدارة' },
        { t: 'نقرأ البيئة', b: 'الورديات، الضغط، القيادة، والتدريب' },
        { t: 'نصمم التجربة', b: 'من أول مقابلة لين آخر يوم في الخدمة' },
        { t: 'نتابع المؤشرات', b: 'الرضا، الدوران، الإنتاجية، وتقييم العملاء' },
      ],
      quote: 'الموظف اللي يلقى اهتمام يبدع فعلًا، ويرفع إنتاجية الشركة ويعظّم ربحيتها ونموها واستدامتها',
      cta: 'خلّنا نقرأ فريقك',
    },
    founders: {
      id: 'founders',
      eyebrow: 'روّاد الأعمال',
      title: ['الفكرة حلوة', 'بس هل أحد بيدفع فيها؟'],
      lede: 'نختبر فكرتك في السوق قبل ما تصرف عليها، ونبني معك نموذج عمل يوصلك لأول عميل يدفع، وبعدها للمستثمر',
      gainsK: 'حلولنا لروّاد الأعمال',
      gains: [
        { t: 'فكرة مختبرة', b: 'نسأل السوق قبل ما نبني. توفّر وقتك وفلوسك على اللي ما له طلب' },
        { t: 'نموذج عمل يربح', b: 'مين يدفع، كم، وليش يرجع. محسوب قبل الإطلاق' },
        { t: 'أول عملاء', b: 'خطة توصلك لأول عميل يدفع، مو لأول متابع' },
        { t: 'جاهز للمستثمر', b: 'أرقام وقصة وملف يفهمه المستثمر بسرعة' },
        { t: 'فريق ومواهب', b: 'حاضنة مواهب كُن توصلك بالناس الصح لمشروعك' },
      ],
      tools: { sector: 'all', cta: 'حاسبات روّاد الأعمال' },
      cta: 'احكِ لنا فكرتك',
    },
    salons: {
      id: 'salons',
      eyebrow: 'الصالونات والأندية الرياضية النسائية',
      title: ['مكانك يستاهل موقع باسمه', 'مو صفحة بين المنافسين'],
      lede: 'نبني لصالونك أو ناديك الرياضي موقعه الخاص بحجوزاته ودفعه وإدارة فريقه، ونشتغل معك على اللي بعده: عميلات يرجعون، ونمو مدروس',
      gainsK: 'حلولنا للصالونات والأندية النسائية',
      gains: [
        { t: 'حجوزات بدون رسائل', b: 'العميلة تحجز وتدفع من موقعك في أي وقت، والواتساب يرجع للكلام المهم' },
        { t: 'مواعيد وحصص أقل فراغ', b: 'جدولة واضحة للفريق والمدربات، والدفع وقت الحجز يخفّف الإلغاء في آخر لحظة' },
        { t: 'تعرفين مين الأفضل', b: 'أداء كل موظفة بالأرقام: الحجوزات، الطلبات، والمراجعات. تكافئين على النتيجة' },
        { t: 'عميلات يرجعون', b: 'مراجعات حقيقية، وتواصل في وقته يخلّي العميلة ترجع لك مو لغيرك' },
        { t: 'نمو واستدامة', b: 'تموضع، فروع، استثمار. نخطط للنمو بأرقامه، مو بالحماس' },
      ],
      compare: {
        k: 'ليش مو فريشا؟',
        title: 'منصة حجز تخدم السوق، وموقع يخدمك انتِ',
        us: 'موقع كُن لمكانك',
        them: 'منصة فريشا',
        rows: [
          ['صفحتك', 'موقع باسمك وهويتك، العميلة تشوفك انتِ بس', 'صفحة داخل سوق فريشا، جنب منافسينك'],
          ['العميلة الجديدة', 'بدون عمولة على عميلاتك', 'عمولة على أول حجز لكل عميلة جديدة توصلك من سوق فريشا'],
          ['التكلفة', 'تعرفينها من أول يوم، ونتفق عليها كتابيًا', 'اشتراك شهري لكل عضو في الفريق، ورسوم على الدفع'],
          ['بعد التركيب', 'فريق يشتغل معك على النمو والتموضع والاستثمار', 'أداة تشغّلينها بنفسك'],
        ],
        note: 'معلومات فريشا من صفحاتها الرسمية، ديسمبر 2026، وقد تتغير',
      },
      cta: 'خلّنا نشوف صالونك أو ناديك',
    },
    law: {
      id: 'law',
      eyebrow: 'مكاتب المحاماة',
      title: ['وقتك للقضايا', 'مو للمكالمات'],
      lede: 'نبني لمكتبك موقعه الخاص بحجز ودفع ومواعيد مرتبة، ونخلّي تحديثات القضايا توصل لعميلك بدون ما ترفع السماعة',
      gainsK: 'حلولنا لمكاتب المحاماة',
      gains: [
        { t: 'موقع باسم مكتبك', b: 'حضور رسمي يليق بالمكتب، ويوصّل العميل للخدمة الصح' },
        { t: 'حجز في أي ساعة', b: 'العميل يختار موعده ويدفعه بنفسه، وتنتهي رسائل الواتساب المتفرقة' },
        { t: 'ملف لكل قضية', b: 'كل قضية مرتبة: الجلسات، المذكرات، والمستجدات في مكان واحد' },
        { t: 'تحديثات تنكتب لحالها', b: 'بعد كل جلسة أو مذكرة، الذكاء الاصطناعي يجهّز ملخص قصير، المحامي يراجعه ويرسله' },
        { t: 'ساعات ترجع لك', b: 'أقل مكالمات متابعة، وأكثر وقت للمرافعة والعملاء الجدد' },
      ],
      rules: [
        'هذي حلول تقنية وتشغيلية للمكتب. الاستشارات والمرافعات يقدمها المحامي المرخّص',
        'ما نأخذ نسبة من أتعابك، ولا مبلغ عن كل عميل',
      ],
      cta: 'خلّنا نرتب مكتبك',
    },
    tools: {
      id: 'tools',
      eyebrow: 'الأدوات والحاسبات',
      title: ['احسبها بنفسك', 'قبل ما تكلّم أحد'],
      lede: 'أدوات مجانية تعطيك رقم حقيقي الحين، لكل قطاع',
      gainsK: '',
      gains: [],
      cta: 'ابدأ القراءة المجانية',
    },
  },
  team: {
    eyebrow: 'الفريق',
    title: 'خبرة تمتد عبر +11 قطاعًا',
    lede: 'كل واحد فينا جاي من الميدان، ونشتغل كفريق واحد على مشروعك',
    members: [
      { name: 'فهد الشريف', role: 'العقار', b: 'أكثر من 20 سنة في العقار: دراسات أفضل استخدام، والمبيعات والتسويق العقاري', initials: 'ف' },
      { name: 'موسى البرناوي', role: 'الضيافة والسياحة', b: 'تشغيل المنتجعات والمرافق السياحية، الفنادق والاستثمار الفندقي، والمبيعات', initials: 'م' },
      { name: 'عمار تكر', role: 'التشغيل', b: 'مدير عمليات: رفع الكفاءة والتطوير', initials: 'ع' },
      { name: 'يحيى ربيع', role: 'التجزئة', b: 'قطاع التجزئة ونماذج الأعمال', initials: 'ي' },
      { name: 'عبدالرحمن بيلدر', role: 'التقنية', b: 'الذكاء الاصطناعي، الأتمتة، الأنظمة الداخلية، والمواقع', initials: 'ع' },
      { name: 'بشار تكر', role: 'تجربة العميل', b: 'يرفع تجربة العميل لأعلى مستوياتها', initials: 'ب' },
      { name: 'سعيد عواتي', role: 'الإبداع', b: 'مخرج إبداعي سينمائي للإعلانات', initials: 'س' },
    ],
    purposeK: 'على إيش نشتغل',
    purpose: [
      'نبدأ من احتياجك وأهدافك',
      'نرفع مؤشرات الأداء والربحية وعائد الاستثمار',
      'نحسّن تجربة العميل',
      'نضبط تموضعك في السوق',
      'نقلّل المخاطر، وندير الباقي منها',
    ],
    seal: 'نصنع القيمة من لا قيمة',
  },
  founderRole: {
    k: 'المنصب الحالي',
    t: 'مدير أول، نقل كبار الشخصيات',
    s: 'كأس آسيا 2027 · ضمن اللجنة المنظمة المحلية',
  },
  pageCta: { t: 'كل القراءة تبدأ بجلسة', b: '30 دقيقة، مجانًا، وبدون أي التزام', go: 'احجز جلستك' },
  solK: 'حلول مختصة',
  solMore: { t: 'وهذي بعض حلولنا، مو كلها', b: 'كل تحدي له حل. إذا ما لقيت تحديك هنا، نبتكر له حل خاص فيك', go: 'احكِ لنا تحديك' },
  back: 'الرئيسية',
  toolsK: 'الأدوات المرتبطة',
}

const en: LaunchCopy = {
  doorsK: 'Find your door',
  doorsTitle: 'Every sector has its own reading',
  doorsLede: 'Pick the door that fits you and read on from there',
  doorsNav: 'Solutions',
  nav: [
    { href: '#/tools', label: 'Tools' },
    { href: '#work', label: 'Work' },
    { href: '#approach', label: 'Approach' },
    { href: '#team', label: 'Team' },
    { href: '#founder', label: 'Founder' },
  ],
  more: [
    { href: '#/talent', label: 'Talent' },
    { href: '#/work', label: 'All work' },
  ],
  doors: [
    { id: 'realestate', n: 'Real estate', line: 'Feasibility, best use and the best business model' },
    { id: 'investors', n: 'Investors', line: 'Studied opportunities before everyone sees them' },
    { id: 'companies', n: 'Companies', line: 'Leaner operations, more profit, same resources' },
    { id: 'people', n: 'Employee experience', line: 'A cared-for team makes customers return' },
    { id: 'founders', n: 'Founders', line: 'From the idea to the first paying customer' },
    { id: 'salons', n: 'Salons and gyms', line: 'For women: your own site, your bookings, clients who return' },
    { id: 'law', n: 'Law firms', line: 'Your time for cases, not for calls' },
    { id: 'tools', n: 'Tools and calculators', line: 'Work it out yourself, free' },
  ],
  pages: {
    realestate: {
      id: 'realestate',
      eyebrow: 'Real estate and development',
      title: ['Every plot holds value', 'not everyone can see it'],
      lede: 'We read the land, the market and the timing, and find the best use and the best business model before you spend a riyal',
      gainsK: 'Our real estate solutions',
      gains: [
        { t: 'A feasibility study you can present', b: 'Realistic numbers on the conservative case, ready for a bank, a partner or an investor' },
        { t: 'The highest and best use', b: 'Residential, commercial, mixed use or hospitality. We compare them in numbers and pick the most value for the least risk' },
        { t: 'The best business model', b: 'Sell, lease, develop yourself or partner. You see what each path earns and what it risks' },
        { t: 'Raw land subdivision', b: 'Sell it raw, hold it, develop it or partner. Every path in numbers, with a stress test and cash flow' },
        { t: 'Your project in 3D before it is built', b: 'We turn the plan into a 3D model your buyer browses on a phone, which brings the decision closer' },
        { t: 'Sales and marketing', b: 'More than 20 years in real estate sales and marketing, from positioning to the last unit' },
      ],
      stepsK: 'How we go',
      steps: [
        { t: 'Read', b: 'Site, demand, competition and regulation' },
        { t: 'Compare', b: 'Scenarios in numbers, each one stress tested' },
        { t: 'Decide with you', b: 'A clear recommendation and a phased plan' },
        { t: 'Go to the field', b: 'We stay on for development, sales or the right partner' },
      ],
      extra: {
        k: 'KON Atlas',
        t: 'See your plan from above, plot by plot',
        b: 'A 3D map of subdivision plans and raw land: smart search, matching your land sketch to its real location, and subdivision scenarios for raw land',
        href: 'https://kon-atlas.vercel.app',
        cta: 'Open the demo',
        note: 'Demo with sample data',
      },
      tools: { sector: 're', cta: 'Real estate calculators' },
      cta: 'Let us read your land or project',
    },
    investors: {
      id: 'investors',
      eyebrow: 'For investors and funds',
      title: ['We find the opportunity', 'before everyone sees it'],
      lede: 'We find the assets and gaps nobody noticed, design a business model with its KPIs, prove demand, and match it to the right investor',
      gainsK: 'Our solutions for investors',
      gains: [
        { t: 'Steady income, lower risk', b: 'Assets with proven demand or long contracts. Stability before size of return' },
        { t: 'Higher growth', b: 'Business models that fill a clear gap, tested before they scale to more cities' },
        { t: 'A specific sector', b: 'Hotels, resorts, residential, commercial, property management. Only what fits your criteria, with a full read of site and operations' },
        { t: 'A deal on your desk', b: 'A second opinion before you commit: risks, realistic return and how its value can rise' },
      ],
      stepsK: 'How an opportunity reaches you',
      steps: [
        { t: 'Find', b: 'Assets that never got their chance, from the field and our network' },
        { t: 'Read the place', b: 'Who needs it, what the gap is, and the timing' },
        { t: 'Design the model', b: 'The highest-return, lowest-risk use, with an operating team' },
        { t: 'Prove demand', b: 'A letter of intent, an operator or ready customers, before the pitch' },
        { t: 'Match it to you', b: 'By your goal, your sector and the risk you accept' },
      ],
      rules: ['We model the conservative case', 'We promise the realistic and work for the best'],
      cta: 'Tell us what you’re looking for',
    },
    companies: {
      id: 'companies',
      eyebrow: 'Companies',
      title: ['Same team, same resources', 'a different result'],
      lede: 'We start from your needs and goals and work on what actually moves the numbers: efficiency, profitability, customer experience and risk',
      gainsK: 'Our solutions for companies',
      gains: [
        { t: 'KPIs that rise', b: 'Every change is tied to a clear KPI, and we follow it until it holds' },
        { t: 'Higher profit and return', b: 'We find the leaks in daily details and close them, and raise the return on every riyal you spend' },
        { t: 'A customer experience that brings people back', b: 'We read your customer’s journey from the first moment and fix the moments that cost you' },
        { t: 'Clearer positioning', b: 'Your place in the market and your message, clear at first glance' },
        { t: 'Lower risk', b: 'We name the risks before they become problems, and manage the rest with a plan' },
      ],
      stepsK: 'How we work',
      steps: [
        { t: 'Read', b: 'People, numbers and the market at once' },
        { t: 'Connect', b: 'Opportunity, people, money and timing' },
        { t: 'Run', b: 'We build, train and follow through until it’s a habit' },
      ],
      tools: { sector: 'all', cta: 'Tools for every business' },
      cta: 'Start with a free reading of your company',
    },
    people: {
      id: 'people',
      eyebrow: 'Employee experience and talent',
      title: ['A cared-for employee', 'is your first customer experience'],
      lede: 'In hospitality many teams work under pressure that wears them out, and guests feel it before management does. At KON we give employee experience the same weight as customer experience, because the employee is the foundation',
      gainsK: 'Our employee experience solutions',
      gains: [
        { t: 'Hiring the right talent', b: 'We define what the role really needs and connect you with the person who fits it, in skill and in character' },
        { t: 'A start that feels like belonging', b: 'Welcome, training and follow-up in the first 90 days, so good people don’t leave early' },
        { t: 'Work that doesn’t drain', b: 'We read shifts, schedules and seasonal pressure, and rearrange them to protect the team and the service together' },
        { t: 'A psychologist’s reading of the team', b: 'We listen to the team and learn what lifts its energy and what drains it' },
        { t: 'More loyalty, less turnover', b: 'We measure satisfaction, turnover and productivity, and follow them until they hold' },
      ],
      stepsK: 'How we go',
      steps: [
        { t: 'Listen to the team', b: 'Short, confidential sessions with staff before management' },
        { t: 'Read the environment', b: 'Shifts, pressure, leadership and training' },
        { t: 'Design the experience', b: 'From the first interview to the last day of service' },
        { t: 'Track the indicators', b: 'Satisfaction, turnover, productivity and guest ratings' },
      ],
      quote: 'An employee who is cared for truly creates, and lifts the company’s productivity, profit, growth and sustainability',
      cta: 'Let us read your team',
    },
    founders: {
      id: 'founders',
      eyebrow: 'Founders',
      title: ['It’s a beautiful idea', 'but will anyone pay for it?'],
      lede: 'We test your idea in the market before you spend on it, and build a business model with you that gets you to the first paying customer, then to investors',
      gainsK: 'Our solutions for founders',
      gains: [
        { t: 'A tested idea', b: 'We ask the market before we build, and save you time and money on what has no demand' },
        { t: 'A model that earns', b: 'Who pays, how much, and why they come back. Worked out before launch' },
        { t: 'First customers', b: 'A plan to your first paying customer, not your first follower' },
        { t: 'Investor ready', b: 'Numbers, story and a file an investor understands fast' },
        { t: 'Team and talent', b: 'KON’s talent incubator connects you with the right people' },
      ],
      tools: { sector: 'all', cta: 'Calculators for founders' },
      cta: 'Tell us your idea',
    },
    salons: {
      id: 'salons',
      eyebrow: 'Women’s salons and gyms',
      title: ['Your place deserves its own site', 'not a page among competitors'],
      lede: 'We build your salon or gym its own site with bookings, payments and team management, then work with you on what comes next: clients who return and growth that’s planned',
      gainsK: 'Our solutions for women’s salons and gyms',
      gains: [
        { t: 'Bookings without messages', b: 'Clients book and pay on your site at any hour, and WhatsApp goes back to what matters' },
        { t: 'Fewer empty slots and classes', b: 'Clear scheduling for the team and trainers, and paying at booking cuts last-minute cancellations' },
        { t: 'Know who performs best', b: 'Each stylist’s bookings, orders and reviews in numbers, so you reward results' },
        { t: 'Clients who come back', b: 'Real reviews and timely contact that bring clients back to you, not elsewhere' },
        { t: 'Growth that lasts', b: 'Positioning, branches, investment. Growth planned in numbers, not on enthusiasm' },
      ],
      compare: {
        k: 'Why not Fresha?',
        title: 'A platform serves the marketplace. Your site serves you',
        us: 'A KON site for your place',
        them: 'Fresha',
        rows: [
          ['Your page', 'A site with your name and brand, clients see only you', 'A page inside the Fresha marketplace, next to your competitors'],
          ['New clients', 'No commission on your clients', 'A fee on the first booking of every new client who finds you on the Fresha marketplace'],
          ['Cost', 'Known from day one and agreed in writing', 'A monthly subscription per team member, plus payment fees'],
          ['After set-up', 'A team that works with you on growth, positioning and investment', 'A tool you run yourself'],
        ],
        note: 'Fresha details from its official pages, December 2026, and may change',
      },
      cta: 'Let us see your salon or gym',
    },
    law: {
      id: 'law',
      eyebrow: 'Law firms',
      title: ['Your time for cases', 'not for calls'],
      lede: 'We build your firm its own site with bookings, payments and orderly appointments, and get case updates to your client without you picking up the phone',
      gainsK: 'Our solutions for law firms',
      gains: [
        { t: 'A site in your firm’s name', b: 'An official presence worthy of the firm, that takes each client to the right service' },
        { t: 'Booking at any hour', b: 'Clients choose and pay for their appointment themselves, and scattered WhatsApp threads end' },
        { t: 'A file for every case', b: 'Hearings, memos and updates in one place, in order' },
        { t: 'Updates that write themselves', b: 'After each hearing or filing, AI drafts a short summary. The lawyer reviews and sends it' },
        { t: 'Hours back', b: 'Fewer follow-up calls, more time for advocacy and new clients' },
      ],
      rules: [
        'These are technology and operations services for the firm. Advice and representation come from the licensed lawyer',
        'We take no share of your fees and no amount per client',
      ],
      cta: 'Let us put your firm in order',
    },
    tools: {
      id: 'tools',
      eyebrow: 'Tools and calculators',
      title: ['Work it out yourself', 'before you talk to anyone'],
      lede: 'Free tools that give you a real number now, for every sector',
      gainsK: '',
      gains: [],
      cta: 'Start the free reading',
    },
  },
  team: {
    eyebrow: 'The team',
    title: 'Experience across 11+ sectors',
    lede: 'Each of us comes from the field, and we work as one team on your business',
    members: [
      { name: 'Fahad Alsharif', role: 'Real estate', b: '20+ years in real estate: highest and best use studies, sales and marketing', initials: 'F' },
      { name: 'Mousa Albarnawi', role: 'Hospitality and tourism', b: 'Resort and tourism facility operations, hotels and hotel investment, sales', initials: 'M' },
      { name: 'Ammar Takar', role: 'Operations', b: 'Operations manager: efficiency and development', initials: 'A' },
      { name: 'Yahya Rabea', role: 'Retail', b: 'The retail sector and business models', initials: 'Y' },
      { name: 'Abdulrahman Bilder', role: 'Technology', b: 'AI, automation, internal systems and websites', initials: 'A' },
      { name: 'Bashar Takar', role: 'Customer experience', b: 'Takes customer experience to its highest level', initials: 'B' },
      { name: 'Saeed Awati', role: 'Creative', b: 'Cinematic creative director for advertising', initials: 'S' },
    ],
    purposeK: 'What we work on',
    purpose: [
      'We start from your needs and goals',
      'We raise KPIs, profitability and return on investment',
      'We improve the customer experience',
      'We sharpen your positioning',
      'We reduce risk and manage what remains',
    ],
    seal: 'We create value where there was none',
  },
  founderRole: {
    k: 'Current role',
    t: 'Senior Manager, VIP Transportation',
    s: 'AFC Asian Cup 2027 · Local Organising Committee',
  },
  pageCta: { t: 'Every reading starts with a session', b: '30 minutes, free, no commitment', go: 'Book your session' },
  solK: 'Dedicated solutions',
  solMore: { t: 'These are some of our solutions, not all of them', b: 'Every challenge has a solution. If yours isn’t here, we design one for it', go: 'Tell us your challenge' },
  back: 'Home',
  toolsK: 'Related tools',
}

export const launch: Record<'ar' | 'en', LaunchCopy> = { ar, en }
