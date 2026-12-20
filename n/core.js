/* وسم v6 core: data, charts, dashboards and shared pages. Themes (a, b) supply chrome and home. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const I=k=>WI.svg(k);
const fmt=n=>Math.round(n).toLocaleString('en-US');
const num=(v,k)=>k&&k.count?fmt(v):(k&&k.dec?v.toFixed(1):(Math.round(v*10)/10).toString());
const h=s=>{let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return((x>>>0)%10000)/10000};
const MARK=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 38V23a12 12 0 0 1 24 0v15M24 18v4M24 27v4M24 36v2" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const DIS='وسم نموذج مقترح من كُن وشريكها للعرض على الجهات المعنية وليس منصة حكومية رسمية وكل الأرقام توضيحية';
const REG=[['all','كل المناطق',1],['riyadh','الرياض',.27],['makkah','مكة المكرمة',.25],['east','الشرقية',.15],['madinah','المدينة المنورة',.07],['asir','عسير',.06],['qassim','القصيم',.045],['jazan','جازان',.04],['tabuk','تبوك',.03],['hail','حائل',.025],['najran','نجران',.02],['jouf','الجوف',.015],['baha','الباحة',.013],['north','الحدود الشمالية',.012]];
const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const L={
 road:{n:'النقل',t:'لوحة النقل',ic:'road',q:'هل كل مركبة توصيل صالحة للطريق الآن',who:'لاختصاص الجهات المنظمة للنقل',
  kpi:[{k:'ins',n:'مركبات بتأمين ساري',v:95.1,u:'%',target:99,from:88.4,good:1,why:'يقرأ من مصدر التأمين كل ليلة'},
   {k:'insp',n:'مركبات بفحص دوري ساري',v:90.9,u:'%',target:97,from:84.2,good:1,why:'يقرأ من مصدر الفحص الدوري'},
   {k:'acc',n:'حوادث لكل مليون طلب',v:2.5,u:'',target:1.9,from:3.8,good:-1,dec:1,why:'بلاغات الحوادث مقسومة على الطلبات المنفذة'},
   {k:'fix',n:'مركبات تنتظر تصحيحا',v:12518,u:'',count:1,from:21400,target:4000,good:-1,why:'تأمين أو فحص منته ولم يجدد بعد'}],
  sum:(v)=>`من كل 100 مركبة تعمل اليوم ${Math.round(v.ins)} مؤمنة و${Math.round(v.insp)} بفحص ساري ويبقى ${fmt(v.fix)} مركبة تحتاج تصحيحا`,
  act:[{t:'نبه أصحاب 22,801 مركبة ينتهي فحصها خلال 14 يوما',w:'التنبيه المبكر يمنع توقف المندوب عن العمل',b:'أرسل التنبيه',n:22801,to:'insp',d:.9},
   {t:'علق استقبال الطلبات للمركبات بلا تأمين ساري',w:'يعود المندوب للعمل تلقائيا فور تجديد الوثيقة',b:'اعتمد التعليق',n:12518,to:'ins',d:1.6},
   {t:'ابدأ حملة فحص للدراجات في مكة المكرمة',w:'حوادث الدراجات فيها ضعف المعدل الوطني',b:'اعتمد الحملة',n:4310,to:'acc',d:-.2}],
  ent:{h:['التطبيق','مركبات نشطة','تأمين ساري','فحص ساري'],r:[['تطبيق بريد الحي',31200,91.2,84.0],['تطبيق مسرى',27900,93.8,88.1],['تطبيق ميل',44100,95.4,90.6],['تطبيق سفرة',38600,96.9,93.2],['تطبيق لمحة',19800,98.1,95.7]],th:[94,90]}},
 work:{n:'العمل',t:'لوحة العمل والتوطين',ic:'work',q:'من يعمل فعلا على الطريق وهل هو محمي',who:'لاختصاص الجهات المنظمة لسوق العمل',
  kpi:[{k:'sa',n:'سعوديون من المناديب النشطين',v:38.2,u:'%',target:45,from:31.0,good:1,why:'مناديب نفذوا طلبا واحدا على الأقل هذا الشهر'},
   {k:'lic',n:'غير سعوديين يعملون عبر منشأة مرخصة',v:91.6,u:'%',target:100,from:72.0,good:1,why:'مطابقة العقد مع سجل المنشآت المرخصة'},
   {k:'id',n:'حسابات يعمل عليها صاحبها',v:97.2,u:'%',target:99.5,from:93.1,good:1,why:'نتيجة تحقق الوجه التي تجريها التطبيقات'},
   {k:'hrs',n:'مناديب تجاوزوا 12 ساعة قيادة',v:9836,u:'',count:1,from:15200,target:3000,good:-1,why:'مجموع ساعات المندوب في كل التطبيقات'}],
  sum:(v)=>`${Math.round(v.sa)} من كل 100 مندوب نشط سعوديون و${Math.round(v.lic)} من كل 100 غير سعودي يعملون عبر منشأة مرخصة و${fmt(v.hrs)} مندوب تجاوزوا ساعات القيادة الآمنة`,
  act:[{t:'راجع 3,140 حسابا يشتبه أن غير صاحبها يعمل عليها',w:'الإشارة جهازان مختلفان أو فشل متكرر في تحقق الوجه',b:'افتح المراجعة',n:3140,to:'id',d:.8},
   {t:'أمهل 18,020 مندوبا غير سعودي للانتقال إلى منشأة مرخصة',w:'مهلة 30 يوما مع إشعار للمندوب والتطبيق قبل أي إيقاف',b:'اعتمد المهلة',n:18020,to:'lic',d:3.1},
   {t:'وجه دعم التوطين إلى 33,084 سعوديا يعملون بلا تأمينات',w:'نشطون أكثر من 20 يوما في الشهر ولا اشتراك لهم',b:'اعتمد التوجيه',n:33084,to:'sa',d:1.2}],
  ent:{h:['المنشأة','مناديب نشطون','سعوديون','حسابات مطابقة'],r:[['شركة درب للنقل الخفيف',6400,22.0,94.1],['شركة عجلة السريعة',5100,29.5,96.0],['شركة سند للتوصيل',8800,36.4,97.3],['شركة خطوة اللوجستية',4300,41.8,98.6],['شركة مرسال',7200,47.2,99.1]],th:[35,96.5]}},
 money:{n:'المال',t:'لوحة النزاهة المالية',ic:'gold',q:'هل يصل كل أجر إلى صاحبه وأين يختفي النقد',who:'لاختصاص الجهات الرقابية والمالية',
  kpi:[{k:'wage',n:'أجور وصلت لحساب باسم المندوب',v:93.4,u:'%',target:99,from:86.0,good:1,why:'مطابقة اسم صاحب الحساب مع صاحب البطاقة'},
   {k:'cash',n:'نقد ورد خلال 48 ساعة',v:91.3,u:'%',target:98,from:83.0,good:1,why:'مبالغ الدفع عند الاستلام مقابل ما ورد فعلا'},
   {k:'shared',n:'حسابات بنكية تستقبل أجور أكثر من مندوب',v:1912,u:'',count:1,from:3300,target:300,good:-1,why:'أوضح نمط لتأجير الحسابات والتستر'},
   {k:'late',n:'نقد متأخر عن التوريد بملايين الريالات',v:41,u:'',dec:0,count:1,from:96,target:10,good:-1,why:'مجموع ما تجاوز 48 ساعة دون توريد'}],
  sum:(v)=>`${Math.round(v.wage)} من كل 100 ريال أجر تصل لحساب باسم المندوب نفسه ويبقى ${fmt(v.shared)} حسابا بنكيا يستقبل أجور أكثر من مندوب`,
  act:[{t:'افتح ملفات 1,912 حسابا بنكيا يستقبل أجور أكثر من مندوب',w:'كل ملف مدعوم بدليلين من مصدرين مختلفين',b:'افتح الملفات',n:1912,to:'wage',d:2.4},
   {t:'طالب بتوريد 41 مليون ريال نقدا متأخرا',w:'إشعار آلي للتطبيق والمنشأة مع مهلة 72 ساعة',b:'أرسل المطالبة',n:41,to:'cash',d:2.2},
   {t:'دقق تطبيقين نسبة الدفع النقدي فيهما ضعف المتوسط',w:'النقد المرتفع مع توريد متأخر يستحق مراجعة',b:'ابدأ التدقيق',n:2,to:'cash',d:.9}],
  ent:{h:['التطبيق','قيمة الطلبات','أجور موثقة','نقد مورد'],r:[['تطبيق بريد الحي','289 مليون',84.2,79.5],['تطبيق مسرى','184 مليون',89.6,86.0],['تطبيق ميل','631 مليون',93.1,91.8],['تطبيق سفرة','552 مليون',95.8,94.4],['تطبيق لمحة','132 مليون',98.0,97.1]],th:[92,90]}}
};
const S={reg:'all',per:'y',sel:{road:'ins',work:'sa',money:'wage'},done:{}};
/* value of a KPI for the current region, including approved actions */
function val(lk,k,reg){reg=reg||S.reg;const d=L[lk].kpi.find(x=>x.k===k.k);let v=d.v;const r=REG.find(x=>x[0]===reg);
 if(reg!=='all'){const f=h(reg+d.k)-.5;if(d.count)v=d.v*r[2]*(1+f*.5);else if(d.u==='%')v=Math.min(99.6,Math.max(8,d.v+f*9));else v=Math.max(.6,d.v*(1+f*.5))}
 L[lk].act.forEach((a,i)=>{if(S.done[lk+i]&&a.to===d.k){v=d.u==='%'?Math.min(99.8,v+a.d):v+a.d}});
 L[lk].act.forEach((a,i)=>{if(S.done[lk+i]&&d.count&&((lk==='road'&&d.k==='fix'&&i===1)||(lk==='money'&&d.k==='shared'&&i===0)||(lk==='money'&&d.k==='late'&&i===1)))v=v*.45});
 return v}
function series(lk,d,reg){const end=val(lk,d,reg),n=S.per==='y'?12:13;const base=reg&&reg!=='all'||S.reg!=='all'?d.from*(end/ (d.v||1)):d.from;const st=S.per==='y'?base:end-(end-base)*.2;
 return Array.from({length:n},(_,i)=>{const t=i/(n-1),e=1-Math.pow(1-t,1.6);const nz=(h(lk+d.k+i+S.per)-.5)*Math.abs(end-st)*.14*(i===n-1?0:1);return st+(end-st)*e+nz})}
const prog=(d,v)=>{const a=d.from,b=d.target;return Math.max(0,Math.min(1,(v-a)/(b-a)))};
const score=lk=>Math.round(L[lk].kpi.reduce((s,d)=>s+prog(d,val(lk,d)),0)/L[lk].kpi.length*100);
/* ---------- charts ---------- */
function line(arr,target,d){const lo=Math.min(...arr,target),hi=Math.max(...arr,target),pad=(hi-lo)*.18||1,a=lo-pad,b=hi+pad;const X=i=>i/(arr.length-1)*100,Y=v=>100-(v-a)/(b-a)*100;
 const pts=arr.map((v,i)=>`${X(i).toFixed(2)},${Y(v).toFixed(2)}`).join(' ');
 const lab=S.per==='y'?MON.map((m,i)=>i%2?`<i></i>`:`<i>${m}</i>`).join(''):Array.from({length:13},(_,i)=>i%3?`<i></i>`:`<i>الأسبوع ${i+1}</i>`).join('');
 return `<div class="lch"><div class="lch-p"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon class="ar" points="0,100 ${pts} 100,100"/><line class="tg" x1="0" x2="100" y1="${Y(target)}" y2="${Y(target)}" vector-effect="non-scaling-stroke"/><polyline class="ln" points="${pts}" vector-effect="non-scaling-stroke"/></svg>
 <span class="lch-t" style="top:${Y(target)}%">المستهدف <b class="num">${num(target,d)}${d.u}</b></span><span class="lch-d" style="top:${Y(arr[arr.length-1])}%"></span><span class="lch-v" style="top:${Y(arr[arr.length-1])}%"><b class="num">${num(arr[arr.length-1],d)}${d.u}</b></span><span class="lch-s" style="top:${Y(arr[0])}%"><b class="num">${num(arr[0],d)}${d.u}</b></span></div><div class="lch-x">${lab}</div></div>`}
function spark(arr){const lo=Math.min(...arr),hi=Math.max(...arr),r=hi-lo||1;return `<svg class="sp" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${arr.map((v,i)=>`${(i/(arr.length-1)*100).toFixed(1)},${(27-(v-lo)/r*24).toFixed(1)}`).join(' ')}" vector-effect="non-scaling-stroke"/></svg>`}
function ring(v,size){const r=42,c=2*Math.PI*r;return `<svg class="rg" viewBox="0 0 100 100" width="${size||88}" height="${size||88}" aria-hidden="true"><circle cx="50" cy="50" r="${r}" class="rg-t"/><circle cx="50" cy="50" r="${r}" class="rg-v" stroke-dasharray="${(c*v/100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle">${v}</text></svg>`}
/* ---------- dashboards ---------- */
function controls(){return `<div class="ctl"><label class="sel"><span>المنطقة</span><select id="fReg" aria-label="المنطقة">${REG.map(r=>`<option value="${r[0]}"${S.reg===r[0]?' selected':''}>${r[1]}</option>`).join('')}</select></label>
 <div class="seg" role="group" aria-label="الفترة"><button data-per="y" class="${S.per==='y'?'on':''}">12 شهرا</button><button data-per="q" class="${S.per==='q'?'on':''}">90 يوما</button></div></div>`}
function dash(lk){if(lk==='overview')return overview();const D=L[lk];if(!D)return overview();const v={};D.kpi.forEach(d=>v[d.k]=val(lk,d));const sel=D.kpi.find(d=>d.k===S.sel[lk]),sr=series(lk,sel);
 const regs=REG.slice(1).map(r=>({id:r[0],n:r[1],v:val(lk,sel,r[0])})).sort((a,b)=>sel.good>0?a.v-b.v:b.v-a.v);const mx=Math.max(...regs.map(r=>r.v)),mn0=Math.min(...regs.map(r=>r.v)),mn=sel.u==='%'?mn0-(mx-mn0)*.6:0;
 const open=D.act.filter((a,i)=>!S.done[lk+i]).length;
 return `<div class="dsh l-${lk}"><header class="dh"><div><p class="dh-w">${D.who}</p><h1>${D.q}</h1></div>${controls()}</header>
 <p class="say">${I('spark')}<span>${D.sum(v)}</span></p>
 <section class="kp">${D.kpi.map(d=>{const x=v[d.k],s=series(lk,d),ch=x-s[0],up=ch>=0,ok=(up?1:-1)===d.good;return `<button class="kc${d.k===sel.k?' on':''}" data-k="${d.k}" aria-pressed="${d.k===sel.k}"><small>${d.n}</small><b class="num">${num(x,d)}<i>${d.u}</i></b>
  <span class="dl ${ok?'ok':'bad'}">${up?'▲':'▼'} <span class="num">${num(Math.abs(ch),d)}</span> ${S.per==='y'?'منذ يناير':'في 90 يوما'}</span>${spark(s)}
  <span class="pg"><i style="width:${Math.round(prog(d,x)*100)}%"></i></span><em>المستهدف <span class="num">${num(d.target,d)}${d.u}</span></em></button>`}).join('')}</section>
 <section class="g2"><div class="pn"><div class="pn-h"><div><h2>${sel.n}</h2><p>${sel.why}</p></div><span class="tag">بيانات توضيحية</span></div>${line(sr,sel.target,sel)}</div>
 <div class="pn"><div class="pn-h"><div><h2>يحتاج قرارك</h2><p>${open?`${open} توصيات يبنيها السجل من بياناته`:'اعتمدت كل التوصيات وانعكس أثرها على المؤشرات'}</p></div></div><div class="acts">${D.act.map((a,i)=>`<div class="ac${S.done[lk+i]?' done':''}"><b>${a.t}</b><p>${a.w}</p>${S.done[lk+i]?`<span class="okm">${I('check')} تم الاعتماد وسجل في سجل القرارات</span>`:`<button class="btn sm" data-act="${i}">${a.b}</button>`}</div>`).join('')}</div></div></section>
 <section class="g2"><div class="pn"><div class="pn-h"><div><h2>المناطق من الأضعف إلى الأقوى</h2><p>${sel.n}</p></div></div><div class="hb">${regs.map((r,i)=>`<button class="hbr${i<3?' weak':''}${S.reg===r.id?' on':''}" data-reg="${r.id}"><span>${r.n}</span><span class="hbt"><i style="width:${Math.max(6,(r.v-mn)/(mx-mn||1)*100)}%"></i></span><b class="num">${num(r.v,sel)}${sel.u}</b></button>`).join('')}</div></div>
 <div class="pn"><div class="pn-h"><div><h2>أين يتركز الخلل</h2><p>الأقل التزاما أولا</p></div></div><div class="tb"><table><thead><tr>${D.ent.h.map(x=>`<th>${x}</th>`).join('')}<th>الحالة</th></tr></thead><tbody>${D.ent.r.map(r=>{const bad=(r[2]<D.ent.th[0])+(r[3]<D.ent.th[1]);return `<tr><td>${r[0]}</td><td class="num">${typeof r[1]==='number'?fmt(r[1]):r[1]}</td><td class="num">${r[2]}%</td><td class="num">${r[3]}%</td><td><span class="st s${bad}">${['ملتزم','متابعة','تدقيق'][bad]}</span></td></tr>`}).join('')}</tbody></table></div>
 <p class="fn">${I('scale')} كل جهة ترى ما يخص اختصاصها فقط وكل اطلاع يسجل في سجل التدقيق</p></div></section></div>`}
function overview(){const ks=['road','work','money'];
 return `<div class="dsh l-all"><header class="dh"><div><p class="dh-w">المشهد العام للقطاع</p><h1>أين يقف قطاع التوصيل اليوم من مستهدفاته</h1></div>${controls()}</header>
 <section class="ov">${ks.map(k=>{const D=L[k],sc=score(k),top=D.kpi[0],x=val(k,top);return `<a class="oc l-${k}" href="#/d/${k}">${ring(sc,92)}<div><small>${D.t}</small><b>${D.q}</b><p><span class="num">${num(x,top)}${top.u}</span> ${top.n}</p><span class="go">افتح اللوحة ${I('arrow')}</span></div></a>`}).join('')}</section>
 <p class="fn2">الرقم داخل الحلقة هو ما قطعه القطاع من الطريق نحو مستهدف السنة الأولى من 100</p>
 <section class="g2"><div class="pn"><div class="pn-h"><div><h2>أهم ثلاثة قرارات اليوم</h2><p>قرار واحد من كل لوحة مرتبة بحجم الأثر</p></div></div><div class="acts">${ks.map(k=>{const a=L[k].act[0];return `<div class="ac l-${k}${S.done[k+0]?' done':''}"><small>${L[k].n}</small><b>${a.t}</b><p>${a.w}</p>${S.done[k+0]?`<span class="okm">${I('check')} تم الاعتماد</span>`:`<button class="btn sm" data-oact="${k}">${a.b}</button>`}</div>`}).join('')}</div></div>
 <div class="pn"><div class="pn-h"><div><h2>المناطق عبر العدسات الثلاث</h2><p>اللون الأغمق يعني أقرب إلى المستهدف</p></div></div><div class="ht"><div class="ht-h"><span></span>${ks.map(k=>`<span>${L[k].n}</span>`).join('')}</div>${REG.slice(1).map(r=>`<div class="ht-r"><span>${r[1]}</span>${ks.map(k=>{const d=L[k].kpi[0],x=val(k,d,r[0]),p=prog(d,x);return `<i class="l-${k}${p>.62?' dk':''}" style="--p:${(.12+p*.88).toFixed(2)}" title="${d.n}"><b class="num">${num(x,d)}</b></i>`}).join('')}</div>`).join('')}</div></div></section></div>`}
function bindDash(lk,rer){const root=$('.dsh');if(!root)return;
 const r=$('#fReg');r&&(r.onchange=()=>{S.reg=r.value;rer()});
 $$('[data-per]').forEach(b=>b.onclick=()=>{S.per=b.dataset.per;rer()});
 $$('.kc').forEach(b=>b.onclick=()=>{S.sel[lk]=b.dataset.k;rer()});
 $$('.hbr').forEach(b=>b.onclick=()=>{S.reg=S.reg===b.dataset.reg?'all':b.dataset.reg;rer()});
 $$('[data-act]').forEach(b=>b.onclick=()=>{S.done[lk+b.dataset.act]=1;rer();toast('اعتمد القرار وانعكس أثره المتوقع على المؤشر')});
 $$('[data-oact]').forEach(b=>b.onclick=()=>{S.done[b.dataset.oact+0]=1;rer();toast('اعتمد القرار وسجل في سجل القرارات')})}
function toast(t){let e=$('.toast');if(!e){e=document.createElement('div');e.className='toast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}
/* ---------- licence card ---------- */
function qr(t){try{const x=qrcode(0,'M');x.addData(t);x.make();return x.createSvgTag({cellSize:3,margin:0,scalable:true})}catch(e){return ''}}
const CST={ok:{p:'سارية',c:'ok'},warn:{p:'سارية مع تنبيه',c:'warn'},hold:{p:'موقوفة مؤقتا',c:'bad'}};
function licence(st){const s=CST[st||'ok'];return `<div class="lic"><div class="lic-t"><span class="lic-m">${MARK}</span><div><b>بطاقة وسم</b><small>مندوب توصيل</small></div><em class="${s.c}">${s.p}</em></div>
 <div class="lic-b"><div class="lic-av">ح ع</div><div class="lic-i"><b>حسن العتيبي</b><span>عمل حر</span><dl><div><dt>رقم البطاقة</dt><dd class="num">WSM-6210-4570</dd></div><div><dt>المركبة</dt><dd>سيارة ح ب ر <span class="num">4821</span></dd></div></dl></div><div class="lic-q">${qr('https://kon-wasm.vercel.app/#/verify')}</div></div></div>`}
const SC={
 ok:{n:'يوم عادي',st:'ok',h:'لا شيء مطلوب منك اليوم',p:'بياناتك كلها سليمة وبطاقتك تعمل في كل التطبيقات المرتبطة',rows:[['الهوية','مطابقة','ok','آخر تحقق أجراه تطبيقك عند تسجيل الدخول'],['تأمين المركبة','ساري حتى مارس 2027','ok','يقرأ من مصدر التأمين كل ليلة'],['الفحص الدوري','ساري حتى أغسطس 2027','ok','يقرأ من مصدر الفحص'],['الحساب البنكي','باسمك','ok','أجرك يصل إليك مباشرة']]},
 warn:{n:'تأمين يقترب من نهايته',st:'warn',h:'جدد تأمين مركبتك خلال 9 أيام',p:'بطاقتك ما زالت تعمل وصلك التنبيه مبكرا حتى لا تتوقف يوما واحدا',cta:'جدد التأمين الآن',rows:[['الهوية','مطابقة','ok','آخر تحقق أجراه تطبيقك عند تسجيل الدخول'],['تأمين المركبة','ينتهي بعد 9 أيام','warn','وصل التنبيه الأول قبل 14 يوما'],['الفحص الدوري','ساري حتى أغسطس 2027','ok','يقرأ من مصدر الفحص'],['الحساب البنكي','باسمك','ok','أجرك يصل إليك مباشرة']]},
 hold:{n:'اشتباه في استخدام الحساب',st:'hold',h:'أكد أنك صاحب الحساب لتعود للعمل',p:'ظهر حسابك على جهازين في مدينتين خلال ساعة واحدة فأوقفنا البطاقة مؤقتا لحمايتك',cta:'أكد هويتك الآن',rows:[['الهوية','تحتاج تأكيدا','bad','هذه الحالة الوحيدة التي يطلب فيها تحقق إضافي'],['تأمين المركبة','ساري حتى مارس 2027','ok','يقرأ من مصدر التأمين كل ليلة'],['الفحص الدوري','ساري حتى أغسطس 2027','ok','يقرأ من مصدر الفحص'],['الحساب البنكي','باسمك','ok','أجرك يصل إليك مباشرة']]}};
let scn='ok';
function card(){const s=SC[scn];return `<div class="pg cardp"><div class="wrap"><header class="pgh"><h1>ما يراه المندوب</h1><p>سجل مرة واحدة ثم دع السجل يعمل عنك  جرب الحالات الثلاث لترى متى يطلب منك شيء ومتى لا</p></header>
 <div class="seg big" role="group" aria-label="الحالة">${Object.keys(SC).map(k=>`<button data-scn="${k}" class="${k===scn?'on':''}">${SC[k].n}</button>`).join('')}</div>
 <div class="cp"><div class="cp-c">${licence(s.st)}<div class="cp-m ${CST[s.st].c}"><b>${s.h}</b><p>${s.p}</p>${s.cta?`<button class="btn" data-fix>${s.cta}</button>`:''}</div></div>
 <div class="cp-l"><h2>يتحقق السجل منها دون أن تفعل شيئا</h2>${s.rows.map(r=>`<div class="cr"><i class="dot ${r[2]}"></i><div><b>${r[0]}</b><small>${r[3]}</small></div><span class="${r[2]}">${r[1]}</span></div>`).join('')}
 <p class="fn">${I('check')} التسجيل الأول يأخذ نحو عشر دقائق وبعدها لا يطلب منك شيء ما دامت بياناتك سليمة</p></div></div></div></div>`}
function bindCard(rer){$$('[data-scn]').forEach(b=>b.onclick=()=>{scn=b.dataset.scn;rer()});const f=$('[data-fix]');f&&(f.onclick=()=>{scn='ok';rer();toast('تم التصحيح وعادت البطاقة سارية تلقائيا')})}
/* ---------- verify ---------- */
let vq='';try{vq=sessionStorage.getItem('vq')||'';sessionStorage.removeItem('vq')}catch(e){}
function verify(){try{const q=sessionStorage.getItem('vq');if(q){vq=q;sessionStorage.removeItem('vq')}}catch(e){}const ok=/^WSM-?6210-?4570$/i.test(vq.trim()),bad=/^WSM-?5359-?2433$/i.test(vq.trim());
 return `<div class="pg verp"><div class="wrap nar"><header class="pgh"><h1>تحقق من مندوب قبل أن تفتح الباب</h1><p>اكتب رقم البطاقة أو امسح رمزها  ترى حالة المندوب الآن دون أي من بياناته الخاصة</p></header>
 <form class="vf" id="vf"><input id="vi" dir="ltr" inputmode="text" autocomplete="off" placeholder="WSM-0000-0000" value="${vq}" aria-label="رقم البطاقة"><button class="btn">تحقق</button></form>
 <p class="hint">للتجربة <button class="lk" data-v="WSM-6210-4570">WSM-6210-4570</button> بطاقة سارية و <button class="lk" data-v="WSM-5359-2433">WSM-5359-2433</button> بطاقة موقوفة</p>
 ${vq?(ok?`<div class="vr ok">${I('check')}<div><b>البطاقة سارية</b><p>حسن ع  مندوب مسجل  مركبته مؤمنة ومفحوصة  آخر تحديث للسجل قبل دقيقتين</p></div></div>`:bad?`<div class="vr bad">${I('warn')}<div><b>البطاقة موقوفة مؤقتا</b><p>لا تسلم ولا تستلم من حامل هذه البطاقة حتى تعود سارية  يمكنك إبلاغ التطبيق</p></div></div>`:`<div class="vr no">${I('search')}<div><b>لم نجد بطاقة بهذا الرقم</b><p>تأكد من الرقم المكتوب على البطاقة وأعد المحاولة</p></div></div>`):''}</div></div>`}
function bindVerify(rer){const f=$('#vf');f&&(f.onsubmit=e=>{e.preventDefault();vq=$('#vi').value;rer()});$$('[data-v]').forEach(b=>b.onclick=()=>{vq=b.dataset.v;rer()})}
/* ---------- framework page ---------- */
const STEPS=[['ربط','يتصل كل تطبيق ومنشأة بالسجل مرة واحدة عبر واجهة موحدة ويقرأ السجل التأمين والفحص والهوية والعقود من مصادرها','code'],['مطابقة','كل ليلة يطابق السجل المندوب بمركبته وعقده وحسابه البنكي  لا أحد يرفع ملفا ولا يملأ نموذجا','renew'],['تنبيه وتصحيح','حين يقترب خلل يصل تنبيه مبكر للمندوب والمنشأة ومهلة واضحة  الإيقاف آخر خطوة لا أولها','flag'],['قياس','كل جهة ترى مؤشرات اختصاصها ومدى الالتزام بقراراتها وأثر كل قرار بعد اعتماده','scale']];
const RULES=[['تحقق الوجه لهوية السائق','السجل يقرأ نتيجة التحقق من التطبيقات ويظهر نسبة الحسابات التي يعمل عليها صاحبها','id'],['عمل غير السعوديين عبر منشآت النقل الخفيف','مؤشر يومي لنسبة الملتزمين ومهلة انتقال تدار من اللوحة','lic'],['ضوابط الدراجات النارية','حوادث الدراجات لكل مليون طلب حسب المنطقة والتطبيق','acc'],['الزي الموحد','إقرار المنشأة يسجل مع البطاقة ويراجع في الزيارات الميدانية','uni']];
const PARTY=[['الجهة الحكومية','قرارها يطبق ويقاس','ترى الالتزام بأرقام يومية من مصدر واحد بدل حملات ميدانية متفرقة','grid'],['التطبيق والمنشأة','ربط واحد بدل عدة متطلبات','تتحقق من المندوب بطلب واحد وتعرف وضعها قبل أي مخالفة','co'],['المندوب','يسجل مرة ويعمل في كل التطبيقات','يعرف بالخلل قبل وقوعه وأجره يصل إلى حسابه هو','card'],['العميل','يعرف من يقف على بابه','يتحقق من أي مندوب في ثوان دون أن يرى بياناته الخاصة','check']];
const PHASE=[['تجربة','90 يوما','منطقة واحدة وتطبيقان وثلاث منشآت وثلاثة آلاف مندوب  تقاس النتائج قبل أي التزام'],['توسع','السنة الأولى','المناطق ذات الأولوية وكل التطبيقات الكبرى مع ضبط المؤشرات والمهل'],['تغطية وطنية','السنة الثانية','كل المناطق والمنشآت وربط كامل مع الجهات الثلاث']];
function how(){return `<div class="pg howp"><div class="wrap"><header class="pgh"><h1>كيف يعمل وسم</h1><p>سجل واحد يحدث نفسه من المصادر ويتدخل عند الاستثناء فقط  لا تحقق يومي ولا ورق ولا نظام جديد يبنى من الصفر</p></header>
 <section class="stp">${STEPS.map((s,i)=>`<div class="st1"><span class="n num">${i+1}</span><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('')}</section>
 <section class="blk"><h2>ماذا يطلب من كل طرف</h2><div class="ask3"><div><b>المندوب</b><span class="big">عشر دقائق</span><p>مرة واحدة عند التسجيل ثم لا شيء ما دامت بياناته سليمة</p></div><div><b>التطبيق والمنشأة</b><span class="big">ربط واحد</span><p>واجهة موحدة تغني عن متطلبات متفرقة لكل جهة</p></div><div><b>الجهة الحكومية</b><span class="big">لا نظام جديد</span><p>يبنى على بطاقة التشغيل الحالية والربط القائم ويضيف لوحة لكل جهة</p></div></div></section>
 <section class="blk"><h2>قرارات تنظيمية صدرت ووسم يجعلها قابلة للقياس</h2><p class="sub">صدرت عن الهيئة العامة للنقل في يناير 2024 لتنظيم نشاط توصيل الطلبات  هكذا يقيس وسم الالتزام بكل منها</p><div class="rl">${RULES.map(r=>`<div class="rl1"><b>${r[0]}</b><p>${r[1]}</p></div>`).join('')}</div></section>
 <section class="blk"><h2>الخصوصية والحوكمة</h2><div class="rl"><div class="rl1"><b>كل جهة ترى اختصاصها فقط</b><p>النقل يرى المركبة  العمل يرى العقد  الجهات المالية ترى مسار الأجر</p></div><div class="rl1"><b>أقل قدر من البيانات</b><p>السجل يحفظ نتيجة المطابقة لا الوثيقة نفسها</p></div><div class="rl1"><b>كل اطلاع مسجل</b><p>سجل تدقيق لا يمحى لكل من فتح ملفا ومتى ولماذا</p></div><div class="rl1"><b>حق الاعتراض</b><p>أي إيقاف يسبقه إشعار ومهلة وللمندوب أن يعترض من تطبيقه</p></div></div></section>
 <section class="blk"><h2>يبدأ صغيرا ويتسع بعد أن يثبت</h2><p class="sub">مراحل مقترحة تعرض للنقاش</p><div class="ph">${PHASE.map((p,i)=>`<div class="ph1"><small>${p[1]}</small><b>${p[0]}</b><p>${p[2]}</p></div>`).join('')}</div></section>
 <section class="cta"><h2>شاهد السجل وهو يعمل</h2><div><a class="btn" href="#/d/overview">افتح لوحات الجهات</a><a class="btn gh" href="#/card">جرب تجربة المندوب</a></div></section></div></div>`}
/* ---------- router ---------- */
let T;
function route(){const p=location.hash.replace(/^#\/?/,'').split('?')[0];const app=$('#app');let html,after=()=>{};
 const rer=()=>{const y=scrollY;route.keep=1;route();scrollTo(0,y)};
 if(p.startsWith('d/')||p==='d'){const k=p.split('/')[1]||'overview';html=T.dchrome(k,dash(k));after=()=>bindDash(k,rer)}
 else if(p==='how'){html=T.chrome(how(),p)}
 else if(p==='card'){html=T.chrome(card(),p);after=()=>bindCard(rer)}
 else if(p==='verify'){html=T.chrome(verify(),p);after=()=>bindVerify(rer)}
 else if(T.pages&&T.pages[p]){html=T.chrome(T.pages[p](),p)}
 else{html=T.chrome(T.home(),'');after=()=>T.afterHome&&T.afterHome()}
 app.innerHTML=html;after();T.bind&&T.bind();if(!route.keep)scrollTo(0,0);route.keep=0;
 const m=$('main');m&&m.setAttribute('tabindex','-1')}
window.WSM={L,REG,S,I,MARK,DIS,STEPS,RULES,PARTY,PHASE,val,score,num,fmt,ring,licence,toast,$,$$,mount(t){T=t;addEventListener('hashchange',route);route()}};
})();
