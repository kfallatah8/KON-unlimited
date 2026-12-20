// «كُن بوضوح» homepage (branch kon-clear, khalid 2026-12-20: "visitors didn't understand anything").
// Sales-copy rebuild of the home story. Order follows how a stranger meets a new kind of company:
// 1 name the category in one plain sentence, 2 anchor it to something they already know,
// 3 let them recognise their own problem, 4 show what they get in their hands, 5 show the steps,
// 6 one illustrative example, 7 answer the doubts. Only facts already on the site are used
// (30-minute free session, 4,200+ hours, 11+ sectors, tiers, the approved 30-day promise).
// Source keeps normal punctuation; scripts/arclean.mjs strips commas, full stops and tashkeel at build.

export interface ClearCopy {
  hero: { kicker: string; title: [string, string]; sub: string; cue: string }
  brief: { k: string; title: string; rows: { q: string; a: string }[] }
  like: {
    k: string
    title: string
    lede: string
    others: { who: string; gives: string; misses: string }[]
    us: { who: string; gives: string; plus: string }
  }
  signs: { k: string; title: string; lede: string; items: { pain: string; fix: string }[]; fixLabel: string }
  what: {
    k: string
    title: string
    lede: string
    stages: { k: string; title: string; body: string; holdLabel: string; hold: string }[]
  }
  how: {
    k: string
    title: string
    lede: string
    steps: { when: string; title: string; body: string }[]
    promise: string
  }
  example: {
    k: string
    title: string
    note: string
    rows: { k: string; t: string }[]
    link: { label: string; href: string }
  }
  doors: { k: string; title: string; lede: string }
  faq: { k: string; title: string; items: { q: string; a: string }[] }
  nav: { href: string; label: string }[]
}

const ar: ClearCopy = {
  hero: {
    kicker: 'مو كل قيمة تبان من أول نظرة',
    title: ['في شغلك فلوس تضيع بصمت', 'نلقاها ونرجّعها لك'],
    sub: 'كُن شركة سعودية لتطوير الأعمال. نصير قسم التطوير في شركتك، من برّا: نقرأ أرقامك وعملاءك، نبني اللي يسكّر الثغرات، ونشتغل مع فريقك لين يبان الفرق بالريال',
    cue: 'افهمنا في دقيقة',
  },
  brief: {
    k: 'كُن في دقيقة',
    title: 'كل اللي تحتاج تعرفه، في خمسة أسطر',
    rows: [
      { q: 'مين احنا؟', a: 'فريق سعودي يقوده أخصائي نفسي ورائد أعمال، بأكثر من 4,200 ساعة استشارية وخبرة في أكثر من 11 قطاع' },
      { q: 'وش نسوي؟', a: 'نكبّر دخل الشركة وربحها: نكتشف وين يضيع، نبني اللي يرجّعه، ونشغّله مع فريقك' },
      { q: 'لمين؟', a: 'لشركة شغّالة وعندها عملاء، بس ربحها أقل من تعبها، أو تبي تكبر وما تدري من وين تبدأ' },
      { q: 'كيف نشتغل معك؟', a: 'اشتراك شهري مثل أي قسم داخل شركتك، أو شراكة ما ناخذ فيها إلا من الربح الزايد' },
      { q: 'وش اللي يفرقنا؟', a: 'نبدأ من الإنسان اللي ورا الرقم، وما نسلّم تقرير ونمشي. نبني وننفّذ ونقيس، وآخر كل شهر تعرف بالريال وش رجع لك' },
    ],
  },
  like: {
    k: 'أقرب تشبيه',
    title: 'مثل مكتب المحاسبة الخارجي، بس للنمو',
    lede: 'المحاسب يرتّب فلوسك، والمحامي يحمي عقودك، وكُن يكبّر شغلك. فريق كامل يشتغل لك من برّا، بدون توظيف ولا تأمينات',
    others: [
      { who: 'موظف تطوير أعمال', gives: 'شخص واحد بخبرة قطاع واحد', misses: 'وشهور توظيف وتجربة قبل ما تعرف إذا ناسبك' },
      { who: 'وكالة تسويق', gives: 'إعلانات ومحتوى ومتابعين', misses: 'ونجاحها يقاس بالمشاهدات، مو بربحك' },
      { who: 'مستشار', gives: 'تشخيص وتوصيات مكتوبة', misses: 'والتنفيذ يبقى عليك وعلى فريقك' },
    ],
    us: {
      who: 'كُن',
      gives: 'يكتشف، ويبني، وينفّذ معك كل شهر',
      plus: 'والمقياس واحد: كم رجع لك على كل ريال',
    },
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
      { pain: 'كل شي يمشي علي، ولو غبت يوم وقف الشغل', fix: 'نحوّل اللي في راسك لأنظمة وإجراءات يشغّلها فريقك بدونك' },
      { pain: 'عندي فكرة توسّع أو فرع جديد، وما أدري من وين أبدأ', fix: 'ندرسها بالأرقام قبل ما تصرف ريال، ونربطك بالناس والتمويل الصح' },
      { pain: 'الفريق مشغول طول اليوم، والنتيجة ما تتحرك', fix: 'نشيل اللي يعطّلهم، ونعطي كل واحد رقم واضح هو المسؤول عنه' },
    ],
  },
  what: {
    k: 'وش نسوي بالضبط',
    title: 'ثلاث مراحل، وكل مرحلة تطلع منها بشي في يدك',
    lede: 'كل مرحلة لها تسليم واضح تشوفه وتستخدمه، مو وعود ولا عروض تقديمية',
    stages: [
      {
        k: 'نكتشف',
        title: 'قراءة كُن',
        body: 'نجلس معك ومع فريقك، ونقرأ أرقامك وعملاءك ومنافسينك بأدوات علم النفس التسويقي وسلوك المستهلك. لأن ورا كل رقم قرار إنسان',
        holdLabel: 'تطلع منها بـ',
        hold: 'خريطة واضحة: وين يضيع دخلك، وش الفرص اللي ما انتبهت لها، ووش أول ثلاث خطوات',
      },
      {
        k: 'نبني',
        title: 'الأنظمة',
        body: 'نبني الأدوات اللي تسكّر الثغرات: موقع يبيع، حجز ومتابعة عملاء، أرقامك على جوالك، إعلانات بهويتك، وأنظمة كاملة مفصّلة على قطاعك',
        holdLabel: 'تطلع منها بـ',
        hold: 'أدوات شغّالة باسم شركتك وبيد فريقك، مو ملفات تنحفظ في الإيميل',
      },
      {
        k: 'نشغّل',
        title: 'التنفيذ والربط',
        body: 'ننفّذ مع فريقك كل شهر، وندرّبهم لين يصير الجديد عادة. ونفتح لك الباب للناس الصح: عملاء، وشركاء، ومستثمرين',
        holdLabel: 'تطلع منها بـ',
        hold: 'نتيجة تنقاس كل شهر، وفريق يكمّل الطريق حتى بعدنا',
      },
    ],
  },
  how: {
    k: 'كيف يمشي الشغل معنا',
    title: 'من أول مكالمة لأول نتيجة',
    lede: 'خمس خطوات، وفي كل وحدة تعرف وين واقف ووش الجاي',
    steps: [
      { when: 'اليوم', title: 'جلسة القرار', body: '30 دقيقة مجانًا. تحكي لنا وين واقف، ونقول لك بصراحة إذا نقدر نفيدك أو لا' },
      { when: 'بعد الجلسة', title: 'القراءة', body: 'نقرأ شغلك من الداخل، ونحط قدامك الثغرات والفرص بالأرقام' },
      { when: 'بعد القراءة', title: 'خطة 90 يوم', body: 'الهدف بالريال، والخطوات أسبوع بأسبوع، ولكل خطوة مسؤول وتاريخ' },
      { when: 'كل شهر', title: 'التنفيذ', body: 'جلسة قرار مع خالد، وفريق ينفّذ بساعات محسوبة: تسويق، مبيعات، تشغيل، وتقنية' },
      { when: 'آخر كل شهر', title: 'تقرير الريال', body: 'صفحة وحدة: كم دفعت لنا، وكم رجع لك' },
    ],
    promise: 'وإذا ما شفت نتيجة واضحة في أول 30 يوم، الشهر الثاني علينا',
  },
  example: {
    k: 'مثال يوضح الصورة',
    title: 'صالون نسائي: العميلة تجي مرة وتختفي',
    note: 'مثال توضيحي لطريقة الشغل، مو قصة عميل',
    rows: [
      { k: 'اللي يبان', t: 'الصالون مليان في المواسم وفاضي باقي الشهر، والإعلانات ما تغيّر شي' },
      { k: 'اللي نقراه', t: 'العميلة ما نست الخدمة، نست الموعد. ومحد ذكّرها، ولا أحد يعرف متى آخر زيارة لها' },
      { k: 'اللي نبنيه', t: 'حجز من الجوال بثواني، تذكير بموعدها الجاي، وشاشة تعرّفك مين غابت ومتى' },
      { k: 'اللي تمسكه بعد 90 يوم', t: 'تعرف كل عميلة ومتى موعد رجعتها، والمواعيد الفاضية لها خطة تعبّيها' },
    ],
    link: { label: 'شوف حل الصالونات كامل', href: '#/salons' },
  },
  doors: {
    k: 'قطاعك',
    title: 'لكل قطاع حلول مفصّلة عليه',
    lede: 'اختر قطاعك، وشوف بالضبط وش نسوي فيه',
  },
  faq: {
    k: 'أسئلة توضّح الصورة',
    title: 'اللي يسأله أغلب الناس قبل ما يبدون',
    items: [
      { q: 'يعني انتم وكالة تسويق؟', a: 'لا. التسويق جزء من شغلنا، بس نبدأ قبله. نشوف وين المشكلة فعلًا، وكثير مرات تكون في التسعير أو التشغيل أو تجربة العميل، مو في الإعلان' },
      { q: 'وش الفرق بينكم وبين المستشار؟', a: 'المستشار يعطيك رأي ويمشي. احنا نعطيك الرأي، ونبني الأدوات، وننفّذ مع فريقك، ونقيس النتيجة كل شهر' },
      { q: 'شركتي صغيرة، تناسبني؟', a: 'إذا عندك عملاء وشغلك يمشي، نعم. باقة الأساس معمولة لهذا. وإذا لسا فكرة، عندنا مسار خاص لروّاد الأعمال' },
      { q: 'لازم أوظّف أحد أو أغيّر فريقي؟', a: 'لا. نشتغل مع فريقك الحالي وندرّبه، واللي ناقص نكمّله من فريقنا' },
      { q: 'كم التكلفة؟', a: 'الجلسة الأولى مجانية. بعدها الاشتراك الشهري يبدأ من 8,800 ريال، والتفاصيل في قسم العمل معنا' },
      { q: 'متى أشوف نتيجة؟', a: 'خطة الـ90 يوم تحدد أول نتيجة بالريال وموعدها من البداية. وإذا ما شفت نتيجة واضحة في أول 30 يوم، الشهر الثاني علينا' },
      { q: 'كيف أتأكد إن فلوسي ما راحت؟', a: 'آخر كل شهر يوصلك تقرير الريال: كم دفعت، وكم رجع لك. والأرقام نفسها تشوفها على جوالك طول الشهر' },
      { q: 'ليش حجر الفحم في أول الصفحة؟', a: 'الفحم والألماس من نفس المادة، والفرق ضغط صح وعين تعرف وش تشوف. هذا شغلنا: نكشف القيمة اللي موجودة في شغلك من الأساس' },
    ],
  },
  nav: [
    { href: '#what', label: 'وش نسوي' },
    { href: '#how', label: 'كيف نشتغل' },
    { href: '#work', label: 'أعمالنا' },
    { href: '#team', label: 'الفريق' },
    { href: '#offer', label: 'الأسعار' },
    { href: '#faq', label: 'أسئلة' },
  ],
}

const en: ClearCopy = {
  hero: {
    kicker: 'Not all value shows at first glance',
    title: ['Your business is quietly losing money', 'we find it and bring it back'],
    sub: 'KON is a Saudi business development firm. We become your company\'s development department, from outside: we read your numbers and your customers, build what closes the gaps, and work with your team until the difference shows in riyals',
    cue: 'Understand us in a minute',
  },
  brief: {
    k: 'KON in a minute',
    title: 'Everything you need to know, in five lines',
    rows: [
      { q: 'Who are we?', a: 'A Saudi team led by a psychologist and entrepreneur, with 4,200+ consulting hours and experience across 11+ sectors' },
      { q: 'What do we do?', a: 'We grow companies\' revenue and profit. We find where it leaks, build what brings it back, and run it with you' },
      { q: 'Who is it for?', a: 'A working company with customers that feels its profit is smaller than its effort, or wants to grow and doesn\'t know where to start' },
      { q: 'How do you work with us?', a: 'A monthly subscription, like any department inside your company, or a partnership where we only share the added profit' },
      { q: 'What makes us different?', a: 'We start with the person behind the number, and we don\'t hand you a report and leave. We build, execute and measure, and at the end of every month you see in riyals what came back' },
    ],
  },
  like: {
    k: 'The closest comparison',
    title: 'Like an outside accounting firm, but for growth',
    lede: 'Your accountant organises your money and your lawyer protects your contracts. KON grows your business. A full team working for you from outside, with no hiring',
    others: [
      { who: 'A business development hire', gives: 'One person\'s time and one sector\'s experience', misses: 'and months of hiring and trial before any effect' },
      { who: 'A marketing agency', gives: 'Ads, content and followers', misses: 'and it measures views, not profit' },
      { who: 'A consultant', gives: 'A diagnosis and written advice', misses: 'and the execution falls back on you and your team' },
    ],
    us: {
      who: 'KON',
      gives: 'It finds, it builds, and it executes with you every month',
      plus: 'One measure: how much came back for every riyal',
    },
  },
  signs: {
    k: 'Sound familiar?',
    title: 'If one of these sounds like you, we can help',
    lede: 'The sentences we hear most from owners in the first session',
    fixLabel: 'What we do',
    items: [
      { pain: 'Sales go up and profit stays where it was', fix: 'We find where profit leaks in cost, pricing and operations, and close it' },
      { pain: 'Customers come once and never return', fix: 'We read the customer journey through consumer behaviour and build what brings them back' },
      { pain: 'I spend on ads and don\'t know what brought the customer', fix: 'We tie every ad riyal to a customer and a sale, on your phone' },
      { pain: 'Everything runs through me, one day off and work stops', fix: 'We turn what is in your head into systems your team can run' },
      { pain: 'I have an expansion idea and don\'t know where to start', fix: 'We study it in numbers before you spend, and connect you to the right people and funding' },
      { pain: 'The team is busy all day and the result doesn\'t move', fix: 'We remove what slows them and give each person a number they own' },
    ],
  },
  what: {
    k: 'What we do, exactly',
    title: 'Three stages, and each one leaves something in your hands',
    lede: 'Each stage has a clear deliverable you can see and use. Not promises, not slide decks',
    stages: [
      {
        k: 'We find',
        title: 'The KON reading',
        body: 'We sit with you and your team and read your numbers, customers and competitors, with the tools of marketing psychology and consumer behaviour, because behind every number is a human decision',
        holdLabel: 'You leave with',
        hold: 'A clear map: where your income leaks, the opportunities you missed, and the first three steps',
      },
      {
        k: 'We build',
        title: 'The systems',
        body: 'We build the tools that close the gaps: a website that sells, booking and customer follow-up, your numbers on your phone, ads in your brand, and full systems made for your sector',
        holdLabel: 'You leave with',
        hold: 'Working tools in your company\'s name and in your team\'s hands, not files sitting in an inbox',
      },
      {
        k: 'We run',
        title: 'Execution and connections',
        body: 'We execute with your team every month and train them until the new way becomes habit. And we connect you to the right people: customers, partners and investors',
        holdLabel: 'You leave with',
        hold: 'A result measured every month, and a team that keeps going after us',
      },
    ],
  },
  how: {
    k: 'How working with us goes',
    title: 'From the first call to the first result',
    lede: 'Five clear steps, and at each one you know where you stand',
    steps: [
      { when: 'Today', title: 'The decision session', body: '30 minutes, free. You tell us where you stand, and we tell you honestly whether we can help' },
      { when: 'After the session', title: 'The reading', body: 'We read your business from the inside and bring you the gaps and opportunities in numbers' },
      { when: 'After the reading', title: 'A 90-day plan', body: 'The goal in riyals, the steps week by week, and an owner and a date for each step' },
      { when: 'Every month', title: 'Execution', body: 'A decision session with Khalid, and a team working counted hours: marketing, sales, operations and tech' },
      { when: 'End of each month', title: 'The riyal report', body: 'One page: what you paid us, and what came back' },
    ],
    promise: 'And if you see no clear result in the first 30 days, the second month is on us',
  },
  example: {
    k: 'An example that makes it clear',
    title: 'A women\'s salon whose clients come once and disappear',
    note: 'An illustration of how we work, not a client story',
    rows: [
      { k: 'What shows', t: 'Full in the season, empty the rest of the month, and ads change nothing' },
      { k: 'What we read', t: 'The client didn\'t forget the service, she forgot the appointment. Nobody reminded her or knew her last visit' },
      { k: 'What we build', t: 'Booking from the phone in seconds, a reminder for her next visit, and a screen that shows who is missing and since when' },
      { k: 'What you hold after 90 days', t: 'You know every client and when she is due back, and the empty slots have a plan to fill them' },
    ],
    link: { label: 'See the full salon solution', href: '#/salons' },
  },
  doors: {
    k: 'Your sector',
    title: 'Every sector has solutions made for it',
    lede: 'Pick your sector and see exactly what we do there',
  },
  faq: {
    k: 'Questions that clear it up',
    title: 'What most people ask before they start',
    items: [
      { q: 'So you are a marketing agency?', a: 'No. Marketing is part of our work, but we start before it. We find where the problem really is, and often it sits in pricing, operations or customer experience, not in the ads' },
      { q: 'How are you different from a consultant?', a: 'A consultant gives an opinion and leaves. We give the opinion, build the tools, execute with your team and measure the result every month' },
      { q: 'My company is small, is this for me?', a: 'If you have customers and the business runs, yes. The Foundation plan is made for that. If it\'s still an idea, we have a path for founders' },
      { q: 'Do I need to hire or change my team?', a: 'No. We work with your current team and train it, and we fill what is missing from ours' },
      { q: 'What does it cost?', a: 'The first session is free. After that the monthly subscription starts at 8,800 SAR, details in the Work with us section' },
      { q: 'When will I see a result?', a: 'The 90-day plan sets the first result in riyals and its date from day one. And if you see no clear result in the first 30 days, the second month is on us' },
      { q: 'How do I know my money wasn\'t wasted?', a: 'At the end of each month you get the riyal report: what you paid and what came back. And you see the same numbers on your phone all month' },
      { q: 'Why a piece of coal at the top of the page?', a: 'Coal and diamond are the same matter. The difference is the right pressure and an eye that knows what to look for. That is our work: uncovering the value already in your business' },
    ],
  },
  nav: [
    { href: '#what', label: 'What we do' },
    { href: '#how', label: 'How we work' },
    { href: '#work', label: 'Work' },
    { href: '#team', label: 'Team' },
    { href: '#offer', label: 'Pricing' },
    { href: '#faq', label: 'FAQ' },
  ],
}

export const clear: Record<'ar' | 'en', ClearCopy> = { ar, en }
