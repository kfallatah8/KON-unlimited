/* مصاغ — sample catalogue. Houses and pieces are illustrative examples for the preview */
window.M_DATA = (function () {
  const RATE = { 24: 500, 22: 458, 21: 437, 18: 375, silver: 6.2, plat: 150 }; // SAR per gram, sample day rate
  const RATE_DATE = '22 ديسمبر 2026';

  const houses = {
    sudair: { id: 'sudair', name: 'دار سدير', city: 'الرياض', line: 'ذهب نجدي بصنعة يد تتوارثها العائلة', craft: 'الذهب الأصفر والصياغة اليدوية', ships: 2, mark: 'س' },
    nawa: { id: 'nawa', name: 'أتيليه نوى', city: 'جدة', line: 'قطع يومية هادئة تصمم في جدة وتصاغ في مشغلها', craft: 'التصميم المعاصر والألماس الصغير', ships: 2, mark: 'ن' },
    lulu: { id: 'lulu', name: 'بيت اللؤلؤ', city: 'الخبر', line: 'لؤلؤ منتقى حبة حبة بذاكرة الخليج', craft: 'اللؤلؤ الطبيعي والمستزرع', ships: 3, mark: 'ل' },
    waad: { id: 'waad', name: 'مشغل وعد', city: 'الرياض', line: 'ألماس الخطوبة والزواج بشهادات معتمدة', craft: 'الألماس والأحجار الكريمة', ships: 4, mark: 'و' },
    khatm: { id: 'khatm', name: 'دار الختم', city: 'المدينة المنورة', line: 'فضة الرجال كما يجب أن تكون', craft: 'الفضة والعقيق للرجال', ships: 3, mark: 'خ' }
  };

  // recipients: self wife mother fiancee daughter sister friend baby grandmother man
  // occasions: engagement wedding eid birth graduation anniversary thanks nooccasion treasury ramadan
  // styles: quiet modern bold pearl diamond yellow daily
  const P = [
    { id: 'p01', name: 'ندى', kind: 'سوار', type: 'bracelet', house: 'nawa', metal: 'yellow', karat: 18, g: 9.4, making: 1450, stones: 2650, stoneLine: 'ماسة بيضاوية 0.25 قيراط', size: 'bracelet',
      to: ['wife', 'mother', 'self', 'sister', 'fiancee'], occ: ['anniversary', 'eid', 'thanks', 'nooccasion'], st: ['quiet', 'diamond', 'yellow', 'daily'],
      line: 'سوار صلب رفيع تتوسطه ماسة واحدة', why: 'يلبس كل يوم ولا يزاحم ساعة أو سوارا آخر', care: 'يمسح بقطعة قطن ناعمة ويحفظ منفردا' },
    { id: 'p02', name: 'وعد', kind: 'خاتم', type: 'ring', house: 'waad', metal: 'white', karat: 18, g: 3.1, making: 1200, stones: 14800, stoneLine: 'ماسة مستديرة 0.70 قيراط بشهادة GIA', size: 'ring',
      to: ['fiancee', 'wife'], occ: ['engagement', 'wedding', 'anniversary'], st: ['quiet', 'diamond'],
      line: 'خاتم الماسة الواحدة على أربعة مخالب', why: 'الشكل الذي لا يتقادم وتبقى فيه الماسة هي الحكاية', care: 'ينظف لدى الدار مرة في السنة مع فحص المخالب مجانا' },
    { id: 'p03', name: 'مدار', kind: 'حلق', type: 'earrings', house: 'sudair', metal: 'yellow', karat: 18, g: 6.8, making: 900, stones: 0,
      to: ['self', 'sister', 'friend', 'daughter', 'wife'], occ: ['graduation', 'eid', 'nooccasion', 'thanks'], st: ['modern', 'yellow', 'daily', 'bold'],
      line: 'حلق دائري ممتلئ بصقل مرآة', why: 'حضور واضح دون مبالغة ويليق مع العمل والسهرة', care: 'يحفظ في كيسه بعيدا عن العطر مباشرة' },
    { id: 'p04', name: 'صباح', kind: 'حلق', type: 'earrings', house: 'lulu', metal: 'yellow', karat: 18, g: 0.9, making: 350, stones: 1650, stoneLine: 'لؤلؤتان أكويا 8.5 ملم',
      to: ['mother', 'grandmother', 'daughter', 'self', 'wife'], occ: ['eid', 'thanks', 'graduation', 'ramadan', 'nooccasion'], st: ['pearl', 'quiet', 'daily'],
      line: 'حلق لؤلؤ بلمعة صباحية دافئة', why: 'اللؤلؤ يشبه من تحب بهدوء ويناسب كل عمر', care: 'يلبس بعد العطر ويمسح بعد كل استخدام' },
    { id: 'p05', name: 'قطرة', kind: 'عقد', type: 'necklace', house: 'nawa', metal: 'yellow', karat: 18, g: 3.4, making: 780, stones: 3900, stoneLine: 'ماسة مستديرة 0.30 قيراط في إطار كامل',
      to: ['wife', 'fiancee', 'daughter', 'sister', 'self', 'friend'], occ: ['graduation', 'anniversary', 'engagement', 'thanks', 'nooccasion'], st: ['quiet', 'diamond', 'daily', 'modern'],
      line: 'سلسلة ناعمة تحمل ماسة واحدة', why: 'أول قطعة ألماس مثالية تلبس مع كل شيء', care: 'تعلق ولا تطوى حتى لا تتشابك' },
    { id: 'p06', name: 'سلسال الضوء', kind: 'سوار', type: 'bracelet', house: 'waad', metal: 'white', karat: 18, g: 11.2, making: 2600, stones: 21500, stoneLine: '44 ماسة بمجموع 2.20 قيراط',
      to: ['wife', 'self', 'fiancee'], occ: ['wedding', 'anniversary', 'engagement'], st: ['bold', 'diamond'],
      line: 'سوار تنس من صف واحد من الألماس', why: 'القطعة التي تحفظ ليلة لا تنسى', care: 'يفحص القفل لدى الدار كل ستة أشهر' },
    { id: 'p07', name: 'ختم', kind: 'خاتم', type: 'ring', house: 'khatm', metal: 'silver', karat: 925, g: 14.5, making: 690, stones: 220, stoneLine: 'عقيق أسود مصقول',
      to: ['man', 'self'], occ: ['graduation', 'eid', 'thanks', 'nooccasion', 'wedding'], st: ['quiet', 'bold'],
      line: 'خاتم رجالي من الفضة بوجه عقيق أسود', why: 'فضة ثقيلة بخط نظيف تليق بالمجلس والعمل', care: 'يلمع بقطعة الفضة المرفقة مرة في الشهر' },
    { id: 'p08', name: 'مجلس', kind: 'كبك', type: 'cufflinks', house: 'khatm', metal: 'silver', karat: 925, g: 16, making: 540, stones: 260, stoneLine: 'عقيق أسود',
      to: ['man'], occ: ['wedding', 'eid', 'graduation', 'thanks'], st: ['quiet'],
      line: 'زوج كبك فضة بوجه عقيق', why: 'التفصيلة التي يلاحظها من يعرف', care: 'يحفظ في علبته المبطنة' },
    { id: 'p09', name: 'روضة', kind: 'خاتم', type: 'ring', house: 'waad', metal: 'yellow', karat: 18, g: 4.2, making: 1500, stones: 9800, stoneLine: 'زمرد كولومبي 1.10 قيراط تحيطه 18 ماسة',
      to: ['wife', 'mother', 'self'], occ: ['anniversary', 'eid', 'wedding'], st: ['bold', 'yellow'],
      line: 'خاتم زمرد بإطار من الألماس الصغير', why: 'لون يبقى في الذاكرة وقطعة تورث', care: 'يبعد عن الحرارة والمنظفات القوية' },
    { id: 'p10', name: 'الجدة', kind: 'عقد', type: 'necklace', house: 'lulu', metal: 'yellow', karat: 18, g: 1.6, making: 620, stones: 4400, stoneLine: '46 لؤلؤة أكويا 7 ملم معقودة يدويا',
      to: ['mother', 'grandmother', 'wife'], occ: ['eid', 'thanks', 'ramadan', 'anniversary'], st: ['pearl', 'quiet'],
      line: 'عقد لؤلؤ طويل بقفل ذهب', why: 'هدية تقال فيها الشكر دون كلام', care: 'يعاد عقده لدى الدار كل سنتين مجانا' },
    { id: 'p11', name: 'أول هدية', kind: 'أساور', type: 'bracelet', house: 'sudair', metal: 'yellow', karat: 21, g: 4.6, making: 380, stones: 0,
      to: ['baby'], occ: ['birth'], st: ['yellow', 'quiet'],
      line: 'زوج أساور مولود بخرزة صغيرة', why: 'ذهب عيار 21 كما اعتادت البيوت ويحفظ قيمة مع الطفل', care: 'تلبس تحت نظر الأم وتحفظ بعد السنة الأولى' },
    { id: 'p12', name: '50 غرام', kind: 'سبيكة', type: 'bar', house: 'sudair', metal: 'yellow', karat: 24, g: 50, making: 380, stones: 0, vatFree: true,
      to: ['self', 'baby', 'daughter', 'man', 'mother'], occ: ['treasury', 'birth', 'wedding', 'graduation'], st: ['yellow'],
      line: 'سبيكة ذهب نقاء 999.9 مختومة', why: 'قيمة تحفظ وهدية تكبر مع صاحبها', care: 'تحفظ في غلافها المختوم مع فاتورتها' },
    { id: 'p13', name: 'عهد', kind: 'دبلتان', type: 'ring', house: 'waad', metal: 'yellow', karat: 18, g: 7.4, making: 1100, stones: 0, pair: true, stoneLine: 'دبلة بلاتين له ودبلة ذهب لها',
      to: ['fiancee', 'wife', 'man'], occ: ['wedding', 'engagement', 'anniversary'], st: ['quiet', 'daily'],
      line: 'دبلتان متقابلتان له ولها', why: 'دبلة الرجل من البلاتين لأن الذهب لا يلبسه الرجال', care: 'نقش الاسم والتاريخ من الداخل مجانا' },
    { id: 'p14', name: 'زمرد', kind: 'حلق', type: 'earrings', house: 'nawa', metal: 'yellow', karat: 18, g: 3.8, making: 980, stones: 7200, stoneLine: 'زمردتان مستطيلتان وماستان',
      to: ['wife', 'mother', 'self', 'fiancee'], occ: ['wedding', 'eid', 'anniversary'], st: ['bold', 'yellow'],
      line: 'حلق متدل بزمرد مستطيل', why: 'لون للسهرة ويبقى أنيقا مع العباءة', care: 'يحفظ منفصلا عن الألماس حتى لا يخدش' },
    { id: 'p15', name: 'حرف', kind: 'سوار', type: 'bracelet', house: 'nawa', metal: 'rose', karat: 18, g: 2.6, making: 520, stones: 0, engrave: true,
      to: ['daughter', 'sister', 'friend', 'self', 'wife', 'fiancee'], occ: ['graduation', 'birth', 'thanks', 'nooccasion', 'eid'], st: ['modern', 'daily', 'quiet'],
      line: 'سوار وردي بقرص ينقش عليه حرفها', why: 'قطعة شخصية جدا بسعر هادئ', care: 'النقش يدوي ويجهز خلال يومين' }
  ];

  function price(p) {
    let rate = p.metal === 'silver' ? RATE.silver : RATE[p.karat] || RATE[18];
    let gold = p.g * rate;
    if (p.id === 'p13') gold = 4.1 * RATE[18] + 3.3 * RATE.plat;
    const sub = gold + p.making + p.stones;
    const vat = p.vatFree ? 0 : sub * 0.15;
    return { rate, gold: Math.round(gold), making: p.making, stones: p.stones, vat: Math.round(vat), total: Math.round((sub + vat) / 10) * 10 };
  }
  P.forEach(p => { p.pr = price(p); p.price = p.pr.total; p.ships = houses[p.house].ships; });

  const recipients = [
    { k: 'self', t: 'لنفسي', s: 'قطعة تستحقها' },
    { k: 'wife', t: 'لزوجتي', s: 'شريكة العمر' },
    { k: 'mother', t: 'لأمي', s: 'الشكر الذي لا يقال' },
    { k: 'fiancee', t: 'لخطيبتي', s: 'البداية' },
    { k: 'daughter', t: 'لابنتي', s: 'فرحتها الأولى' },
    { k: 'sister', t: 'لأختي', s: 'رفيقة الطفولة' },
    { k: 'friend', t: 'لصديقة', s: 'لمن تعرفك' },
    { k: 'baby', t: 'لمولود', s: 'أول هدية في حياته' },
    { k: 'grandmother', t: 'لجدتي', s: 'ذاكرة البيت' },
    { k: 'man', t: 'لرجل في حياتي', s: 'أب أو زوج أو أخ' }
  ];
  const occasions = [
    { k: 'engagement', t: 'ملكة وخطوبة', img: 'p02' },
    { k: 'wedding', t: 'زواج', img: 'p13' },
    { k: 'eid', t: 'العيد', img: 'p14' },
    { k: 'birth', t: 'مولود جديد', img: 'p11' },
    { k: 'graduation', t: 'تخرج ونجاح', img: 'p15' },
    { k: 'anniversary', t: 'ذكرى', img: 'p09' },
    { k: 'thanks', t: 'شكر وامتنان', img: 'p10' },
    { k: 'treasury', t: 'اقتناء وخزينة', img: 'p12' },
    { k: 'nooccasion', t: 'بلا مناسبة', img: 'p01' },
    { k: 'ramadan', t: 'رمضان', img: 'p04' }
  ];
  const styles = [
    { k: 'quiet', t: 'هادئة وكلاسيكية' }, { k: 'modern', t: 'عصرية وبسيطة' }, { k: 'bold', t: 'تحب الحضور اللافت' },
    { k: 'pearl', t: 'تميل للؤلؤ' }, { k: 'diamond', t: 'تميل للألماس' }, { k: 'yellow', t: 'تحب الذهب الأصفر' }, { k: 'daily', t: 'تريدها للبس اليومي' }
  ];
  const types = { bracelet: 'سوار', ring: 'خاتم', earrings: 'حلق', necklace: 'عقد', bar: 'سبيكة', cufflinks: 'كبك' };
  const metals = { yellow: 'ذهب أصفر', white: 'ذهب أبيض', rose: 'ذهب وردي', silver: 'فضة' };

  const guides = [
    { slug: 'ring-size', t: 'كيف تعرف مقاس خاتمها دون أن تسألها', d: 'خمس طرق هادئة تحفظ المفاجأة',
      body: [
        ['استعر خاتما تلبسه في الإصبع نفسه', 'ضعه على المسطرة في صفحة المقاس داخل مصاغ واختر الدائرة التي تطابق حافته الداخلية تماما'],
        ['اسأل من تعرفها جيدا', 'أختها أو صديقتها المقربة غالبا تعرف المقاس أو تستطيع أن تعرفه دون أن تثير الشك'],
        ['انتبه للخاتم الذي تلبسه يوميا', 'مقاس الإصبع الأوسط أكبر من البنصر بنصف مقاس تقريبا فاختر الأصغر إذا كنت مترددا'],
        ['احفظ المقاس مرة واحدة', 'في صفحة أحبتي تحفظ مقاسها وذوقها ومناسباتها فلا تحتاج أن تسأل مرة أخرى'],
        ['الدار تعدل المقاس', 'أغلب دور مصاغ تعدل مقاس الخاتم مرة واحدة دون مقابل خلال ثلاثين يوما']
      ] },
    { slug: 'karat', t: 'عيار 18 أم 21 أم 24 وأيها يناسب هديتك', d: 'الفرق الذي يغير السعر والعمر واللون',
      body: [
        ['عيار 24', 'ذهب نقي بنسبة 99.9 بالمئة لين جدا ويستخدم في السبائك والاقتناء وليس للبس اليومي وسبائك الاستثمار معفاة من ضريبة القيمة المضافة في المملكة'],
        ['عيار 21', 'المحبب في البيوت السعودية بلونه الأصفر العميق ويحتفظ بقيمة أعلى عند البيع لكنه أقل صلابة مع الأحجار'],
        ['عيار 18', 'المعيار العالمي للمجوهرات الراقية يحمل الأحجار بأمان ويتحمل اللبس اليومي ويأتي بالأصفر والأبيض والوردي'],
        ['كيف يتكون السعر', 'وزن الذهب بالغرام ضرب سعر الغرام اليوم ثم المصنعية ثم قيمة الأحجار ثم ضريبة القيمة المضافة 15 بالمئة ومصاغ يعرض لك كل سطر منها بوضوح'],
        ['الدمغة', 'كل قطعة في مصاغ تحمل دمغة العيار الرسمية ويمكنك أن تطلب صورة الدمغة قبل الشراء']
      ] },
    { slug: 'gifts', t: 'دليل هدايا المناسبات في البيت السعودي', d: 'ماذا يهدى في الملكة والمولود والعيد والتخرج',
      body: [
        ['الملكة والخطوبة', 'خاتم الماسة الواحدة هو الأساس ويكمله طقم يقدم في الشبكة والأهم أن يناسب ذوقها لا ذوق المحل'],
        ['المولود', 'أساور ذهب عيار 21 صغيرة أو سبيكة صغيرة تحفظ باسم الطفل وكثير من العائلات تجمع لها هدية مشتركة'],
        ['العيد', 'قطعة يومية لطيفة للأم والأخوات مثل حلق لؤلؤ أو سوار رفيع والعيد أفضل وقت لهدية بلا مبالغة'],
        ['التخرج', 'سوار بحرفها أو سلسلة بماسة صغيرة قطعة تذكرها باليوم كلما لبستها'],
        ['للرجال', 'الذهب لا يلبسه الرجال لذلك تجد في مصاغ الفضة والبلاتين والعقيق مثل الخواتم والكبك']
      ] }
  ];

  return { RATE, RATE_DATE, houses, products: P, recipients, occasions, styles, types, metals, guides };
})();
