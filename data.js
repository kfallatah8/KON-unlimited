/* وسم — illustrative national dataset (deterministic, seeded). All figures are demo data, not official statistics. */
(function(){
const R=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(20261220);
const pick=a=>a[Math.floor(R()*a.length)];
const rint=(a,b)=>Math.floor(a+R()*(b-a+1));
const wpick=(items,w)=>{let t=w.reduce((a,b)=>a+b,0),x=R()*t;for(let i=0;i<items.length;i++){x-=w[i];if(x<=0)return items[i]}return items[items.length-1]};

const REGIONS=[
 {id:'RY',n:'الرياض',w:.30,x:2,y:2},{id:'MK',n:'مكة المكرمة',w:.26,x:0,y:2},{id:'EP',n:'الشرقية',w:.16,x:3,y:1},
 {id:'MD',n:'المدينة المنورة',w:.06,x:0,y:1},{id:'QS',n:'القصيم',w:.04,x:2,y:1},{id:'AS',n:'عسير',w:.04,x:1,y:3},
 {id:'TB',n:'تبوك',w:.025,x:0,y:0},{id:'JZ',n:'جازان',w:.025,x:0,y:3},{id:'HA',n:'حائل',w:.02,x:1,y:1},
 {id:'JF',n:'الجوف',w:.012,x:1,y:0},{id:'NJ',n:'نجران',w:.012,x:2,y:3},{id:'BA',n:'الباحة',w:.008,x:1,y:2},{id:'NB',n:'الحدود الشمالية',w:.008,x:2,y:0}
];
// fictional operators (no real brands)
const APPS=[
 {id:'A1',n:'تطبيق ميل',share:.24},{id:'A2',n:'تطبيق سفرة',share:.21},{id:'A3',n:'تطبيق وصلة',share:.16},{id:'A4',n:'تطبيق بريد الحي',share:.11},
 {id:'A5',n:'تطبيق زاد',share:.09},{id:'A6',n:'تطبيق مِسرى',share:.07},{id:'A7',n:'تطبيق لمحة',share:.05},{id:'A8',n:'تطبيق نقطة',share:.04},{id:'A9',n:'تطبيق دكان',share:.03}
];
const COS=[
 'شركة الأفق للنقل الخفيف','شركة مدار الميل الأخير','شركة رواحل اللوجستية','شركة سنا للتوصيل','شركة خطوة للنقل الخفيف','شركة قافلة للخدمات اللوجستية',
 'شركة الجسر الذهبي','شركة مسار الشمال','شركة نجمة الساحل','شركة ركب للنقل','شركة حدود السرعة','شركة السهم الأزرق','شركة تواصل الحي','شركة دروب الوسطى'
].map((n,i)=>({id:'C'+(i+1),n,size:rint(400,9000)}));

const FN=['محمد','عبدالله','فهد','سلطان','خالد','نواف','تركي','بندر','ريم','نورة','سارة','فيصل','ماجد','يوسف','عمر','هند','سعود','راكان','مشاري','بدر','أحمد','لمى','حسن','زياد'];
const LN=['العتيبي','القحطاني','الشهري','الغامدي','الزهراني','الحربي','المطيري','الدوسري','السبيعي','العنزي','الشمري','البقمي','المالكي','الجهني','الرشيدي','الأحمدي'];
const XFN=['Rahim','Imran','Kamal','Bilal','Arif','Sajid','Nasir','Tariq','Hamid','Joseph','Ramesh','Anil','Samir','Yasin','Hassan','Ibrahim'];
const XLN=['Ahmed','Khan','Uddin','Hossain','Malik','Ali','Kumar','Mia','Shah','Iqbal','Rahman','Islam'];
const NATS=['بنغلاديش','باكستان','الهند','مصر','السودان','اليمن','الفلبين'];
const MAKES=[['تويوتا','يارس'],['هيونداي','أكسنت'],['كيا','بيجاس'],['نيسان','صني'],['شيفروليه','سبارك'],['سوزوكي','ديزاير'],['ام جي','5']];
const BIKES=[['هوندا','PCX 160'],['ياماها','NMAX'],['سوزوكي','Burgman'],['TVS','Apache'],['بجاج','Pulsar']];
const AR='ABDEGHJKLNRSTUVXZ'.split('');

function plate(){return{n:String(rint(1000,9999)),l:pick(AR)+pick(AR)+pick(AR)}}
function cardNo(i){const a=(4100+i*37)%9000+1000;return 'WSM-'+String(a)+'-'+String((i*7919)%9000+1000)}

/* sample couriers (detailed records shown in tables) */
const N=480,C=[];
for(let i=0;i<N;i++){
  const saudi=R()<.43, region=wpick(REGIONS,REGIONS.map(r=>r.w));
  const emp=saudi?(R()<.86?'حر':'موظف'):'موظف';
  const app=wpick(APPS,APPS.map(a=>a.share));
  const co=emp==='موظف'?pick(COS):null;
  const female=saudi&&R()<.07;
  const name=saudi?(female?pick(['ريم','نورة','سارة','هند','لمى','جواهر','أمل']):pick(FN.filter(x=>!['ريم','نورة','سارة','هند','لمى'].includes(x))))+' '+pick(LN):pick(XFN)+' '+pick(XLN);
  const bike=R()<(saudi?.18:.48);
  const mk=bike?pick(BIKES):pick(MAKES);
  const year=bike?rint(2016,2026):rint(2012,2026);
  const inspDays=rint(-30,360), insDays=rint(-20,365), cardDays=rint(-28,700);
  const orders=Math.round((saudi?rint(330,780):rint(300,860))*(0.7+R()*.6));
  const earn=Math.round(orders*(saudi?(8.6+R()*2.2):(6.4+R()*1.8)));
  // risk signals
  const flags=[];
  if(!saudi&&R()<.07)flags.push('faceMismatch');
  if(R()<.045)flags.push('sharedIban');
  if(R()<.05)flags.push('cashHold');
  if(inspDays<0)flags.push('inspExpired');
  if(insDays<0)flags.push('insExpired');
  if(cardDays<0)flags.push('cardExpired');
  if(R()<.035)flags.push('overHours');
  if(saudi&&emp==='حر'&&R()<.04)flags.push('rented'); // account used by another person
  const age=rint(19,52);
  const gosi=emp==='موظف'?R()<.93:R()<.61;
  const wps=emp==='موظف'?R()<.88:null;
  C.push({i,id:cardNo(i),name,saudi,female,nat:saudi?'السعودية':pick(NATS),region:region.id,emp,app:app.id,co:co&&co.id,
    veh:{type:bike?'دراجة':'سيارة',make:mk[0],model:mk[1],year,plate:plate(),insp:inspDays,ins:insDays,owner:R()<(saudi?.8:.25)?'شخصي':'الشركة'},
    card:cardDays,orders,earn,flags,age,gosi,wps,rating:(4.2+R()*.8).toFixed(1),train:R()<.82,support:saudi&&R()<.38?rint(300,1500):0,
    hours:rint(28,74),cod:Math.round(orders*(R()*.18)),since:rint(2019,2026)});
}

/* national scale (illustrative) */
const NAT={
  couriers:214600, saudiShare:.418, women:5900, vehicles:198300, bikesShare:.39,
  ordersMonth:38.6e6, gmvMonth:2.63e9, payoutMonth:331e6, codShare:.087,
  apps:42, companies:640, avgOrder:68.1
};
/* 12-month series (Jan..Dec 2026) */
const M=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const ser=(a,b,noise,f)=>M.map((_,i)=>{const v=a+(b-a)*(i/11)+((R()-.5)*noise);return f?f(v,i):Math.round(v*10)/10});
const S={
  orders:ser(31.2,38.6,1.4,(v,i)=>+(v+(i==2?3.1:0)).toFixed(1)),          // Ramadan spike in Mar
  saudi:ser(34.2,41.8,.6),
  inspOk:ser(78,91.4,1.2), insOk:ser(84,95.1,1),cardOk:ser(70,93.6,1.5),
  accidents:ser(3.9,2.6,.35),
  gmv:ser(2.11,2.63,.08), codShare:ser(14.8,8.7,.5), wps:ser(71,89.5,1.2),
  cases:ser(38,71,8,v=>Math.round(v)), recovered:ser(1.1,4.8,.5),
  newSaudi:ser(2100,3900,350,v=>Math.round(v)), support:ser(12,31,2,v=>Math.round(v*10)/10)
};
const regionStats=REGIONS.map(r=>{
  const cs=C.filter(c=>c.region===r.id), n=Math.max(cs.length,1);
  const ok=cs.filter(c=>c.veh.insp>=0&&c.veh.ins>=0&&c.card>=0).length;
  return {...r,couriers:Math.round(NAT.couriers*r.w),saudi:Math.round(100*cs.filter(c=>c.saudi).length/n)||rint(30,55),
    comp:Math.round(100*ok/n)||rint(70,90),risk:Math.round(100*cs.filter(c=>c.flags.some(f=>['faceMismatch','sharedIban','rented','cashHold'].includes(f))).length/n)}
});
const appStats=APPS.map(a=>{
  const cs=C.filter(c=>c.app===a.id),n=Math.max(cs.length,1);
  const road=Math.round(100*cs.filter(c=>c.veh.insp>=0&&c.veh.ins>=0).length/n);
  const work=Math.round(100*(cs.filter(c=>c.gosi).length/n*.6+cs.filter(c=>c.saudi).length/n*.4));
  const money=Math.round(100-100*cs.filter(c=>c.flags.some(f=>['sharedIban','cashHold','rented','faceMismatch'].includes(f))).length/n*2.2);
  const score=Math.round(road*.34+work*.33+money*.33);
  return {...a,couriers:Math.round(NAT.couriers*a.share*1.05),orders:+(NAT.ordersMonth*a.share/1e6).toFixed(1),gmv:+(NAT.gmvMonth*a.share/1e6).toFixed(0),road,work,money,score,cod:+(4+R()*12).toFixed(1)};
}).sort((a,b)=>b.score-a.score);
const coStats=COS.map(c=>{const cs=C.filter(x=>x.co===c.id),n=Math.max(cs.length,1);
  return{...c,wps:Math.round(100*cs.filter(x=>x.wps).length/n)||rint(70,95),gosi:Math.round(100*cs.filter(x=>x.gosi).length/n)||rint(80,99),
  risk:Math.round(100*cs.filter(x=>x.flags.some(f=>['faceMismatch','sharedIban','overHours'].includes(f))).length/n),saudi:rint(3,22)}});

/* integrity signals (money lens) */
const SIG={
 faceMismatch:{t:'وجه لا يطابق صاحب البطاقة',d:'التحقق الحيوي عند بدء الوردية لم يطابق',lens:'gold',sev:3},
 sharedIban:{t:'حساب بنكي واحد يستقبل أجور عدة مناديب',d:'نمط مرتبط بالتستر وتأجير الحسابات',lens:'gold',sev:3},
 rented:{t:'حساب مواطن يعمل عليه شخص آخر',d:'جهاز وموقع ونمط قيادة لا تطابق صاحب الحساب',lens:'gold',sev:3},
 cashHold:{t:'نقد محصل لم يورد خلال 48 ساعة',d:'مبالغ الدفع عند الاستلام معلقة',lens:'gold',sev:2},
 inspExpired:{t:'فحص دوري منتهي والمركبة تعمل',d:'المركبة نفذت طلبات بعد انتهاء الفحص',lens:'road',sev:2},
 insExpired:{t:'تأمين المركبة منتهي',d:'لا تغطية للطرف الثالث أثناء التوصيل',lens:'road',sev:3},
 cardExpired:{t:'بطاقة وسم منتهية',d:'المندوب يحتاج تجديد قبل استقبال طلبات',lens:'road',sev:2},
 overHours:{t:'ساعات عمل تتجاوز الحد الآمن',d:'أكثر من 12 ساعة متصلة خلال 7 أيام متتالية',lens:'work',sev:2}
};
const cases=[];
C.forEach(c=>c.flags.forEach(f=>{if(['faceMismatch','sharedIban','rented','cashHold'].includes(f))cases.push({c,f,stage:pick(['رصد','رصد','تدقيق','تدقيق','إحالة','مغلق']),amt:rint(2,90)*1000})}));

/* support card «تمكين» */
const SUPPORT={issued:31400,active:27850,avg:960,spendSplit:[['وقود',41],['صيانة',19],['تأمين',17],['قسط مركبة',15],['تدريب',8]]};

window.WSM={R,pick,rint,REGIONS,APPS,COS,C,NAT,M,S,regionStats,appStats,coStats,SIG,cases,SUPPORT,
  reg:id=>REGIONS.find(r=>r.id===id),app:id=>APPS.find(a=>a.id===id),co:id=>COS.find(c=>c.id===id),byCard:no=>C.find(c=>c.id===String(no).trim().toUpperCase())};
})();
