// Built-in demo experiences: created in workspace "kon" on first visit, then fully editable in the studio
const vcard = 'خالد عبدالرحمن|0562399592||كُن|مطور أعمال|https://kon-unlimited.com';
export const DEMO_REV = 2;
export const DEMOS = {
  'kon-card': { type: 'image', title: 'بطاقة كُن', intro: 'بطاقة تتكلم عن صاحبها', hint: 'وجه الكاميرا نحو البطاقة',
    target: { img: '/demo/card-target.jpg', mind: '/demo/card.mind', w: 1600, h: 889, score: 100 },
    layers: [{ id: 'film', kind: 'video', src: '/demo/card.mp4', name: 'card', p: [0, 0, 0.005], s: 1, aspect: 0.5625, loop: true, sound: true, anim: 'rise' }],
    actions: [{ kind: 'whatsapp', value: '0562399592', primary: true }, { kind: 'vcard', value: vcard }, { kind: 'link', label: 'الموقع', value: 'https://kon-unlimited.com' }] },
  'majlis-chair': { type: 'place', title: 'كرسي في مجلسك', intro: 'شاهد الكرسي بمقاسه الحقيقي في مكانك قبل أن تطلبه',
    place: { model: '/demo/models/ArmChair_01.glb', usdz: '/demo/models/ArmChair_01.usdz', poster: '/demo/chair.webp', scale: 'fixed', note: 'المقاس الحقيقي للكرسي' },
    actions: [{ kind: 'whatsapp', label: 'اطلبه', value: '0562399592', primary: true }] },
  'carrot-cake': { type: 'place', title: 'كيكة الجزر', intro: 'الطبق بحجمه الحقيقي على طاولتك قبل أن تطلب',
    place: { model: '/demo/models/carrot_cake.glb', usdz: '/demo/models/carrot_cake.usdz', poster: '/demo/cake.webp', scale: 'fixed', note: 'ضعها على الطاولة' },
    actions: [{ kind: 'whatsapp', label: 'اطلبها', value: '0562399592', primary: true }] },
  'ramadan-lantern': { type: 'place', title: 'فانوس رمضان', intro: 'علق الفانوس في بيتك قبل رمضان وشاهده في مكانه',
    place: { model: '/demo/models/brass_diya_lantern.glb', usdz: '/demo/models/brass_diya_lantern.usdz', poster: '/demo/lantern.webp', scale: 'fixed' },
    actions: [{ kind: 'whatsapp', label: 'اطلبه', value: '0562399592', primary: true }] },
  'gold-frames': { type: 'face', title: 'نظارة ذهبية', intro: 'جربها على وجهك والتقط صورتك', hint: 'انظر إلى الكاميرا',
    face: { anchor: 168, occlude: true },
    layers: [{ id: 'frames', kind: 'image', src: '/demo/glasses.png', name: 'glasses', p: [0, 0, 0.02], s: 1, aspect: 0.35, anim: 'none' }],
    actions: [{ kind: 'whatsapp', label: 'اطلبها', value: '0562399592', primary: true }] }
};
