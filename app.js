/* وسم — app (router + views). Demo data only. */
(function(){
const W=WSM,F=CH.f,$=s=>document.querySelector(s),app=()=>$('#app');
const CL={road:'#2E6CB5',work:'#0F8466',gold:'#B07A1E',ink:'#0C1A24',sand:'#C8A15F',red:'#C2413A',amber:'#C9822B',ok:'#138A5B'};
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
let MK=0;const MARK=(s=34,dark=false)=>{const id='mg'+(MK++);return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9D9B8"/><stop offset="1" stop-color="#B08744"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="13" fill="${dark?'#13283A':'#0C1A24'}"/><path d="M13 17c0 8 5 14 11 14s11-6 11-14" fill="none" stroke="url(#${id})" stroke-width="3.2" stroke-linecap="round"/><path d="M24 31v6" stroke="url(#${id})" stroke-width="3.2" stroke-linecap="round"/><circle cx="24" cy="15" r="3.2" fill="url(#${id})"/></svg>`};
const BRAND=(sub=true)=>`<a class="brand" href="#/">${MARK()}<span>وسم${sub?'<small>منصة حوكمة قطاع التوصيل</small>':''}</span></a>`;
const RIB=`<div class="ribbon">نموذج مقترح من <b>كُن</b> وشريكها لعرضه على الجهات المعنية وليس خدمة حكومية رسمية · جميع الأرقام داخل اللوحات بيانات توضيحية</div>`;
function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600)}
function qr(t,dark){try{const x=qrcode(0,'M');x.addData(t);x.make();return x.createSvgTag({cellSize:3,margin:0,scalable:true}).replace(/fill="#000000"/g,`fill="${dark||'#0C1A24'}"`)}catch(e){return ''}}
const base=()=>location.origin+location.pathname;
const pct=v=>F(v,1)+'%';
const days=d=>d<0?`<span class="pill p-bad">منتهي منذ ${-d} يوم</span>`:d<30?`<span class="pill p-warn">ينتهي خلال ${d} يوم</span>`:`<span class="pill p-ok">ساري</span>`;
const plate=p=>`<span class="plate"><span>${p.n}</span><span>${p.l}</span></span>`;
const ini=n=>n.split(' ').map(x=>x[0]).slice(0,2).join(' ');
const last=a=>a[a.length-1], prev=a=>a[a.length-2], delta=(a,good=1,suf='')=>{const d=last(a)-prev(a);const g=d*good>=0;return `<span class="${g?'up':'dn'}">${d>=0?'▲':'▼'} ${F(Math.abs(d),Math.abs(d)>=10?0:1)}${suf}</span>`};

/* ---------- license card ---------- */
function licCard(c,mini){const co=c.co?W.co(c.co).n:W.app(c.app).n;const url=base()+'#/v/'+c.id;
 const gl=`<svg class="guil" viewBox="0 0 400 252" preserveAspectRatio="none">${Array.from({length:18},(_,i)=>`<path d="M0 ${40+i*11} C100 ${i*11} 300 ${90+i*11} 400 ${30+i*11}" fill="none" stroke="#E9D9B8" stroke-width=".6"/>`).join('')}</svg>`;
 return `<div class="card3d"><div class="lic ${mini?'mini':''}" onclick="this.classList.toggle('flip')">
 <div class="face">${gl}<div class="shine"></div>
  <div class="row"><div><div class="t1">بطاقة ترخيص مندوب</div><div class="t2">وسم المندوب</div></div>${MARK(mini?30:38,true)}</div>
  <div class="who"><div class="ph">${ini(c.name)}</div><div><div class="nm">${c.name}</div><div class="t1">${c.emp==='حر'?'عمل حر':'موظف لدى منشأة'} · ${c.veh.type}</div><span class="stat"><i></i>${c.card>=0?'سارية وموثقة الآن':'موقوفة'}</span></div></div>
  ${mini?'':`<div class="meta"><div>الجهة<b>${co}</b></div><div>المنطقة<b>${W.reg(c.region).n}</b></div><div>تنتهي<b class="num">${c.card>=0?'2027/'+String((c.i%12)+1).padStart(2,'0'):'منتهية'}</b></div></div>`}
  <div class="bot"><div class="no num">${c.id}</div><div class="qr">${qr(url,'#13283A')}</div></div>
 </div>
 <div class="face back">${gl}
  <div class="row"><div><div class="t1">ما تثبته هذه البطاقة</div><div class="t2">ثمان تحققات في بطاقة واحدة</div></div>${MARK(mini?30:38,true)}</div>
  <div class="chk"><span>الهوية والتحقق الحيوي</span><span>رخصة القيادة</span><span>الفحص الدوري</span><span>تأمين المركبة</span><span>السجل الأمني</span><span>دورة السلامة</span><span>العلاقة التعاقدية</span><span>الحساب البنكي الموثق</span></div>
  <div class="bot"><div class="t1">امسح الرمز للتحقق اللحظي</div><div class="t1 num" style="direction:ltr">${c.id}</div></div>
 </div></div></div>`}

/* ---------- landing ---------- */
function landing(){
 const hc=W.C.find(c=>c.saudi&&!c.female&&c.card>200&&c.emp==='حر'&&!c.flags.length)||W.C[0];
 app().innerHTML=`${RIB}
 <header class="top"><div class="in">${BRAND()}<nav class="nav" id="nav"><a href="#problem">المشكلة</a><a href="#lenses">الحل</a><a href="#card">البطاقة</a><a href="#value">القيمة</a><a href="#revenue">العائد</a><a href="#road">خارطة الطريق</a><a href="#/verify">تحقق من مندوب</a><a class="btn pri sm" href="#/gate" style="margin-inline-start:8px">دخول اللوحات</a></nav><button class="menu-b" onclick="document.getElementById('nav').classList.toggle('open')" aria-label="القائمة">${I.menu}</button></div></header>
 <section class="hero"><div class="grid-bg"></div><div class="wrap">
  <div class="reveal"><span class="eyebrow"><i></i>مقترح منصة وطنية لقطاع التوصيل</span>
   <h1>مركبة موثقة ومندوب معروف <em>وكل ريال في مكانه</em></h1>
   <p class="lead">وسم منصة واحدة تجمع ما يحتاجه كل طرف حكومي عن قطاع التوصيل في شاشة واحدة لكل جهة<br>النقل ترى المركبات والموارد البشرية ترى العاملين ونزاهة ترى الأموال<br>وبينهم بطاقة واحدة لا يعمل مندوب بدونها</p>
   <div class="cta"><a class="btn sand" href="#/gate">استعرض اللوحات الثلاث</a><a class="btn gh" href="#/d/courier">جرب تطبيق المندوب</a></div>
   <div class="lenses"><span><i class="dot d-road"></i>عدسة المركبة</span><span><i class="dot d-work"></i>عدسة العامل</span><span><i class="dot d-gold"></i>عدسة المال</span></div>
  </div>
  <div class="reveal">${licCard(hc)}<div class="hint">اضغط البطاقة لقلبها · امسح الرمز بجوالك للتحقق</div></div>
 </div></section>

 <section class="s" id="problem"><div class="wrap">
  <div class="kick">لماذا الآن</div><h2 class="h">قطاع يكبر أسرع من أدوات رؤيته</h2>
  <p class="sub">الطلبات تتضاعف والتنظيم بدأ فعلا لكن البيانات موزعة بين جهات وتطبيقات وشركات لا يرى أحدها الصورة كاملة</p>
  <div class="facts">
   <div class="fact reveal"><b class="num">408 مليون</b><span>طلب عبر تطبيقات التوصيل في 2025 مقابل 228 مليون في 2023</span><a>الهيئة العامة للمنافسة عبر أرقام</a></div>
   <div class="fact reveal"><b class="num">+60%</b><span>نمو الطلبات في الربع الرابع 2025 بأكثر من 124 مليون طلب في ربع واحد</span><a>تقارير السوق المنشورة</a></div>
   <div class="fact reveal"><b class="num">2 أبريل 2024</b><span>بدء تنظيم القطاع وقصر العمل الحر على السعوديين وربط غير السعوديين بشركات النقل الخفيف</span><a href="https://www.aleqt.com/2024/04/02/article_2714826.html" target="_blank" rel="noopener">الاقتصادية</a></div>
   <div class="fact reveal"><b class="num">1,017</b><span>حالة اشتباه تستر من 35,280 زيارة تفتيش في 2025 على مستوى كل القطاعات</span><a>البرنامج الوطني لمكافحة التستر</a></div>
  </div>
  <div class="pain">
   <div class="p reveal"><div class="ic i-road">${I.road}</div><h4>مركبات لا تعرف حالتها لحظة العمل</h4><p>الفحص والتأمين وبطاقة التشغيل تتحقق عند التسجيل ثم تنتهي بصمت بينما المركبة ما زالت تستقبل الطلبات</p></div>
   <div class="p reveal"><div class="ic i-work">${I.work}</div><h4>توطين يقاس بالعدد لا بالأثر</h4><p>صعب أن تعرف كم سعودي يعمل فعلا وكم يكسب وهل يستمر وهل الدعم يصل لمن يعمل لا لمن سجل فقط</p></div>
   <div class="p reveal"><div class="ic i-gold">${I.gold}</div><h4>أموال تمر خارج الرؤية</h4><p>حسابات مؤجرة ونقد لا يورد وأجور تصب في حساب واحد لعدة أشخاص وكلها أنماط تستر يصعب رصدها يدويا</p></div>
  </div>
 </div></section>

 <section class="s dark" id="lenses"><div class="wrap">
  <div class="kick">الحل</div><h2 class="h">ثلاث عدسات على حقيقة واحدة</h2>
  <p class="sub">كل جهة ترى ما يخصها فقط من نفس السجل الموحد فلا ازدواج في جمع البيانات ولا اختلاف في الأرقام بين جهة وأخرى</p>
  <div class="lens3">
   <div class="lens road reveal"><div class="ic i-road">${I.road}</div><div class="tag">عدسة المركبة</div><h3>لوحة النقل</h3><div class="who">وزارة النقل والخدمات اللوجستية والهيئة العامة للنقل</div>
    <ul><li>حالة كل مركبة لحظة العمل لا لحظة التسجيل</li><li>إيقاف آلي للطلبات عند انتهاء الفحص أو التأمين</li><li>الحوادث لكل مليون طلب حسب المنطقة والتطبيق</li><li>رصد مشاركة المركبة بين أكثر من مندوب</li></ul><a class="go" href="#/d/road">افتح اللوحة ${I.arrow}</a></div>
   <div class="lens work reveal"><div class="ic i-work">${I.work}</div><div class="tag">عدسة العامل</div><h3>لوحة العمل والتوطين</h3><div class="who">وزارة الموارد البشرية والتنمية الاجتماعية وصندوق تنمية الموارد البشرية</div>
    <ul><li>نسبة التوطين الفعلية بالمنطقة والتطبيق والشركة</li><li>دخل المندوب السعودي واستمراره في العمل</li><li>بطاقة تمكين للدعم تصرف على العمل نفسه</li><li>محاكي أثر قرارات التوطين قبل إصدارها</li></ul><a class="go" href="#/d/work">افتح اللوحة ${I.arrow}</a></div>
   <div class="lens gold reveal"><div class="ic i-gold">${I.gold}</div><div class="tag">عدسة المال</div><h3>لوحة النزاهة المالية</h3><div class="who">هيئة الرقابة ومكافحة الفساد وبالتكامل مع التجارة والزكاة</div>
    <ul><li>مسار الريال من العميل إلى المندوب</li><li>رصد الحسابات المؤجرة وتجميع الأجور في حساب واحد</li><li>متابعة النقد المحصل غير المورد</li><li>ملفات قضايا جاهزة للتدقيق والإحالة</li></ul><a class="go" href="#/d/money">افتح اللوحة ${I.arrow}</a></div>
  </div>
 </div></section>

 <section class="s" id="card"><div class="wrap">
  <div class="kick">بطاقة ترخيص مندوب</div><h2 class="h">وسم المندوب<br>بطاقة واحدة تحمل ثمان تحققات</h2>
  <p class="sub">اليوم يحمل المندوب أكثر من وثيقة من أكثر من جهة وكل وثيقة تتحقق مرة واحدة<br>وسم يحولها إلى بطاقة رقمية حية تتحقق كل يوم وتتوقف تلقائيا عند أي خلل وتعود فور إصلاحه<br>بدون البطاقة لا يستقبل المندوب طلبا في أي تطبيق مرخص</p>
  <div class="steps">
   <div class="step reveal"><h5>دخول موحد</h5><p>بالهوية الوطنية أو الإقامة عبر النفاذ الوطني</p></div>
   <div class="step reveal"><h5>المركبة</h5><p>تسحب بياناتها وفحصها وتأمينها من مصادرها الرسمية</p></div>
   <div class="step reveal"><h5>العلاقة</h5><p>عمل حر للسعودي أو عقد موثق مع منشأة مرخصة</p></div>
   <div class="step reveal"><h5>الحساب البنكي</h5><p>حساب باسم المندوب نفسه فقط</p></div>
   <div class="step reveal"><h5>دورة السلامة</h5><p>45 دقيقة على الجوال مع اختبار قصير</p></div>
   <div class="step reveal"><h5>البطاقة</h5><p>تصدر رقميا خلال دقائق وتتحقق يوميا بالوجه</p></div>
  </div>
 </div></section>

 <section class="s" id="value" style="padding-top:0"><div class="wrap">
  <div class="kick">القيمة لكل طرف</div><h2 class="h">لا أحد يخسر في هذه المعادلة</h2>
  <div class="parties">
   <div class="party reveal"><h4><span class="ic i-ink">${I.grid}</span>الحكومة</h4><ul><li>صورة واحدة دقيقة يومية للقطاع</li><li>مصدر دخل جديد بلا تكلفة تشغيل حكومية</li><li>قرارات مبنية على أثر يقاس</li></ul></div>
   <div class="party reveal"><h4><span class="ic i-work">${I.work}</span>المندوب</h4><ul><li>هوية مهنية تحترم وتنقله بين التطبيقات</li><li>دعم يصل له مباشرة</li><li>حماية تأمينية وحقوق أجر واضحة</li></ul></div>
   <div class="party reveal"><h4><span class="ic i-co">${I.co}</span>الشركات والتطبيقات</h4><ul><li>تحقق واحد بدل تكرار نفس الإجراء</li><li>مؤشر امتثال يفتح الحوافز</li><li>تكامل برمجي بسيط</li></ul></div>
   <div class="party reveal"><h4><span class="ic i-road">${I.road}</span>العميل</h4><ul><li>يعرف من سيطرق بابه قبل وصوله</li><li>تحقق بمسح رمز واحد</li></ul></div>
   <div class="party reveal"><h4><span class="ic i-gold">${I.gold}</span>التاجر</h4><ul><li>مناديب موثوقون لبضاعته</li><li>أقل نزاع على النقد والمفقودات</li></ul></div>
   <div class="party reveal"><h4><span class="ic i-ink">${I.check}</span>المجتمع</h4><ul><li>طرق أكثر أمانا</li><li>وظائف حقيقية للشباب السعودي</li><li>اقتصاد أنظف من التستر</li></ul></div>
  </div>
 </div></section>

 <section class="s" id="revenue" style="padding-top:0"><div class="wrap">
  <div class="kick">تنويع مصادر الدخل</div><h2 class="h">منصة تمول نفسها وتعيد للدولة</h2>
  <p class="sub">رسوم رمزية يدفعها السوق لا المواطن وحده ونموذج شراكة يبني ويشغل دون عبء على الميزانية</p>
  <div class="rev">
   <div class="calc reveal"><h3 style="font-size:18px">حاسبة العائد السنوي</h3>
    <label>عدد المناديب المرخصين <b class="num" id="o1"></b><input type="range" id="c1" min="100000" max="400000" step="5000" value="215000"></label>
    <label>رسوم البطاقة السنوية بالريال <b class="num" id="o2"></b><input type="range" id="c2" min="0" max="400" step="10" value="150"></label>
    <label>رسم حوكمة لكل طلب بالهللة <b class="num" id="o3"></b><input type="range" id="c3" min="0" max="20" step="1" value="5"></label>
    <label>الطلبات السنوية بالمليون <b class="num" id="o4"></b><input type="range" id="c4" min="300" max="900" step="10" value="460"></label>
    <div class="out"><div><span>رسوم البطاقات</span><b class="num" id="r1"></b></div><div><span>رسوم الحوكمة على الطلبات</span><b class="num" id="r2"></b></div><div><span>خدمات التحقق والبيانات للشركات</span><b class="num" id="r3"></b></div><div class="tot"><span>الإجمالي السنوي</span><b class="num" id="r4"></b></div></div>
    <div class="note">أرقام افتراضية للنقاش وتحدد الرسوم والحصص مع الجهة المالكة للترخيص</div></div>
   <div class="streams">
    <div class="stream reveal"><span class="ic i-ink">${I.card}</span><div><b>رسوم بطاقة وسم</b><span>تدفعها المنشأة عن موظفها ويمكن إعفاء السعودي المستقل في سنته الأولى</span></div></div>
    <div class="stream reveal"><span class="ic i-gold">${I.gold}</span><div><b>رسم حوكمة رمزي لكل طلب</b><span>هللات على التطبيق لا تلاحظ في الفاتورة وتمول الرقابة بالكامل</span></div></div>
    <div class="stream reveal"><span class="ic i-road">${I.check}</span><div><b>واجهة التحقق للشركات</b><span>البنوك والتأمين والتجار يتحققون من المندوب باشتراك</span></div></div>
    <div class="stream reveal"><span class="ic i-work">${I.work}</span><div><b>وفر الدعم غير المستحق</b><span>الدعم يصرف عبر بطاقة تمكين على وقود وصيانة وتأمين لمن يعمل فعلا</span></div></div>
    <div class="stream reveal"><span class="ic i-ink">${I.warn}</span><div><b>استرداد المخالفات</b><span>مخالفات موثقة بالأدلة الرقمية بدل التفتيش الميداني وحده</span></div></div>
   </div>
  </div>
 </div></section>

 <section class="s" id="road" style="padding-top:0"><div class="wrap">
  <div class="kick">خارطة الطريق</div><h2 class="h">من تجربة في منطقة واحدة إلى معيار وطني</h2>
  <div class="road">
   <div class="ph4 reveal"><div class="w">الأيام 1 إلى 30</div><h4>الاعتماد والتصميم</h4><ul><li>ورشة مع الجهات الثلاث</li><li>تحديد الجهة المالكة للترخيص</li><li>اتفاقيات تبادل البيانات</li></ul></div>
   <div class="ph4 reveal"><div class="w">الأيام 31 إلى 90</div><h4>تجربة محكومة</h4><ul><li>منطقة واحدة وتطبيقان وثلاث شركات</li><li>3,000 مندوب</li><li>قياس قبل وبعد</li></ul></div>
   <div class="ph4 reveal"><div class="w">الشهر 4 إلى 9</div><h4>التوسع</h4><ul><li>خمس مناطق رئيسية</li><li>إلزام تدريجي عبر التطبيقات</li><li>إطلاق بطاقة تمكين</li></ul></div>
   <div class="ph4 reveal"><div class="w">الشهر 10 إلى 18</div><h4>المعيار الوطني</h4><ul><li>كل المناطق وكل التطبيقات</li><li>ربط النقل الخفيف والبريد</li><li>نموذج قابل للتصدير خليجيا</li></ul></div>
  </div>
 </div></section>

 <section class="s dark"><div class="wrap">
  <div class="kick">الثقة أولا</div><h2 class="h">مبني ليعيش داخل المنظومة الحكومية</h2>
  <div class="trust">
   <div class="reveal"><b>استضافة وطنية</b><span>داخل المملكة وفق ضوابط الأمن السيبراني الوطنية</span></div>
   <div class="reveal"><b>حماية البيانات</b><span>كل جهة ترى ما يخصها فقط وفق نظام حماية البيانات الشخصية</span></div>
   <div class="reveal"><b>تكامل لا استبدال</b><span>يبني على الأنظمة القائمة ويقرأ منها ولا ينافسها</span></div>
   <div class="reveal"><b>بلا عبء إضافي</b><span>المندوب يتحقق مرة يوميا بالوجه في ثوان</span></div>
  </div>
  <div style="margin-top:40px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn sand" href="#/gate">استعرض اللوحات</a><a class="btn gh" style="background:rgba(255,255,255,.06);color:#fff;border-color:rgba(255,255,255,.16)" href="#/verify">جرب التحقق من بطاقة</a></div>
 </div></section>
 <footer class="foot"><div class="wrap"><div>وسم · نموذج مقترح من <b>كُن</b> KON Unlimited وشريكها · ديسمبر 2026</div><div>العرض لا يمثل جهة حكومية ولا يستخدم شعاراتها · البيانات داخل اللوحات توضيحية</div></div></footer>`;
 const upd=()=>{const n=+$('#c1').value,fee=+$('#c2').value,h=+$('#c3').value,o=+$('#c4').value;
  $('#o1').textContent=F(n);$('#o2').textContent=F(fee);$('#o3').textContent=F(h);$('#o4').textContent=F(o);
  const a=n*fee,b=o*1e6*h/100,c=(a+b)*.12;$('#r1').textContent=F(a/1e6,1)+' مليون';$('#r2').textContent=F(b/1e6,1)+' مليون';$('#r3').textContent=F(c/1e6,1)+' مليون';$('#r4').textContent=F((a+b+c)/1e6,1)+' مليون ريال'};
 ['#c1','#c2','#c3','#c4'].forEach(s=>$(s).addEventListener('input',upd));upd();reveal();
 document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>$('#nav').classList.remove('open')));
}
function reveal(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>io.observe(el))}

/* ---------- gate ---------- */
function gate(){
 app().innerHTML=`${RIB}<header class="top"><div class="in">${BRAND()}<a class="btn gh sm" style="margin-inline-start:auto" href="#/">العودة للعرض</a></div></header>
 <div class="gate"><div class="kick">اختر الجهة</div><h2 class="h">كل جهة تدخل إلى لوحتها</h2><p class="sub">في التشغيل الفعلي يتم الدخول عبر الدخول الموحد بصلاحيات محددة لكل جهة وهنا تفتح مباشرة للعرض</p>
 <div class="tiles">
  ${tile('road','لوحة النقل','وزارة النقل والخدمات اللوجستية · الهيئة العامة للنقل','المركبات وحالتها والفحص والتأمين والحوادث وبطاقات التشغيل','#/d/road')}
  ${tile('gold','لوحة النزاهة المالية','هيئة الرقابة ومكافحة الفساد','مسار الأموال والحسابات المؤجرة والنقد غير المورد وملفات القضايا','#/d/money')}
  ${tile('work','لوحة العمل والتوطين','وزارة الموارد البشرية · صندوق تنمية الموارد البشرية','التوطين الفعلي والدخل والحماية وبطاقة تمكين ومحاكي القرارات','#/d/work')}
  ${tile('ink','غرفة القيادة الموحدة','للجنة الإشراف المشتركة','مؤشر وسم الوطني وترتيب التطبيقات والأحداث اللحظية','#/d/command','grid')}
  ${tile('ink','بوابة الشركات والتطبيقات','للمنشآت المرخصة','الامتثال وإصدار البطاقات والدعم والتكامل البرمجي','#/d/operator','co')}
  ${tile('ink','تطبيق المندوب','للمندوب نفسه','البطاقة الحية والدخل والحماية والتعلم','#/d/courier','phone')}
 </div>
 <div style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><a class="chip" href="#/verify">${I.check} التحقق العام من بطاقة مندوب</a></div></div>`}
function tile(k,t,f,p,h,ic){return `<a class="tile" href="${h}"><span class="ic i-${k}">${I[ic||k]}</span><h3>${t}</h3><div class="for">${f}</div><p>${p}</p><span class="open">دخول ${I.arrow}</span></a>`}

/* ---------- dashboard shell ---------- */
const NAV=[['command','غرفة القيادة','grid'],['road','لوحة النقل','road'],['money','النزاهة المالية','gold'],['work','العمل والتوطين','work'],['sep','قنوات المنظومة'],['operator','بوابة الشركات','co'],['courier','تطبيق المندوب','phone'],['verify','التحقق من بطاقة','check']];
const ENT={command:'لجنة الإشراف المشتركة',road:'وزارة النقل والخدمات اللوجستية',money:'هيئة الرقابة ومكافحة الفساد',work:'وزارة الموارد البشرية والتنمية الاجتماعية',operator:'تطبيق ميل · منشأة مرخصة',courier:'تجربة المندوب',verify:'تحقق عام'};
function shell(key,html){
 app().innerHTML=`${RIB}<div class="mtop"><button onclick="document.querySelector('.side').classList.add('open');document.querySelector('.scrim').classList.add('on')" aria-label="القائمة">${I.menu}</button>${MARK(28,true)}<b>وسم</b><span style="margin-inline-start:auto;font-size:12px;color:#9FB0BC">${ENT[key]}</span></div>
 <div class="dash"><aside class="side">${BRAND()}<div class="ent">الجهة الحالية<b>${ENT[key]}</b></div><nav>${NAV.map(n=>n[0]==='sep'?`<div class="sep">${n[1]}</div>`:`<a href="#/${n[0]==='verify'?'verify':'d/'+n[0]}" class="${n[0]===key?'on':''}">${I[n[2]]}${n[1]}</a>`).join('')}<div class="sep">العرض</div><a href="#/">${I.home}صفحة المقترح</a><a href="plan/">${I.plan}الخطة والاستراتيجية</a></nav></aside>
 <main class="main" id="main">${html}</main></div>
 <div class="scrim" onclick="WSMUI.close()"></div><div class="drawer" id="drawer"></div>`;
 window.scrollTo(0,0);
}
window.WSMUI={close(){document.querySelectorAll('.drawer,.scrim,.side').forEach(e=>e.classList.remove('on','open'))}};
function drawer(html){const d=$('#drawer');d.innerHTML=html;d.classList.add('on');$('.scrim').classList.add('on');d.scrollTop=0}
function head(t,p,extra=''){const now=new Date();return `<div class="mhead"><div><h1>${t}</h1><p>${p}</p></div><div class="tools"><span class="live"><i></i>محدث لحظيا</span><span class="chip">${now.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'long',year:'numeric'})}</span>${extra}</div></div>`}
function kpi(l,v,d,data,c,u=''){return `<div class="kpi"><div class="l">${l}</div><div class="v num">${v}${u?`<small> ${u}</small>`:''}</div><div class="d">${d}<span style="color:var(--mute2)">عن الشهر السابق</span></div>${data?CH.spark(data,c):''}</div>`}
function pn(t,body,cap='',small=''){return `<div class="pn"><h3>${t}${small?`<small>${small}</small>`:''}</h3>${cap?`<div class="cap">${cap}</div>`:''}${body}</div>`}
function legend(items){return `<div class="legend">${items.map(([l,c])=>`<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>`}
function alertRow(c,f,act){const s=W.SIG[f];const col=s.sev>=3?'red':'amber';
 return `<div class="al"><div class="ic" style="background:var(--${col==='red'?'red-s':'amb-s'});color:var(--${col})">${I.warn}</div><div><b>${s.t}</b><span><bdi>${c.name}</bdi> · <bdi>${c.id}</bdi> · ${W.reg(c.region).n} · ${s.d}</span></div><div class="act">${act||''}</div></div>`}
function tmap(metric,col,suf='%'){const rs=W.regionStats,vals=rs.map(r=>r[metric]),lo=Math.min(...vals),hi=Math.max(...vals);
 const cell=(x,y)=>{const r=rs.find(q=>q.x===x&&q.y===y);if(!r)return '<div class="c e"></div>';const t=(r[metric]-lo)/((hi-lo)||1);
  return `<div class="c" style="background:${col};opacity:${(.45+t*.55).toFixed(2)}" data-tip="${r.n} · ${r[metric]}${suf} · ${F(r.couriers)} مندوب"><span>${r.n}</span><b class="num">${r[metric]}${suf}</b></div>`};
 let g='';for(let y=0;y<4;y++)for(let x=0;x<4;x++)g+=cell(x,y);return `<div class="tmap" style="grid-template-columns:repeat(4,1fr)">${g}</div>`}

/* ---------- ROAD (transport) ---------- */
function road(){
 const S=W.S,C=W.C;const bikes=C.filter(c=>c.veh.type==='دراجة').length;
 const avgAge=(C.reduce((a,c)=>a+(2026-c.veh.year),0)/C.length).toFixed(1);
 const al=[];C.forEach(c=>c.flags.forEach(f=>{if(W.SIG[f].lens==='road')al.push([c,f])}));
 shell('road',head('لوحة النقل','المركبات العاملة في التوصيل وحالتها لحظة العمل')+
 `<div class="kpis">${kpi('مركبات عاملة',F(W.NAT.vehicles),'<span class="up">▲ 2.1%</span>',S.orders,CL.road)}${kpi('فحص دوري ساري',pct(last(S.inspOk)),delta(S.inspOk,1,'%'),S.inspOk,CL.road)}${kpi('تأمين ساري',pct(last(S.insOk)),delta(S.insOk,1,'%'),S.insOk,CL.road)}${kpi('حوادث لكل مليون طلب',F(last(S.accidents),1),delta(S.accidents,-1),S.accidents,CL.red)}</div>
 <div class="g g21">${pn('امتثال المركبات خلال 2026',CH.line([{n:'فحص دوري ساري',data:S.inspOk,c:CL.road},{n:'تأمين ساري',data:S.insOk,c:CL.ok},{n:'بطاقة وسم سارية',data:S.cardOk,c:CL.sand}],W.M,{unit:'%',min:60,max:100})+legend([['فحص دوري',CL.road],['تأمين',CL.ok],['بطاقة وسم',CL.sand]]),'النسبة من المركبات التي نفذت طلبا خلال الشهر')}
  ${pn('نوع المركبة',`<div class="chart">${CH.donut([{l:'سيارات',v:C.length-bikes,c:CL.road},{l:'دراجات آلية',v:bikes,c:'#93B4DB'}],{center:Math.round(100*bikes/C.length)+'%',sub:'دراجات آلية'})}</div>${legend([['سيارات',CL.road],['دراجات آلية','#93B4DB']])}<div class="kv"><div>متوسط عمر المركبة<b class="num">${avgAge} سنة</b></div><div>مملوكة للشركات<b class="num">${Math.round(100*C.filter(c=>c.veh.owner==='الشركة').length/C.length)}%</b></div></div>`)}</div>
 <div class="g g2">${pn('الامتثال حسب المنطقة',tmap('comp',CL.road),'نسبة المركبات المكتملة الفحص والتأمين والبطاقة')}
  ${pn('الحوادث لكل مليون طلب',`<div class="chart">${CH.bars(W.M.map((m,i)=>({l:m,s:m.slice(0,3),v:S.accidents[i]})),{c:CL.road,dec:1,hl:11})}</div>`,'انخفاض مع ربط التأمين والفحص بالقدرة على العمل')}</div>
 <div class="g g12">${pn('تنبيهات المركبات',`<div class="feed" id="ral">${al.slice(0,6).map(([c,f])=>alertRow(c,f,`<button class="btn gh sm" data-stop="${c.id}">إيقاف الطلبات</button>`)).join('')}</div><div class="more"><span>${al.length} تنبيها نشطا في العينة</span></div>`,'تولد آليا من مطابقة السجلات يوميا')}
  ${pn('سجل المركبات',`<div class="tbar"><input id="q" placeholder="ابحث برقم اللوحة أو الاسم أو رقم البطاقة"><select id="ft"><option value="">كل الأنواع</option><option>سيارة</option><option>دراجة</option></select><select id="fr"><option value="">كل المناطق</option>${W.REGIONS.map(r=>`<option value="${r.id}">${r.n}</option>`).join('')}</select><select id="fs"><option value="">كل الحالات</option><option value="bad">غير ممتثلة</option><option value="ok">ممتثلة</option></select></div><div class="tw"><table><thead><tr><th>اللوحة</th><th>المركبة</th><th>المندوب</th><th>المنطقة</th><th>الفحص</th><th>التأمين</th><th>البطاقة</th></tr></thead><tbody id="tb"></tbody></table></div><div class="more"><span id="cnt"></span><span>اضغط أي صف للتفاصيل</span></div>`)}</div>`);
 const render=()=>{const q=$('#q').value.trim(),t=$('#ft').value,r=$('#fr').value,s=$('#fs').value;
  const rows=C.filter(c=>(!q||c.name.includes(q)||c.id.includes(q.toUpperCase())||c.veh.plate.n.includes(q))&&(!t||c.veh.type===t)&&(!r||c.region===r)&&(!s||(s==='bad')===(c.veh.insp<0||c.veh.ins<0||c.card<0)));
  $('#tb').innerHTML=rows.slice(0,60).map(c=>`<tr class="click" data-c="${c.i}"><td>${plate(c.veh.plate)}</td><td>${c.veh.make} ${c.veh.model} <span style="color:var(--mute2)">${c.veh.year}</span></td><td><bdi>${c.name}</bdi></td><td>${W.reg(c.region).n}</td><td>${days(c.veh.insp)}</td><td>${days(c.veh.ins)}</td><td>${days(c.card)}</td></tr>`).join('')||`<tr><td colspan="7" class="empty">لا نتائج</td></tr>`;
  $('#cnt').textContent=`${rows.length} مركبة من ${C.length} في العينة`};
 ['#q','#ft','#fr','#fs'].forEach(s=>$(s).addEventListener('input',render));render();
 $('#tb').addEventListener('click',e=>{const tr=e.target.closest('tr[data-c]');if(tr)courierDrawer(W.C[+tr.dataset.c],'road')});
 $('#ral').addEventListener('click',e=>{const b=e.target.closest('[data-stop]');if(!b)return;b.outerHTML='<span class="pill p-bad">موقوف حتى الإصلاح</span>';toast('تم إيقاف استقبال الطلبات وإشعار المندوب والجهة المشغلة')});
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
 const leaves=Array.from({length:9},(_,i)=>{const c=W.C[(i*53+7)%W.C.length];return{s:ini(c.name),t:c.name+' · '+c.id,c:i<6?CL.red:CL.gold}});
 shell('money',head('لوحة النزاهة المالية','مسار الأموال في القطاع ورصد أنماط التستر وتأجير الحسابات')+
 `<div class="kpis">${kpi('قيمة الطلبات الشهرية','2.63','<span class="up">▲ 3.4%</span>',S.gmv,CL.gold,'مليار ريال')}${kpi('أجور المناديب',F(331),'<span class="up">▲ 2.8%</span>',S.gmv,CL.gold,'مليون ريال')}${kpi('حصة الدفع النقدي',pct(last(S.codShare)),delta(S.codShare,-1,'%'),S.codShare,CL.amber)}${kpi('ملفات مفتوحة',F(last(S.cases)),delta(S.cases,-1),S.cases,CL.red)}</div>
 <div class="g g21">${pn('مسار الريال',`<div class="chart">${CH.flow(flowCols)}</div>`,'من العميل إلى المندوب لشهر ديسمبر بالمليون ريال · الأحمر ما يحتاج تدقيقا','مثال توضيحي')}
  ${pn('أموال محفوظة',`<div style="display:flex;justify-content:center;margin-top:14px">${CH.ring(Math.round(last(S.wps)),CL.gold,'أجور محمية %',140)}</div><div class="kv"><div>مسترد هذا الشهر<b class="num">${F(last(S.recovered),1)} مليون</b></div><div>ملفات أحيلت<b class="num">${cs.filter(x=>x.stage==='إحالة').length*37}</b></div></div><div class="cap" style="margin-top:10px">نسبة الأجور التي وصلت لحساب باسم المندوب نفسه خلال 7 أيام</div>`)}</div>
 <div class="g g2">${pn('إشارات النزاهة الأحدث',`<div class="feed" id="mal">${sig.map(x=>alertRow(x.c,x.f,`<button class="btn gh sm" data-case="${x.c.i}">فتح الملف</button>`)).join('')}</div>`,'كل إشارة مبنية على دليل رقمي من مصدرين على الأقل')}
  ${pn('شبكة حساب بنكي واحد',`<div class="chart">${CH.net('SA•• 4471',leaves)}</div><div class="cap">حساب واحد استقبل أجور 9 مناديب خلال 30 يوما · 6 منهم بأجهزة متطابقة ونمط ورديات متتابع · نمط تستر عالي الاحتمال</div><div style="margin-top:10px"><button class="btn pri sm" onclick="WSMUI.toast('أنشئ ملف قضية وأرفقت الأدلة الرقمية')">إنشاء ملف قضية</button></div>`)}</div>
 ${pn('مسار الملفات',`<div class="kb">${['رصد','تدقيق','إحالة','مغلق'].map(st=>{const it=cs.filter(x=>x.stage===st);return `<div class="col"><h6><span>${st}</span><b class="num">${it.length}</b></h6>${it.slice(0,3).map(x=>`<div class="it"><b>${W.SIG[x.f].t}</b><bdi>${x.c.name}</bdi> · <span class="num">${F(x.amt)} ريال</span></div>`).join('')}</div>`}).join('')}</div>`,'من الإشارة إلى القرار مع أثر تدقيق كامل')}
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
 shell('work',head('لوحة العمل والتوطين','العاملون في التوصيل ونسب التوطين والدخل والحماية والدعم')+
 `<div class="kpis">${kpi('مناديب نشطون',F(W.NAT.couriers),'<span class="up">▲ 1.9%</span>',S.orders,CL.work)}${kpi('نسبة السعوديين',pct(last(S.saudi)),delta(S.saudi,1,'%'),S.saudi,CL.work)}${kpi('سعوديون انضموا هذا الشهر',F(last(S.newSaudi)),delta(S.newSaudi),S.newSaudi,CL.work)}${kpi('متوسط دخل السعودي',F(avgSa),'<span class="up">▲ 4.2%</span>',S.gmv,CL.work,'ريال شهريا')}</div>
 <div class="g g21">${pn('التوطين الفعلي خلال 2026',CH.line([{n:'نسبة السعوديين',data:S.saudi,c:CL.work}],W.M,{unit:'%'}),'يحسب من الطلبات المنفذة فعلا لا من التسجيل')}
  ${pn('طبيعة العلاقة',`<div class="chart">${CH.donut([{l:'سعودي عمل حر',v:fr,c:CL.work},{l:'سعودي موظف',v:se,c:'#69B79F'},{l:'غير سعودي عبر منشأة',v:fx,c:'#C9D3DA'}],{center:F(W.NAT.women),sub:'امرأة تعمل مندوبة'})}</div>${legend([['سعودي حر',CL.work],['سعودي موظف','#69B79F'],['غير سعودي','#C9D3DA']])}`)}</div>
 <div class="g g2">${pn('التوطين حسب المنطقة',tmap('saudi',CL.work),'نسبة السعوديين من الطلبات المنفذة')}
  ${pn('توزيع دخل المندوب السعودي',`<div class="chart">${CH.bars(bins,{c:CL.work})}</div>`,'ريال شهريا من العينة · يكشف من يحتاج دعما ومن يكفيه العمل')}</div>
 <div class="g g2">${pn('بطاقة تمكين للدعم',`<div class="kv"><div>بطاقات صادرة<b class="num">${F(W.SUPPORT.issued)}</b></div><div>نشطة<b class="num">${F(W.SUPPORT.active)}</b></div><div>متوسط الدعم<b class="num">${F(W.SUPPORT.avg)} ريال</b></div><div>تصرف فقط على<b>ما يخدم العمل</b></div></div>${CH.hlist(W.SUPPORT.spendSplit.map(([l,v])=>({l,v})),{c:CL.work,unit:'%'})}`,'دعم موجه بدل التحويل النقدي المفتوح ويتوقف تلقائيا إذا توقف العمل')}
  ${pn('محاكي أثر التوطين',`<div class="sim" style="grid-template-columns:1fr;margin-top:8px"><div class="calc" style="box-shadow:none;border:0;padding:0">
   <label>نسبة التوطين المستهدفة <b class="num" id="s1o"></b><input type="range" id="s1" min="42" max="80" value="55"></label>
   <label>دعم شهري لكل سعودي جديد بالريال <b class="num" id="s2o"></b><input type="range" id="s2" min="0" max="2000" step="100" value="800"></label>
   <label>مدة الدعم بالأشهر <b class="num" id="s3o"></b><input type="range" id="s3" min="3" max="24" value="12"></label></div>
   <div class="res"><div><span>وظائف جديدة للسعوديين</span><b class="num" id="sr1"></b></div><div><span>أثر على البطالة</span><b class="num" id="sr2"></b></div><div><span>أجور سنوية تدخل الاقتصاد</span><b class="num" id="sr3"></b></div><div><span>كل ريال دعم يعود</span><b class="num" id="sr4"></b></div></div></div>
   <div class="cap" style="margin-top:8px">افتراضات قابلة للتعديل · قوة العمل السعودية 3.95 مليون · نقطة الأساس بطالة السعوديين الحالية</div>`)}</div>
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
 const add=()=>{const k=W.pick(kinds),c=W.pick(W.C);const el=document.createElement('div');el.className='al new';el.innerHTML=`<div class="ic i-${k[0]}">${I[k[0]]}</div><div><b>${k[1]}</b><span><bdi>${c.id}</bdi> · ${W.reg(c.region).n} · الآن</span></div>`;ev.prepend(el);while(ev.children.length>6)ev.lastChild.remove()};
 for(let i=0;i<5;i++)add();clearInterval(window._ev);window._ev=setInterval(()=>{if(document.body.contains(ev))add();else clearInterval(window._ev)},3200);
}

/* ---------- OPERATOR ---------- */
function operator(){
 const a=W.appStats.find(x=>x.id==='A1');const mine=W.C.filter(c=>c.app==='A1');const bad=mine.filter(c=>c.flags.length);
 shell('operator',head('بوابة الشركات والتطبيقات','تطبيق ميل · منشأة مرخصة في توصيل الطلبات','<a class="btn pri sm" onclick="WSMUI.toast(\'أرسل طلب إصدار 25 بطاقة\')">طلب بطاقات</a>')+
 `<div class="g g12" style="margin-top:0">${pn('مؤشر امتثالك',`<div style="display:flex;justify-content:center;margin:14px 0">${CH.ring(a.score,a.score>=80?CL.ok:CL.amber,'من 100',140)}</div><div style="display:flex;justify-content:space-around">${CH.ring(a.road,CL.road,'المركبة',80)}${CH.ring(a.work,CL.work,'العامل',80)}${CH.ring(a.money,CL.gold,'المال',80)}</div><div class="cap" style="text-align:center;margin-top:10px">فوق 85 تفتح لك حوافز الرسوم وأولوية الدعم</div>`)}
  ${pn('أصلح هذه لترتفع',`<div class="feed">${bad.slice(0,5).map(c=>`<div class="al"><div class="ic" style="background:var(--amb-s);color:var(--amber)">${I.warn}</div><div><b>${W.SIG[c.flags[0]].t}</b><span><bdi>${c.name}</bdi> · <bdi>${c.id}</bdi></span></div><div class="act"><button class="btn gh sm" onclick="this.outerHTML='<span class=&quot;pill p-ok&quot;>تمت المعالجة</span>';WSMUI.toast('أرسل للمندوب رابط الإصلاح')">معالجة</button></div></div>`).join('')}</div><div class="more"><span>${bad.length} سجل يحتاج معالجة من ${mine.length}</span></div>`)}</div>
 <div class="g g3">${pn('الدعم المتاح لك',`<div class="kv"><div>مناديب مؤهلون لتمكين<b class="num">${mine.filter(c=>c.saudi).length}</b></div><div>دعم متوقع شهريا<b class="num">${F(mine.filter(c=>c.saudi).length*960)} ريال</b></div></div><button class="btn pri sm" style="margin-top:12px" onclick="WSMUI.toast('قدم طلب الدعم وسيصل الرد خلال 5 أيام عمل')">التقديم على الدعم</button>`)}
  ${pn('الرسوم',`<div class="kv"><div>بطاقات هذا العام<b class="num">${F(mine.length*104)}</b></div><div>رسوم الحوكمة الشهرية<b class="num">${F(a.orders*1e6*.05)} ريال</b></div></div><button class="btn gh sm" style="margin-top:12px" onclick="WSMUI.toast('صدرت الفاتورة الإلكترونية')">عرض الفواتير</button>`)}
  ${pn('التكامل البرمجي',`<pre style="background:#0C1A24;color:#E9D9B8;border-radius:10px;padding:12px;font-size:11.5px;margin-top:10px;direction:ltr;text-align:left;overflow:auto">GET /v1/couriers/{card}/status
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
 shell('courier',head('تطبيق المندوب','ما يراه المندوب في جواله · جربه هنا')+
 `<div class="phone-wrap"><div class="phone"><div class="screen"><div class="notch"></div><div class="sbar"></div><div class="scr" id="ps"></div>
 <div class="tabbar">${[['card','بطاقتي'],['gold','دخلي'],['check','حمايتي'],['learn','تعلم'],['plan','ترخيص جديد']].map((t,i)=>`<button data-t="${i}" class="${i?'':'on'}">${I[t[0]]}${t[1]}</button>`).join('')}</div></div></div>
 <div>${pn('لماذا يحبها المندوب',`<div class="feed"><div class="al"><div class="ic i-work">${I.card}</div><div><b>هوية مهنية واحدة</b><span>تنتقل معه بين التطبيقات بدل تكرار التسجيل في كل تطبيق</span></div></div><div class="al"><div class="ic i-gold">${I.gold}</div><div><b>دخله أمامه بوضوح</b><span>كل ريال من كل تطبيق في شاشة واحدة مع ما يستحقه من دعم</span></div></div><div class="al"><div class="ic i-road">${I.check}</div><div><b>يعرف قبل أن يتوقف</b><span>تنبيه قبل انتهاء الفحص أو التأمين بثلاثين يوما مع رابط التجديد</span></div></div><div class="al"><div class="ic i-ink">${I.learn}</div><div><b>يتعلم ويترقى</b><span>دورات قصيرة ترفع تقييمه وتفتح له طلبات أعلى قيمة</span></div></div></div>`)}
 ${pn('تجربة التحقق اليومي',`<div class="cap">عند بدء الوردية يطابق وجه المندوب مع صاحب البطاقة خلال ثوان وإن لم يطابق تتوقف الطلبات ويسجل الحدث في عدسة المال</div><button class="btn pri sm" style="margin-top:12px" id="face">جرب التحقق بالوجه</button><div id="faceR" style="margin-top:10px"></div>`)}</div></div>`);
 const views=[
  ()=>`<div style="font-size:13px;color:var(--mute);margin-top:4px">مرحبا</div><div style="font-size:20px;font-weight:700">${c.name.split(' ')[0]}</div><div style="margin-top:12px">${licCard(c,true)}</div><div class="mcard"><h5>جاهز للعمل</h5><div class="jr"><div class="s done"><i>✓</i>التحقق بالوجه اليوم 7:42 ص</div><div class="s done"><i>✓</i>الفحص الدوري ساري ${c.veh.insp} يوم</div><div class="s done"><i>✓</i>التأمين ساري</div></div></div><div class="mcard"><h5>اعرض بطاقتك</h5><div class="cap">للعميل أو رجل الأمن · يتغير الرمز كل 30 ثانية</div></div>`,
  ()=>`<div style="font-size:20px;font-weight:700;margin-top:6px">دخلي</div><div class="mcard"><div class="cap">هذا الشهر</div><div style="font-size:30px;font-weight:700" class="num">${F(c.earn)} <small style="font-size:14px;color:var(--mute)">ريال</small></div><div class="cap">${F(c.orders)} طلب من تطبيقين</div></div><div class="mcard"><h5>بطاقة تمكين</h5><div class="num" style="font-size:22px;font-weight:700;margin-top:4px">${F(c.support)} ريال</div><div class="cap">رصيد دعم يصرف على الوقود والصيانة والتأمين</div>${CH.hlist(W.SUPPORT.spendSplit.slice(0,3).map(([l,v])=>({l,v})),{c:CL.work,unit:'%'})}</div><div class="mcard"><h5>آخر التحويلات</h5><div class="jr"><div class="s done"><i>✓</i>تطبيق ميل · ${F(Math.round(c.earn*.31))} ريال · حسابك</div><div class="s done"><i>✓</i>تطبيق سفرة · ${F(Math.round(c.earn*.22))} ريال · حسابك</div></div></div>`,
  ()=>`<div style="font-size:20px;font-weight:700;margin-top:6px">حمايتي</div><div class="mcard"><h5>التأمينات الاجتماعية</h5><div class="cap">${c.gosi?'مشمول ضمن العمل الحر':'غير مشمول · اشترك بضغطة'}</div></div><div class="mcard"><h5>تأمين إصابات العمل أثناء التوصيل</h5><div class="cap">ساري · يغطي الوردية من أول طلب لآخر طلب</div></div><div class="mcard"><h5>حقوقي</h5><div class="cap">أجرك يصل لحساب باسمك فقط ولا يحق لأحد استخدام بطاقتك</div><button class="btn gh sm" style="margin-top:10px" onclick="WSMUI.toast('وصل بلاغك بسرية')">بلاغ سري</button></div>`,
  ()=>`<div style="font-size:20px;font-weight:700;margin-top:6px">تعلم</div>${[['السلامة على الطريق','45 دقيقة',100],['التعامل مع العميل','20 دقيقة',100],['الدراجة الآلية بأمان','30 دقيقة',60],['إدارة الدخل والمصاريف','25 دقيقة',0]].map(x=>`<div class="mcard"><h5>${x[0]}</h5><div class="cap">${x[1]}</div><div class="prog"><i style="width:${x[2]}%;background:${x[2]==100?'var(--ok)':'var(--sand)'}"></i></div></div>`).join('')}`,
  ()=>`<div style="font-size:20px;font-weight:700;margin-top:6px">ترخيص جديد</div><div class="cap">ست خطوات وتصدر بطاقتك رقميا</div><div class="jr" id="jr">${['الدخول الموحد بالهوية','بيانات المركبة من مصادرها','نوع العلاقة حر أو منشأة','الحساب البنكي باسمك','دورة السلامة 45 دقيقة','التحقق بالوجه وإصدار البطاقة'].map((s,i)=>`<div class="s ${i<2?'done':i==2?'cur':''}"><i>${i<2?'✓':i+1}</i>${s}</div>`).join('')}</div><button class="btn pri" style="width:100%;margin-top:14px" id="nx">الخطوة التالية</button>`
 ];
 const ps=$('#ps');const show=i=>{ps.innerHTML=views[i]();document.querySelectorAll('.tabbar button').forEach(b=>b.classList.toggle('on',+b.dataset.t===i));ps.scrollTop=0;
  if(i===4){let st=2;$('#nx').onclick=()=>{const it=[...document.querySelectorAll('#jr .s')];if(st<6){it[st].className='s done';it[st].querySelector('i').textContent='✓';st++;if(it[st])it[st].className='s cur'}if(st>=6){$('#nx').textContent='صدرت بطاقتك';$('#nx').disabled=true;toast('صدرت البطاقة وأرسلت لمحفظة الجوال')}}}};
 document.querySelector('.tabbar').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.t)});show(0);
 $('#face').onclick=()=>{$('#faceR').innerHTML='<div class="prog"><i id="fp"></i></div><div class="cap">جار المطابقة</div>';setTimeout(()=>$('#fp').style.width='100%',30);setTimeout(()=>{$('#faceR').innerHTML=`<div class="al"><div class="ic" style="background:var(--ok-s);color:var(--ok)">${I.check}</div><div><b>تطابق 99.2%</b><span>فتحت الوردية · سجل الحدث في السجل الموحد</span></div></div>`},1700)};
}

/* ---------- VERIFY ---------- */
function verify(id){
 const samples=[W.C.find(c=>!c.flags.length&&c.card>0),W.C.find(c=>c.card<0),W.C.find(c=>c.flags.includes('insExpired')&&c.card>=0)].filter(Boolean);
 const standalone=!!id;
 const body=`<div class="vbox"><div style="text-align:center"><span class="ic i-ink" style="margin:auto;width:56px;height:56px;border-radius:16px">${I.check}</span><h2 class="h" style="margin-top:14px">تحقق من مندوب</h2><p class="sub" style="margin:auto">للعميل والتاجر ورجل الأمن · امسح الرمز من البطاقة أو اكتب رقمها</p></div>
 <div class="vform"><input id="vi" placeholder="WSM-0000-0000" value="${id||''}" autocomplete="off"><button class="btn pri" id="vb" style="height:52px">تحقق</button></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px">${samples.map((c,i)=>`<button class="chip" data-s="${c.id}">مثال ${i+1}</button>`).join('')}</div><div id="vr"></div></div>`;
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
 if(h.startsWith('d/')){const k=h.slice(2);({road,money,work,command,operator,courier}[k]||gate)();document.title=(ENT[k]||'وسم')+' · وسم';return}
 if(h.startsWith('v/')){verify(decodeURIComponent(h.slice(2)));document.title='تحقق من مندوب · وسم';return}
 (routes[h]||landing)();document.title='وسم · منصة حوكمة قطاع التوصيل';if(!h)window.scrollTo(0,0)}
addEventListener('hashchange',route);addEventListener('DOMContentLoaded',route);
document.addEventListener('keydown',e=>{if(e.key==='Escape')WSMUI.close()});
})();
