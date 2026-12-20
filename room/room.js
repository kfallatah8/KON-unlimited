/* غرفة وسم — creative edition. Demo data only. */
(function(){
const W=WSM,C=W.C,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const F=n=>Math.round(n).toLocaleString('en-US'),NS=n=>Math.round(n/C.length*W.NAT.couriers);
const P={road:'M5 17h14M6 17l1.5-6.5A2 2 0 0 1 9.4 9h5.2a2 2 0 0 1 1.9 1.5L18 17M8 17.5v1.5M16 17.5v1.5',work:'M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5',money:'M5.5 6.5h13A2.5 2.5 0 0 1 21 9v6a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 15V9a2.5 2.5 0 0 1 2.5-2.5M12 14.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8',play:'M8 5.5v13l10-6.5z',x:'M6 6l12 12M18 6 6 18',arrow:'M14 6l-6 6 6 6'};
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const MARK=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 38V23a12 12 0 0 1 24 0v15M24 18v4M24 27v4M24 36v2" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const LN={all:'الكل',road:'المركبة',work:'العمل',money:'المال'},COL={all:'#DDB45C',road:'#7FB2FF',work:'#C2A8F5',money:'#E8BE62'};
const A=W.appStats,wavg=k=>Math.round(A.reduce((a,b)=>a+b[k]*b.share,0));
const SC={road:wavg('road'),work:wavg('work'),money:wavg('money')};SC.all=Math.round((SC.road+SC.work+SC.money)/3);
const POS={TB:[18,20],JF:[36,12],NB:[54,9],HA:[42,30],MD:[21,42],QS:[52,37],RY:[62,52],EP:[83,43],MK:[17,60],BA:[33,69],AS:[43,78],JZ:[31,90],NJ:[58,86]};
const RS=W.regionStats.map(r=>({...r,road:r.comp,work:r.saudi,money:100-r.risk*2,get all(){return Math.round((this.road+this.work+this.money)/3)}}));
const st={lens:'all',done:0,ord:Math.round(W.NAT.ordersMonth/30*.62)};
const ring=(v,c,s=58)=>{const r=s/2-5,L=2*Math.PI*r;return `<svg class="rg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><circle cx="${s/2}" cy="${s/2}" r="${r}" fill="none" stroke="#1E4A3C" stroke-width="5"/><circle cx="${s/2}" cy="${s/2}" r="${r}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${L*v/100} ${L}" transform="rotate(-90 ${s/2} ${s/2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" fill="#F3F0E7" font-size="${s*.3}" font-weight="600" font-family="inherit">${v}</text></svg>`};
const cnt=f=>C.filter(f).length,has=k=>c=>c.flags.includes(k);
const topBy=(f,key,names)=>{const m={};C.filter(f).forEach(c=>m[c[key]]=(m[c[key]]||0)+1);return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>[names(k),NS(v)])};
const appN=id=>W.app(id).n.replace('تطبيق ',''),regN=id=>W.reg(id).n;
/* decisions computed from the record */
const weak=[...A].sort((a,b)=>a.money-b.money)[0];
const DEC=[
 {l:'road',t:'أوقف الطلبات عن المركبات غير المؤمنة',n:NS(cnt(c=>c.veh.ins<0)),u:'مركبة',f:c=>c.veh.ins<0,why:'تستقبل طلبات الآن بتأمين منته ولا تغطية لأي طرف عند الحادث',rec:'إيقاف آلي فوري مع إشعار للمندوب وتعود البطاقة تلقائيا لحظة تجديد التأمين',imp:'لا رحلة توصيل بلا تأمين'},
 {l:'money',t:'افتح ملفات الحسابات المشتركة',n:NS(cnt(has('sharedIban'))),u:'مندوب',f:has('sharedIban'),why:'أجورهم تصل إلى حساب بنكي ليس باسمهم وهو أوضح نمط للتستر',rec:'إحالة الملفات إلى الجهة المختصة مع دليل المصدرين وتجميد التحويل إلى الحسابات المتكررة',imp:'الأجر يصل لصاحبه'},
 {l:'work',t:'نبه المنشآت إلى ساعات العمل الخطرة',n:NS(cnt(has('overHours'))),u:'مندوب',f:has('overHours'),why:'يعملون أكثر من 12 ساعة متصلة سبعة أيام متتالية',rec:'تنبيه المنشآت اليوم وفرض راحة إلزامية في التطبيق بعد الساعة الثانية عشرة',imp:'حوادث أقل في آخر الوردية'},
 {l:'work',t:'اربط السعوديين المستقلين بالتأمينات',n:NS(cnt(c=>c.saudi&&!c.gosi)),u:'سعودي',f:c=>c.saudi&&!c.gosi,why:'يعملون فعلا ولا تظهرهم أي مظلة حماية',rec:'ربط وثيقة العمل الحر بالاشتراك عند أول تجديد للبطاقة دون إجراء إضافي',imp:'توطين يحسب ويحمى'},
 {l:'money',t:`دقق ${weak.n}`,n:weak.money,u:'مؤشر المال من 100',f:c=>c.app===weak.id&&c.flags.some(x=>['sharedIban','cashHold','rented'].includes(x)),why:'أدنى التطبيقات في عدسة المال والنقد المحصل يتأخر توريده',rec:'تدقيق مكتبي لمسار الأجور والنقد خلال أسبوع وربط الحوافز بتحسن المؤشر',imp:'عدسة المال فوق 80'},
 {l:'road',t:'أمهل أصحاب الفحص المنتهي أسبوعا',n:NS(cnt(c=>c.veh.insp<0)),u:'مركبة',f:c=>c.veh.insp<0,why:'انتهى فحصها الدوري وما زالت تعمل',rec:'مهلة سبعة أيام مع حجز موعد فحص من داخل التطبيق ثم إيقاف آلي',imp:'امتثال دون قطع رزق'}];
/* questions */
const QA=[
 {q:'كم مركبة تعمل الآن بلا تأمين',k:['تأمين','مؤمن'],a:()=>({n:F(NS(cnt(c=>c.veh.ins<0))),s:'مركبة تستقبل الطلبات بتأمين منته',p:'التوزيع بحسب التطبيق',b:topBy(c=>c.veh.ins<0,'app',appN)})},
 {q:'أين يتركز التستر',k:['تستر','حساب','مشترك'],a:()=>{const b=[...RS].sort((x,y)=>y.risk-x.risk).slice(0,5).map(r=>[r.n,r.risk]);return{n:b[0][0],s:'أعلى المناطق في إشارات التستر',p:'نسبة السجلات التي تحمل إشارة مالية',b,suf:'%'}}},
 {q:'كم سعوديا يعمل فعلا',k:['سعودي','توطين'],a:()=>({n:Math.round(100*cnt(c=>c.saudi)/C.length)+'%',s:'من الطلبات المنفذة ينفذها سعوديون',p:'التوطين الفعلي بحسب المنطقة',b:[...RS].sort((x,y)=>y.saudi-x.saudi).slice(0,5).map(r=>[r.n,r.saudi]),suf:'%'})},
 {q:'من يكسب أكثر',k:['دخل','يكسب','أجر'],a:()=>{const av=f=>{const x=C.filter(f);return Math.round(x.reduce((a,c)=>a+c.earn,0)/x.length)};const b=[['سعودي مستقل',av(c=>c.saudi&&c.emp==='حر')],['سعودي موظف',av(c=>c.saudi&&c.emp!=='حر')],['غير سعودي',av(c=>!c.saudi)]];return{n:F(b[0][1]),s:'ريال متوسط دخل السعودي المستقل في الشهر',p:'متوسط الدخل الشهري بالريال',b}}},
 {q:'أي تطبيق يحتاج تدخلا',k:['تطبيق','أضعف','تدخل'],a:()=>{const b=[...A].sort((x,y)=>x.score-y.score).slice(0,5).map(a=>[a.n.replace('تطبيق ',''),a.score]);return{n:b[0][0],s:'أدنى التطبيقات في مؤشر وسم',p:'مؤشر وسم من 100',b}}},
 {q:'كم نقدا لم يورد',k:['نقد','يورد'],a:()=>({n:F(NS(cnt(has('cashHold')))),s:'مندوب لديهم نقد محصل لم يورد خلال 48 ساعة',p:'التوزيع بحسب التطبيق',b:topBy(has('cashHold'),'app',appN)})}];
const SAMP=[['مندوب سليم',C.find(c=>c.saudi&&!c.flags.length&&c.card>0&&c.veh.ins>0)],['تأمين منته',C.find(c=>c.veh.ins<0&&c.card>0)],['حساب مشترك',C.find(has('sharedIban'))]];

function render(){
 $('#app').innerHTML=`<div class="note">نموذج مقترح من <b>كُن</b> وشريكها وليس خدمة حكومية رسمية وكل الأرقام بيانات توضيحية</div>
 <header class="top"><div class="in"><a class="brand" href="../">${MARK}<span><b>وسم</b><small>غرفة العمليات</small></span></a>
  <div class="seg" role="tablist" aria-label="العدسة">${Object.entries(LN).map(([k,v])=>`<button role="tab" data-l="${k}"><i></i>${v}</button>`).join('')}</div>
  <span class="clk"><i></i><span id="clk"></span></span><button class="tourb" id="tb">${ic('play')}جولة العرض</button></div></header>
 <main class="wrap">
  <section class="hero" id="s-hero"><div><h1>قطاع التوصيل<br><b>كما هو في هذه اللحظة</b></h1><p>كل مندوب وكل مركبة وكل ريال في سجل واحد تقرأه ثلاث جهات كل منها بعدستها</p></div>
   <div class="pulse"><div class="big"><small>طلبات نفذت اليوم</small><b class="num" id="ord"></b></div><div><small>مندوب على الطريق الآن</small><b class="num" id="act"></b></div><div><small>مؤشر وسم الوطني</small><b class="num">${SC.all}<small style="display:inline;font-size:13px"> من 100</small></b></div></div></section>
  <section class="lens3" id="s-lens">${[['road','المركبة','هل تصلح للطريق الآن'],['work','العمل','من يعمل فعلا ومن يحميه'],['money','المال','هل يصل الأجر لصاحبه']].map(([k,t,d])=>`<button class="lc" data-l="${k}">${ring(SC[k],COL[k])}<span><b>عدسة ${t}</b><span>${d}</span></span></button>`).join('')}</section>
  <div class="grid"><section class="pn" id="s-map"><h2>نبض المناطق</h2><p class="sub" id="mapsub"></p><div class="map" id="map"></div><div class="lg"><span><i style="background:#FF9482"></i>الأضعف بين المناطق</span><span><i style="background:#DDB45C"></i>في الوسط</span><span><i style="background:#63D6A0"></i>الأفضل</span><span>حجم الدائرة بعدد المناديب</span></div></section>
   <section class="pn" id="s-dec"><h2>يحتاج قرارك اليوم</h2><p class="sub">توصيات يبنيها السجل من بياناته وتنتظر اعتمادك</p><div class="dl" id="dl"></div></section></div>
  <div class="grid"><section class="pn ask" id="s-ask"><h2>اسأل وسم</h2><p class="sub">اكتب سؤالك بكلماتك والإجابة من السجل مباشرة</p><form id="af"><input id="aq" placeholder="مثلا كم مركبة تعمل بلا تأمين" aria-label="اسأل وسم" autocomplete="off"><button class="go">اسأل</button></form><div class="chips" id="ac">${QA.map((x,i)=>`<button data-i="${i}">${x.q}</button>`).join('')}</div><div id="ans" aria-live="polite"></div></section>
   <section class="pn" id="s-feed"><h2>يحدث الآن</h2><p class="sub">ما يرصده السجل لحظة بلحظة</p><div class="feed" id="fd"></div></section></div>
  <div class="grid"><section class="pn day" id="s-day"><h2>يوم في حياة مندوب</h2><p class="sub">السجل نفسه كما تراه العدسات الثلاث</p><div class="chips" id="dc">${SAMP.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join('')}</div><div id="dy"></div></section>
   <section class="pn sim" id="s-sim"><h2>ماذا لو</h2><p class="sub">جرب القرار على بيانات اليوم قبل أن تصدره</p><label for="gr"><span>مهلة التأمين المنتهي قبل الإيقاف</span><b><span class="num" id="grv">0</span> يوم</b></label><input type="range" id="gr" min="0" max="30" value="0"><div class="out"><div><small>مركبات توقف اليوم</small><b class="num" id="o1"></b></div><div><small>رحلات بلا تأمين يوميا</small><b class="num" id="o2"></b></div><div><small>دخل يتعطل اليوم بالريال</small><b class="num" id="o3"></b></div></div><p class="vd" id="vd"></p></section></div>
  <footer class="foot"><span>غرفة وسم نسخة العرض ديسمبر 2026</span><span><a href="../">المنصة والخدمات</a> <a href="../#/login" style="margin-inline-start:14px">لوحات الجهات</a> <a href="../plan/" style="margin-inline-start:14px">الخطة التفصيلية</a></span></footer>
 </main><div class="scrim" id="sc"></div><aside class="sheet" id="sh" role="dialog" aria-modal="true"></aside><div class="toast" id="to"></div><div class="tour" id="tr" role="dialog" aria-live="polite"></div>`;
}
const toast=m=>{const t=$('#to');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2400)};
const sheet=h=>{$('#sh').innerHTML=`<button class="x" aria-label="إغلاق" id="shx">${ic('x')}</button>`+h;$('#sh').classList.add('on');$('#sc').classList.add('on');$('#shx').onclick=close;$('#shx').focus()};
const close=()=>{$('#sh').classList.remove('on');$('#sc').classList.remove('on')};
const tone=v=>v>=80?'#63D6A0':v>=62?'#DDB45C':'#FF9482';
function drawMap(){const l=st.lens;$('#mapsub').textContent={all:'متوسط العدسات الثلاث في كل منطقة',road:'نسبة المركبات المكتملة الفحص والتأمين والبطاقة',work:'نسبة الطلبات التي ينفذها سعوديون',money:'سلامة مسار الأجور والنقد'}[l];
 const srt=[...new Set(RS.map(r=>r[l]))].sort((a,b)=>a-b);$('#map').innerHTML=`<svg viewBox="0 0 100 100" role="img" aria-label="خريطة المناطق">${RS.map(r=>{const [x,y]=POS[r.id],v=r[l],rad=3+Math.sqrt(r.w)*11.5;const rk=srt.indexOf(v)/(srt.length-1);const col=rk>=.67?'#63D6A0':rk>=.3?'#DDB45C':'#FF9482';return `<g class="rg" data-r="${r.id}" tabindex="0" role="button" aria-label="${r.n} ${v}"><circle class="b" cx="${x}" cy="${y}" r="${rad}" fill="${col}" opacity=".88"/><text class="v" x="${x}" y="${y+1.2}">${v}</text><text x="${x}" y="${y+rad+4}">${r.n}</text></g>`}).join('')}</svg>`}
function drawDec(){const l=st.lens;$('#dl').innerHTML=DEC.map((d,i)=>`<button class="dc ${d.ok?'done':''} ${l!=='all'&&d.l!==l?'hide':''}" data-i="${i}" data-l="${d.l}"><span class="ic">${ic(d.l)}</span><span><b>${d.t}</b><span><span class="num">${F(d.n)}</span> ${d.u}</span></span><em>${d.ok?'اعتمد':d.imp}</em></button>`).join('')}
function openDec(i){const d=DEC[i],ex=C.filter(d.f).slice(0,4);
 sheet(`<div class="tagl" style="--c:${COL[d.l]}">${ic(d.l)}عدسة ${LN[d.l]}</div><h3>${d.t}</h3><p class="sub">${d.why}</p>
 <div class="kv"><div><small>الحجم</small><b class="num">${F(d.n)}</b></div><div><small>الأثر المتوقع</small><b style="font-size:15px">${d.imp}</b></div></div>
 <h4>عينة من الأدلة</h4><div class="evd">${ex.map(c=>`<div><b class="num">${c.id}</b><span>${regN(c.region)} ${appN(c.app)}</span></div>`).join('')}</div>
 <h4>التوصية</h4><div class="rec"><b>يقترح السجل</b>${d.rec}</div>
 <div class="acts"><button class="p" id="ap">${d.ok?'تم الاعتماد':'اعتمد التوصية'}</button><button class="s" id="rf">أحل للدراسة</button></div>`);
 $('#ap').onclick=()=>{if(!d.ok){d.ok=1;st.done++}close();drawDec();toast('اعتمدت التوصية وبدأ التنفيذ الآلي')};$('#rf').onclick=()=>{close();toast('أحيلت إلى فريق الدراسة')}}
function openReg(id){const r=RS.find(x=>x.id===id);const cs=C.filter(c=>c.region===id);const iss=[['تأمين منته',cs.filter(c=>c.veh.ins<0).length],['حساب مشترك',cs.filter(has('sharedIban')).length],['ساعات خطرة',cs.filter(has('overHours')).length],['فحص منته',cs.filter(c=>c.veh.insp<0).length]].sort((a,b)=>b[1]-a[1])[0];
 sheet(`<div class="tagl" style="--c:var(--br)">منطقة</div><h3>${r.n}</h3><p class="sub"><span class="num">${F(r.couriers)}</span> مندوب يحملون بطاقة وسم</p>
 <div class="kv"><div><small>عدسة المركبة</small><b class="num" style="color:${COL.road}">${r.road}%</b></div><div><small>التوطين الفعلي</small><b class="num" style="color:${COL.work}">${r.work}%</b></div><div><small>سلامة المال</small><b class="num" style="color:${COL.money}">${r.money}%</b></div><div><small>المؤشر العام</small><b class="num">${r.all}</b></div></div>
 <div class="rec"><b>أول ما يعالج هنا</b>${iss[0]} في <span class="num">${F(NS(iss[1]))}</span> سجل وهو أعلى خلل في المنطقة</div>`)}
function setLens(l){st.lens=l;$$('.seg button').forEach(b=>{b.classList.toggle('on',b.dataset.l===l);b.setAttribute('aria-selected',b.dataset.l===l)});$$('.lc').forEach(b=>b.classList.toggle('on',b.dataset.l===l));drawMap();drawDec();$$('.ev').forEach(e=>e.classList.toggle('hide',l!=='all'&&e.dataset.l!==l))}
const EV=[['road','بطاقة أوقفت آليا بعد انتهاء التأمين'],['road','بطاقة عادت للعمل بعد تجديد الفحص'],['road','عميل تحقق من بطاقة عند الباب'],['work','سعودي جديد أكمل رحلة الترخيص'],['work','راحة إلزامية بعد 12 ساعة عمل'],['work','دعم تمكين صرف على صيانة مركبة'],['money','أجر وصل إلى حساب صاحبه'],['money','نقد محصل ورد خلال يومه'],['money','حساب مشترك أحيل للتدقيق']];
function addEv(){const k=W.pick(EV),r=W.pick(RS),e=document.createElement('div');e.className='ev'+(st.lens!=='all'&&k[0]!==st.lens?' hide':'');e.dataset.l=k[0];e.style.setProperty('--c',COL[k[0]]);e.innerHTML=`<i></i><b style="font-weight:500">${k[1]}</b><span>${r.n}</span>`;const f=$('#fd');f.prepend(e);while(f.children.length>14)f.lastChild.remove();
 const [x,y]=POS[r.id],s=$('#map svg');if(s){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','ping');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',1);c.style.stroke=COL[k[0]];s.appendChild(c);setTimeout(()=>c.remove(),1600)}}
function ask(i){const x=QA[i];$$('#ac button').forEach((b,j)=>b.classList.toggle('on',j===i));if(!x){$('#ans').innerHTML=`<div class="ans"><p>لم أجد إجابة مباشرة في السجل جرب أحد الأسئلة المقترحة</p></div>`;return}
 const r=x.a(),mx=Math.max(...r.b.map(b=>b[1]));$('#aq').value=x.q;
 $('#ans').innerHTML=`<div class="ans"><div class="hl"><span class="num">${r.n}</span> ${r.s}</div><p>${r.p}</p><div class="bars">${r.b.map(b=>`<div class="bar"><span>${b[0]}</span><div><i style="width:0" data-w="${100*b[1]/mx}"></i></div><b class="num">${F(b[1])}${r.suf||''}</b></div>`).join('')}</div></div>`;
 requestAnimationFrame(()=>$$('#ans .bar i').forEach(e=>e.style.width=e.dataset.w+'%'))}
function day(i){const c=SAMP[i][1];$$('#dc button').forEach((b,j)=>b.classList.toggle('on',j===i));const bad=i===1,sh=i===2;
 const T=[['07:42','all','مطابقة الوجه عند بدء الوردية','الهوية مؤكدة'],bad?['07:42','road','التأمين منته منذ '+(-c.veh.ins)+' يوما','أوقفت البطاقة آليا ولم يسند له أي طلب',1]:['07:42','road','المركبة والتأمين والفحص سارية','البطاقة جاهزة للعمل'],
  ...(bad?[['07:43','road','إشعار للمندوب برابط التجديد','يجدد من جواله في دقائق'],['09:10','road','جدد التأمين','عادت البطاقة للعمل دون مراجعة أحد'],['09:14','work','أول طلب في اليوم','']]:[['07:51','work','أول طلب في اليوم',appN(c.app)],['13:20','work','ست ساعات عمل','ضمن الحد الآمن']]),
  sh?['18:05','money','الأجر حول إلى حساب ليس باسمه','الحساب نفسه يستقبل أجور مناديب آخرين وفتح ملف تدقيق',1]:['18:05','money','الأجر وصل إلى حسابه','<span class="num">'+F(c.earn/26)+'</span> ريال عن يوم العمل'],
  ['18:06','money','النقد المحصل ورد كاملا','']];
 $('#dy').innerHTML=`<div class="who"><span class="av">${c.name.split(' ').map(x=>x[0]).join(' ')}</span><span><b>${c.name}</b><span class="num">${c.id}</span></span><em class="${bad||sh?'no':'ok'}">${bad?'أوقف ثم عاد':sh?'ملف تدقيق':'يوم سليم'}</em></div><ol class="tl">${T.map(t=>`<li class="${t[4]?'x':''}" style="--c:${COL[t[1]]}"><time class="num">${t[0]}</time><i></i><span><b style="font-weight:500">${t[2]}</b><small>${t[3]}</small></span></li>`).join('')}</ol>`}
function sim(){const g=+$('#gr').value,ex=C.filter(c=>c.veh.ins<0),stop=ex.filter(c=>-c.veh.ins>g),spared=ex.length-stop.length;const trips=NS(spared)*Math.round(W.NAT.ordersMonth/W.NAT.couriers/30);
 $('#grv').textContent=g;$('#o1').textContent=F(NS(stop.length));$('#o2').textContent=F(trips);$('#o3').textContent=F(NS(stop.reduce((a,c)=>a+c.earn/26,0)));
 $('#vd').textContent=g===0?'إيقاف فوري يمنع كل رحلة بلا تأمين ويعطل دخل أكبر عدد اليوم والتجديد من الجوال يعيدهم خلال ساعات':g<=7?'مهلة قصيرة تخفف أثر الدخل وتبقي الخطر محدودا وهي التوازن الذي يقترحه السجل':'مهلة طويلة تحمي الدخل اليوم لكنها تترك آلاف الرحلات اليومية بلا تغطية'}
/* presenter tour */
const TOUR=[['s-hero','القطاع في شاشة واحدة','هذه ليست تقارير شهرية بل سجل حي يتحدث كل لحظة وتقرأه كل جهة بعدستها',()=>setLens('all')],
 ['s-lens','ثلاث عدسات على السجل نفسه','المركبة للنقل والعمل للموارد البشرية والمال للنزاهة ولا يدخل أحد البيانات مرتين',()=>setLens('road')],
 ['s-map','المناطق تتلون بحسب العدسة','بدل العدسة فتتغير الخريطة واضغط أي منطقة لترى أول ما يعالج فيها',()=>setLens('money')],
 ['s-dec','السجل يقترح والمسؤول يعتمد','كل توصية مبنية على عدد حقيقي من السجل ومعها الدليل والأثر المتوقع',()=>{setLens('all');setTimeout(()=>openDec(0),700)}],
 ['s-ask','اسأل بكلماتك','أي سؤال عن القطاع تجيب عنه المنصة برقم ومقارنة في ثانية',()=>{close();ask(1)}],
 ['s-day','مندوب واحد وثلاث عدسات','انتهى تأمينه صباحا فتوقفت بطاقته آليا وجدد من جواله فعاد للعمل دون أن يراجع أحدا',()=>day(1)],
 ['s-sim','جرب القرار قبل أن تصدره','حرك المهلة وشاهد أثرها على السلامة وعلى دخل المناديب من بيانات اليوم',()=>{$('#gr').value=7;sim()}]];
let ti=-1;function tour(i){$$('.spot').forEach(e=>e.classList.remove('spot'));ti=i;const t=$('#tr');if(i<0||i>=TOUR.length){t.classList.remove('on');document.body.classList.remove('touring');close();ti=-1;return}
 const [id,h,p,fn]=TOUR[i];fn();const el=$('#'+id);el.classList.add('spot');el.scrollIntoView({block:innerWidth<900?'start':'center'});
 t.innerHTML=`<small class="num">${i+1} / ${TOUR.length}</small><b>${h}</b><p>${p}</p><div class="r"><button class="n" id="tn">${i===TOUR.length-1?'إنهاء الجولة':'التالي'}</button>${i?'<button id="tp">السابق</button>':''}<button class="q" id="tq">إغلاق</button></div>`;t.classList.add('on');document.body.classList.add('touring');
 $('#tn').onclick=()=>tour(i+1);const p0=$('#tp');if(p0)p0.onclick=()=>tour(i-1);$('#tq').onclick=()=>tour(-1)}
function init(){render();setLens('all');for(let i=0;i<7;i++)addEv();day(0);sim();ask(0);
 const tick=()=>{st.ord+=Math.round(8+Math.random()*14);$('#ord').textContent=F(st.ord);$('#act').textContent=F(W.NAT.couriers*.31+Math.sin(Date.now()/9000)*420);$('#clk').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'})+' الرياض'};tick();setInterval(tick,1000);setInterval(addEv,2600);
 $('.seg').onclick=e=>{const b=e.target.closest('button');if(b)setLens(b.dataset.l)};$('#s-lens').onclick=e=>{const b=e.target.closest('.lc');if(b)setLens(st.lens===b.dataset.l?'all':b.dataset.l)};
 $('#dl').onclick=e=>{const b=e.target.closest('.dc');if(b)openDec(+b.dataset.i)};
 const rg=e=>{const g=e.target.closest('.rg');if(g&&g.dataset.r)openReg(g.dataset.r)};$('#map').onclick=rg;$('#map').onkeydown=e=>{if(e.key==='Enter')rg(e)};
 $('#ac').onclick=e=>{const b=e.target.closest('button');if(b)ask(+b.dataset.i)};$('#af').onsubmit=e=>{e.preventDefault();const v=$('#aq').value;const i=QA.findIndex(x=>x.k.some(k=>v.includes(k)));ask(i)};
 $('#dc').onclick=e=>{const b=e.target.closest('button');if(b)day(+b.dataset.i)};$('#gr').oninput=sim;$('#sc').onclick=close;$('#tb').onclick=()=>tour(0);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();if(ti>=0)tour(-1)}if(ti>=0&&e.key==='ArrowLeft')tour(ti+1);if(ti>=0&&e.key==='ArrowRight'&&ti>0)tour(ti-1)});
 if(location.hash==='#tour')tour(0)}
document.addEventListener('DOMContentLoaded',init);
})();
