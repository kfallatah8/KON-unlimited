// Round 49: KON's offer to companies and investment funds (khalid's three services), public-safe part of
// /mnt/project-files/kon-investor-offer/offer.md. No prices; the free first reading is a proposal awaiting khalid.
import { SHIELD_NAME as SN } from './shieldName'

export interface InvestorOfferCopy {
  k: string; title: [string, string]; lede: string
  getK: string; needK: string
  services: { k: string; t: string; b: string; points: string[]; get: string; need: string }[]
  howK: string; how: string[]
  modelsK: string; models: [string, string][]
  neverK: string; never: string[]
}

export const investorOffer: Record<'ar' | 'en', InvestorOfferCopy> = {
  ar: {
    k: 'عرض كُن للشركات والصناديق',
    title: ['ثلاث خدمات', 'لكل ريال عندك'],
    lede: 'نرفع عوائد استثماراتك القائمة ونقلل مخاطرها، ونقرأ الفرص اللي تنعرض عليك، ونجيب لك فرص مدروسة بنموذج عملها واستراتيجيتها الكاملة',
    getK: 'اللي تستلمه',
    needK: 'اللي نحتاجه منك',
    services: [
      {
        k: 'اللي تملكه اليوم', t: 'نرفع قيمة استثماراتك القائمة', b: 'أملاكك وعقاراتك وشركاتك التقنية وشركاتك في أي قطاع',
        points: ['نقرأ كل أصل: وين يتسرب العائد ووين يختبي الخطر ووش أفضل استخدام له اليوم', 'نبني دخل إضافي من نفس الأصل بدل ما تشتري أصل جديد', 'نخفض المخاطر والتكاليف ونحط لكل أصل مؤشرات حية وإنذار مبكر'],
        get: 'خريطة للمحفظة وخطة 90 يوم لكل أصل ولوحة متابعة شهرية', need: 'قائمة الأصول وأرقام آخر 12 شهر ومسؤول تواصل واحد',
      },
      {
        k: 'اللي ينعرض عليك', t: 'ندرس الفرصة قبل ما تلتزم', b: `كل فرصة توصلك تمر على ${SN.ar.name} قبل ما يتحرك ريال`,
        points: ['نتحقق من كل معلومة في العرض من مصدرها', 'نختبر الأرقام في أسوأ سنة ماهو في أحسنها', 'نختار أفضل نموذج عمل ونصمم هيكل يحمي رأس المال', 'نكتب الخروج والخطة ب والخطة ج قبل التوقيع'],
        get: 'تقرير قرار صفحته الأولى الحكم وأقصى خسارة ممكنة بالريال، على جوالك وبملف PDF', need: 'العرض مثل ما وصلك ومصدره، وحدود المخاطرة والمبلغ المتاح',
      },
      {
        k: 'اللي نجيبه لك', t: 'فرص مدروسة قبل ما تزدحم', b: 'نكتشفها قبل السوق ونقدمها لك جاهزة',
        points: ['لكل فرصة نموذج عمل واضح واستراتيجية كاملة للنمو والاستدامة', 'نثبت الطلب قبل رأس المال: عملاء أو خطابات نوايا قبل الالتزام', 'أرقام تحت الضغط وهيكل على مراحل وخطة خروج مكتوبة', 'نربط الفرصة بالتمويل والفريق والتوقيت والشركاء المناسبين'],
        get: `ملف فرصة كامل ومعه تقرير ${SN.ar.name}`, need: 'قطاعاتك ومدنك وحجم التذكرة والمدة والعائد المستهدف وحدود المخاطرة',
      },
    ],
    howK: 'وشلون نبدأ',
    how: ['جلسة تعارف 30 دقيقة: أهدافك وحدود المخاطرة', 'قراءة أولى لفرصة واحدة أو أصل واحد بدون مقابل خلال 10 أيام عمل', 'نتفق على نطاق العمل ومؤشراته', 'تنفيذ ومتابعة وتقارير منتظمة'],
    modelsK: 'طرق التعاقد',
    models: [['شراكة تطوير شهرية', 'إدارة تطوير أعمال خارجية لمحفظتك'], ['تقرير فرصة', `لكل عرض يوصلك تقرير ${SN.ar.name} كامل`], ['شراكة بالنتيجة', 'أجرنا من النتيجة: أتعاب مرتبطة بالأثر المقاس']],
    neverK: 'اللي ما نسويه أبدًا',
    never: ['ما نوعد بعوائد مضمونة، العوائد سيناريوهات', 'ما نقدم توصيات في الأوراق المالية، ولا ندير أموال ولا نجمعها من الجمهور', 'أي استثمار جماعي يتم عبر جهة مرخصة من هيئة السوق المالية', 'ما فيه وساطة عقارية بدون رخصة فال وعقد وساطة مكتوب', 'ما نعرض فرصة على مستثمر قبل ما نتحقق من ملكيتها وتفويضها'],
  },
  en: {
    k: 'KON for companies and funds',
    title: ['Three services', 'for every riyal you hold'],
    lede: 'We raise returns and lower risk on what you already own, study the opportunities offered to you, and bring you studied opportunities with a full business model and strategy',
    getK: 'What you receive',
    needK: 'What we need from you',
    services: [
      {
        k: 'What you own today', t: 'We raise the value of your current investments', b: 'Properties, real estate, tech companies and companies in any sector',
        points: ['We read each asset: where returns leak, where risk hides, and its best use today', 'We build extra income from the same asset instead of buying a new one', 'We cut risk and cost and give every asset live indicators and early warnings'],
        get: 'A portfolio map, a 90-day plan per asset and a monthly dashboard', need: 'Your asset list, the last 12 months of numbers and one point of contact',
      },
      {
        k: 'What is offered to you', t: 'We study the deal before you commit', b: `Every offer passes ${SN.en.name} before a riyal moves`,
        points: ['Every claim in the offer verified at its source', 'Numbers tested in the worst year, not the best', 'The best business model and a structure that guards the capital', 'The exit and plans B and C written before signing'],
        get: 'A decision report that opens with the verdict and the maximum loss in SAR, on your phone and as a PDF', need: 'The offer as received, its source, your risk limits and the amount available',
      },
      {
        k: 'What we bring you', t: 'Studied opportunities before they get crowded', b: 'Found before the market and brought to you ready',
        points: ['A clear business model and a full growth and sustainability strategy for each', 'Demand proven before capital: customers or letters of intent before commitment', 'Stress-tested numbers, a staged structure and a written exit', 'Connected to the right funding, team, timing and partners'],
        get: `A complete opportunity file with a ${SN.en.name} report`, need: 'Your sectors, cities, ticket size, horizon, target return and risk limits',
      },
    ],
    howK: 'How we start',
    how: ['A 30-minute introduction: your goals and risk limits', 'A free first reading of one opportunity or asset within 10 business days', 'We agree the scope and its indicators', 'Delivery, follow-up and regular reports'],
    modelsK: 'Ways to engage',
    models: [['Monthly development partnership', 'An outsourced business development team for your portfolio'], ['Opportunity report', `A full ${SN.en.name} report for every offer you receive`], ['Result partnership', 'Our fee follows the result: tied to measured impact']],
    neverK: 'What we never do',
    never: ['Promise guaranteed returns; returns are scenarios', 'Give securities advice, or manage or pool public money', 'Pooled investing only through an entity licensed by the Capital Market Authority', 'Broker property without a FAL licence and a written brokerage contract', 'Show an investor an opportunity before verifying its ownership and mandate'],
  },
}
