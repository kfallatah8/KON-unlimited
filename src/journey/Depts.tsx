import { useEffect, useState } from 'react'
import { breathe, type Lang } from './content'
import { Network } from './Forest'
import { Lines } from './Kit'
import { Apply, type ApplyCopy } from './Apply'

/**
 * The three houses that stand beside the business solutions, each with its own full page and its
 * own way in (khalid 2026-12-26): research and development «مختبر كُن», the talent incubator
 * «حاضنة كُن للمواهب» and strategic partnerships. Same anatomy on all three, so a reader who has
 * learned one page can read the others at a glance: a promise, the belief behind it, how it works,
 * what it gives, proof that can be checked, and the door.
 */

export const LAB_URL = 'https://kon-lab.vercel.app'
export const PARTNERS_URL = 'https://kon-partners.vercel.app'

export const step = (lang: Lang) => (a: number, b: number) => (lang === 'ar' ? `${a} من ${b}` : `${a} of ${b}`)

export const T = {
  ar: breathe({
    next: 'التالي', back: 'رجوع', send: 'أرسل الطلب', need: 'نحتاج اسمك ورقم جوالك أو بريدك',
    name: 'الاسم', role: 'المنصب', phone: 'رقم الجوال', email: 'البريد الإلكتروني', company: 'اسم الشركة أو الجهة', sector: 'القطاع', city: 'المدينة',
    contactQ: 'كيف نصل إليك؟',

    partner: {
      k: 'الشراكات الاستراتيجية',
      title: ['نكمل بعضنا', 'ولا يكتمل أحد وحده'],
      lede: 'شبكة شركاء من الشركات والجهات الحكومية والمستثمرين وأصحاب المعرفة\nيضيف كل طرف فيها ما لا يملكه الآخر  ويخرج منها بأكثر مما دخل',
      go: 'قدم طلب الشراكة', go2: 'شراكات القطاعات',
      plugK: 'كُن تشبك', plugT: ['القيمة موجودة', 'لكنها لم تتصل بعد'],
      plugB: 'الفرصة عند طرف والمال عند آخر والناس عند ثالث\nونحن نصل بينها في الوقت الصحيح وبالتموضع الصحيح',
      plug: ['فرصة', 'مال', 'ناس', 'توقيت', 'تموضع'], plugEq: 'قيمة',
      whoK: 'من يشاركنا', whoT: ['ثمانية أبواب', 'لشراكة واحدة'],
      who: [
        { k: 'الشركات والمنشآت', b: 'منتج أو خدمة أو قدرة تشغيل تريد أن تصل بها أبعد' },
        { k: 'الجهات الحكومية وشبه الحكومية', b: 'برامج ومبادرات تحتاج من ينفذها على الأرض ويقيس أثرها' },
        { k: 'المستثمرون والصناديق', b: 'فرص مدروسة قبل أن تعرض  ومعها فريق يشغلها' },
        { k: 'شركات التقنية والخدمات', b: 'حل جاهز ينقصه الطريق إلى عميله' },
        { k: 'العلامات والرعاة', b: 'وصول إلى مجتمع يثق بمن يوصيه' },
        { k: 'الجامعات ومراكز البحث', b: 'بحث يخرج من الورق إلى السوق مع مختبر كُن' },
        { k: 'خبراء القطاعات', b: 'من عاش قطاعا ويعرف ما لا يكتب عنه' },
        { k: 'صناع المعرفة والمحتوى', b: 'علم يستحق مجتمعا حوله' },
      ],
      getK: 'ما تفتحه الشراكة', getT: ['لك', 'ولمن تخدمهم'],
      get: [
        { k: 'حلول باسمين', b: 'كُن × شريك  حل مشترك يصل إلى القطاعات التي نعمل فيها' },
        { k: 'عملاء يحتاجونك فعلا', b: 'نصلك بمن لديه الحاجة لا بمن يصادفك  من 18 قطاعا' },
        { k: 'بحث قبل الخطوة', b: 'دراسات مختبر كُن عن عميلك وسوقك قبل أن تخاطبهما' },
        { k: 'مواهب حين تكبر', b: 'فرق مختارة من حاضنة كُن لمشروعك المشترك' },
        { k: 'قيمة لعملائك أولا', b: 'ما نبنيه معا يقاس بما يصل إلى من تخدمهم' },
      ],
      rule: 'قاعدتنا واحدة\nلا شراكة إلا إذا خرج منها كل طرف بأكثر مما دخل  وعملاؤه معه',
      howK: 'كيف تبدأ', howT: ['من الطلب', 'إلى أول نتيجة'],
      how: [
        { k: 'تقدم الطلب', b: 'ثلاث دقائق  من أنت وماذا تضيف وماذا تبحث عنه' },
        { k: 'نقرؤه', b: 'يقرأ كل طلب إنسان من فريقنا  ونتواصل مع من نرى معه فرصة حقيقية' },
        { k: 'قراءة مشتركة', b: 'لقاء نضع فيه ما لدى كل طرف على الطاولة ونجد نقطة الوصل' },
        { k: 'تجربة بنتيجة مكتوبة', b: 'مشروع أول له رقم بداية ونتيجة وطريقة قياس  ثم الشراكة' },
      ],
      secK: 'شراكات القطاعات', secT: ['لكل قطاع', 'صفحة شراكته'],
      secB: 'الفجوات التي نراها في القطاع  وما نبنيه مع شركائه  وكيف نقيس النتيجة',
      sectors: [
        ['developers', 'المطورون العقاريون'], ['property', 'إدارة الأملاك'], ['investment', 'الاستثمار'], ['engineering', 'المكاتب الهندسية'],
        ['consulting', 'المكاتب الاستشارية'], ['law', 'مكاتب المحاماة'], ['accounting', 'مكاتب المحاسبة'], ['clinics', 'العيادات'],
        ['aesthetics', 'مراكز التجميل'], ['salons', 'الصالونات'], ['restaurants', 'المطاعم والمقاهي'], ['hotels', 'الفنادق'],
        ['events', 'الفعاليات'], ['car-rental', 'تأجير السيارات'], ['jewellery', 'الذهب والمجوهرات'], ['charities', 'الجمعيات'],
        ['nurseries', 'الحضانات'], ['training', 'التدريب'],
      ] as [string, string][],
      netK: 'من شبكتنا',
      apply: {
        k: 'طلب الشراكة',
        asks: [
          { q: 'من أنت بيننا؟', options: ['شركة أو منشأة', 'جهة حكومية أو شبه حكومية', 'مستثمر أو صندوق', 'شركة تقنية أو خدمات', 'علامة أو راع', 'جامعة أو مركز بحث', 'خبير قطاع', 'صانع معرفة ومحتوى'] },
          { q: 'عن جهتك', fields: [{ k: 'company', ph: 'اسم الشركة أو الجهة', need: true }, { k: 'sector', ph: 'القطاع' }, { k: 'city', ph: 'المدينة' }] },
          { q: 'ماذا تضيف  وماذا تبحث عنه؟', hint: 'اختر كل ما يناسب', multi: true, options: ['عملاء وسوق', 'منتج أو حل', 'تمويل أو استثمار', 'تشغيل وتنفيذ', 'بحث وبيانات', 'مواهب وفرق', 'علامة وانتشار', 'معرفة ومحتوى'], fields: [{ k: 'idea', ph: 'سطر عن الشراكة التي تراها', type: 'long' }] },
          { q: 'كيف نصل إليك؟', fields: [{ k: 'name', ph: 'الاسم', need: true }, { k: 'role', ph: 'المنصب' }, { k: 'phone', ph: 'رقم الجوال', type: 'tel' }, { k: 'email', ph: 'البريد الإلكتروني', type: 'email' }] },
        ],
        okT: 'وصل طلبك', okB: 'نقرؤه بعناية ثم نتواصل معك لنرى أين نكمل بعضنا\nوشارك الرابط مع من تراه شريكا لنا',
      },
    },

    talent: {
      k: 'حاضنة كُن للمواهب',
      title: ['نكتشف موهبتك', 'من طريقة تفكيرك'],
      lede: 'نحتضن الناس لا الشركات\nنكتشف الموهبة المدفونة ونصقلها ونضعها في المكان الذي يشبهها  في مشاريع كُن وعند عملائها وشركائها',
      go: 'سجل موهبتك', go2: 'أحتاج فريقا',
      beliefK: 'ما نؤمن به', beliefT: ['الألماس فحم', 'صبر على الضغط'],
      beliefB: 'أغلب المواهب لا تنقصها القدرة\nينقصها من يراها  ومكان يليق بها',
      pathK: 'رحلة الموهبة', pathT: ['من فحم', 'إلى خاتم'],
      path: [
        { n: 'فحم', k: 'اكتشاف', b: 'نقرأ طريقة تفكيرك قبل سيرتك الذاتية' },
        { n: 'خام', k: 'صقل', b: 'تتعلم على عمل حقيقي لا على أوراق' },
        { n: 'مصقول', k: 'إثبات', b: 'مشروعك الأول بنتيجة مكتوبة تحمل اسمك' },
        { n: 'ماس', k: 'تمكين', b: 'مكانك في فريق يشبهك  في كُن أو عند عملائها' },
        { n: 'خاتم', k: 'سفير', b: 'تفتح الباب لمن يأتي بعدك' },
      ],
      circlesK: 'دوائر المواهب', circlesT: ['كل موهبة', 'في دائرتها'],
      circles: [
        { k: 'التشغيل والعمليات', b: 'من يرى الفوضى ويحولها إلى نظام' },
        { k: 'المبيعات والتفاوض', b: 'من يفهم الناس قبل أن يقنعهم' },
        { k: 'المحللون وكشافو الفرص', b: 'من يرى في الأرقام ما لا يراه غيره' },
        { k: 'الإبداع والمحتوى', b: 'من يحكي القصة فيصدقها الناس' },
        { k: 'التقنية والذكاء الاصطناعي', b: 'من يبني الأداة التي توفر على الآخرين أياما' },
      ],
      twinK: 'التوأم المكمل', twinB: 'نضع كل موهبة بجوار من يكملها\nمن يرى الصورة الكبيرة مع من يتقن التفاصيل',
      coK: 'للشركات', coT: ['تحتاج فريقا', 'يعمل من اليوم الأول'],
      coB: 'فرق من الحاضنة مختارة على طريقة تفكيرها ومجربة في عمل حقيقي',
      co: [
        { k: 'فريق جاهز لمشروعك', b: 'نشكله ونشغله معك حتى يقف المشروع' },
        { k: 'قراءة مواهب فريقك', b: 'من في مكانه  ومن ينتظر مكانا يليق به' },
        { k: 'ورش تكشف ما لدى فريقك', b: 'تجارب عملية لا محاضرات' },
      ],
      tabs: ['أنا موهبة', 'أنا شركة'],
      apply: {
        k: 'سجل موهبتك',
        asks: [
          { q: 'أين تجد نفسك؟', options: ['التشغيل والعمليات', 'المبيعات والتفاوض', 'التحليل وكشف الفرص', 'الإبداع والمحتوى', 'التقنية والذكاء الاصطناعي', 'لا أعرف بعد'] },
          { q: 'أين أنت الآن؟', options: ['طالب أو خريج', 'موظف وأريد أكثر', 'مستقل', 'أبحث عن فرصة', 'صاحب مشروع'] },
          { q: 'شيء فعلته وتفخر به', hint: 'بكلماتك أنت  سطران يكفيان', fields: [{ k: 'proud', ph: 'اكتب هنا', type: 'long' }, { k: 'link', ph: 'رابط أعمالك أو حسابك  اختياري' }] },
          { q: 'كيف نصل إليك؟', fields: [{ k: 'name', ph: 'الاسم', need: true }, { k: 'city', ph: 'المدينة' }, { k: 'phone', ph: 'رقم الجوال', type: 'tel' }, { k: 'email', ph: 'البريد الإلكتروني', type: 'email' }] },
        ],
        okT: 'وصلت موهبتك', okB: 'نقرأ إجاباتك  وإذا جاء مشروع يشبهك تواصلنا معك',
      },
      applyCo: {
        k: 'طلب فريق',
        asks: [
          { q: 'ماذا تحتاج؟', options: ['فريق جاهز لمشروع', 'قراءة مواهب فريقي', 'ورشة لفريقي', 'موهبة محددة'] },
          { q: 'عن شركتك', fields: [{ k: 'company', ph: 'اسم الشركة', need: true }, { k: 'sector', ph: 'القطاع' }, { k: 'role', ph: 'صف الدور أو المشروع', type: 'long' }] },
          { q: 'كيف نصل إليك؟', fields: [{ k: 'name', ph: 'الاسم', need: true }, { k: 'phone', ph: 'رقم الجوال', type: 'tel' }, { k: 'email', ph: 'البريد الإلكتروني', type: 'email' }] },
        ],
        okT: 'وصل طلبك', okB: 'نقرؤه ثم نتواصل معك بمن يشبه مشروعك',
      },
    },

    lab: {
      k: 'مختبر كُن  البحث والتطوير',
      title: ['نجرب على أنفسنا أولا', 'ثم نسلمك ما ثبت'],
      lede: 'قسم البحث والتطوير في كُن\nنقرأ الإنسان والسوق والقطاعات  ونحول ما نجده إلى حلول يعمل بها عملاؤنا',
      go: 'ادخل المختبر', go2: 'اطلب دراسة',
      count: [{ n: '15', k: 'ملفا' }, { n: '14', k: 'توقعا مختوما' }, { n: '7', k: 'أطر' }, { n: '6', k: 'تجارب مفتوحة' }],
      fieldsK: 'ما ندرسه', fieldsT: ['الإنسان أولا', 'ثم السوق'],
      fields: [
        { k: 'النفس البشرية وسلوك المستهلك', b: 'لماذا يشتري الناس  ولماذا يترددون  وما الذي يبقى في ذاكرتهم' },
        { k: 'تجارب اجتماعية في الميدان', b: 'نختبر الفكرة مع الناس قبل أن نبني عليها' },
        { k: 'دراسات القطاعات', b: 'من الصورة الكبيرة للاقتصاد إلى تفاصيل المنشأة الواحدة' },
        { k: 'توقعات السوق', b: 'نكتب التوقع ونختمه بتاريخه قبل أن يحدث' },
        { k: 'نماذج أعمال جديدة', b: 'نجربها على أنفسنا قبل أن نقترحها على أحد' },
      ],
      sealK: 'سجل التوقعات', sealT: ['نختم التوقع', 'قبل أن يحدث'],
      sealB: 'كل توقع يكتب بنسبة ثقته وموعد حسمه وما الذي يثبت خطأه\nثم يختم ولا يعدل  نصيب ونخطئ أمامك',
      methodK: 'كيف نعرف', methodT: ['سبع خطوات', 'قبل أي استنتاج'],
      method: [
        { k: 'السؤال', b: 'سؤال واحد يهم صاحب قرار ويمكن اختباره' },
        { k: 'الخريطة', b: 'ما يقوله العلم وما تقوله البيانات المحلية وما يقوله الميدان' },
        { k: 'المصدر', b: 'كل رقم له رابط أصلي وتاريخ  ولا تخمين' },
        { k: 'الدرجة', b: 'لكل معلومة درجة دليل' },
        { k: 'محامي الشيطان', b: 'نكتب أقوى نقد قبل النشر ونرد عليه أو نعدل' },
        { k: 'التحرير', b: 'سؤال ثم خلاصة ثم عمق ثم عدسة سعودية ثم تطبيق ثم حدود' },
        { k: 'الختم', b: 'تاريخ وسجل تعديلات ظاهر' },
      ],
      filesK: 'من الملفات', filesT: ['اقرأ ملفا', 'في سبع دقائق'],
      files: [
        { s: 'choice-overload', t: 'أسطورة المربى', b: 'أشهر تجربة في كثرة الخيارات تعلمها كليات التسويق ولم تصمد كما تروى' },
        { s: 'peak-end', t: 'الدقيقة الأخيرة تكتب الذاكرة كلها', b: 'العميل لا يتذكر تجربته بل أشد لحظة فيها وآخر لحظة' },
        { s: 'waiting', t: 'الانتظار شعور لا دقائق', b: 'عشر دقائق مفهومة أقصر من خمس دقائق مجهولة' },
        { s: 'busy-but-invisible', t: 'مزدحمون لكن لا أحد يجدهم', b: '232 منشأة سعودية يملؤها الناس ولا تملك صفحة واحدة تحكي قصتها' },
        { s: 'silent-inventory', t: 'المخزون الصامت', b: '7,292 وحدة على الخارطة مضى على عرضها ستة أشهر أو أكثر' },
        { s: 'zero-price', t: 'المجاني ليس سعرا منخفضا', b: 'الفرق بين ريال واحد وصفر أكبر في العقل من الفرق بين عشرة وريال' },
      ],
      serveK: 'ولماذا يهمك', serveB: 'كل حل تقدمه كُن مر من المختبر أولا\nفتبدأ معنا من معرفة  لا من تخمين',
      read: 'اقرأ الملف',
      apply: {
        k: 'طلب دراسة',
        asks: [
          { q: 'ماذا تريد أن تعرف؟', options: ['عملائي وسلوكهم', 'قطاعي وسوقي', 'منافسي', 'فكرة قبل أن أطلقها', 'فريقي'] },
          { q: 'سؤالك', fields: [{ k: 'company', ph: 'اسم الشركة', need: true }, { k: 'question', ph: 'ما السؤال الذي لو عرفت جوابه تغير قرارك؟', type: 'long' }] },
          { q: 'كيف نصل إليك؟', fields: [{ k: 'name', ph: 'الاسم', need: true }, { k: 'phone', ph: 'رقم الجوال', type: 'tel' }, { k: 'email', ph: 'البريد الإلكتروني', type: 'email' }] },
        ],
        okT: 'وصل سؤالك', okB: 'نقرؤه ونعود إليك بما نستطيع أن نعرفه وكيف',
      },
    },
  }),
  en: {
    next: 'Next', back: 'Back', send: 'Send', need: 'We need your name and a phone number or email',
    name: 'Name', role: 'Position', phone: 'Mobile', email: 'Email', company: 'Company or entity', sector: 'Sector', city: 'City',
    contactQ: 'How do we reach you?',
    partner: {
      k: 'Strategic partnerships',
      title: ['We complete each other', 'nobody is complete alone'],
      lede: 'A network of companies, government entities, investors and people of knowledge\nEach adds what the other lacks and leaves with more than it brought',
      go: 'Apply for partnership', go2: 'Sector partnerships',
      plugK: 'KON plugs', plugT: ['The value exists', 'it is just not connected yet'],
      plugB: 'The opportunity sits with one party, the money with another, the people with a third\nWe connect them at the right time and in the right position',
      plug: ['Opportunity', 'Money', 'People', 'Timing', 'Positioning'], plugEq: 'Value',
      whoK: 'Who partners with us', whoT: ['Eight doors', 'to one partnership'],
      who: [
        { k: 'Companies', b: 'A product, service or operating capacity you want to take further' },
        { k: 'Government and semi-government entities', b: 'Programmes that need someone to deliver on the ground and measure impact' },
        { k: 'Investors and funds', b: 'Studied opportunities before they are offered, with a team to run them' },
        { k: 'Technology and service firms', b: 'A ready solution that lacks the road to its client' },
        { k: 'Brands and sponsors', b: 'Access to a community that trusts who recommends you' },
        { k: 'Universities and research centres', b: 'Research that leaves the paper for the market with KON Lab' },
        { k: 'Sector experts', b: 'Who lived a sector and knows what is never written' },
        { k: 'Knowledge and content makers', b: 'Knowledge that deserves a community' },
      ],
      getK: 'What a partnership opens', getT: ['for you', 'and for those you serve'],
      get: [
        { k: 'Solutions with two names', b: 'KON × partner, a joint solution in the sectors we work in' },
        { k: 'Clients who need you', b: 'Connected to real need, not chance, across 18 sectors' },
        { k: 'Research before the step', b: 'KON Lab studies of your client and market before you speak to them' },
        { k: 'Talent when you grow', b: 'Teams chosen from the KON incubator for the joint project' },
        { k: 'Value for your clients first', b: 'What we build together is measured by what reaches the people you serve' },
      ],
      rule: 'We have one rule\nNo partnership unless every party leaves with more than it brought, and its clients with it',
      howK: 'How it starts', howT: ['From the application', 'to the first result'],
      how: [
        { k: 'You apply', b: 'Three minutes: who you are, what you add, what you seek' },
        { k: 'We read it', b: 'A person on our team reads every application and contacts those with a real fit' },
        { k: 'A shared reading', b: 'One meeting where both sides put what they have on the table and find the link' },
        { k: 'A pilot with a written result', b: 'A first project with a baseline, a target and a measure, then the partnership' },
      ],
      secK: 'Sector partnerships', secT: ['Every sector', 'has its partnership page'],
      secB: 'The gaps we see in the sector, what we build with its partners and how we measure it',
      sectors: [
        ['developers', 'Real estate developers'], ['property', 'Property management'], ['investment', 'Investment'], ['engineering', 'Engineering offices'],
        ['consulting', 'Consulting offices'], ['law', 'Law firms'], ['accounting', 'Accounting firms'], ['clinics', 'Clinics'],
        ['aesthetics', 'Aesthetic centres'], ['salons', 'Salons'], ['restaurants', 'Restaurants and cafés'], ['hotels', 'Hotels'],
        ['events', 'Events'], ['car-rental', 'Car rental'], ['jewellery', 'Gold and jewellery'], ['charities', 'Charities'],
        ['nurseries', 'Nurseries'], ['training', 'Training'],
      ] as [string, string][],
      netK: 'From our network',
      apply: {
        k: 'Partnership application',
        asks: [
          { q: 'Who are you among us?', options: ['Company', 'Government or semi-government entity', 'Investor or fund', 'Technology or service firm', 'Brand or sponsor', 'University or research centre', 'Sector expert', 'Knowledge or content maker'] },
          { q: 'About your entity', fields: [{ k: 'company', ph: 'Company or entity name', need: true }, { k: 'sector', ph: 'Sector' }, { k: 'city', ph: 'City' }] },
          { q: 'What do you add, and what do you seek?', hint: 'Choose all that apply', multi: true, options: ['Clients and market', 'A product or solution', 'Funding or investment', 'Operations and delivery', 'Research and data', 'Talent and teams', 'Brand and reach', 'Knowledge and content'], fields: [{ k: 'idea', ph: 'One line on the partnership you see', type: 'long' }] },
          { q: 'How do we reach you?', fields: [{ k: 'name', ph: 'Name', need: true }, { k: 'role', ph: 'Position' }, { k: 'phone', ph: 'Mobile', type: 'tel' }, { k: 'email', ph: 'Email', type: 'email' }] },
        ],
        okT: 'Your application arrived', okB: 'We read it carefully and contact you to see where we complete each other\nShare the link with anyone you see as a partner for us',
      },
    },
    talent: {
      k: 'KON Talent Incubator',
      title: ['We discover your talent', 'from the way you think'],
      lede: 'We incubate people, not companies\nWe find buried talent, polish it and place it where it belongs: in KON projects, with our clients and partners',
      go: 'Register your talent', go2: 'I need a team',
      beliefK: 'What we believe', beliefT: ['A diamond is coal', 'that held under pressure'],
      beliefB: 'Most talent does not lack ability\nIt lacks someone who sees it, and a place worthy of it',
      pathK: 'The journey', pathT: ['From coal', 'to the seal'],
      path: [
        { n: 'Coal', k: 'Discovery', b: 'We read how you think before your CV' },
        { n: 'Raw', k: 'Polish', b: 'You learn on real work, not on paper' },
        { n: 'Polished', k: 'Proof', b: 'Your first project with a written result under your name' },
        { n: 'Diamond', k: 'Placement', b: 'Your seat in a team that fits you, at KON or with its clients' },
        { n: 'Seal', k: 'Ambassador', b: 'You open the door for those after you' },
      ],
      circlesK: 'Talent circles', circlesT: ['Every talent', 'in its circle'],
      circles: [
        { k: 'Operations', b: 'Who sees chaos and turns it into a system' },
        { k: 'Sales and negotiation', b: 'Who understands people before persuading them' },
        { k: 'Analysts and opportunity scouts', b: 'Who sees in numbers what others miss' },
        { k: 'Creative and content', b: 'Who tells the story so people believe it' },
        { k: 'Technology and AI', b: 'Who builds the tool that saves others days' },
      ],
      twinK: 'The complementary twin', twinB: 'We place every talent beside the one who completes it\nThe big picture beside the detail',
      coK: 'For companies', coT: ['You need a team', 'that works from day one'],
      coB: 'Teams from the incubator, chosen for how they think and tried on real work',
      co: [
        { k: 'A ready team for your project', b: 'We form it and run it with you until the project stands' },
        { k: 'A reading of your team', b: 'Who is in the right seat, and who waits for one' },
        { k: 'Workshops that reveal your team', b: 'Practical experiments, not lectures' },
      ],
      tabs: ['I am a talent', 'I am a company'],
      apply: {
        k: 'Register your talent',
        asks: [
          { q: 'Where do you find yourself?', options: ['Operations', 'Sales and negotiation', 'Analysis and opportunity scouting', 'Creative and content', 'Technology and AI', 'I do not know yet'] },
          { q: 'Where are you now?', options: ['Student or graduate', 'Employed and want more', 'Freelancer', 'Looking for an opportunity', 'Business owner'] },
          { q: 'Something you did and are proud of', hint: 'In your own words, two lines are enough', fields: [{ k: 'proud', ph: 'Write here', type: 'long' }, { k: 'link', ph: 'Link to your work, optional' }] },
          { q: 'How do we reach you?', fields: [{ k: 'name', ph: 'Name', need: true }, { k: 'city', ph: 'City' }, { k: 'phone', ph: 'Mobile', type: 'tel' }, { k: 'email', ph: 'Email', type: 'email' }] },
        ],
        okT: 'Your talent arrived', okB: 'We read your answers, and when a project fits you we will contact you',
      },
      applyCo: {
        k: 'Team request',
        asks: [
          { q: 'What do you need?', options: ['A ready team for a project', 'A reading of my team', 'A workshop for my team', 'A specific talent'] },
          { q: 'About your company', fields: [{ k: 'company', ph: 'Company name', need: true }, { k: 'sector', ph: 'Sector' }, { k: 'role', ph: 'Describe the role or project', type: 'long' }] },
          { q: 'How do we reach you?', fields: [{ k: 'name', ph: 'Name', need: true }, { k: 'phone', ph: 'Mobile', type: 'tel' }, { k: 'email', ph: 'Email', type: 'email' }] },
        ],
        okT: 'Your request arrived', okB: 'We read it and come back with people who fit your project',
      },
    },
    lab: {
      k: 'KON Lab · Research and development',
      title: ['We test on ourselves first', 'then hand you what held'],
      lede: 'The research and development house of KON\nWe read people, markets and sectors and turn what we find into solutions our clients work with',
      go: 'Enter the lab', go2: 'Request a study',
      count: [{ n: '15', k: 'files' }, { n: '14', k: 'sealed predictions' }, { n: '7', k: 'frameworks' }, { n: '6', k: 'open experiments' }],
      fieldsK: 'What we study', fieldsT: ['People first', 'then the market'],
      fields: [
        { k: 'Human psychology and consumer behaviour', b: 'Why people buy, why they hesitate, and what stays in memory' },
        { k: 'Social experiments in the field', b: 'We test the idea with people before building on it' },
        { k: 'Sector studies', b: 'From the economy as a whole to the detail of one business' },
        { k: 'Market predictions', b: 'We write the prediction and seal it with its date before it happens' },
        { k: 'New business models', b: 'Tried on ourselves before we suggest them to anyone' },
      ],
      sealK: 'The prediction ledger', sealT: ['We seal the prediction', 'before it happens'],
      sealB: 'Each prediction carries its confidence, its deadline and what would prove it wrong\nThen it is sealed and never edited: we are right and wrong in front of you',
      methodK: 'How we know', methodT: ['Seven steps', 'before any conclusion'],
      method: [
        { k: 'The question', b: 'One question that matters to a decision maker and can be tested' },
        { k: 'The map', b: 'What science says, what local data says, what the field says' },
        { k: 'The source', b: 'Every number with its original link and date, no guessing' },
        { k: 'The grade', b: 'Every finding carries a grade of evidence' },
        { k: "Devil's advocate", b: 'We write the strongest critique before publishing and answer it or change' },
        { k: 'The edit', b: 'Question, summary, depth, Saudi lens, application, limits' },
        { k: 'The seal', b: 'A date and a visible change log' },
      ],
      filesK: 'From the files', filesT: ['Read a file', 'in seven minutes'],
      files: [
        { s: 'choice-overload', t: 'The jam myth', b: 'The most famous choice experiment, taught in every school, did not hold as told' },
        { s: 'peak-end', t: 'The last minute writes the memory', b: 'A client remembers the most intense moment and the last one' },
        { s: 'waiting', t: 'Waiting is a feeling, not minutes', b: 'Ten explained minutes feel shorter than five unknown ones' },
        { s: 'busy-but-invisible', t: 'Busy, yet nobody finds them', b: '232 Saudi businesses full of people with no page that tells their story' },
        { s: 'silent-inventory', t: 'The silent inventory', b: '7,292 off-plan units still on offer after six months or more' },
        { s: 'zero-price', t: 'Free is not a low price', b: 'The gap between one riyal and zero is bigger in the mind than between ten and one' },
      ],
      serveK: 'Why it matters to you', serveB: 'Every KON solution passed through the lab first\nSo you start with us from knowledge, not a guess',
      read: 'Read the file',
      apply: {
        k: 'Study request',
        asks: [
          { q: 'What do you want to know?', options: ['My clients and their behaviour', 'My sector and market', 'My competitors', 'An idea before I launch it', 'My team'] },
          { q: 'Your question', fields: [{ k: 'company', ph: 'Company name', need: true }, { k: 'question', ph: 'Which question, once answered, would change your decision?', type: 'long' }] },
          { q: 'How do we reach you?', fields: [{ k: 'name', ph: 'Name', need: true }, { k: 'phone', ph: 'Mobile', type: 'tel' }, { k: 'email', ph: 'Email', type: 'email' }] },
        ],
        okT: 'Your question arrived', okB: 'We read it and come back with what we can learn and how',
      },
    },
  },
}

export const ac = (lang: Lang, a: { k: string; asks: ApplyCopy['asks']; okT: string; okB: string }): ApplyCopy => {
  const t = T[lang]
  return { ...a, next: t.next, back: t.back, send: t.send, need: t.need, step: step(lang) }
}

/** The opening of a house page: name, promise, the one paragraph, and two ways forward. */
export function Open({ k, title, lede, go, go2, href2, hrefGo, ext, id, mark }: { k: string; title: string[]; lede: string; go: string; go2: string; hrefGo: string; href2: string; ext?: boolean; id: string; mark: React.ReactNode }) {
  return (
    <header className="rv-open">
      <div className="wrap">
        <div className="rv-open-t">
          <p className="rv-k" data-r>{k}</p>
          <h1 id={id} className="rv-h1" data-r>{title.map((l, i) => <span className="l" key={i}>{l}</span>)}</h1>
          <p className="rv-lede" data-r><Lines t={lede} /></p>
          <p className="rv-cta" data-r>
            <a className="btn is-solid" href={hrefGo} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>{go}</a>
            <a className="go" href={href2} {...(href2.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>{go2}<i aria-hidden="true" /></a>
          </p>
        </div>
        <svg className="rv-open-m" viewBox="0 0 120 120" aria-hidden="true" data-r>{mark}</svg>
      </div>
    </header>
  )
}

/** A chapter of a house page: a short head on one side, the content on the other (38.2 / 61.8). */
export function Part({ k, t, b, id, children, wide }: { k: string; t: string[]; b?: string; id?: string; children?: React.ReactNode; wide?: boolean }) {
  return (
    <section className={`rv-part${wide ? ' is-wide' : ''}`} id={id} aria-label={k}>
      <div className="wrap rv-split">
        <header className="rv-head" data-r>
          <p className="rv-k">{k}</p>
          <h2>{t.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
          {b && <p className="rv-b"><Lines t={b} /></p>}
        </header>
        <div className="rv-body">{children}</div>
      </div>
    </section>
  )
}

export function Rows({ rows, n }: { rows: { k: string; b: string; n?: string }[]; n?: boolean }) {
  return (
    <ol className="rv-rows" data-r>
      {rows.map((r, i) => (
        <li key={i} style={{ ['--i' as string]: i }}>
          {n !== false && <i aria-hidden="true">{r.n ?? (i + 1)}</i>}
          <h3>{r.k}</h3>
          <p>{r.b}</p>
        </li>
      ))}
    </ol>
  )
}

export const MARKS = {
  // research: a lens over a grid of observations
  lab: <><circle cx="52" cy="52" r="30" /><circle cx="52" cy="52" r="18" opacity=".55" /><path d="M74 74l26 26" /><path d="M22 52h60M52 22v60" opacity=".3" /></>,
  // talent: coal facets becoming a cut stone
  talent: <><path d="M30 46h60l14 14-44 46-44-46z" /><path d="M16 60h88M30 46l14 14 16-14 16 14 14-14M44 60l16 46 16-46" opacity=".6" /><path d="M60 14v14M38 20l6 10M82 20l-6 10" opacity=".45" /></>,
  // partnership: two rings that hold each other
  partner: <><circle cx="46" cy="60" r="28" /><circle cx="74" cy="60" r="28" /><path d="M60 36v48" opacity=".35" /></>,
}

const useQ = (k: string) => {
  const [v, setV] = useState('')
  useEffect(() => { try { setV(new URLSearchParams(location.search).get(k) || '') } catch { /* no-op */ } }, [k])
  return v
}

export function PartnerPage({ lang }: { lang: Lang }) {
  const p = T[lang].partner
  const as = useQ('as')
  const preset = as && p.apply.asks[0].options?.[+as - 1] ? { 0: p.apply.asks[0].options[+as - 1] } : undefined
  return (
    <article className="rv-house" aria-labelledby="pt-h">
      <Open id="pt-h" k={p.k} title={p.title} lede={p.lede} go={p.go} hrefGo="#apply-partner" go2={p.go2} href2="#sectors" mark={MARKS.partner} />

      <section className="rv-plug" aria-label={p.plugK}>
        <div className="wrap">
          <p className="rv-k" data-r>{p.plugK}</p>
          <h2 className="rv-h2" data-r>{p.plugT.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
          <p className="rv-eq" data-r aria-label={`${p.plug.join(' + ')} = ${p.plugEq}`}>
            {p.plug.map((w, i) => <span key={w} style={{ ['--i' as string]: i }}><b>{w}</b>{i < p.plug.length - 1 && <i aria-hidden="true">+</i>}</span>)}
            <em aria-hidden="true">=</em><strong>{p.plugEq}</strong>
          </p>
          <p className="rv-b" data-r><Lines t={p.plugB} /></p>
        </div>
      </section>

      <Part k={p.whoK} t={p.whoT}>
        <ul className="rv-grid" data-r>
          {p.who.map((w, i) => <li key={i}><a href={`?as=${i + 1}#apply-partner`} onClick={(e) => { e.preventDefault(); history.replaceState(null, '', `?as=${i + 1}${location.hash}`); document.getElementById('apply-partner')?.scrollIntoView({ behavior: 'smooth' }); window.dispatchEvent(new CustomEvent('kon-as', { detail: i })) }}><h3>{w.k}</h3><p>{w.b}</p></a></li>)}
        </ul>
      </Part>

      <Part k={p.getK} t={p.getT}>
        <Rows rows={p.get} />
        <p className="rv-rule" data-r><Lines t={p.rule} /></p>
      </Part>

      <Part k={p.howK} t={p.howT}>
        <Rows rows={p.how} />
      </Part>

      <section className="rv-apply-sec" aria-label={p.apply.k}>
        <div className="wrap">
          <PartnerApply lang={lang} preset={preset} />
        </div>
      </section>

      <Part k={p.secK} t={p.secT} b={p.secB} id="sectors">
        <ul className="rv-links" data-r>
          {p.sectors.map(([s, n]) => <li key={s}><a href={`#/partner/${s}`}>{n}<i aria-hidden="true" /></a></li>)}
        </ul>
      </Part>

      <Part k={p.netK} t={[]}>
        <Network lang={lang} bare />
      </Part>
    </article>
  )
}

function PartnerApply({ lang, preset }: { lang: Lang; preset?: Record<number, string> }) {
  const p = T[lang].partner
  const [pre, setPre] = useState(preset)
  const [key, setKey] = useState(0)
  useEffect(() => {
    const on = (e: Event) => { const i = (e as CustomEvent<number>).detail; setPre({ 0: p.apply.asks[0].options![i] }); setKey((k) => k + 1) }
    addEventListener('kon-as', on)
    return () => removeEventListener('kon-as', on)
  }, [p])
  useEffect(() => { if (preset) { setPre(preset); setKey((k) => k + 1) } }, [preset?.[0]]) // eslint-disable-line react-hooks/exhaustive-deps
  return <Apply key={key} id="apply-partner" c={ac(lang, p.apply)} lang={lang} kind="partner" title={p.apply.k} preset={pre} />
}

export function TalentPage({ lang }: { lang: Lang }) {
  const t = T[lang].talent
  const [tab, setTab] = useState(0)
  const pick = (n: number) => () => { setTab(n); requestAnimationFrame(() => document.getElementById('apply-talent')?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }
  return (
    <article className="rv-house" aria-labelledby="tl-h">
      <Open id="tl-h" k={t.k} title={t.title} lede={t.lede} go={t.go} hrefGo="#apply-talent" go2={t.go2} href2="#for-companies" mark={MARKS.talent} />

      <section className="rv-plug is-belief" aria-label={t.beliefK}>
        <div className="wrap">
          <p className="rv-k" data-r>{t.beliefK}</p>
          <h2 className="rv-h2" data-r>{t.beliefT.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
          <p className="rv-b" data-r><Lines t={t.beliefB} /></p>
        </div>
      </section>

      <section className="rv-part is-wide" aria-label={t.pathK}>
        <div className="wrap">
          <header className="rv-head is-row" data-r>
            <p className="rv-k">{t.pathK}</p>
            <h2>{t.pathT.map((l, i) => <span className="l" key={i}>{l}</span>)}</h2>
          </header>
          <ol className="rv-path" data-r>
            {t.path.map((s, i) => (
              <li key={i} style={{ ['--i' as string]: i, ['--p' as string]: i / (t.path.length - 1) }}>
                <span className="rv-path-gem" aria-hidden="true" />
                <b>{s.n}</b>
                <em>{s.k}</em>
                <p>{s.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Part k={t.circlesK} t={t.circlesT} b={t.twinK + '\n' + t.twinB}>
        <Rows rows={t.circles} n={false} />
      </Part>

      <Part k={t.coK} t={t.coT} b={t.coB} id="for-companies">
        <Rows rows={t.co} />
        <p className="rv-more" data-r><button type="button" className="go" onClick={pick(1)}>{t.applyCo.k}<i aria-hidden="true" /></button></p>
      </Part>

      <section className="rv-apply-sec" aria-label={t.apply.k}>
        <div className="wrap">
          <div className="rv-tabs" role="tablist" aria-label={t.k}>
            {t.tabs.map((x, i) => <button key={x} type="button" role="tab" aria-selected={tab === i} className={tab === i ? 'is-on' : undefined} onClick={() => setTab(i)}>{x}</button>)}
          </div>
          {tab === 0
            ? <Apply key="t" id="apply-talent" c={ac(lang, t.apply)} lang={lang} kind="talent" title={t.apply.k} />
            : <Apply key="c" id="apply-talent" c={ac(lang, t.applyCo)} lang={lang} kind="company" title={t.applyCo.k} />}
        </div>
      </section>
    </article>
  )
}

export function LabPage({ lang }: { lang: Lang }) {
  const l = T[lang].lab
  return (
    <article className="rv-house" aria-labelledby="lb-h">
      <Open id="lb-h" k={l.k} title={l.title} lede={l.lede} go={l.go} hrefGo="#/lab/files" go2={l.go2} href2="#apply-lab" mark={MARKS.lab} />

      <section className="rv-count" aria-label={l.k}>
        <div className="wrap">
          <ul data-r>{l.count.map((c, i) => <li key={c.k}><a href={`#/lab/${['files', 'ledger', 'frames', 'open'][i]}`}><b dir="ltr">{c.n}</b><span>{c.k}</span></a></li>)}</ul>
        </div>
      </section>

      <Part k={l.fieldsK} t={l.fieldsT}>
        <Rows rows={l.fields} />
      </Part>

      <section className="rv-plug is-seal" aria-label={l.sealK}>
        <div className="wrap">
          <p className="rv-k" data-r>{l.sealK}</p>
          <h2 className="rv-h2" data-r>{l.sealT.map((x, i) => <span className="l" key={i}>{x}</span>)}</h2>
          <p className="rv-b" data-r><Lines t={l.sealB} /></p>
          <p className="rv-more" data-r><a className="go" href="#/lab/ledger">{l.sealK}<i aria-hidden="true" /></a></p>
        </div>
      </section>

      <Part k={l.filesK} t={l.filesT} wide>
        <ul className="rv-files" data-r>
          {l.files.map((f) => (
            <li key={f.s}><a href={`#/lab/${f.s}`}><h3>{f.t}</h3><p>{f.b}</p><span className="go">{l.read}<i aria-hidden="true" /></span></a></li>
          ))}
        </ul>
        <p className="rv-more" data-r><a className="go" href="#/lab/files">{lang === 'ar' ? 'كل الملفات' : 'All files'}<i aria-hidden="true" /></a></p>
      </Part>

      <Part k={l.methodK} t={l.methodT}>
        <Rows rows={l.method} />
      </Part>

      <section className="rv-apply-sec" aria-label={l.apply.k}>
        <div className="wrap rv-split">
          <header className="rv-head" data-r>
            <p className="rv-k">{l.serveK}</p>
            <h2><Lines t={l.serveB} /></h2>
          </header>
          <Apply id="apply-lab" c={ac(lang, l.apply)} lang={lang} kind="solution" title={l.apply.k} />
        </div>
      </section>
    </article>
  )
}

/** The four houses, as the home and the menu name them. */
export const HOUSES = {
  ar: breathe([
    { id: 'need', k: 'حلول الأعمال', b: 'نقرأ عملك ونبني ما ينقصه حتى تظهر النتيجة', href: '#/need' },
    { id: 'lab', k: 'البحث والتطوير', b: 'نجرب على أنفسنا أولا ثم نسلمك ما ثبت', href: '#/lab' },
    { id: 'talent', k: 'حاضنة المواهب', b: 'نكتشف الموهبة من طريقة تفكيرها ونضعها في مكانها', href: '#/talent' },
    { id: 'partner', k: 'الشراكات الاستراتيجية', b: 'نصل بين من يملك الفرصة ومن يملك ما ينقصها', href: '#/partner' },
  ]),
  en: [
    { id: 'need', k: 'Business solutions', b: 'We read your business and build what it lacks until the result shows', href: '#/need' },
    { id: 'lab', k: 'Research and development', b: 'We test on ourselves first, then hand you what held', href: '#/lab' },
    { id: 'talent', k: 'Talent incubator', b: 'We find talent by how it thinks and place it where it belongs', href: '#/talent' },
    { id: 'partner', k: 'Strategic partnerships', b: 'We connect who holds the opportunity with who holds what it lacks', href: '#/partner' },
  ],
}
export const HOUSE_MARK: Record<string, React.ReactNode> = {
  need: <><path d="M30 46h60l14 14-44 46-44-46z" /><path d="M16 60h88" opacity=".5" /></>,
  ...MARKS,
}
