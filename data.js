/* Lafta catalogue + quiz content. Partners and products are illustrative samples until real partners sign */
window.LAFTA = (function () {
  const partners = {
    oud: { name: 'دار العود', field: 'عطور وبخور', city: 'جدة' },
    bustan: { name: 'بستان', field: 'ورد ونباتات', city: 'جدة والرياض' },
    tamra: { name: 'تمرة', field: 'تمور وشوكولاتة', city: 'المدينة المنورة' },
    sukoon: { name: 'سكون', field: 'سبا وعناية', city: 'جدة' },
    rahal: { name: 'رحّال', field: 'تجارب ومغامرات', city: 'جدة والعلا' },
    warraq: { name: 'ورّاق', field: 'كتب وقرطاسية فاخرة', city: 'الرياض' },
    mihmas: { name: 'مِحماص', field: 'قهوة مختصة', city: 'جدة' },
    sanaa: { name: 'صنعة', field: 'حرف ومنزل', city: 'الأحساء' },
    nabd: { name: 'نبض', field: 'تقنية ذكية', city: 'الرياض' },
    mulhem: { name: 'مُلهم', field: 'ورش وتجارب تعلم', city: 'جدة' },
    masagh: { name: 'مصاغ', field: 'مجوهرات', city: 'المملكة', kon: true },
    basma: { name: 'بصمة كُن', field: 'طباعة ثلاثية الأبعاد', city: 'جدة', kon: true },
    aura: { name: 'أورا', field: 'تجارب العطر', city: 'جدة', kon: true },
    song: { name: 'استوديو كُن', field: 'أغان شخصية', city: 'المدينة المنورة', kon: true },
    lafta: { name: 'لفتة', field: 'بطاقات الهدايا', city: 'المملكة', kon: true }
  };

  // t = tags, g = gender fit (f, m, any), k = kids, f = fits formal relations, occ = strong occasions, kw = complaint keywords
  const gifts = [
    { id: 'oud', name: 'عود معتق في قارورة كهرمان', p: 'oud', price: 890, cat: 'عطور', t: ['oud', 'elegant', 'classic', 'tangible', 'calm'], g: 'any', f: 1, occ: ['eid', 'wedding', 'promotion'], d: 'دهن عود كمبودي معتق ثلاث سنوات في قارورة زجاج منفوخ يدويا بغطاء نحاسي' },
    { id: 'fresh', name: 'عطر نيش منعش بلمسة حمضيات', p: 'oud', price: 640, cat: 'عطور', t: ['fresh', 'elegant', 'city', 'ambitious', 'tangible'], g: 'any', f: 1, occ: ['birthday', 'graduation', 'promotion'], d: 'تركيبة خفيفة للنهار برغموت وفيتيفر وخشب أرز تثبت ثماني ساعات' },
    { id: 'aura', name: 'رحلة اكتشاف العطر', p: 'aura', price: 280, cat: 'تجارب', t: ['fresh', 'oud', 'detail', 'experience', 'fun', 'curious'], g: 'any', f: 1, occ: ['birthday', 'thanks', 'none'], d: 'خمس قوارير تجربة مختارة على ذوقه ثم يختار عطره الكامل بنفسه بعد أسبوع' },
    { id: 'mabkhara', name: 'مبخرة نحاس مع بخور فاخر', p: 'sanaa', price: 420, cat: 'منزل', t: ['oud', 'home', 'classic', 'caring', 'calm', 'hosting'], g: 'any', f: 1, occ: ['eid', 'ramadan', 'newhome', 'wedding'], d: 'مبخرة نحاس مصقول بيد حرفي من الأحساء مع مئة غرام بخور مروكي' },
    { id: 'diffuser', name: 'معطر منزل بالعود والورد الطائفي', p: 'oud', price: 310, cat: 'منزل', t: ['home', 'oud', 'calm', 'caring', 'selfcare'], g: 'any', f: 1, occ: ['newhome', 'thanks', 'none'], d: 'أعواد قصب في زجاجة مدخنة تملأ المكان برائحة هادئة لثلاثة أشهر' },
    { id: 'dates', name: 'تشكيلة تمر محشو وشوكولاتة', p: 'tamra', price: 260, cat: 'حلويات', t: ['social', 'classic', 'tangible', 'hosting', 'sweet'], g: 'any', f: 1, occ: ['eid', 'ramadan', 'thanks', 'newbaby', 'wedding'], d: 'تمر سكري ومجدول محشو بالفستق واللوز مع شوكولاتة بنكهات سعودية' },
    { id: 'dallah', name: 'دلة ونجر نحاس مع فناجين', p: 'sanaa', price: 720, cat: 'منزل', t: ['coffee', 'classic', 'social', 'home', 'hosting', 'heritage'], g: 'any', f: 1, occ: ['eid', 'newhome', 'wedding', 'promotion'], d: 'دلة نحاس بنقش حساوي مع فنجالين خزف أبيض لمجلس يليق بضيوفه' },
    { id: 'v60', name: 'عدة قهوة مختصة مع محاصيل مختارة', p: 'mihmas', price: 520, cat: 'قهوة', t: ['coffee', 'detail', 'home', 'maker', 'useful', 'curious'], g: 'any', f: 1, occ: ['birthday', 'newhome', 'graduation'], d: 'قمع ترشيح خزفي وإبريق رقبة إوزة وثلاثة محاصيل من إثيوبيا وكولومبيا واليمن' },
    { id: 'tea', name: 'طقم شاي خزفي مرسوم يدويا', p: 'sanaa', price: 610, cat: 'منزل', t: ['tea', 'home', 'classic', 'calm', 'caring', 'hosting'], g: 'any', f: 1, occ: ['mother', 'newhome', 'eid'], d: 'إبريق وفنجانان من الخزف بطلاء أخضر مريمي هادئ لجلسة العصر' },
    { id: 'journal', name: 'دفتر جلد محفور باسمه', p: 'warraq', price: 240, cat: 'قرطاسية', t: ['ambitious', 'detail', 'memory', 'useful', 'reader', 'organized'], g: 'any', f: 1, occ: ['graduation', 'promotion', 'birthday', 'thanks'], d: 'جلد طبيعي مدبوغ نباتيا بورق قطني يحفر عليه اسمه أو عبارة منك' },
    { id: 'pen', name: 'قلم حبر فاخر في علبة جوز', p: 'warraq', price: 780, cat: 'قرطاسية', t: ['ambitious', 'elegant', 'classic', 'organized', 'tangible'], g: 'any', f: 1, occ: ['graduation', 'promotion', 'thanks'], d: 'قلم حبر بريشة مطلية بالذهب يأتي في علبة خشب جوز محفورة' },
    { id: 'books', name: 'صندوق كتب مختار على ذوقه', p: 'warraq', price: 330, cat: 'كتب', t: ['reader', 'calm', 'detail', 'curious'], g: 'any', f: 1, occ: ['birthday', 'none', 'graduation', 'get-well'], d: 'ثلاثة كتب يختارها قارئ محترف بناء على إجاباتك عنه مع رسالة تشرح كل اختيار' },
    { id: 'headphones', name: 'سماعات عازلة للضوضاء', p: 'nabd', price: 1400, cat: 'تقنية', t: ['tech', 'practical', 'travel', 'city', 'useful', 'music'], g: 'any', f: 0, occ: ['graduation', 'birthday', 'promotion'], kw: ['ضوضاء', 'ازعاج', 'إزعاج', 'سفر', 'تركيز', 'دوام'], d: 'عزل نشط للضوضاء وبطارية أربعين ساعة بلون رملي هادئ' },
    { id: 'lamp', name: 'مصباح شروق يوقظه بهدوء', p: 'nabd', price: 380, cat: 'تقنية', t: ['tech', 'selfcare', 'calm', 'useful', 'home'], g: 'any', f: 1, occ: ['birthday', 'none', 'get-well'], kw: ['نوم', 'أرق', 'سهر', 'تعب', 'منبه', 'صحيان'], d: 'ضوء يحاكي الشروق قبل المنبه بثلاثين دقيقة ويهدئ المساء بضوء دافئ' },
    { id: 'camera', name: 'كاميرا فورية مع أفلام', p: 'nabd', price: 520, cat: 'تقنية', t: ['fun', 'social', 'memory', 'artistic', 'tech', 'travel'], g: 'any', f: 0, occ: ['birthday', 'graduation', 'wedding'], d: 'صورة مطبوعة في يده خلال ثوان مع ثلاثين فيلما لأول رحلة' },
    { id: 'massage', name: 'جهاز مساج للعضلات', p: 'nabd', price: 690, cat: 'عناية', t: ['sporty', 'practical', 'selfcare', 'tech', 'useful'], g: 'any', f: 0, occ: ['birthday', 'none', 'get-well'], kw: ['ظهر', 'رقبة', 'كتف', 'عضل', 'ألم', 'وجع', 'نادي', 'تمرين', 'شد'], d: 'خمس سرعات وأربعة رؤوس هادئ الصوت يرتاح بعد يوم طويل أو تمرين' },
    { id: 'padel', name: 'مضرب بادل احترافي مع كرات', p: 'nabd', price: 980, cat: 'رياضة', t: ['sporty', 'social', 'fun', 'competitive'], g: 'any', f: 0, occ: ['birthday', 'graduation'], kw: ['بادل', 'رياضة', 'نادي', 'وزن'], d: 'مضرب كربون خفيف بتوازن متوسط مناسب للمتوسط والمتقدم' },
    { id: 'spa', name: 'يوم سبا كامل لشخصين', p: 'sukoon', price: 1200, cat: 'تجارب', t: ['selfcare', 'calm', 'experience', 'together'], g: 'any', f: 0, occ: ['birthday', 'mother', 'wedding', 'anniversary', 'get-well'], kw: ['تعب', 'ضغط', 'توتر', 'إرهاق', 'ارهاق', 'مشغول', 'دوام', 'ظهر'], d: 'حمام مغربي ومساج بالأحجار الدافئة وغداء خفيف في جناح خاص' },
    { id: 'desert', name: 'ليلة تخييم فاخرة في البر', p: 'rahal', price: 1600, cat: 'تجارب', t: ['desert', 'adventurous', 'experience', 'social', 'together', 'heritage'], g: 'any', f: 0, occ: ['birthday', 'anniversary', 'none'], kw: ['ملل', 'روتين', 'طلعة', 'كشتة', 'بر'], d: 'خيمة مجهزة وعشاء على الحطب وجلسة نجوم مع مرشد في ضواحي العلا' },
    { id: 'dive', name: 'رحلة غوص في البحر الأحمر', p: 'rahal', price: 950, cat: 'تجارب', t: ['adventurous', 'sporty', 'travel', 'experience', 'curious'], g: 'any', f: 0, occ: ['birthday', 'graduation', 'none'], kw: ['ملل', 'روتين', 'بحر', 'مغامرة'], d: 'غوصة تعريفية بمرافقة مدرب معتمد بين الشعاب قرب جدة مع صور تحت الماء' },
    { id: 'pottery', name: 'ورشة فخار لشخصين', p: 'mulhem', price: 360, cat: 'تجارب', t: ['artistic', 'maker', 'experience', 'calm', 'together'], g: 'any', f: 0, occ: ['birthday', 'anniversary', 'none'], kw: ['ملل', 'ضغط', 'توتر', 'روتين'], d: 'ساعتان على عجلة الفخار وتصلكم قطعكم بعد الحرق والتلوين' },
    { id: 'cooking', name: 'ورشة طبخ مع شيف', p: 'mulhem', price: 550, cat: 'تجارب', t: ['cook', 'social', 'experience', 'fun', 'together', 'hosting'], g: 'any', f: 0, occ: ['birthday', 'anniversary', 'newhome'], d: 'ثلاثة أطباق من المطبخ المتوسطي مع شيف في مطبخ مفتوح ثم عشاء على المائدة' },
    { id: 'pendant', name: 'قلادة ذهب عيار ٢١ بحرف اسمها', p: 'masagh', price: 1900, cat: 'مجوهرات', t: ['elegant', 'memory', 'tangible', 'caring', 'classic'], g: 'f', f: 0, occ: ['birthday', 'mother', 'wedding', 'anniversary', 'graduation', 'newbaby'], d: 'قرص ذهب مصقول يحفر عليه الحرف الأول من اسمها مع سلسلة رفيعة بطول قابل للتعديل' },
    { id: 'cufflinks', name: 'أزرار أكمام ذهب ومينا', p: 'masagh', price: 2400, cat: 'مجوهرات', t: ['elegant', 'classic', 'ambitious', 'tangible', 'organized'], g: 'm', f: 1, occ: ['wedding', 'promotion', 'graduation'], d: 'زوج أزرار ذهب بمينا خضراء داكنة لثوب المناسبات والبشت' },
    { id: 'basma', name: 'مجسم ذكرى ثلاثي الأبعاد', p: 'basma', price: 650, cat: 'ذكرى', t: ['memory', 'artistic', 'detail', 'fun', 'caring'], g: 'any', f: 0, occ: ['wedding', 'newhome', 'anniversary', 'newbaby', 'mother'], d: 'نطبع بيتكم الأول أو مكانا يجمعكم مجسما صغيرا من صورة ترسلها' },
    { id: 'vinyl', name: 'أغنية باسمه من فناني كُن', p: 'song', price: 2500, cat: 'ذكرى', t: ['memory', 'fun', 'music', 'experience', 'artistic', 'caring'], g: 'any', f: 0, occ: ['birthday', 'wedding', 'anniversary', 'mother', 'graduation'], d: 'أغنية قصيرة تكتب من قصتكم ويؤديها فنان من فناني كُن وتصله على أسطوانة ورابط' },
    { id: 'telescope', name: 'تلسكوب للمكتشف الصغير', p: 'nabd', price: 390, cat: 'أطفال', t: ['kid', 'curious', 'adventurous', 'tech'], g: 'any', k: 1, f: 0, occ: ['birthday', 'eid', 'graduation'], d: 'تلسكوب حقيقي بتكبير سبعين ضعفا مع خريطة نجوم بالعربي' },
    { id: 'baby', name: 'صندوق ذكريات المولود', p: 'sanaa', price: 420, cat: 'مواليد', t: ['memory', 'caring', 'tangible', 'baby'], g: 'any', f: 1, occ: ['newbaby'], d: 'صندوق خشب محفور باسم المولود مع بطانية صوف ناعمة وملعقة فضة' },
    { id: 'card', name: 'بطاقة لفتة يختار هديته بنفسه', p: 'lafta', price: 500, cat: 'بطاقات', t: ['practical', 'flexible', 'ambitious'], g: 'any', f: 1, occ: ['eid', 'graduation', 'thanks', 'promotion', 'birthday'], flexible: 1, d: 'نرسل له ثلاث هدايا اخترناها له بعناية ويختار واحدة أو يستبدل بأي هدية من شركائنا بنفس القيمة' },
    { id: 'prayer', name: 'سجادة صلاة حرير مع مصحف', p: 'sanaa', price: 560, cat: 'روحانيات', t: ['classic', 'calm', 'caring', 'heritage', 'faith'], g: 'any', f: 1, occ: ['ramadan', 'eid', 'mother', 'hajj'], d: 'سجادة حرير بلون عنابي عميق مع مصحف بغلاف أخضر وحرف ذهبي' }
  ];

  const rel = [
    { id: 'mother', l: 'أمي', g: 'f', ico: 'heart' },
    { id: 'father', l: 'أبي', g: 'm', ico: 'crown' },
    { id: 'wife', l: 'زوجتي', g: 'f', ico: 'ring' },
    { id: 'husband', l: 'زوجي', g: 'm', ico: 'ring' },
    { id: 'sister', l: 'أختي', g: 'f', ico: 'spark' },
    { id: 'brother', l: 'أخي', g: 'm', ico: 'spark' },
    { id: 'friend_f', l: 'صديقتي', g: 'f', ico: 'smile' },
    { id: 'friend_m', l: 'صديقي', g: 'm', ico: 'smile' },
    { id: 'colleague', l: 'زميل أو مدير', g: 'any', formal: 1, ico: 'case' },
    { id: 'child', l: 'طفل', g: 'any', kid: 1, ico: 'star' }
  ];

  const occasions = [
    { id: 'birthday', l: 'عيد ميلاد' }, { id: 'graduation', l: 'تخرج' }, { id: 'wedding', l: 'زواج' },
    { id: 'newbaby', l: 'مولود جديد' }, { id: 'eid', l: 'عيد' }, { id: 'ramadan', l: 'رمضان' },
    { id: 'promotion', l: 'ترقية أو وظيفة جديدة' }, { id: 'newhome', l: 'بيت جديد' }, { id: 'anniversary', l: 'ذكرى زواج' },
    { id: 'thanks', l: 'شكر وامتنان' }, { id: 'get-well', l: 'سلامتك' }, { id: 'none', l: 'بلا مناسبة' }
  ];

  const pairs = [
    { id: 'drink', q: 'صباحه يبدأ بـ', a: { l: 'قهوة', t: 'coffee' }, b: { l: 'شاي', t: 'tea' } },
    { id: 'weekend', q: 'إجازته المثالية', a: { l: 'بيت هادئ', t: 'home' }, b: { l: 'طلعة ومغامرة', t: 'adventurous' } },
    { id: 'scent', q: 'رائحته المفضلة', a: { l: 'عود ودخون', t: 'oud' }, b: { l: 'عطر منعش', t: 'fresh' } },
    { id: 'hands', q: 'يحب أن', a: { l: 'يصنع بيده', t: 'maker' }, b: { l: 'يستمتع بالجاهز', t: 'ready' } },
    { id: 'era', q: 'ذوقه أقرب إلى', a: { l: 'كلاسيكي', t: 'classic' }, b: { l: 'عصري وتقني', t: 'tech' } },
    { id: 'place', q: 'في الطلعات يختار', a: { l: 'البر والكشتة', t: 'desert' }, b: { l: 'مقهى في المدينة', t: 'city' } },
    { id: 'food', q: 'مع الأكل', a: { l: 'يطبخ بنفسه', t: 'cook' }, b: { l: 'يجرب المطاعم', t: 'dining' } },
    { id: 'crowd', q: 'يرتاح أكثر', a: { l: 'مع الناس', t: 'social' }, b: { l: 'مع نفسه', t: 'calm' } }
  ];

  const traits = [
    { t: 'elegant', l: 'أنيق' }, { t: 'practical', l: 'عملي' }, { t: 'sporty', l: 'رياضي' }, { t: 'artistic', l: 'فنان' },
    { t: 'reader', l: 'قارئ' }, { t: 'social', l: 'اجتماعي' }, { t: 'calm', l: 'هادئ' }, { t: 'fun', l: 'مرح' },
    { t: 'ambitious', l: 'طموح' }, { t: 'caring', l: 'حنون' }, { t: 'adventurous', l: 'مغامر' }, { t: 'detail', l: 'يهتم بالتفاصيل' },
    { t: 'curious', l: 'فضولي يحب التجربة' }, { t: 'organized', l: 'مرتب' }, { t: 'faith', l: 'روحاني' }, { t: 'music', l: 'يحب الموسيقى' }
  ];

  const love = [
    { t: 'tangible', l: 'شيء يمسكه ويحتفظ به', lf: 'شيء تمسكه وتحتفظ به' },
    { t: 'experience', l: 'تجربة يعيشها', lf: 'تجربة تعيشها' },
    { t: 'selfcare', l: 'وقت راحة لنفسه', lf: 'وقت راحة لنفسها' },
    { t: 'memory', l: 'شيء يذكره بكم', lf: 'شيء يذكرها بكم' },
    { t: 'useful', l: 'شيء يستخدمه كل يوم', lf: 'شيء تستخدمه كل يوم' }
  ];

  const avoid = [
    { c: 'عطور', l: 'عطور' }, { c: 'حلويات', l: 'حلويات' }, { c: 'قرطاسية', l: 'أقلام ودفاتر' },
    { c: 'كتب', l: 'كتب' }, { c: 'تقنية', l: 'أجهزة' }, { c: 'منزل', l: 'أواني وديكور' }, { c: 'مجوهرات', l: 'مجوهرات' }
  ];

  const budgets = [
    { id: 'b1', l: 'حتى ٣٠٠', min: 0, max: 300 },
    { id: 'b2', l: '٣٠٠ إلى ٧٠٠', min: 300, max: 700 },
    { id: 'b3', l: '٧٠٠ إلى ١٥٠٠', min: 700, max: 1500 },
    { id: 'b4', l: '١٥٠٠ إلى ٣٠٠٠', min: 1500, max: 3000 },
    { id: 'b5', l: 'لا حد إذا كانت الهدية تستحق', min: 0, max: 99999 }
  ];

  // reason phrases per tag (used when the AI layer is unavailable)
  const why = {
    coffee: 'قهوته عنده طقس يومي وهذه تجعل الطقس أجمل', tea: 'جلسة الشاي عنده لحظة راحة وهذه تليق بها',
    home: 'يحب بيته ووقته الهادئ فيه', adventurous: 'يحب التجربة الجديدة أكثر من الأشياء',
    oud: 'رائحة العود تشبهه', fresh: 'يميل للروائح الخفيفة المنعشة', maker: 'يستمتع حين يصنع شيئا بيده',
    classic: 'ذوقه كلاسيكي لا يتغير مع الموضة', tech: 'يحب الأدوات الذكية التي تسهل يومه', desert: 'البر مكانه المفضل',
    city: 'يعيش إيقاع المدينة', cook: 'المطبخ مساحته', social: 'يحب اللمة والناس', calm: 'يرتاح في الهدوء',
    elegant: 'أناقته في التفاصيل', practical: 'يقدر الهدية التي يستخدمها فعلا', sporty: 'الرياضة جزء من يومه',
    artistic: 'عنده حس فني واضح', reader: 'الكتاب رفيقه', fun: 'روحه مرحة', ambitious: 'طموحه يستحق ما يواكبه',
    caring: 'قلبه حنون ويقدر اللمسة الشخصية', detail: 'يلاحظ التفاصيل التي لا يلاحظها غيره', curious: 'فضوله يحب الاكتشاف',
    organized: 'يحب الترتيب والأشياء المتقنة', faith: 'روحانيته حاضرة', music: 'الموسيقى تحرك مشاعره',
    tangible: 'يحب الهدية التي تبقى معه', experience: 'التجربة عنده أغلى من الغرض', selfcare: 'يستحق وقتا لنفسه',
    memory: 'يحب ما يذكره بكم', useful: 'يقدر ما يستخدمه كل يوم', together: 'تجربة تعيشونها معا', hosting: 'يحب استقبال الضيوف',
    heritage: 'يعتز بالموروث', travel: 'كثير السفر', kid: 'يناسب عمره ويكبر معه', baby: 'تبقى ذكرى للمولود سنين'
  };

  const personas = [
    { id: 'connoisseur', n: 'الذوّاق الهادئ', keys: ['calm', 'detail', 'coffee', 'tea', 'home', 'elegant'], d: 'يختار القليل ويستمتع به طويلا' },
    { id: 'explorer', n: 'المستكشف', keys: ['adventurous', 'curious', 'travel', 'desert', 'sporty'], d: 'التجربة عنده أغلى من الأشياء' },
    { id: 'classic', n: 'صاحب الذوق الأصيل', keys: ['classic', 'oud', 'heritage', 'hosting', 'faith'], d: 'يعتز بالأصيل ويكرم ضيفه' },
    { id: 'maker', n: 'المبدع بيديه', keys: ['maker', 'artistic', 'cook', 'music'], d: 'يرى الجمال فيما يصنعه' },
    { id: 'soul', n: 'روح الجلسة', keys: ['social', 'fun', 'city', 'dining'], d: 'يضيء أي مكان يدخله' },
    { id: 'achiever', n: 'الطموح المرتب', keys: ['ambitious', 'organized', 'practical', 'tech', 'useful'], d: 'يقدر ما يساعده على التقدم' },
    { id: 'heart', n: 'القلب الدافئ', keys: ['caring', 'memory', 'selfcare', 'tangible'], d: 'تلمسه الهدية التي فيها أنت' }
  ];

  return { partners, gifts, rel, occasions, pairs, traits, love, avoid, budgets, why, personas };
})();
