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
  lede: 'نجلس معك، نفهم وش تحتاج، ونمشي معك كل شهر بهدوء. انت تعتمد القرار، واحنا ننفّذ ونقيس',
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
    { t: 'جلسة قرار مع المؤسس', b: 'نراجع الأرقام ونقرر الخطوة الجاية سوا', more: "جلسة كل شهر مع خالد نفسه. نفتح أرقام الشهر، نشوف وش مشى ووش وقف، ونطلع بقرار واحد واضح: وش نسوي، ومين ينفذ، ومتى. ساعاتها حسب الباقة: 4 أو 8 أو 14 ساعة" },
    { t: 'خطة 90 يوم', b: 'وش نسوي، ومتى، ومين، وكيف نقيس', more: "خطة مكتوبة لثلاث شهور: أهدافك بالأرقام، الخطوات أسبوع بأسبوع، مين المسؤول عن كل خطوة، وكيف نعرف إنها نجحت. نراجعها كل شهر ونعدّلها على اللي صار فعلًا" },
    { t: 'لوحة مؤشرات حيّة', b: 'تشوف المبيعات والتكلفة والعملاء في مكان واحد', more: "شاشة وحدة تجمع أهم أرقامك: المبيعات، التكلفة، العملاء، والتشغيل. تفتحها من جوالك وتعرف وين واقف، بدون ما تنتظر تقرير آخر الشهر" },
    { t: 'فريق تنفيذ', b: 'تسويق، مبيعات، تشغيل، وتقنية', more: "ما نكتفي بالنصيحة. فريقنا يشتغل معك في التسويق والمبيعات والتشغيل والتقنية، بساعات شهرية محددة حسب الباقة: 20 أو 50 أو 110 ساعة. بدون توظيف ولا تأمينات" },
    { t: 'إعلانات ومحتوى', b: 'صور وفيديو بالذكاء الاصطناعي كل شهر', more: "صور وفيديوهات إعلانية بهوية علامتك، نصنعها بالذكاء الاصطناعي بجودة استوديو وبدون تصوير. جاهزة لحساباتك وحملاتك كل شهر" },
    { t: 'تقرير أثر بالريال', b: 'كم وفّرنا لك، وكم زاد ربحك، وكم رجع لك على كل ريال', more: "آخر كل شهر يوصلك تقرير قصير وواضح: كم وفّرنا لك، كم زاد ربحك، وكم رجع لك على كل ريال دفعته. أرقام، مو كلام عام" },
  ],
  tiersK: 'ثلاث طرق نمشي فيها معك',
  tiers: [
    {
      n: 'الأساس',
      price: '8,800',
      unit: 'ريال شهريًا',
      for: 'لشركة تبي ترتّب أرقامها وتبدأ صح',
      list: ['4 ساعات مع المؤسس', '20 ساعة من الفريق', 'خطة 90 يوم ولوحة مؤشرات', 'تحسين سريع كل ربع'],
      min: 'أقل مدة 3 شهور',
    },
    {
      n: 'النمو',
      price: '18,500',
      unit: 'ريال شهريًا',
      for: 'لشركة تبي تكبر بسرعة وبدون فوضى',
      list: ['8 ساعات مع المؤسس', '50 ساعة من الفريق', 'تسويق ومبيعات وتشغيل', 'إعلانات ومحتوى كل شهر'],
      min: 'أقل مدة 6 شهور',
      hot: 'ننصحك فيه',
    },
    {
      n: 'الشريك',
      price: '34,000',
      unit: 'ريال شهريًا + 10% من الربح الإضافي',
      for: 'لشركة تبينا شريك استراتيجي في النتيجة',
      list: ['14 ساعة مع المؤسس', '110 ساعة من الفريق', 'نشاركك الربح اللي نضيفه فعلًا', 'سقف المشاركة بقيمة الاشتراك'],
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
  lede: 'We sit with you, understand what you need, and walk beside you every month, quietly. You make the call; we deliver and measure',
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
    { t: 'A decision session with the founder', b: 'We review the numbers and decide the next move together', more: "A monthly session with Khalid himself. We open the month's numbers, see what moved and what stalled, and leave with one clear decision: what we do, who does it, and by when. Hours depend on the plan: 4, 8 or 14." },
    { t: 'A 90-day plan', b: 'What, when, who, and how we measure it', more: "A written plan for three months: your goals in numbers, the steps week by week, who owns each step, and how we will know it worked. We review it every month and adjust it to what actually happened." },
    { t: 'A live KPI dashboard', b: 'Sales, cost and customers in one place', more: "One screen with the numbers that matter: sales, cost, customers and operations. Open it on your phone and know where you stand, without waiting for a month-end report." },
    { t: 'A delivery team', b: 'Marketing, sales, operations and tech', more: "Not just advice. Our team works with you on marketing, sales, operations and tech, with set monthly hours by plan: 20, 50 or 110. No hiring, no payroll." },
    { t: 'Ads and content', b: 'AI images and video every month', more: "Ad images and video in your brand's identity, made with AI at studio quality and without a shoot. Ready for your accounts and campaigns every month." },
    { t: 'An impact report in riyals', b: 'What we saved, what we added, and the return on every riyal', more: "At the end of every month, a short, clear report: what we saved you, how much your profit grew, and what came back on every riyal you paid. Numbers, not general talk." },
  ],
  tiersK: 'Three ways to walk together',
  tiers: [
    { n: 'Core', price: '8,800', unit: 'SAR a month', for: 'To get your numbers in order and start right', list: ['4 hours with the founder', '20 team hours', '90-day plan and KPI dashboard', 'One quick win every quarter'], min: '3-month minimum' },
    { n: 'Growth', price: '18,500', unit: 'SAR a month', for: 'To grow fast without the chaos', list: ['8 hours with the founder', '50 team hours', 'Marketing, sales and operations', 'Ads and content every month'], min: '6-month minimum', hot: 'Recommended' },
    { n: 'Partner', price: '34,000', unit: 'SAR a month + 10% of added profit', for: 'For a strategic partner in the result', list: ['14 hours with the founder', '110 team hours', 'We share only the profit we add', 'Share capped at the fee'], min: '6-month minimum' },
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
