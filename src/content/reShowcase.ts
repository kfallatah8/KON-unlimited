// Real estate showcase on #/realestate: off-plan apartment sketch → 3D, land sketch → 3D, the plots map, prices.
// Every capability named here exists in مُجسِّم كُن (kon-3d viewer) or أطلس كُن (kon-atlas demo).
// Prices: Atlas per-plot rent is khalid's (5 SAR/plot/month, billed yearly); the other tiers are the
// proposed ones from the Atlas strategy doc, to confirm with khalid before launch.

export type ReIcon = 'walk' | 'ar' | 'qr' | 'phone' | 'pin' | 'ruler' | 'setback' | 'build' | 'layers' | 'search' | 'doc' | 'film'
export type ReId = 'apt' | 'land' | 'map'

export interface RePanel {
  id: ReId
  k: string
  t: string
  b: string
  chips: { i: ReIcon; t: string }[]
  go: { t: string; href?: string } // no href = opens the live 3D viewer in place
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
  live: { hint: string; plan: string; model: string; furn: string; close: string; loading: string }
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
      go: { t: 'جرّبها في أطلس كُن', href: `${ATLAS}/#mine` },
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
      go: { t: 'افتح الخريطة التفاعلية', href: ATLAS },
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
      go: { t: 'Try it in KON Atlas', href: `${ATLAS}/#mine` },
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
      go: { t: 'Open the interactive map', href: ATLAS },
      legend: [
        { c: '#5cc2b2', t: 'Available' },
        { c: '#e3d3a6', t: 'Reserved' },
        { c: '#e6e2da', t: 'Sold' },
      ],
      note: 'Demo with sample data',
    },
  ],
  live: { hint: 'Drag to turn, pinch to zoom', plan: 'Sketch', model: '3D', furn: 'Furniture', close: 'Back to the video', loading: 'Preparing the model' },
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
