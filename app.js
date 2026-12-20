/* وسم — app (router + views). Demo data only. */
(function(){
const W=WSM,F=CH.f,$=s=>document.querySelector(s),app=()=>$('#app');
const CL={road:'#1F5BA8',work:'#13805E',gold:'#A2690F',ink:'#0B3D33',sand:'#0B3D33',red:'#B4372F',amber:'#B8740A',ok:'#13805E'};
const I={
 road:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M6 17l1.5-6.5A2 2 0 0 1 9.4 9h5.2a2 2 0 0 1 1.9 1.5L18 17"/><circle cx="8" cy="17.5" r="1.8"/><circle cx="16" cy="17.5" r="1.8"/></svg>',
 work:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/></svg>',
 gold:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3 4.5 1.3 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
 co:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 20V8l6-4v16M10 20h10V10l-6-2"/><path d="M7 10h.01M7 14h.01M14 13h3M14 16h3"/></svg>',
 phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 8.2-7 10-4-1.8-7-5.4-7-10V6z"/><path d="M8.8 12l2.2 2.2 4.4-4.4"/></svg>',
 warn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/></svg>',
 x:'<svg viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" width="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>',
 menu:'<svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 card:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="11" r="2"/><path d="M6 15.5c.6-1.2 1.5-1.8 2.5-1.8s1.9.6 2.5 1.8M14 10h4M14 13h3"/></svg>',
 learn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 9l9-4 9 4-9 4z"/><path d="M7 11v4.5c1.5 1.3 3.2 2 5 2s3.5-.7 5-2V11"/></svg>',
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/></svg>',
 plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3-6 3V5a1 1 0 0 1 1-1z"/></svg>'
};
let MK=0;const MARK=(s=32,c='currentColor')=>`<svg class="mark" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true"><path d="M12 38V23a12 12 0 0 1 24 0v15" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/><path d="M24 18v4M24 27v4M24 36v2" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const BRAND=(sub=true)=>`<a class="brand" href="#/" aria-label="وسم الصفحة الرئيسية">${MARK(30)}<span><b>وسم</b>${sub?'<small>منصة حوكمة قطاع التوصيل</small>':''}</span></a>`;
const RIB=`<div class="ribbon"><span>نموذج مقترح من <b>كُن</b> وشريكها وليس خدمة حكومية رسمية</span><span>الأرقام داخل اللوحات بيانات توضيحية</span></div>`;
function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600)}
function qr(t,dark){try{const x=qrcode(0,'M');x.addData(t);x.make();return x.createSvgTag({cellSize:3,margin:0,scalable:true}).replace(/fill="#000000"/g,`fill="${dark||'#0C1A24'}"`)}catch(e){return ''}}
const base=()=>location.origin+location.pathname;
const pct=v=>F(v,1)+'%';
const days=d=>d<0?`<span class="pill p-bad">منتهي منذ ${-d} يوم</span>`:d<30?`<span class="pill p-warn">ينتهي خلال ${d} يوم</span>`:`<span class="pill p-ok">ساري</span>`;
const plate=p=>`<span class="plate"><span>${p.n}</span><span>${p.l}</span></span>`;
const ini=n=>n.split(' ').map(x=>x[0]).slice(0,2).join(' ');
const last=a=>a[a.length-1], prev=a=>a[a.length-2], delta=(a,good=1,suf='')=>{const d=last(a)-prev(a);const g=d*good>=0;return `<span class="${g?'up':'dn'}">${d>=0?'▲':'▼'} ${F(Math.abs(d),Math.abs(d)>=10?0:1)}${suf}</span>`};

/* ---------- license card ---------- */
const GUIL=`<svg class="guil" viewBox="0 0 400 250" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:26},(_,i)=>`<path d="M-10 ${18+i*9} C90 ${i*9-14} 170 ${44+i*9} 250 ${16+i*9} S360 ${i*9-6} 410 ${22+i*9}" fill="none" stroke="currentColor" stroke-width=".5"/>`).join('')}</svg>`;
function licCard(c,mini){const co=c.co?W.co(c.co).n:W.app(c.app).n;const url=base()+'#/v/'+c.id;const ok=c.card>=0;
 const exp=ok?'2027/'+String((c.i%12)+1).padStart(2,'0'):'منتهية';
 return `<div class="card3d${mini?' mini':''}"><div class="lic" role="button" tabindex="0" aria-label="بطاقة ترخيص مندوب اضغط لقلبها" onclick="this.classList.toggle('flip')" onkeydown="if(event.key==='Enter')this.classList.toggle('flip')">
 <div class="face">
  <div class="lic-top">${MARK(mini?22:26,'#fff')}<div class="lt"><b>بطاقة ترخيص مندوب</b><small>منصة وسم لقطاع التوصيل</small></div><span class="lic-st ${ok?'ok':'bad'}">${ok?'سارية':'موقوفة'}</span></div>
  <div class="lic-body">${GUIL}
   <div class="ph" aria-hidden="true"><span>${ini(c.name)}</span></div>
   <div class="lic-f"><div class="nm">${c.name}</div><div class="rl">${c.emp==='حر'?'عمل حر':'موظف لدى منشأة'}</div>
    <dl><div><dt>رقم البطاقة</dt><dd class="num" dir="ltr">${c.id}</dd></div>${mini?'':`<div><dt>الجهة</dt><dd>${co}</dd></div><div><dt>المركبة</dt><dd>${c.veh.type} ${c.veh.make}</dd></div><div><dt>تنتهي</dt><dd class="num">${exp}</dd></div>`}</dl></div>
   <div class="qr">${qr(url,'#0B3D33')}</div>
  </div>
  <div class="lic-mz" aria-hidden="true">${'وسم '.repeat(60)}</div>
 </div>
 <div class="face back">
  <div class="lic-top">${MARK(mini?22:26,'#fff')}<div class="lt"><b>ما تثبته هذه البطاقة</b><small>تتحقق يوميا من مصادرها</small></div></div>
  <div class="lic-body chkw">${GUIL}<ul class="chk">${['الهوية والتحقق بالوجه','رخصة القيادة','الفحص الدوري','تأمين المركبة','السجل الأمني','دورة السلامة','العلاقة التعاقدية','حساب بنكي باسمه'].map(x=>`<li>${x}</li>`).join('')}</ul></div>
  <div class="lic-mz" aria-hidden="true">${'وسم '.repeat(60)}</div>
 </div></div></div>`}

/* ---------- landing ---------- */
const LENS={
 all:{t:'السجل كاملا',ag:'لجنة الإشراف المشتركة',now:'كل جهة تجمع بياناتها وحدها فتختلف الأرقام بين جهة وأخرى ويضيع الوقت في المطابقة',with:'سجل واحد يكتب مرة ويقرأ منه الجميع وكل جهة لا ترى إلا ما يخصها بحكم النظام',href:'#/d/command',go:'افتح غرفة القيادة'},
 road:{t:'النقل',ag:'وزارة النقل والخدمات اللوجستية والهيئة العامة للنقل',now:'تتحقق الجهة من المركبة يوم التسجيل ثم ينتهي التأمين أو الفحص بصمت والمركبة ما زالت تستقبل الطلبات',with:'حالة كل مركبة تعرف لحظة العمل لا لحظة التسجيل وتتوقف الطلبات تلقائيا عند أول خلل وتعود فور إصلاحه',href:'#/d/road',go:'افتح لوحة النقل'},
 work:{t:'الموارد البشرية',ag:'وزارة الموارد البشرية والتنمية الاجتماعية وصندوق تنمية الموارد البشرية',now:'التوطين يقاس بعدد المسجلين لا بعدد من يعمل فعلا والدعم يصل لمن سجل ولو لم يستلم طلبا واحدا',with:'التوطين يحسب من الطلبات المنفذة والدخل الحقيقي يرى بالمنطقة والتطبيق والدعم يصرف على العمل نفسه',href:'#/d/work',go:'افتح لوحة العمل والتوطين'},
 money:{t:'النزاهة',ag:'هيئة الرقابة ومكافحة الفساد بالتكامل مع وزارة التجارة وهيئة الزكاة والضريبة والجمارك',now:'حساب مؤجر يستقبل أجور عشرة مناديب ونقد يحصل ولا يورد وأنماط تستر لا تظهر إلا بالتفتيش الميداني',with:'مسار الريال مرئي من العميل حتى حساب المندوب وكل نمط مريب يتحول إلى ملف مدعوم بدليل رقمي من مصدرين',href:'#/d/money',go:'افتح لوحة النزاهة المالية'}};
function landing(){
 const hc=W.C.find(c=>c.saudi&&!c.female&&c.card>200&&c.emp==='حر'&&!c.flags.length)||W.C[0];
 const bad=W.C.find(c=>c.card<0)||W.C[3];
 const rec=[['الهوية والتحقق بالوجه','موثقة صباح اليوم','all'],['رقم البطاقة',`<bdi class="num">${hc.id}</bdi>`,'all'],
  ['المركبة واللوحة',`${hc.veh.make} ${hc.veh.model} ${plate(hc.veh.plate)}`,'road'],['الفحص الدوري',`ساري ${hc.veh.insp} يوما`,'road'],['تأمين المركبة',`ساري ${hc.veh.ins} يوما`,'road'],['رخصة القيادة','سارية','road'],
  ['طبيعة العمل',hc.emp==='حر'?'عمل حر بوثيقة':'عقد موثق مع منشأة','work'],['التأمينات الاجتماعية',hc.gosi?'مشمول':'غير مشمول','work'],['ساعات الأسبوع',`<span class="num">${hc.hours}</span> ساعة`,'work'],['دخل الشهر',`<span class="num">${F(hc.earn)}</span> ريال`,'work'],
  ['الحساب البنكي','باسمه وحده','money'],['مسار الأجر','من تطبيقين إلى حسابه مباشرة','money'],['النقد المحصل','مورد خلال 24 ساعة','money'],['الأجهزة المرتبطة','جهاز واحد','money']];
 app().innerHTML=`${RIB}
 <header class="top"><div class="in">${BRAND()}<nav class="nav" id="nav" aria-label="أقسام الصفحة"><a href="#idea">الفكرة</a><a href="#lens">كيف تعمل</a><a href="#card">البطاقة</a><a href="#value">القيمة</a><a href="#revenue">العائد</a><a href="#/verify">تحقق من مندوب</a><a class="btn pri sm" href="#/gate">ادخل اللوحات</a></nav><button class="menu-b" aria-label="القائمة" onclick="document.getElementById('nav').classList.toggle('open')">${I.menu}</button></div></header>
 <main>
 <section class="hero"><div class="wrap">
  <div class="hero-t">
   <h1>لكل مندوب وسم</h1>
   <p class="lead">بطاقة واحدة تتحقق كل صباح من المركبة والعمل والمال<br>ومنها ترى كل جهة حكومية ما يخصها من سجل واحد لا يتكرر</p>
   <div class="cta"><a class="btn pri" href="#/gate">ادخل اللوحات</a><a class="btn gh" href="#lens">كيف تعمل المنصة</a></div>
  </div>
  <div class="hero-c">${licCard(hc)}<p class="hint">اضغط البطاقة لترى ظهرها</p></div>
  <form class="hv" id="hv" autocomplete="off"><label for="hvi">جرب ما يفعله العميل عند بابه</label><div class="hvr"><input id="hvi" dir="ltr" value="${hc.id}" aria-label="رقم البطاقة"><button class="btn pri" type="submit">تحقق</button></div>
   <div class="hvx"><button type="button" class="lk" data-v="${hc.id}">بطاقة سارية</button><button type="button" class="lk" data-v="${bad.id}">بطاقة موقوفة</button><button type="button" class="lk" data-v="WSM-0000-0000">رقم غير موجود</button></div><div id="hvo" class="hvo" aria-live="polite"></div></form>
 </div></section>

 <section class="s idea" id="idea"><div class="wrap">
  <div class="idea-g">
   <div class="idea-m" aria-hidden="true">${MARK(132)}</div>
   <div><h2 class="h">من أين جاء الاسم</h2>
    <p class="essay">الوسم في لسان العرب علامة توضع على الإبل فتعرف بها لمن تكون ومن أين جاءت أينما سارت في الصحراء<br>واليوم يجوب مدننا مئات الآلاف من المناديب كل يوم ولا تعرف الدولة عن أكثرهم إلا ما سجل يوم انضموا<br>وسم يعيد العلامة إلى مكانها فيعرف الطريق من يسير عليه ويعرف العمل من يقوم به ويعرف المال إلى أين يذهب</p></div>
  </div>
  <div class="qs">
   <h3 class="h3">ثلاثة أسئلة لا تملك جهة واحدة جوابها اليوم</h3>
   <ol class="ql">
    <li class="q-road"><b>هل المركبة التي طرقت بابك قبل دقيقة مؤمنة</b><span>سؤال النقل</span></li>
    <li class="q-work"><b>كم سعوديا يعمل في التوصيل فعلا وكم يكسب في آخر الشهر</b><span>سؤال الموارد البشرية</span></li>
    <li class="q-money"><b>في حساب من استقر أجر هذا المشوار</b><span>سؤال النزاهة</span></li>
   </ol>
   <p class="qn">الجواب موجود لكنه موزع بين تسعة تطبيقات ومئات الشركات وثلاث جهات لا ترى إحداها الصورة كاملة</p>
  </div>
 </div></section>

 <section class="s alt" id="lens"><div class="wrap">
  <h2 class="h">سجل واحد وثلاث عدسات</h2>
  <p class="sub">هذا سجل مندوب حقيقي الشكل وتوضيحي البيانات اختر جهة لترى ما يظهر لها وحدها</p>
  <div class="lx">
   <div class="seg" role="tablist" aria-label="اختر الجهة">${Object.entries(LENS).map(([k,v],i)=>`<button role="tab" data-l="${k}" class="s-${k}${i?'':' on'}" aria-selected="${i?'false':'true'}">${v.t}</button>`).join('')}</div>
   <div class="lx-g">
    <div class="rec" id="rec"><div class="rec-h"><div><b>${hc.name}</b><small>${W.reg(hc.region).n}</small></div>${MARK(22)}</div>${rec.map(r=>`<div class="rr" data-k="${r[2]}"><span class="rd d-${r[2]}"></span><span class="rk">${r[0]}</span><span class="rv">${r[1]}</span></div>`).join('')}</div>
    <div class="lx-t" id="lxt"></div>
   </div>
  </div>
 </div></section>

 <section class="s" id="facts"><div class="wrap">
  <h2 class="h">لماذا الآن</h2>
  <p class="sub">القطاع يكبر أسرع من أدوات رؤيته والدولة بدأت التنظيم فعلا وما بقي هو أن ترى</p>
  <div class="ft">
   <div class="fr"><b class="num">408<small>مليون</small></b><p>طلب عبر تطبيقات التوصيل في 2025 بعد 228 مليونا في 2023</p><cite>الهيئة العامة للمنافسة</cite></div>
   <div class="fr"><b class="num">60%</b><p>نمو الطلبات في الربع الأخير من 2025 بأكثر من 124 مليون طلب في ربع واحد</p><cite>تقارير السوق المنشورة</cite></div>
   <div class="fr"><b>أبريل 2024</b><p>بدأ تنظيم القطاع فقصر العمل الحر على السعوديين وربط غيرهم بشركات النقل الخفيف المرخصة</p><cite><a href="https://www.aleqt.com/2024/04/02/article_2714826.html" target="_blank" rel="noopener">صحيفة الاقتصادية</a></cite></div>
   <div class="fr"><b class="num">1,017</b><p>حالة اشتباه تستر رصدت من 35,280 زيارة تفتيش في 2025 في كل القطاعات</p><cite>البرنامج الوطني لمكافحة التستر</cite></div>
  </div>
  <p class="fn">وتصدر الهيئة العامة للنقل اليوم بطاقة تشغيل للمندوب ووسم لا يلغيها بل يجعلها حية تتحقق كل يوم</p>
 </div></section>

 <section class="s dk" id="card"><div class="wrap">
  <div class="cd-g">
   <div><h2 class="h">البطاقة التي لا يعمل مندوب بدونها</h2>
    <p class="sub">يحمل المندوب اليوم وثائق متفرقة من جهات متفرقة تفحص مرة ثم تنسى<br>بطاقة وسم تجمعها في هوية رقمية واحدة تتجدد صلاحيتها كل صباح وتتوقف وحدها عند أول خلل<br>وبدونها لا يستقبل المندوب طلبا في أي تطبيق مرخص</p></div>
   <ol class="jr-l">
    <li><b>الدخول الموحد</b><span>بالهوية الوطنية أو الإقامة عبر النفاذ الوطني</span></li>
    <li><b>المركبة</b><span>بياناتها وفحصها وتأمينها تسحب من مصادرها دون رفع ورقة</span></li>
    <li><b>العلاقة</b><span>عمل حر للسعودي أو عقد موثق مع منشأة مرخصة</span></li>
    <li><b>الحساب البنكي</b><span>باسم المندوب وحده ولا يقبل غيره</span></li>
    <li><b>دورة السلامة</b><span>خمس وأربعون دقيقة على الجوال يعقبها اختبار قصير</span></li>
    <li><b>الإصدار</b><span>تصدر البطاقة رقميا وتفعل بمطابقة الوجه عند كل وردية</span></li>
   </ol>
  </div>
 </div></section>

 <section class="s" id="value"><div class="wrap">
  <h2 class="h">كل طرف يعطي قليلا ويأخذ كثيرا</h2>
  <p class="sub">المنصة لا تقوم على طرف واحد يدفع والباقي يستفيد بل على تبادل يجد فيه كل طرف ما يكفيه ليبقى</p>
  <div class="vx" role="table" aria-label="تبادل القيمة بين الأطراف">
   <div class="vh" role="row"><span role="columnheader">الطرف</span><span role="columnheader">ما يقدمه</span><span role="columnheader">ما يناله</span></div>
   ${[['الدولة','الإطار النظامي والربط بالمصادر الرسمية','صورة يومية دقيقة للقطاع ومصدر دخل جديد دون كلفة تشغيل على الميزانية'],
     ['المندوب','تحققا بالوجه في ثوان عند بدء الوردية','هوية مهنية تنتقل معه بين التطبيقات ودعم يصله مباشرة وأجر لا يمر بيد أحد'],
     ['التطبيقات والشركات','سؤالا برمجيا واحدا قبل إسناد كل طلب','تحققا واحدا بدل التكرار ومؤشر امتثال يفتح الحوافز ويختصر التفتيش'],
     ['العميل','مسح رمز عند الباب إن شاء','يعرف من يطرق بابه قبل أن يفتح'],
     ['التاجر','لا شيء','مناديب موثوقون لبضاعته ونزاع أقل على النقد والمفقودات'],
     ['المجتمع','لا شيء','طرق أكثر أمانا ووظائف حقيقية للشباب وسوق أنظف من التستر']].map(r=>`<div class="vr" role="row"><b role="cell">${r[0]}</b><span role="cell" class="${r[1]==='لا شيء'?'nil':''}">${r[1]}</span><span role="cell">${r[2]}</span></div>`).join('')}
  </div>
 </div></section>

 <section class="s alt" id="revenue"><div class="wrap">
  <div class="rv-g">
   <div><h2 class="h">منصة تمول نفسها وتعود على الدولة</h2>
    <p class="sub">رسوم يدفعها السوق لا المواطن ونموذج شراكة يبني ويشغل دون عبء على الميزانية</p>
    <dl class="streams">
     <div><dt>رسوم البطاقة</dt><dd>تدفعها المنشأة عن موظفها ويعفى السعودي المستقل في سنته الأولى</dd></div>
     <div><dt>رسم حوكمة لكل طلب</dt><dd>هللات على التطبيق لا تلاحظ في الفاتورة وتكفي لتمويل الرقابة كلها</dd></div>
     <div><dt>خدمة التحقق للجهات الخاصة</dt><dd>البنوك وشركات التأمين والتجار يتحققون من المندوب باشتراك</dd></div>
     <div><dt>دعم لا يهدر</dt><dd>بطاقة تمكين تصرف على الوقود والصيانة والتأمين لمن يعمل فعلا</dd></div>
    </dl></div>
   <div class="calc"><h3>احسب العائد السنوي</h3>
    <label><span>المناديب المرخصون</span><output class="num" id="o1"></output><input type="range" id="c1" min="100000" max="400000" step="5000" value="215000"></label>
    <label><span>رسوم البطاقة السنوية بالريال</span><output class="num" id="o2"></output><input type="range" id="c2" min="0" max="400" step="10" value="150"></label>
    <label><span>رسم الحوكمة لكل طلب بالهللة</span><output class="num" id="o3"></output><input type="range" id="c3" min="0" max="20" step="1" value="5"></label>
    <label><span>الطلبات السنوية بالمليون</span><output class="num" id="o4"></output><input type="range" id="c4" min="300" max="900" step="10" value="460"></label>
    <div class="out"><div><span>رسوم البطاقات</span><b class="num" id="r1"></b></div><div><span>رسوم الحوكمة</span><b class="num" id="r2"></b></div><div><span>خدمة التحقق</span><b class="num" id="r3"></b></div><div class="tot"><span>المجموع في السنة</span><b class="num" id="r4"></b></div></div>
    <p class="note">أرقام افتراضية للنقاش تحدد قيمتها الجهة المالكة للترخيص</p></div>
  </div>
 </div></section>

 <section class="s" id="road"><div class="wrap">
  <h2 class="h">من منطقة واحدة إلى معيار وطني</h2>
  <ol class="tl">
   <li><span class="tw">الشهر الأول</span><b>الاعتماد</b><p>ورشة مع الجهات الثلاث وتحديد مالك الترخيص واتفاقيات تبادل البيانات</p></li>
   <li><span class="tw">الشهر الثاني والثالث</span><b>تجربة محكومة</b><p>منطقة واحدة وتطبيقان وثلاث شركات وثلاثة آلاف مندوب وقياس قبل وبعد</p></li>
   <li><span class="tw">الشهر الرابع حتى التاسع</span><b>التوسع</b><p>خمس مناطق رئيسية وإلزام متدرج عبر التطبيقات وإطلاق بطاقة تمكين</p></li>
   <li><span class="tw">حتى الشهر الثامن عشر</span><b>المعيار الوطني</b><p>كل المناطق وكل التطبيقات وضم النقل الخفيف والبريد ونموذج قابل للتصدير خليجيا</p></li>
  </ol>
 </div></section>

 <section class="s alt"><div class="wrap">
  <h2 class="h">مبنية لتعيش داخل المنظومة الحكومية</h2>
  <div class="tr4">
   <div><b>استضافة وطنية</b><p>داخل المملكة وفق ضوابط الهيئة الوطنية للأمن السيبراني</p></div>
   <div><b>خصوصية بحكم التصميم</b><p>كل جهة ترى ما يخصها فقط وفق نظام حماية البيانات الشخصية</p></div>
   <div><b>تكامل لا استبدال</b><p>تقرأ من الأنظمة القائمة وتبني عليها ولا تنافس أحدا منها</p></div>
   <div><b>بلا عبء على المندوب</b><p>تحقق بالوجه مرة في اليوم ويكفي</p></div>
  </div>
 </div></section>

 <section class="close"><div class="wrap">${MARK(64)}<p class="cl">كل مندوب له وسم<br>وكل وسم له أثر يرى</p><div class="cta"><a class="btn pri" href="#/gate">ادخل اللوحات</a><a class="btn gh" href="plan/">اقرأ الخطة الكاملة</a></div></div></section>
 </main>
 <footer class="foot"><div class="wrap"><div>${MARK(20)}<span>وسم نموذج مقترح من <b>كُن</b> وشريكها ديسمبر 2026</span></div><p>هذا العرض لا يمثل أي جهة حكومية ولا يستخدم شعاراتها والأرقام داخل اللوحات توضيحية</p></div></footer>`;
 const upd=()=>{const n=+$('#c1').value,fee=+$('#c2').value,h=+$('#c3').value,o=+$('#c4').value;
  $('#o1').textContent=F(n);$('#o2').textContent=F(fee);$('#o3').textContent=F(h);$('#o4').textContent=F(o);
  const a=n*fee,b=o*1e6*h/100,c=(a+b)*.12;$('#r1').textContent=F(a/1e6,1)+' مليون';$('#r2').textContent=F(b/1e6,1)+' مليون';$('#r3').textContent=F(c/1e6,1)+' مليون';$('#r4').textContent=F((a+b+c)/1e6,1)+' مليون ريال'};
 ['#c1','#c2','#c3','#c4'].forEach(s=>$(s).addEventListener('input',upd));upd();
 const setL=k=>{const v=LENS[k];document.querySelectorAll('.seg button').forEach(b=>{const on=b.dataset.l===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  $('#rec').dataset.l=k;document.querySelectorAll('.rr').forEach(r=>r.classList.toggle('dim',k!=='all'&&r.dataset.k!==k&&r.dataset.k!=='all'));
  $('#lxt').className='lx-t t-'+k;$('#lxt').innerHTML=`<div class="ag">${v.ag}</div><div class="nw"><h4>اليوم</h4><p>${v.now}</p></div><div class="ww"><h4>مع وسم</h4><p>${v.with}</p></div><a class="btn pri" href="${v.href}">${v.go}</a>`};
 document.querySelector('.seg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setL(b.dataset.l)});setL('all');
 const hv=()=>{const c=W.byCard($('#hvi').value),o=$('#hvo');
  if(!c){o.innerHTML=`<div class="vline bad">${I.x}<div><b>لا توجد بطاقة بهذا الرقم</b><span>لا تسلم الطلب وأبلغ التطبيق</span></div></div>`;return}
  const ok=c.card>=0&&c.veh.ins>=0&&c.veh.insp>=0;
  o.innerHTML=`<div class="vline ${ok?'ok':'bad'}">${ok?I.check:I.warn}<div><b>${ok?'مندوب موثق يحق له العمل الآن':'البطاقة موقوفة حاليا'}</b><span>${c.name.split(' ')[0]} ${c.veh.type} ${c.veh.make} ${ok?'تحقق بوجهه صباح اليوم':'لا يحق له استلام الطلبات حتى المعالجة'}</span></div></div>`};
 $('#hv').addEventListener('submit',e=>{e.preventDefault();hv()});document.querySelectorAll('.hvx .lk').forEach(b=>b.onclick=()=>{$('#hvi').value=b.dataset.v;hv()});
 document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>$('#nav').classList.remove('open')));
}

/* ---------- gate ---------- */
function gate(){
 const rows=[['road','لوحة النقل','وزارة النقل والخدمات اللوجستية والهيئة العامة للنقل','المركبات وحالتها لحظة العمل والفحص والتأمين والحوادث','#/d/road'],
  ['money','لوحة النزاهة المالية','هيئة الرقابة ومكافحة الفساد','مسار الأموال والحسابات المؤجرة والنقد غير المورد وملفات القضايا','#/d/money','gold'],
  ['work','لوحة العمل والتوطين','وزارة الموارد البشرية والتنمية الاجتماعية','التوطين الفعلي والدخل والحماية وبطاقة تمكين ومحاكي القرار','#/d/work'],
  ['ink','غرفة القيادة','لجنة الإشراف المشتركة','مؤشر وسم الوطني وترتيب التطبيقات وما يحتاج قرارا هذا الأسبوع','#/d/command','grid'],
  ['ink','بوابة الشركات والتطبيقات','المنشآت المرخصة','الامتثال وإصدار البطاقات والدعم والربط البرمجي','#/d/operator','co'],
  ['ink','تطبيق المندوب','المندوب نفسه','بطاقته الحية ودخله وحمايته ورحلة الترخيص','#/d/courier','phone'],
  ['ink','التحقق من مندوب','العميل والتاجر ورجل الأمن','مسح الرمز أو كتابة الرقم ومعرفة الحالة في ثانية','#/verify','check']];
 app().innerHTML=`${RIB}<header class="top"><div class="in">${BRAND()}<a class="btn gh sm" style="margin-inline-start:auto" href="#/">عن وسم</a></div></header>
 <main class="gate"><h1 class="h">اختر جهتك</h1><p class="sub">في التشغيل الفعلي يكون الدخول عبر النفاذ الوطني الموحد بصلاحيات محددة لكل جهة وهنا تفتح مباشرة للعرض</p>
 <div class="glist">${rows.map(r=>`<a class="gi g-${r[0]}" href="${r[4]}"><span class="ic">${I[r[5]||r[0]]}</span><span class="gt"><b>${r[1]}</b><small>${r[2]}</small></span><span class="gd">${r[3]}</span><span class="ga">${I.arrow}</span></a>`).join('')}</div></main>`}

/* ---------- dashboard shell ---------- */
const NAV=[['command','غرفة القيادة','grid'],['road','لوحة النقل','road'],['money','النزاهة المالية','gold'],['work','العمل والتوطين','work'],['sep','قنوات المنظومة'],['operator','بوابة الشركات','co'],['courier','تطبيق المندوب','phone'],['verify','التحقق من بطاقة','check']];
const ENT={command:'لجنة الإشراف المشتركة',road:'وزارة النقل والخدمات اللوجستية',money:'هيئة الرقابة ومكافحة الفساد',work:'وزارة الموارد البشرية والتنمية الاجتماعية',operator:'تطبيق ميل منشأة مرخصة',courier:'تجربة المندوب',verify:'تحقق عام'};
function shell(key,html){
 const lensOf={road:'road',money:'money',work:'work'}[key]||'ink';
 app().innerHTML=`${RIB}<div class="mtop"><button onclick="document.querySelector('.side').classList.add('open');document.querySelector('.scrim').classList.add('on')" aria-label="القائمة">${I.menu}</button>${BRAND(false)}<span class="me">${ENT[key]}</span></div>
 <div class="dash l-${lensOf}"><aside class="side">${BRAND()}<div class="ent"><small>تعمل الآن باسم</small><b>${ENT[key]}</b></div><nav aria-label="اللوحات">${NAV.map(n=>n[0]==='sep'?`<div class="sep">${n[1]}</div>`:`<a href="#/${n[0]==='verify'?'verify':'d/'+n[0]}" class="${n[0]===key?'on':''}">${I[n[2]]}<span>${n[1]}</span></a>`).join('')}<div class="sep">عن المقترح</div><a href="#/">${I.home}<span>صفحة وسم</span></a><a href="plan/">${I.plan}<span>الخطة الكاملة</span></a></nav><p class="sfoot">نموذج مقترح من <b>كُن</b> وشريكها</p></aside>
 <main class="main" id="main">${html}</main></div>
 <div class="scrim" onclick="WSMUI.close()"></div><div class="drawer" id="drawer" role="dialog" aria-modal="true"></div>`;
 window.scrollTo(0,0);
}
window.WSMUI={close(){document.querySelectorAll('.drawer,.scrim,.side').forEach(e=>e.classList.remove('on','open'))}};
function drawer(html){const d=$('#drawer');d.innerHTML=html;d.classList.add('on');$('.scrim').classList.add('on');d.scrollTop=0}
function head(t,p,extra=''){const now=new Date();return `<header class="mhead"><div><h1>${t}</h1><p>${p}</p></div><div class="tools"><span class="live"><i></i>آخر تحديث قبل دقيقة</span><span class="chip">${now.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'long',year:'numeric'})}</span><span class="chip demo">بيانات توضيحية</span>${extra}</div></header>`}
function kpi(l,v,d,data,c,u=''){return `<div class="kpi"><div class="l">${l}</div><div class="v num">${v}${u?`<small>${u}</small>`:''}</div><div class="d">${d}<span>عن الشهر السابق</span></div>${data?`<div class="sp">${CH.spark(data,c)}</div>`:''}</div>`}
function pn(t,body,cap='',small=''){return `<section class="pn"><div class="pnh"><h3>${t}</h3>${small?`<small>${small}</small>`:''}</div>${cap?`<p class="cap">${cap}</p>`:''}${body}</section>`}
function legend(items){return `<div class="legend">${items.map(([l,c])=>`<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>`}
function alertRow(c,f,act){const s=W.SIG[f];const col=s.sev>=3?'red':'amber';
 return `<div class="al"><div class="ic" style="background:var(--${col==='red'?'red-s':'amb-s'});color:var(--${col})">${I.warn}</div><div><b>${s.t}</b><span><bdi>${c.name}</bdi><i class="sp"></i><bdi>${c.id}</bdi><i class="sp"></i>${W.reg(c.region).n}<i class="sp"></i>${s.d}</span></div><div class="act">${act||''}</div></div>`}
function tmap(metric,col,suf='%'){const rs=W.regionStats,vals=rs.map(r=>r[metric]),lo=Math.min(...vals),hi=Math.max(...vals);
 const cell=(x,y)=>{const r=rs.find(q=>q.x===x&&q.y===y);if(!r)return '<div class="c e"></div>';const t=(r[metric]-lo)/((hi-lo)||1);
  return `<div class="c" style="background:${col};opacity:${(.45+t*.55).toFixed(2)}" data-tip="${r.n} | ${r[metric]}${suf} | ${F(r.couriers)} مندوب"><span>${r.n}</span><b class="num">${r[metric]}${suf}</b></div>`};
 let g='';for(let y=0;y<4;y++)for(let x=0;x<4;x++)g+=cell(x,y);return `<div class="tmap" style="grid-template-columns:repeat(4,1fr)">${g}</div>`}

/* ---------- ROAD (transport) ---------- */
function road(){
 const S=W.S,C=W.C;const bikes=C.filter(c=>c.veh.type==='دراجة').length;
 const avgAge=(C.reduce((a,c)=>a+(2026-c.veh.year),0)/C.length).toFixed(1);
 const al=[];C.forEach(c=>c.flags.forEach(f=>{if(W.SIG[f].lens==='road')al.push([c,f])}));
 shell('road',head('لوحة النقل','كل مركبة تعمل في التوصيل وحالتها في هذه اللحظة')+
 `<div class="kpis">${kpi('مركبات عاملة',F(W.NAT.vehicles),'<span class="up">▲ 2.1%</span>',S.orders,CL.road)}${kpi('فحص دوري ساري',pct(last(S.inspOk)),delta(S.inspOk,1,'%'),S.inspOk,CL.road)}${kpi('تأمين ساري',pct(last(S.insOk)),delta(S.insOk,1,'%'),S.insOk,CL.road)}${kpi('حوادث لكل مليون طلب',F(last(S.accidents),1),delta(S.accidents,-1),S.accidents,CL.red)}</div>
 <div class="g g21">${pn('امتثال المركبات خلال 2026',CH.line([{n:'فحص دوري ساري',data:S.inspOk,c:CL.road},{n:'تأمين ساري',data:S.insOk,c:CL.ok},{n:'بطاقة وسم سارية',data:S.cardOk,c:CL.sand}],W.M,{unit:'%',min:60,max:100})+legend([['فحص دوري',CL.road],['تأمين',CL.ok],['بطاقة وسم',CL.sand]]),'نسبة المركبات المكتملة من بين ما نفذ طلبا في الشهر')}
  ${pn('نوع المركبة',`<div class="chart">${CH.donut([{l:'سيارات',v:C.length-bikes,c:CL.road},{l:'دراجات آلية',v:bikes,c:'#93B4DB'}],{center:Math.round(100*bikes/C.length)+'%',sub:'دراجات آلية'})}</div>${legend([['سيارات',CL.road],['دراجات آلية','#93B4DB']])}<div class="kv"><div>متوسط عمر المركبة<b class="num">${avgAge} سنة</b></div><div>مملوكة للشركات<b class="num">${Math.round(100*C.filter(c=>c.veh.owner==='الشركة').length/C.length)}%</b></div></div>`)}</div>
 <div class="g g2">${pn('الامتثال حسب المنطقة',tmap('comp',CL.road),'نسبة المركبات المكتملة الفحص والتأمين والبطاقة')}
  ${pn('الحوادث لكل مليون طلب',`<div class="chart">${CH.bars(W.M.map((m,i)=>({l:m,s:m.slice(0,3),v:S.accidents[i]})),{c:CL.road,dec:1,hl:11})}</div>`,'تنخفض كلما ارتبط التأمين والفحص بحق العمل')}</div>
 <div class="g g12">${pn('تنبيهات المركبات',`<div class="feed" id="ral">${al.slice(0,6).map(([c,f])=>alertRow(c,f,`<button class="btn gh sm" data-stop="${c.id}">إيقاف الطلبات</button>`)).join('')}</div><div class="more"><span>${al.length} تنبيها نشطا في العينة</span></div>`,'تتولد كل ليلة من مطابقة السجلات بمصادرها')}
  ${pn('سجل المركبات',`<div class="tbar"><input id="q" placeholder="ابحث برقم اللوحة أو الاسم أو رقم البطاقة"><select id="ft"><option value="">كل الأنواع</option><option>سيارة</option><option>دراجة</option></select><select id="fr"><option value="">كل المناطق</option>${W.REGIONS.map(r=>`<option value="${r.id}">${r.n}</option>`).join('')}</select><select id="fs"><option value="">كل الحالات</option><option value="bad">غير ممتثلة</option><option value="ok">ممتثلة</option></select></div><div class="tw"><table><thead><tr><th>اللوحة</th><th>المركبة</th><th>المندوب</th><th>المنطقة</th><th>الفحص</th><th>التأمين</th><th>البطاقة</th></tr></thead><tbody id="tb"></tbody></table></div><div class="more"><span id="cnt"></span><span>اضغط أي صف لفتح السجل</span></div>`)}</div>`);
 const render=()=>{const q=$('#q').value.trim(),t=$('#ft').value,r=$('#fr').value,s=$('#fs').value;
  const rows=C.filter(c=>(!q||c.name.includes(q)||c.id.includes(q.toUpperCase())||c.veh.plate.n.includes(q))&&(!t||c.veh.type===t)&&(!r||c.region===r)&&(!s||(s==='bad')===(c.veh.insp<0||c.veh.ins<0||c.card<0)));
  $('#tb').innerHTML=rows.slice(0,60).map(c=>`<tr class="click" data-c="${c.i}"><td>${plate(c.veh.plate)}</td><td>${c.veh.make} ${c.veh.model} <span style="color:var(--mute2)">${c.veh.year}</span></td><td><bdi>${c.name}</bdi></td><td>${W.reg(c.region).n}</td><td>${days(c.veh.insp)}</td><td>${days(c.veh.ins)}</td><td>${days(c.card)}</td></tr>`).join('')||`<tr><td colspan="7" class="empty">لا نتائج</td></tr>`;
  $('#cnt').textContent=`${rows.length} مركبة من ${C.length} في العينة`};
 ['#q','#ft','#fr','#fs'].forEach(s=>$(s).addEventListener('input',render));render();
 $('#tb').addEventListener('click',e=>{const tr=e.target.closest('tr[data-c]');if(tr)courierDrawer(W.C[+tr.dataset.c],'road')});
 $('#ral').addEventListener('click',e=>{const b=e.target.closest('[data-stop]');if(!b)return;b.outerHTML='<span class="pill p-bad">موقوف حتى الإصلاح</span>';toast('أوقفت الطلبات وأبلغ المندوب ومنشأته')});
}

/* ---------- courier drawer ---------- */
function courierDrawer(c,lens){const a=W.app(c.app),co=c.co?W.co(c.co).n:'عمل حر';
 drawer(`<div class="dh"><div><b style="font-size:17px">${c.name}</b><div style="font-size:12.5px;color:var(--mute)">${c.id}</div></div><button class="x" onclick="WSMUI.close()">${I.x}</button></div><div class="db">
 ${licCard(c,true)}
 <div class="kv"><div>الجنسية<b>${c.nat}</b></div><div>العلاقة<b>${c.emp==='حر'?'عمل حر':'موظف'}</b></div><div>المنشأة<b>${co}</b></div><div>التطبيق<b>${a.n}</b></div><div>المنطقة<b>${W.reg(c.region).n}</b></div><div>العمر<b class="num">${c.age}</b></div></div>
 <h4 style="margin-top:18px;font-size:14px">المركبة</h4><div class="kv"><div>اللوحة<b>${plate(c.veh.plate)}</b></div><div>النوع<b>${c.veh.make} ${c.veh.model} ${c.veh.year}</b></div><div>الفحص الدوري<b>${days(c.veh.insp)}</b></div><div>التأمين<b>${days(c.veh.ins)}</b></div><div>الملكية<b>${c.veh.owner}</b></div><div>بطاقة وسم<b>${days(c.card)}</b></div></div>
 <h4 style="margin-top:18px;font-size:14px">العمل والمال هذا الشهر</h4><div class="kv"><div>الطلبات<b class="num">${F(c.orders)}</b></div><div>الدخل<b class="num">${F(c.earn)} ريال</b></div><div>ساعات أسبوعية<b class="num">${c.hours}</b></div><div>التأمينات الاجتماعية<b>${c.gosi?'مشمول':'غير مشمول'}</b></div><div>نقد محصل<b class="num">${F(c.cod)} طلب</b></div><div>التقييم<b class="num">${c.rating}</b></div></div>
 ${c.flags.length?`<h4 style="margin-top:18px;font-size:14px">إشارات مرصودة</h4><div class="feed">${c.flags.map(f=>`<div class="al"><div class="ic" style="background:var(--amb-s);color:var(--amber)">${I.warn}</div><div><b>${W.SIG[f].t}</b><span>${W.SIG[f].d}</span></div></div>`).join('')}</div>`:`<div class="al" style="margin-top:18px"><div class="ic" style="background:var(--ok-s);color:var(--ok)">${I.check}</div><div><b>لا إشارات</b><span>السجل نظيف في كل العدسات</span></div></div>`}
 <div style="display:flex;gap:8px;margin-top:18px;flex-wrap:wrap"><button class="btn pri sm" onclick="WSMUI.toast('أرسل إشعار للمنشأة والمندوب')">إشعار</button><button class="btn gh sm" onclick="WSMUI.toast('أوقفت البطاقة مؤقتا')">إيقاف مؤقت</button>${lens==='money'?`<button class="btn gh sm" onclick="WSMUI.toast('فتح ملف قضية جديد')">فتح ملف</button>`:''}<a class="btn gh sm" href="#/v/${c.id}">صفحة التحقق</a></div></div>`)}
WSMUI.toast=toast;

/* ---------- MONEY (Nazaha) ---------- */
function money(){
 const S=W.S,cs=W.cases;const open=cs.filter(x=>x.stage!=='مغلق').length;
 const flowCols=[{l:'ما دفعه العملاء',items:[{l:'إجمالي قيمة الطلبات',v:2630,c:CL.ink}]},{l:'أين ذهب',items:[{l:'حصة التجار',v:1885,c:'#7C8C97'},{l:'أجور المناديب',v:331,c:CL.gold,focus:1},{l:'عمولات التطبيقات',v:296,c:CL.road},{l:'ضرائب ورسوم',v:118,c:CL.work}]},{l:'أين وصلت أجور المناديب',items:[{l:'حسابات موثقة باسم المندوب',v:309,c:CL.ok},{l:'حسابات مشتركة مشبوهة',v:13,c:CL.red},{l:'نقد غير مورد',v:9,c:CL.amber}]}];
 const sig=cs.slice(0,7);
 const leaves=Array.from({length:9},(_,i)=>{const c=W.C[(i*53+7)%W.C.length];return{s:ini(c.name),t:c.name+' | '+c.id,c:i<6?CL.red:CL.gold}});
 shell('money',head('لوحة النزاهة المالية','أين يذهب كل ريال في القطاع وأين يختبئ التستر')+
 `<div class="kpis">${kpi('قيمة الطلبات الشهرية','2.63','<span class="up">▲ 3.4%</span>',S.gmv,CL.gold,'مليار ريال')}${kpi('أجور المناديب',F(331),'<span class="up">▲ 2.8%</span>',S.gmv,CL.gold,'مليون ريال')}${kpi('حصة الدفع النقدي',pct(last(S.codShare)),delta(S.codShare,-1,'%'),S.codShare,CL.amber)}${kpi('ملفات مفتوحة',F(last(S.cases)),delta(S.cases,-1),S.cases,CL.red)}</div>
 <div class="g g21">${pn('مسار الريال',`<div class="chart">${CH.flow(flowCols)}</div>`,'من جيب العميل إلى حساب المندوب في ديسمبر بالمليون ريال والأحمر ما يستحق التدقيق','مثال توضيحي')}
  ${pn('أجور وصلت لأصحابها',`<div style="display:flex;justify-content:center;margin-top:14px">${CH.ring(Math.round(last(S.wps)),CL.gold,'أجور محمية %',140)}</div><div class="kv"><div>مسترد هذا الشهر<b class="num">${F(last(S.recovered),1)} مليون</b></div><div>ملفات أحيلت<b class="num">${cs.filter(x=>x.stage==='إحالة').length*37}</b></div></div><div class="cap" style="margin-top:10px">نسبة الأجور التي وصلت لحساب باسم المندوب نفسه خلال 7 أيام</div>`)}</div>
 <div class="g g2">${pn('إشارات النزاهة الأحدث',`<div class="feed" id="mal">${sig.map(x=>alertRow(x.c,x.f,`<button class="btn gh sm" data-case="${x.c.i}">فتح الملف</button>`)).join('')}</div>`,'كل إشارة مبنية على دليل رقمي من مصدرين على الأقل')}
  ${pn('شبكة حساب بنكي واحد',`<div class="chart">${CH.net('SA•• 4471',leaves)}</div><div class="cap">حساب واحد استقبل أجور تسعة مناديب في ثلاثين يوما ستة منهم يعملون من أجهزة متطابقة بورديات متعاقبة وهذا نمط تستر مرجح</div><div style="margin-top:10px"><button class="btn pri sm" onclick="WSMUI.toast('أنشئ ملف قضية وأرفقت الأدلة الرقمية')">إنشاء ملف قضية</button></div>`)}</div>
 ${pn('مسار الملفات',`<div class="kb">${['رصد','تدقيق','إحالة','مغلق'].map(st=>{const it=cs.filter(x=>x.stage===st);return `<div class="col"><h6><span>${st}</span><b class="num">${it.length}</b></h6>${it.slice(0,3).map(x=>`<div class="it"><b>${W.SIG[x.f].t}</b><bdi>${x.c.name}</bdi><i class="sp"></i><span class="num">${F(x.amt)} ريال</span></div>`).join('')}</div>`}).join('')}</div>`,'من الإشارة إلى القرار وكل خطوة مسجلة للتدقيق')}
 <div class="g g12" style="margin-top:14px">${pn('حصة النقد تنخفض',`<div class="chart">${CH.line([{n:'الدفع النقدي',data:S.codShare,c:CL.amber}],W.M,{unit:'%'})}</div>`,'كل طلب نقدي يربط بإيداع موثق')}
  ${pn('التطبيقات حسب النزاهة المالية',`<div class="tw"><table><thead><tr><th>التطبيق</th><th>قيمة الطلبات</th><th>نقد</th><th>مؤشر المال</th><th>الحالة</th></tr></thead><tbody>${W.appStats.slice().sort((a,b)=>a.money-b.money).map(a=>`<tr><td><b>${a.n}</b></td><td class="num">${F(a.gmv)} مليون</td><td class="num">${a.cod}%</td><td class="num">${a.money}</td><td>${a.money>=85?'<span class="pill p-ok">سليم</span>':a.money>=70?'<span class="pill p-warn">متابعة</span>':'<span class="pill p-bad">تدقيق</span>'}</td></tr>`).join('')}</tbody></table></div>`)}</div>
 ${pn('قواعد الرصد',`<div class="g g2" style="margin-top:10px">${Object.entries(W.SIG).filter(([k,v])=>v.lens==='gold').map(([k,v])=>`<div class="al"><div class="ic" style="background:var(--gold-s);color:var(--gold)">${I.gold}</div><div><b>${v.t}</b><span>${v.d}</span></div></div>`).concat([`<div class="al"><div class="ic" style="background:var(--gold-s);color:var(--gold)">${I.gold}</div><div><b>دخل يتجاوز الطاقة الممكنة</b><span>طلبات أكثر مما يتيحه الزمن والمسافة لشخص واحد</span></div></div>`,`<div class="al"><div class="ic" style="background:var(--gold-s);color:var(--gold)">${I.gold}</div><div><b>منشأة بلا أجور محمية</b><span>عمالة مسجلة وأجور لا تمر عبر حماية الأجور</span></div></div>`]).join('')}</div>`,'تعمل آليا كل ليلة ويراجعها محلل قبل أي إجراء')}`);
 $('#mal').addEventListener('click',e=>{const b=e.target.closest('[data-case]');if(b)courierDrawer(W.C[+b.dataset.case],'money')});
}

/* ---------- WORK (HRSD) ---------- */
function work(){
 const S=W.S,C=W.C,sa=C.filter(c=>c.saudi);const avgSa=Math.round(sa.reduce((a,c)=>a+c.earn,0)/sa.length);
 const fr=C.filter(c=>c.saudi&&c.emp==='حر').length,se=C.filter(c=>c.saudi&&c.emp==='موظف').length,fx=C.filter(c=>!c.saudi).length;
 const bins=[[0,3000],[3000,4500],[4500,6000],[6000,7500],[7500,99999]].map(([a,b])=>({l:b>9e4?'أكثر من 7,500':F(a)+' إلى '+F(b),s:b>9e4?'+7.5k':(a/1000)+'k',v:sa.filter(c=>c.earn>=a&&c.earn<b).length}));
 shell('work',head('لوحة العمل والتوطين','من يعمل في التوصيل فعلا وكم يكسب ومن يحميه')+
 `<div class="kpis">${kpi('مناديب نشطون',F(W.NAT.couriers),'<span class="up">▲ 1.9%</span>',S.orders,CL.work)}${kpi('نسبة السعوديين',pct(last(S.saudi)),delta(S.saudi,1,'%'),S.saudi,CL.work)}${kpi('سعوديون انضموا هذا الشهر',F(last(S.newSaudi)),delta(S.newSaudi),S.newSaudi,CL.work)}${kpi('متوسط دخل السعودي',F(avgSa),'<span class="up">▲ 4.2%</span>',S.gmv,CL.work,'ريال شهريا')}</div>
 <div class="g g21">${pn('التوطين الفعلي خلال 2026',CH.line([{n:'نسبة السعوديين',data:S.saudi,c:CL.work}],W.M,{unit:'%'}),'يحسب من الطلبات المنفذة فعلا لا من التسجيل')}
  ${pn('طبيعة العلاقة',`<div class="chart">${CH.donut([{l:'سعودي عمل حر',v:fr,c:CL.work},{l:'سعودي موظف',v:se,c:'#69B79F'},{l:'غير سعودي عبر منشأة',v:fx,c:'#C9D3DA'}],{center:F(W.NAT.women),sub:'امرأة تعمل مندوبة'})}</div>${legend([['سعودي حر',CL.work],['سعودي موظف','#69B79F'],['غير سعودي','#C9D3DA']])}`)}</div>
 <div class="g g2">${pn('التوطين حسب المنطقة',tmap('saudi',CL.work),'نسبة السعوديين من الطلبات المنفذة')}
  ${pn('توزيع دخل المندوب السعودي',`<div class="chart">${CH.bars(bins,{c:CL.work})}</div>`,'بالريال شهريا ويكشف من يكفيه عمله ومن يحتاج سندا')}</div>
 <div class="g g2">${pn('بطاقة تمكين للدعم',`<div class="kv"><div>بطاقات صادرة<b class="num">${F(W.SUPPORT.issued)}</b></div><div>نشطة<b class="num">${F(W.SUPPORT.active)}</b></div><div>متوسط الدعم<b class="num">${F(W.SUPPORT.avg)} ريال</b></div><div>تصرف فقط على<b>ما يخدم العمل</b></div></div>${CH.hlist(W.SUPPORT.spendSplit.map(([l,v])=>({l,v})),{c:CL.work,unit:'%'})}`,'دعم موجه بدل التحويل النقدي المفتوح ويتوقف تلقائيا إذا توقف العمل')}
  ${pn('محاكي أثر التوطين',`<div class="sim" style="grid-template-columns:1fr;margin-top:8px"><div class="calc" style="box-shadow:none;border:0;padding:0">
   <label>نسبة التوطين المستهدفة <b class="num" id="s1o"></b><input type="range" id="s1" min="42" max="80" value="55"></label>
   <label>دعم شهري لكل سعودي جديد بالريال <b class="num" id="s2o"></b><input type="range" id="s2" min="0" max="2000" step="100" value="800"></label>
   <label>مدة الدعم بالأشهر <b class="num" id="s3o"></b><input type="range" id="s3" min="3" max="24" value="12"></label></div>
   <div class="res"><div><span>وظائف جديدة للسعوديين</span><b class="num" id="sr1"></b></div><div><span>أثر على البطالة</span><b class="num" id="sr2"></b></div><div><span>أجور سنوية تدخل الاقتصاد</span><b class="num" id="sr3"></b></div><div><span>كل ريال دعم يعود</span><b class="num" id="sr4"></b></div></div></div>
   <div class="cap" style="margin-top:8px">افتراضات قابلة للتعديل على قوة عمل سعودية قدرها 3.95 مليون</div>`)}</div>
 <div class="g g2">${pn('المنشآت وحماية الأجور',`<div class="tw"><table><thead><tr><th>المنشأة</th><th>حماية الأجور</th><th>التأمينات</th><th>سعوديون</th></tr></thead><tbody>${W.coStats.slice().sort((a,b)=>a.wps-b.wps).slice(0,8).map(c=>`<tr><td>${c.n}</td><td>${c.wps<80?`<span class="pill p-bad">${c.wps}%</span>`:`<span class="pill p-ok">${c.wps}%</span>`}</td><td class="num">${c.gosi}%</td><td class="num">${c.saudi}%</td></tr>`).join('')}</tbody></table></div>`)}
  ${pn('تنبيهات العاملين',`<div class="feed">${C.filter(c=>c.flags.includes('overHours')).slice(0,4).map(c=>alertRow(c,'overHours','<button class="btn gh sm" onclick="WSMUI.toast(\'أرسل تنبيه للمنشأة\')">تنبيه</button>')).join('')}<div class="al"><div class="ic" style="background:var(--work-s);color:var(--work)">${I.work}</div><div><b>${F(1240)} باحث عن عمل تمت مواءمتهم</b><span>سعوديون مسجلون كباحثين عن عمل يملكون مركبة ورخصة ويسكنون قرب مناطق الطلب</span></div><div class="act"><button class="btn pri sm" onclick="WSMUI.toast('أرسلت دعوات الانضمام عبر قنوات التوظيف')">دعوة</button></div></div></div>`)}</div>`);
 const u=()=>{const t=+$('#s1').value,sp=+$('#s2').value,m=+$('#s3').value;$('#s1o').textContent=t+'%';$('#s2o').textContent=F(sp);$('#s3o').textContent=m;
  const jobs=Math.max(0,Math.round(W.NAT.couriers*(t-last(S.saudi))/100));const un=jobs/3.95e6*100;const wages=jobs*5840*12;const cost=jobs*sp*m;const ret=cost?((wages*.2+jobs*2000*12*.35)/cost):0;
  $('#sr1').textContent=F(jobs);$('#sr2').textContent='-'+F(un,2)+' نقطة';$('#sr3').textContent=F(wages/1e9,2)+' مليار';$('#sr4').textContent=cost?F(ret,1)+' ريال':'بلا تكلفة'};
 ['#s1','#s2','#s3'].forEach(s=>$(s).addEventListener('input',u));u();
}

/* ---------- COMMAND ---------- */
function command(){
 const A=W.appStats;const road=Math.round(A.reduce((a,b)=>a+b.road*b.share,0)),wk=Math.round(A.reduce((a,b)=>a+b.work*b.share,0)),mo=Math.round(A.reduce((a,b)=>a+b.money*b.share,0)),idx=Math.round((road+wk+mo)/3);
 shell('command',head('غرفة القيادة الموحدة','مؤشر وسم الوطني وصورة القطاع في شاشة واحدة')+
 `<div class="g g12" style="margin-top:0">${pn('مؤشر وسم الوطني',`<div style="display:flex;justify-content:center;margin:16px 0">${CH.ring(idx,CL.ink,'من 100',150)}</div><div style="display:flex;justify-content:space-around">${CH.ring(road,CL.road,'المركبة',86)}${CH.ring(wk,CL.work,'العامل',86)}${CH.ring(mo,CL.gold,'المال',86)}</div><div class="cap" style="text-align:center;margin-top:10px">متوسط مرجح بحصة كل تطبيق من الطلبات</div>`)}
  ${pn('ترتيب التطبيقات المرخصة',`<div class="tw"><table><thead><tr><th>التطبيق</th><th>المناديب</th><th>الطلبات شهريا</th><th>المركبة</th><th>العامل</th><th>المال</th><th>المؤشر</th></tr></thead><tbody>${A.map((a,i)=>`<tr><td><b>${i+1}. ${a.n}</b></td><td class="num">${F(a.couriers)}</td><td class="num">${a.orders} مليون</td><td class="num">${a.road}</td><td class="num">${a.work}</td><td class="num">${a.money}</td><td><span class="pill ${a.score>=80?'p-ok':a.score>=70?'p-warn':'p-bad'}">${a.score}</span></td></tr>`).join('')}</tbody></table></div><div class="cap" style="margin-top:8px">المؤشر يحدد أهلية الحوافز وأولوية التفتيش وشروط تجديد الترخيص</div>`)}</div>
 <div class="kpis" style="margin-top:14px">${kpi('طلبات هذا الشهر',F(last(W.S.orders),1),delta(W.S.orders),W.S.orders,CL.ink,'مليون')}${kpi('بطاقات وسم سارية',pct(last(W.S.cardOk)),delta(W.S.cardOk,1,'%'),W.S.cardOk,CL.sand)}${kpi('نسبة السعوديين',pct(last(W.S.saudi)),delta(W.S.saudi,1,'%'),W.S.saudi,CL.work)}${kpi('ملفات نزاهة مفتوحة',F(last(W.S.cases)),delta(W.S.cases,-1),W.S.cases,CL.gold)}</div>
 <div class="g g2">${pn('الأحداث اللحظية',`<div class="feed" id="ev"></div>`,'آخر ما رصدته المنظومة في كل العدسات')}
  ${pn('مخاطر النزاهة حسب المنطقة',tmap('risk',CL.gold),'نسبة السجلات التي تحمل إشارة مالية')}</div>
 <div class="g g3">${pn('ما يحتاج قرارا هذا الأسبوع',`<div class="feed"><div class="al"><div class="ic i-road">${I.road}</div><div><b>تعميم إيقاف آلي للدراجات بلا بطاقة</b><span>منطقتان تجاوزتا 6% دراجات غير مرخصة</span></div></div><div class="al"><div class="ic i-work">${I.work}</div><div><b>رفع دعم تمكين في الجنوب</b><span>دخل السعودي أقل من المتوسط ب 18%</span></div></div><div class="al"><div class="ic i-gold">${I.gold}</div><div><b>تدقيق تطبيقين</b><span>مؤشر المال دون 70 لشهرين متتاليين</span></div></div></div>`)}
  ${pn('أثر المنصة منذ التجربة',`<div class="kv"><div>انخفاض الحوادث<b class="num">-33%</b></div><div>أجور محمية<b class="num">+18.5 نقطة</b></div><div>نقد غير مورد<b class="num">-41%</b></div><div>سعوديون جدد<b class="num">${F(W.S.newSaudi.reduce((a,b)=>a+b,0))}</b></div></div>`,'مقارنة توضيحية بين أول الفترة وآخرها')}
  ${pn('العائد على الدولة',`<div class="kv"><div>رسوم البطاقات<b class="num">32.3 مليون</b></div><div>رسوم الحوكمة<b class="num">23.0 مليون</b></div><div>خدمات التحقق<b class="num">6.6 مليون</b></div><div>الإجمالي السنوي<b class="num">61.9 مليون</b></div></div>`,'بالافتراضات الأساسية في صفحة المقترح')}</div>`);
 const ev=$('#ev');const kinds=[['road','مركبة أوقفت تلقائيا بعد انتهاء التأمين'],['gold','نقد محصل ورد خلال 24 ساعة'],['work','مندوب سعودي جديد أكمل دورة السلامة'],['road','بطاقة جددت بعد إصلاح الفحص'],['gold','إشارة حساب مشترك أحيلت للتدقيق'],['work','بطاقة تمكين صرفت على صيانة'],['road','تحقق عام من بطاقة في الرياض'],['gold','أجر وصل لحساب المندوب نفسه']];
 const add=()=>{const k=W.pick(kinds),c=W.pick(W.C);const el=document.createElement('div');el.className='al new';el.innerHTML=`<div class="ic i-${k[0]}">${I[k[0]]}</div><div><b>${k[1]}</b><span><bdi>${c.id}</bdi><i class="sp"></i>${W.reg(c.region).n}<i class="sp"></i>الآن</span></div>`;ev.prepend(el);while(ev.children.length>6)ev.lastChild.remove()};
 for(let i=0;i<5;i++)add();clearInterval(window._ev);window._ev=setInterval(()=>{if(document.body.contains(ev))add();else clearInterval(window._ev)},3200);
}

/* ---------- OPERATOR ---------- */
function operator(){
 const a=W.appStats.find(x=>x.id==='A1');const mine=W.C.filter(c=>c.app==='A1');const bad=mine.filter(c=>c.flags.length);
 shell('operator',head('بوابة الشركات والتطبيقات','تطبيق ميل منشأة مرخصة لتوصيل الطلبات','<a class="btn pri sm" onclick="WSMUI.toast(\'أرسل طلب إصدار 25 بطاقة\')">طلب بطاقات</a>')+
 `<div class="g g12" style="margin-top:0">${pn('مؤشر امتثالك',`<div style="display:flex;justify-content:center;margin:14px 0">${CH.ring(a.score,a.score>=80?CL.ok:CL.amber,'من 100',140)}</div><div style="display:flex;justify-content:space-around">${CH.ring(a.road,CL.road,'المركبة',80)}${CH.ring(a.work,CL.work,'العامل',80)}${CH.ring(a.money,CL.gold,'المال',80)}</div><div class="cap" style="text-align:center;margin-top:10px">فوق 85 تفتح لك حوافز الرسوم وأولوية الدعم</div>`)}
  ${pn('عالج هذه يرتفع مؤشرك',`<div class="feed">${bad.slice(0,5).map(c=>`<div class="al"><div class="ic" style="background:var(--amb-s);color:var(--amber)">${I.warn}</div><div><b>${W.SIG[c.flags[0]].t}</b><span><bdi>${c.name}</bdi><i class="sp"></i><bdi>${c.id}</bdi></span></div><div class="act"><button class="btn gh sm" onclick="this.outerHTML='<span class=&quot;pill p-ok&quot;>تمت المعالجة</span>';WSMUI.toast('أرسل للمندوب رابط الإصلاح')">معالجة</button></div></div>`).join('')}</div><div class="more"><span>${bad.length} سجل يحتاج معالجة من ${mine.length}</span></div>`)}</div>
 <div class="g g3">${pn('الدعم المتاح لك',`<div class="kv"><div>مناديب مؤهلون لتمكين<b class="num">${mine.filter(c=>c.saudi).length}</b></div><div>دعم متوقع شهريا<b class="num">${F(mine.filter(c=>c.saudi).length*960)} ريال</b></div></div><button class="btn pri sm" style="margin-top:12px" onclick="WSMUI.toast('قدم طلب الدعم وسيصل الرد خلال 5 أيام عمل')">التقديم على الدعم</button>`)}
  ${pn('الرسوم',`<div class="kv"><div>بطاقات هذا العام<b class="num">${F(mine.length*104)}</b></div><div>رسوم الحوكمة الشهرية<b class="num">${F(a.orders*1e6*.05)} ريال</b></div></div><button class="btn gh sm" style="margin-top:12px" onclick="WSMUI.toast('صدرت الفاتورة الإلكترونية')">عرض الفواتير</button>`)}
  ${pn('التكامل البرمجي',`<pre style="background:#0B3D33;color:#E5F3EC;border-radius:10px;padding:12px;font-size:11.5px;margin-top:10px;direction:ltr;text-align:left;overflow:auto">GET /v1/couriers/{card}/status
→ { "active": true,
    "checks": 8, "lens": {
      "vehicle":"ok","work":"ok",
      "money":"ok" } }</pre><div class="cap" style="margin-top:6px">قبل إسناد أي طلب يسأل تطبيقك وسم في أقل من 100 جزء من الثانية</div>`)}</div>
 ${pn('مناديبك',`<div class="tw"><table><thead><tr><th>البطاقة</th><th>المندوب</th><th>العلاقة</th><th>المركبة</th><th>طلبات الشهر</th><th>الحالة</th></tr></thead><tbody>${mine.slice(0,25).map(c=>`<tr class="click" data-c="${c.i}"><td class="num">${c.id}</td><td>${c.name}</td><td>${c.emp==='حر'?'عمل حر':(c.co?W.co(c.co).n:'موظف')}</td><td>${c.veh.type}</td><td class="num">${F(c.orders)}</td><td>${c.flags.length?'<span class="pill p-warn">يحتاج معالجة</span>':'<span class="pill p-ok">نشط</span>'}</td></tr>`).join('')}</tbody></table></div>`)}`);
 document.querySelector('#main').addEventListener('click',e=>{const tr=e.target.closest('tr[data-c]');if(tr)courierDrawer(W.C[+tr.dataset.c])});
}

/* ---------- COURIER APP ---------- */
function courier(){
 const c=W.C.find(x=>x.saudi&&!x.female&&x.emp==='حر'&&!x.flags.length&&x.support>0)||W.C[1];
 shell('courier',head('تطبيق المندوب','ما يراه المندوب في جواله وتستطيع تجربته هنا')+
 `<div class="phone-wrap"><div class="phone"><div class="screen"><div class="notch"></div><div class="sbar"></div><div class="scr" id="ps"></div>
 <div class="tabbar">${[['card','بطاقتي'],['gold','دخلي'],['check','حمايتي'],['learn','تعلم'],['plan','ترخيص جديد']].map((t,i)=>`<button data-t="${i}" class="${i?'':'on'}">${I[t[0]]}${t[1]}</button>`).join('')}</div></div></div>
 <div>${pn('ما يكسبه المندوب',`<div class="feed"><div class="al"><div class="ic i-work">${I.card}</div><div><b>هوية مهنية واحدة</b><span>تنتقل معه بين التطبيقات بدل تكرار التسجيل في كل تطبيق</span></div></div><div class="al"><div class="ic i-gold">${I.gold}</div><div><b>دخله أمامه بوضوح</b><span>كل ريال من كل تطبيق في شاشة واحدة مع ما يستحقه من دعم</span></div></div><div class="al"><div class="ic i-road">${I.check}</div><div><b>يعرف قبل أن يتوقف</b><span>تنبيه قبل انتهاء الفحص أو التأمين بثلاثين يوما مع رابط التجديد</span></div></div><div class="al"><div class="ic i-ink">${I.learn}</div><div><b>يتعلم ويترقى</b><span>دورات قصيرة ترفع تقييمه وتفتح له طلبات أعلى قيمة</span></div></div></div>`)}
 ${pn('تجربة التحقق اليومي',`<div class="cap">عند بدء الوردية يطابق وجه المندوب مع صاحب البطاقة خلال ثوان وإن لم يطابق تتوقف الطلبات ويسجل الحدث في عدسة المال</div><button class="btn pri sm" style="margin-top:12px" id="face">جرب التحقق بالوجه</button><div id="faceR" style="margin-top:10px"></div>`)}</div></div>`);
 const views=[
  ()=>`<div style="font-size:13px;color:var(--mute);margin-top:4px">مرحبا</div><div style="font-size:20px;font-weight:700">${c.name.split(' ')[0]}</div><div style="margin-top:12px">${licCard(c,true)}</div><div class="mcard"><h5>جاهز للعمل</h5><div class="jr"><div class="s done"><i>✓</i>التحقق بالوجه اليوم 7:42 ص</div><div class="s done"><i>✓</i>الفحص الدوري ساري ${c.veh.insp} يوم</div><div class="s done"><i>✓</i>التأمين ساري</div></div></div><div class="mcard"><h5>اعرض بطاقتك</h5><div class="cap">للعميل أو رجل الأمن<i class="sp"></i>يتغير الرمز كل 30 ثانية</div></div>`,
  ()=>`<div style="font-size:20px;font-weight:700;margin-top:6px">دخلي</div><div class="mcard"><div class="cap">هذا الشهر</div><div style="font-size:30px;font-weight:700" class="num">${F(c.earn)} <small style="font-size:14px;color:var(--mute)">ريال</small></div><div class="cap">${F(c.orders)} طلب من تطبيقين</div></div><div class="mcard"><h5>بطاقة تمكين</h5><div class="num" style="font-size:22px;font-weight:700;margin-top:4px">${F(c.support)} ريال</div><div class="cap">رصيد دعم يصرف على الوقود والصيانة والتأمين</div>${CH.hlist(W.SUPPORT.spendSplit.slice(0,3).map(([l,v])=>({l,v})),{c:CL.work,unit:'%'})}</div><div class="mcard"><h5>آخر التحويلات</h5><div class="jr"><div class="s done"><i>✓</i>تطبيق ميل<i class="sp"></i>${F(Math.round(c.earn*.31))} ريال<i class="sp"></i>حسابك</div><div class="s done"><i>✓</i>تطبيق سفرة<i class="sp"></i>${F(Math.round(c.earn*.22))} ريال<i class="sp"></i>حسابك</div></div></div>`,
  ()=>`<div style="font-size:20px;font-weight:700;margin-top:6px">حمايتي</div><div class="mcard"><h5>التأمينات الاجتماعية</h5><div class="cap">${c.gosi?'مشمول ضمن العمل الحر':'غير مشمول<i class="sp"></i>اشترك بضغطة'}</div></div><div class="mcard"><h5>تأمين إصابات العمل أثناء التوصيل</h5><div class="cap">ساري<i class="sp"></i>يغطي الوردية من أول طلب لآخر طلب</div></div><div class="mcard"><h5>حقوقي</h5><div class="cap">أجرك يصل لحساب باسمك فقط ولا يحق لأحد استخدام بطاقتك</div><button class="btn gh sm" style="margin-top:10px" onclick="WSMUI.toast('وصل بلاغك بسرية')">بلاغ سري</button></div>`,
  ()=>`<div style="font-size:20px;font-weight:700;margin-top:6px">تعلم</div>${[['السلامة على الطريق','45 دقيقة',100],['التعامل مع العميل','20 دقيقة',100],['الدراجة الآلية بأمان','30 دقيقة',60],['إدارة الدخل والمصاريف','25 دقيقة',0]].map(x=>`<div class="mcard"><h5>${x[0]}</h5><div class="cap">${x[1]}</div><div class="prog"><i style="width:${x[2]}%;background:${x[2]==100?'var(--ok)':'var(--sand)'}"></i></div></div>`).join('')}`,
  ()=>`<div style="font-size:20px;font-weight:700;margin-top:6px">ترخيص جديد</div><div class="cap">ست خطوات وتصدر بطاقتك رقميا</div><div class="jr" id="jr">${['الدخول الموحد بالهوية','بيانات المركبة من مصادرها','نوع العلاقة حر أو منشأة','الحساب البنكي باسمك','دورة السلامة 45 دقيقة','التحقق بالوجه وإصدار البطاقة'].map((s,i)=>`<div class="s ${i<2?'done':i==2?'cur':''}"><i>${i<2?'✓':i+1}</i>${s}</div>`).join('')}</div><button class="btn pri" style="width:100%;margin-top:14px" id="nx">الخطوة التالية</button>`
 ];
 const ps=$('#ps');const show=i=>{ps.innerHTML=views[i]();document.querySelectorAll('.tabbar button').forEach(b=>b.classList.toggle('on',+b.dataset.t===i));ps.scrollTop=0;
  if(i===4){let st=2;$('#nx').onclick=()=>{const it=[...document.querySelectorAll('#jr .s')];if(st<6){it[st].className='s done';it[st].querySelector('i').textContent='✓';st++;if(it[st])it[st].className='s cur'}if(st>=6){$('#nx').textContent='صدرت بطاقتك';$('#nx').disabled=true;toast('صدرت البطاقة وأرسلت لمحفظة الجوال')}}}};
 document.querySelector('.tabbar').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.t)});show(0);
 $('#face').onclick=()=>{$('#faceR').innerHTML='<div class="prog"><i id="fp"></i></div><div class="cap">جار المطابقة</div>';setTimeout(()=>$('#fp').style.width='100%',30);setTimeout(()=>{$('#faceR').innerHTML=`<div class="al"><div class="ic" style="background:var(--ok-s);color:var(--ok)">${I.check}</div><div><b>تطابق 99.2%</b><span>فتحت الوردية<i class="sp"></i>سجل الحدث في السجل الموحد</span></div></div>`},1700)};
}

/* ---------- VERIFY ---------- */
function verify(id){
 const samples=[W.C.find(c=>!c.flags.length&&c.card>0),W.C.find(c=>c.card<0),W.C.find(c=>c.flags.includes('insExpired')&&c.card>=0)].filter(Boolean);
 const standalone=!!id;
 const body=`<div class="vbox"><div class="vh">${MARK(44)}<h1 class="h">تحقق من مندوب</h1><p class="sub">امسح الرمز من بطاقة المندوب أو اكتب رقمها لتعرف حالته الآن</p></div>
 <div class="vform"><input id="vi" dir="ltr" aria-label="رقم البطاقة" placeholder="WSM-0000-0000" value="${id||''}" autocomplete="off"><button class="btn pri" id="vb">تحقق</button></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px">${samples.map((c,i)=>`<button class="chip" data-s="${c.id}">${['بطاقة سارية','بطاقة موقوفة','تأمين منته'][i]}</button>`).join('')}</div><div id="vr" aria-live="polite"></div></div>`;
 if(standalone){app().innerHTML=`${RIB}<header class="top"><div class="in">${BRAND()}<a class="btn gh sm" style="margin-inline-start:auto" href="#/">عن وسم</a></div></header>${body}`}else shell('verify',body);
 const go=()=>{const v=$('#vi').value,c=W.byCard(v);const r=$('#vr');
  if(!c){r.innerHTML=`<div class="vres"><div class="st"><div class="big" style="background:var(--red-s);color:var(--red)">${I.x}</div><div><b style="font-size:18px">لا توجد بطاقة بهذا الرقم</b><div class="cap">لا تسلم الطلب وأبلغ التطبيق</div></div></div></div>`;return}
  const ok=c.card>=0&&c.veh.ins>=0&&c.veh.insp>=0&&!c.flags.some(f=>['faceMismatch','rented'].includes(f));
  r.innerHTML=`<div class="vres"><div class="st"><div class="big" style="background:var(--${ok?'ok':'red'}-s);color:var(--${ok?'ok':'red'})">${ok?I.check:I.warn}</div><div><b style="font-size:18px">${ok?'مندوب موثق ويحق له العمل الآن':'البطاقة موقوفة حاليا'}</b><div class="cap">${ok?'تم التحقق من الهوية والمركبة والتأمين اليوم':'لا يحق له استلام أو تسليم الطلبات حتى المعالجة'}</div></div></div>
   <div class="kv"><div>الاسم<b>${c.name.split(' ')[0]} ${c.name.split(' ')[1][0]}.</b></div><div>رقم البطاقة<b class="num">${c.id}</b></div><div>المركبة<b>${c.veh.type} ${c.veh.make}</b></div><div>اللوحة<b>${plate(c.veh.plate)}</b></div><div>الجهة<b>${c.co?W.co(c.co).n:W.app(c.app).n}</b></div><div>آخر تحقق بالوجه<b>اليوم</b></div></div>
   <div class="cap" style="margin-top:12px">يظهر للعامة الحد الأدنى من البيانات فقط حفاظا على خصوصية المندوب</div></div>`};
 $('#vb').onclick=go;$('#vi').addEventListener('keydown',e=>{if(e.key==='Enter')go()});document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{$('#vi').value=b.dataset.s;go()});if(id)go();
}

/* ---------- router ---------- */
const routes={'':landing,'gate':gate,'verify':()=>verify()};
function route(){const h=location.hash.replace(/^#\/?/,'');window.WSMUI.close&&WSMUI.close();
 if(!h.startsWith('d/')&&!h.startsWith('v/')&&h&&!routes[h]){const el=document.getElementById(h);if(el){el.scrollIntoView({behavior:'smooth'});return}}
 if(h.startsWith('d/')){const k=h.slice(2);({road,money,work,command,operator,courier}[k]||gate)();document.title=(ENT[k]||'وسم')+' | وسم';return}
 if(h.startsWith('v/')){verify(decodeURIComponent(h.slice(2)));document.title='تحقق من مندوب | وسم';return}
 (routes[h]||landing)();document.title='وسم | منصة حوكمة قطاع التوصيل';if(!h)window.scrollTo(0,0)}
addEventListener('hashchange',route);addEventListener('DOMContentLoaded',route);
document.addEventListener('keydown',e=>{if(e.key==='Escape')WSMUI.close()});
})();
