// Real estate showcase on #/realestate: off-plan apartment sketch → 3D, land sketch → 3D, the plots map, prices.
// Every capability named here exists in مُجسِّم كُن (kon-3d viewer) or أطلس كُن (kon-atlas demo).
// Prices: Atlas per-plot rent is khalid's (5 SAR/plot/month, billed yearly); the other tiers are the
// proposed ones from the Atlas strategy doc, to confirm with khalid before launch.

import type { LiveCopy } from '../components/ReLive'
import type { LandCopy } from '../components/LandLive'

export type ReIcon = 'walk' | 'ar' | 'qr' | 'phone' | 'pin' | 'ruler' | 'setback' | 'build' | 'layers' | 'search' | 'doc' | 'film'
export type ReId = 'apt' | 'land' | 'map'

export interface RePanel {
  id: ReId
  k: string
  t: string
  b: string
  chips: { i: ReIcon; t: string }[]
  go: { t: string; href?: string } // no href = opens the panel's live tool in place
  alt?: { t: string; href: string } // a second, quieter link
  legend?: { c: string; t: string }[]
  note?: string
}

export interface RePrice {
  n: string
  price: string
  unit: string
  b: string
  list: string[]
  hot?: boolean
}

export interface ReCopy {
  k: string
  title: string
  lede: string
  panels: RePanel[]
  live: LiveCopy & { loading: string }
  landLive: LandCopy
  embed: { title: string; loading: string; close: string }
  raas: { k: string; title: string; lede: string; steps: { t: string; b: string }[]; note: string }
  priceK: string
  priceTitle: string
  prices: RePrice[]
  priceNote: string
  play: string
}

const ATLAS = 'https://kon-atlas.vercel.app'

export const reAr: ReCopy = {
  k: 'استوديو كُن العقاري',
  title: 'شوفها قبل ما تنبني',
  lede: 'المشتري ما يشتري خرسانة، يشتري الصورة اللي في باله. حنا نخليه يشوفها ويتمشّى فيها من جواله',
  panels: [
    {
      id: 'apt',
      k: 'كروكي الشقق تحت الإنشاء',
      t: 'من كروكي على ورق، لشقة يتجول فيها عميلك',
      b: 'نحوّل مخطط كل نموذج لمجسّم ثلاثي الأبعاد مؤثث، يفتحه المشتري من جواله ويحس بالمساحة قبل ما ينصب أول عمود',
      chips: [
        { i: 'walk', t: 'جولة داخلية' },
        { i: 'ar', t: 'واقع معزز في مكانه' },
        { i: 'qr', t: 'رابط ورمز QR لكل نموذج' },
        { i: 'phone', t: 'من الجوال بلا تطبيق' },
      ],
      go: { t: 'جرّبها بنفسك' },
    },
    {
      id: 'land',
      k: 'كروكي الأراضي',
      t: 'أرضك بأبعادها، وكم تقدر تبني عليها',
      b: 'ترفع كروكي الأرض أو الصك، نطابقه بموقعها الحقيقي، ونطلّع لك المساحة والواجهات والارتدادات وحجم البناء المسموح، مجسّم قدامك',
      chips: [
        { i: 'pin', t: 'مطابقة بالموقع الحقيقي' },
        { i: 'ruler', t: 'المساحة والواجهات' },
        { i: 'setback', t: 'الارتدادات' },
        { i: 'build', t: 'حجم البناء المسموح' },
      ],
      go: { t: 'جرّب أرضك هنا' },
      alt: { t: 'ارفع كروكي أرضك في أطلس كُن', href: `${ATLAS}/#mine` },
    },
    {
      id: 'map',
      k: 'الخريطة التفاعلية',
      t: 'مخططك كامل، قطعة قطعة، من فوق',
      b: 'كل قطعة بحالتها وسعرها، ووش حولها من معالم وخدمات. بحث ذكي، تقرير لكل قطعة، ورابط تشاركه مع المشتري في ثانية',
      chips: [
        { i: 'layers', t: 'حالة كل قطعة' },
        { i: 'pin', t: 'المعالم والخدمات حولها' },
        { i: 'doc', t: 'تقرير قطعة PDF' },
        { i: 'film', t: 'فيديو سينمائي للمخطط' },
      ],
      go: { t: 'افتح الخريطة هنا' },
      alt: { t: 'افتحها بشاشة كاملة', href: ATLAS },
      legend: [
        { c: '#5cc2b2', t: 'متاحة' },
        { c: '#e3d3a6', t: 'محجوزة' },
        { c: '#e6e2da', t: 'مباعة' },
      ],
      note: 'عرض تجريبي ببيانات توضيحية',
    },
  ],
  live: {
    hint: 'اسحب للدوران، وقرّب بإصبعين',
    plan: 'كروكي',
    model: 'مجسّم',
    furn: 'الأثاث',
    close: 'رجوع للفيديو',
    loading: 'نجهّز المجسّم',
    m: 'م',
    scroll: 'انزل شوي، وشوف الكروكي يصير شقة',
    title: 'نموذج A · شقة غرفتين',
    sub: 'المساحة 126 م² · الدور الثالث',
    walk: 'ادخل الشقة',
    stopWalk: 'اطلع برّا',
    walkHint: 'جولة داخل الشقة، اضغط «اطلع برّا» للرجوع',
    m2: 'م²',
    rooms: { living: 'الصالة', kitchen: 'المطبخ والطعام', master: 'غرفة النوم الرئيسية', bed: 'غرفة النوم', bath: 'دورة مياه', bath2: 'دورة مياه', balcony: 'البلكونة' },
  },
  landLive: {
    hint: 'غيّر الأرقام وشوف البناء يتشكّل',
    close: 'رجوع للفيديو',
    w: 'عرض الواجهة',
    d: 'العمق',
    floors: 'عدد الأدوار',
    front: 'الارتداد الأمامي',
    side: 'الارتداد الجانبي والخلفي',
    area: 'مساحة الأرض',
    foot: 'مسطّح الدور',
    gfa: 'إجمالي مسطحات البناء',
    cover: 'نسبة التغطية',
    height: 'الارتفاع',
    m: 'م',
    m2: 'م²',
    note: 'أرقام استرشادية، والاشتراطات النهائية من البلدية',
  },
  embed: { title: 'خريطة أطلس كُن التفاعلية', loading: 'نفتح الخريطة', close: 'رجوع للفيديو' },
  raas: {
    k: 'تدفع على النتيجة',
    title: 'ما ندفّعك على وعود',
    lede: 'نربط أتعابنا بنتيجة نتفق عليها كتابة قبل ما نبدأ. نبني الأداة، نشغّلها معك، ونتحاسب على اللي يتحقق',
    steps: [
      { t: 'نجرّب على مشروعك', b: 'المجسّم الأول مجانًا، تشوف النتيجة قبل أي التزام' },
      { t: 'نتفق على المقياس', b: 'عقد مكتوب يحدد النتيجة ومؤشرها وطريقة قياسها قبل البداية' },
      { t: 'نشغّل ونقيس', b: 'المجسّمات والخريطة تشتغل، وكل طلب يوصلك يتسجّل في لوحة المالك' },
      { t: 'تدفع على اللي تحقق', b: 'جزء من الأتعاب على كل موعد مؤهل مع مشتري يتم فعلًا، بسعر نتفق عليه كتابة' },
    ],
    note: 'ما ناخذ نسبة من قيمة البيع، ونشتغل جنب الوسيط المرخّص مو بداله',
  },
  priceK: 'التسعيرات',
  priceTitle: 'واضحة من أول يوم',
  prices: [
    { n: 'المجسّم الأول', price: 'مجانًا', unit: 'لنموذج واحد من مشروعك', b: 'تشوف النتيجة على مشروعك قبل لا تدفع', list: ['مجسّم مؤثث للنموذج', 'رابط ورمز QR', 'جولة داخلية'] },
    { n: 'عرض المخطط', price: '5', unit: 'ريال لكل قطعة شهريًا', b: 'من 100 قطعة، الدفع سنوي', list: ['الخريطة ثلاثية الأبعاد', 'حالة وسعر كل قطعة', 'بحث ذكي وتقرير لكل قطعة'] },
    { n: 'بيع المخطط', price: '8', unit: 'ريال لكل قطعة شهريًا', b: 'كل ما في العرض، ومعه أدوات البيع', list: ['مطابقة المشترين بالقطع', 'استقبال الطلبات', 'لوحة متابعة للمالك'], hot: true },
    { n: 'دراسة الأرض الخام', price: 'من 25,000', unit: 'ريال للدراسة', b: 'قرار التقسيم أو البيع أو التطوير بالأرقام', list: ['4 سيناريوهات بالأرقام', 'اختبار ضغط وتدفق نقدي', 'خطة موصى بها'] },
  ],
  priceNote: 'المخططات الكبيرة والمشاريع الخاصة بعرض سعر مخصص',
  play: 'تشغيل',
}

export const reEn: ReCopy = {
  k: 'KON real estate studio',
  title: 'See it before it is built',
  lede: 'Buyers do not buy concrete, they buy the picture in their head. We let them see it and walk through it from their phone',
  panels: [
    {
      id: 'apt',
      k: 'Off-plan apartment plans',
      t: 'From a sketch on paper to a home your buyer walks through',
      b: 'Every unit plan becomes a furnished 3D model the buyer opens on their phone, and feels the space before the first column goes up',
      chips: [
        { i: 'walk', t: 'Walkthrough tour' },
        { i: 'ar', t: 'Augmented reality' },
        { i: 'qr', t: 'A link and QR per unit' },
        { i: 'phone', t: 'On the phone, no app' },
      ],
      go: { t: 'Try it yourself' },
    },
    {
      id: 'land',
      k: 'Land sketches',
      t: 'Your land to scale, and how much you can build',
      b: 'Upload the land sketch or deed, we match it to its real location, and show the area, frontages, setbacks and buildable volume in 3D',
      chips: [
        { i: 'pin', t: 'Matched to the real site' },
        { i: 'ruler', t: 'Area and frontages' },
        { i: 'setback', t: 'Setbacks' },
        { i: 'build', t: 'Buildable volume' },
      ],
      go: { t: 'Try your land here' },
      alt: { t: 'Upload your land sketch in KON Atlas', href: `${ATLAS}/#mine` },
    },
    {
      id: 'map',
      k: 'The interactive map',
      t: 'Your whole subdivision, plot by plot, from above',
      b: 'Every plot with its status, price and the landmarks around it. Smart search, a report per plot, and a link you share with a buyer in a second',
      chips: [
        { i: 'layers', t: 'Status of every plot' },
        { i: 'pin', t: 'Landmarks and services nearby' },
        { i: 'doc', t: 'Plot report as PDF' },
        { i: 'film', t: 'Cinematic plan video' },
      ],
      go: { t: 'Open the map here' },
      alt: { t: 'Open it full screen', href: ATLAS },
      legend: [
        { c: '#5cc2b2', t: 'Available' },
        { c: '#e3d3a6', t: 'Reserved' },
        { c: '#e6e2da', t: 'Sold' },
      ],
      note: 'Demo with sample data',
    },
  ],
  live: {
    hint: 'Drag to turn, pinch to zoom', plan: 'Sketch', model: '3D', furn: 'Furniture', close: 'Back to the video', loading: 'Preparing the model',
    m: 'm', scroll: 'Keep scrolling and watch the sketch become a home', title: 'Type A · two bedrooms', sub: 'Area 126 m² · third floor',
    walk: 'Step inside', stopWalk: 'Step out', walkHint: 'A walk through the home. Tap “Step out” to return', m2: 'm²',
    rooms: { living: 'Living room', kitchen: 'Kitchen and dining', master: 'Master bedroom', bed: 'Bedroom', bath: 'Bathroom', bath2: 'Bathroom', balcony: 'Balcony' },
  },
  landLive: {
    hint: 'Change the numbers and watch the building take shape', close: 'Back to the video',
    w: 'Frontage', d: 'Depth', floors: 'Floors', front: 'Front setback', side: 'Side and rear setback',
    area: 'Land area', foot: 'Floor plate', gfa: 'Total built area', cover: 'Coverage', height: 'Height', m: 'm', m2: 'm²',
    note: 'Indicative figures. Final rules come from the municipality',
  },
  embed: { title: 'KON Atlas interactive map', loading: 'Opening the map', close: 'Back to the video' },
  raas: {
    k: 'Pay on results',
    title: 'You don’t pay for promises',
    lede: 'Our fees are tied to a result we agree in writing before we start. We build the tool, run it with you, and settle on what is achieved',
    steps: [
      { t: 'We try it on your project', b: 'The first model is free, so you see the result before any commitment' },
      { t: 'We agree the measure', b: 'A written contract sets the result, its indicator and how it is measured before day one' },
      { t: 'We run and measure', b: 'The models and the map go to work, and every request lands in the owner dashboard' },
      { t: 'You pay for what happened', b: 'Part of the fee is per qualified meeting with a buyer that actually takes place, at a price agreed in writing' },
    ],
    note: 'We take no percentage of the sale price, and we work beside your licensed broker, not instead of them',
  },
  priceK: 'Pricing',
  priceTitle: 'Clear from day one',
  prices: [
    { n: 'First model', price: 'Free', unit: 'for one unit of your project', b: 'See the result on your own project before you pay', list: ['Furnished unit model', 'Link and QR code', 'Walkthrough tour'] },
    { n: 'Plan display', price: '5', unit: 'SAR per plot per month', b: 'From 100 plots, billed yearly', list: ['The 3D plots map', 'Status and price of every plot', 'Smart search and plot reports'] },
    { n: 'Plan sales', price: '8', unit: 'SAR per plot per month', b: 'Everything in display, plus the sales tools', list: ['Buyer to plot matching', 'Incoming requests', 'Owner dashboard'], hot: true },
    { n: 'Raw land study', price: 'From 25,000', unit: 'SAR per study', b: 'Subdivide, sell or develop, decided with numbers', list: ['4 scenarios with numbers', 'Stress test and cash flow', 'A recommended plan'] },
  ],
  priceNote: 'Large plans and custom projects get a tailored quote',
  play: 'Play',
}
