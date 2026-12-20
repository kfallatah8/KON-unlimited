// Round 19: the core offer on the home page. KON as the company's external development department,
// paid monthly. Value stack, the cost of building it in-house as the anchor, three tiers, the
// guarantee and the budget bonus. Prices are the Master Plan 2027 tiers; the guarantee and the
// budget bonus are proposals khalid approves before the site goes live.

export interface OfferCopy {
  k: string
  title: [string, string]
  lede: string
  anchor: {
    them: { k: string; t: string; rows: string[]; total: string; note: string }
    us: { k: string; t: string; rows: string[]; total: string; note: string }
  }
  stackK: string
  stack: { t: string; b: string; more: string }[]
  tiersK: string
  tiers: { n: string; price: string; unit: string; for: string; list: string[]; min: string; hot?: string }[]
  guarantee: { k: string; t: string; b: string }
  bonus: { k: string; t: string; b: string }
  seats: string
  cta: string
  fine: string
}

const ar: OfferCopy = {
  k: 'العمل معنا',
  title: ['نكون قسم التطوير', 'اللي يكبر مع شركتك'],
  lede: 'اشتراك شهري واحد يعطيك قسم تطوير كامل: المؤسس على طاولة قرارك، فريق ينفّذ، وتقرير يقول لك بالريال وش رجع لك',
  anchor: {
    them: {
      k: 'لو بنيته داخل الشركة',
      t: 'خمس وظائف، وشهور توظيف',
      rows: ['مدير تطوير أعمال', 'محلل بيانات', 'مسوّق أداء', 'مصمم ومحتوى', 'مستشار تشغيل'],
      total: 'أكثر من 85,000 ريال',
      note: 'شهريًا، تقديريًا، غير التوظيف والتدريب ومخاطرة الاختيار',
    },
    us: {
      k: 'مع كُن',
      t: 'فريق كامل من أول أسبوع',
      rows: ['خبرة +11 قطاعًا', 'مؤسس يجلس معك على القرار', 'تنفيذ وقياس كل شهر', 'تقدر توقف بعد أقل مدة', 'بدون توظيف ولا تأمينات'],
      total: 'من 8,800 ريال',
      note: 'شهريًا، وتعرف بالريال وش رجع لك',
    },
  },
  stackK: 'وش تاخذ كل شهر',
  stack: [
    { t: 'جلسة القرار مع خالد', b: 'قرار واحد واضح كل شهر: وش نسوي، مين ينفّذ، ومتى', more: "تجلس مع المؤسس نفسه، مو مع مندوب. نفتح أرقام الشهر قدامك، نحدد وش اللي جاب فلوس ووش اللي أكلها، ونطلع بقرار مكتوب له مسؤول وموعد. 4 أو 8 أو 14 ساعة حسب الباقة" },
    { t: 'خطة 90 يوم بالأرقام', b: 'كل خطوة لها رقم ومسؤول وتاريخ', more: "مو عرض تقديمي يتخزّن في الإيميل. ورقة عمل: الهدف بالريال، الخطوات أسبوع بأسبوع، مين يسوي إيش، والرقم اللي يقول لنا نجحنا ولا لا. كل شهر نعدّلها على اللي صار فعلًا، مو على اللي توقعناه" },
    { t: 'أرقامك على جوالك', b: 'المبيعات والتكلفة والعملاء في شاشة وحدة', more: "بدل ما تسأل المحاسب وتنتظر آخر الشهر، تفتح جوالك وتعرف: كم بعت، كم صرفت، ومين العميل اللي يرجع. القرار يصير على رقم اليوم، مو على الإحساس" },
    { t: 'فريق ينفّذ، مو يكتب توصيات', b: 'تسويق، مبيعات، تشغيل، وتقنية بساعات محسوبة', more: "20 أو 50 أو 110 ساعة تنفيذ كل شهر حسب الباقة. 110 ساعة قريبة من دوام موظف متفرّغ، لكن بخبرة +11 قطاعًا، وبدون توظيف ولا تأمينات ولا فترة تجربة" },
    { t: 'إعلانات بدون تصوير', b: 'صور وفيديو بهوية علامتك كل شهر', more: "صور وفيديوهات إعلانية بهوية علامتك، نصنعها بالذكاء الاصطناعي بجودة استوديو. بدون حجز استوديو ولا مصوّر ولا انتظار أسبوعين على المونتاج. من باقة النمو وفوق" },
    { t: 'تقرير الريال', b: 'كم دفعت لنا، وكم رجع لك', more: "آخر كل شهر صفحة وحدة: كم وفّرنا لك، كم زاد ربحك، وكم رجع لك على كل ريال دفعته. وإذا الرقم ما يبرّر الاشتراك، بتشوفه قبلنا" },
  ],
  tiersK: 'ثلاث طرق نمشي فيها معك',
  tiers: [
    {
      n: 'الأساس',
      price: '8,800',
      unit: 'ريال شهريًا',
      for: 'لشركة قرارها بالإحساس. بعد 90 يوم تعرف وين يضيع ربحك، وأي عميل يستاهل، ووش أول قرار',
      list: ['4 ساعات قرار مع خالد كل شهر', '20 ساعة تنفيذ من الفريق', 'خطة 90 يوم بالأرقام وأرقامك على جوالك', 'تحسين واحد تقيسه بالريال كل ربع'],
      min: 'أقل مدة 3 شهور',
    },
    {
      n: 'النمو',
      price: '18,500',
      unit: 'ريال شهريًا',
      for: 'لشركة عندها طلب وتبي تبيع أكثر، بقسم تسويق ومبيعات ما احتاجت توظّفه',
      list: ['8 ساعات قرار مع خالد كل شهر', '50 ساعة تنفيذ: تسويق ومبيعات وتشغيل', 'إعلانات ومحتوى بهويتك كل شهر بدون تصوير', 'كل اللي في الأساس'],
      min: 'أقل مدة 6 شهور',
      hot: 'ننصحك فيه',
    },
    {
      n: 'الشريك',
      price: '34,000',
      unit: 'ريال شهريًا + 10% من الربح الإضافي',
      for: 'لشركة تبينا نشيل النتيجة معها. نتفق على رقم البداية كتابة، وما ناخذ إلا من اللي زاد فوقه',
      list: ['14 ساعة قرار مع خالد كل شهر', '110 ساعة تنفيذ، قريب من موظف متفرّغ', '10% من الربح الإضافي فقط', 'سقف المشاركة قيمة الاشتراك، ولا ريال فوقه'],
      min: 'أقل مدة 6 شهور',
    },
  ],
  guarantee: {
    k: 'ضمان كُن',
    t: 'أول 30 يوم عليك نتيجة واضحة، ولا الشهر الثاني علينا',
    b: 'خطة 90 يوم، ولوحة مؤشراتك، وأول تحسين تقدر تقيسه. ما شفتها؟ نكمل الشهر الثاني بدون مقابل',
  },
  bonus: {
    k: 'لميزانية 2027',
    t: 'حطّنا بندًا ثابتًا في ميزانيتك',
    b: 'أي اتفاق سنوي قبل 31 يناير 2027 ياخذ «قراءة كُن» الكاملة هدية، وقيمتها 9,500 ريال',
  },
  seats: 'نقبل عدد محدود من الشركات كل ربع، عشان كل شريك ياخذ حقه كامل',
  cta: 'احجز جلسة القرار',
  fine: 'الأسعار قبل ضريبة القيمة المضافة',
}

const en: OfferCopy = {
  k: 'Work with us',
  title: ['Your development department', 'that grows with your company'],
  lede: 'One monthly fee buys you a whole development department: the founder at your decision table, a team that delivers, and a report that shows in riyals what came back',
  anchor: {
    them: {
      k: 'Built in-house',
      t: 'Five roles and months of hiring',
      rows: ['Business development manager', 'Data analyst', 'Performance marketer', 'Designer and content', 'Operations consultant'],
      total: 'SAR 85,000+',
      note: 'a month, estimated, before hiring, training and the risk of the wrong hire',
    },
    us: {
      k: 'With KON',
      t: 'A full team from week one',
      rows: ['Experience in 11+ sectors', 'A founder at the decision table', 'Delivery and measurement every month', 'Stop after the minimum term', 'No hiring, no payroll'],
      total: 'From SAR 8,800',
      note: 'a month, with the return shown in riyals',
    },
  },
  stackK: 'What you get every month',
  stack: [
    { t: 'The decision session with Khalid', b: 'One clear decision a month: what we do, who does it, and by when', more: "You sit with the founder himself, not an account manager. We open the month's numbers in front of you, find what brought money in and what ate it, and leave with a written decision that has an owner and a date. 4, 8 or 14 hours depending on the plan." },
    { t: 'A 90-day plan in numbers', b: 'Every step has a number, an owner and a date', more: "Not a slide deck that dies in your inbox. A working sheet: the goal in riyals, the steps week by week, who does what, and the number that tells us whether it worked. Every month we adjust it to what actually happened, not to what we expected." },
    { t: 'Your numbers on your phone', b: 'Sales, cost and customers on one screen', more: "Instead of asking the accountant and waiting for month end, you open your phone and know: what you sold, what you spent, and which customers come back. Decisions run on today's number, not on a feeling." },
    { t: 'A team that delivers, not one that writes recommendations', b: 'Marketing, sales, operations and tech, in counted hours', more: "20, 50 or 110 delivery hours a month depending on the plan. 110 hours is close to one full-time employee, with experience across 11+ sectors and no hiring, payroll or probation." },
    { t: 'Ads without a shoot', b: 'Images and video in your brand, every month', more: "Ad images and video in your brand's identity, made with AI at studio quality. No studio booking, no photographer, no two-week wait for the edit. From the Growth plan up." },
    { t: 'The riyal report', b: 'What you paid us, and what came back', more: "At the end of every month, one page: what we saved you, how much your profit grew, and what came back on every riyal you paid. If the number doesn't justify the fee, you will see it before we do." },
  ],
  tiersK: 'Three ways to walk together',
  tiers: [
    { n: 'Core', price: '8,800', unit: 'SAR a month', for: 'For a company deciding on gut feel. In 90 days you know where your profit leaks, which customers are worth it, and your first move', list: ['4 decision hours with Khalid a month', '20 delivery hours from the team', '90-day plan in numbers, your numbers on your phone', 'One improvement a quarter, measured in riyals'], min: '3-month minimum' },
    { n: 'Growth', price: '18,500', unit: 'SAR a month', for: 'For a company with demand that wants to sell more, with a marketing and sales department it never had to hire', list: ['8 decision hours with Khalid a month', '50 delivery hours: marketing, sales, operations', 'Ads and content in your brand monthly, no shoot', 'Everything in Core'], min: '6-month minimum', hot: 'Recommended' },
    { n: 'Partner', price: '34,000', unit: 'SAR a month + 10% of added profit', for: 'For a company that wants us to carry the result with it. We agree the starting number in writing and only share what grows above it', list: ['14 decision hours with Khalid a month', '110 delivery hours, close to a full-time hire', '10% of the added profit only', 'Share capped at the fee, not a riyal more'], min: '6-month minimum' },
  ],
  guarantee: {
    k: 'The KON guarantee',
    t: 'A clear result in your first 30 days, or month two is on us',
    b: 'A 90-day plan, your KPI dashboard and a first measurable improvement. If you don’t see them, we work month two free',
  },
  bonus: {
    k: 'For your 2027 budget',
    t: 'Make us a fixed line in your budget',
    b: 'Any annual agreement signed before 31 January 2027 includes the full KON Reading, worth SAR 9,500',
  },
  seats: 'We take on a limited number of companies each quarter, so every partner gets our full attention',
  cta: 'Book the decision session',
  fine: 'Prices exclude VAT',
}

export const offer: Record<'ar' | 'en', OfferCopy> = { ar, en }
