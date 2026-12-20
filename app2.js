/* تبويبات: الأكثر احتياج + صناع القرار + محلل SWOT */
(function(){
const {DM,PAIN,LISTED}=window.DM;const K=window.KSWOT;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base=location.href.split('#')[0].split('?')[0].replace(/index\.html$/,'');
const fm=n=>n>=1e6?(n/1e6).toFixed(n>=1e8?0:1)+' مليون':n>=1e3?Math.round(n/1e3)+' ألف':String(n);
const num=n=>Number(n||0).toLocaleString('en');
const tel=p=>String(p||'').replace(/[^\d+]/g,'');
const PT={unified:'رقم موحد',switchboard:'السنترال',tollfree:'مجاني',mobile:'جوال'};
const PP={marketing:'تسويق',sales:'مبيعات',development:'تطوير',operations:'تشغيل',investment:'استثمار',ceo:'رئيس تنفيذي'};
const GN={re:'تطوير عقاري',hotel:'فنادق وضيافة',inv:'استثمار وأصول'};
const DG={leak:['ناس كثير تشوف وما تشتري','المشكلة في الإقناع أو الاستهداف أو رحلة العميل مو في الظهور. هذا ملف مدير التسويق'],reach:['قليل اللي يشوفه','المشروع مو ظاهر كفاية. يحتاج حملة وقنوات ووسطاء'],ready:['وحدات جاهزة ما انباعت','كل يوم تكلفة صيانة وتمويل بدون دخل. ضغط مباشر على مدير المبيعات'],long:['معروض من سنتين وأكثر','المشروع فقد زخمه ويحتاج إعادة إطلاق بقصة جديدة'],big:['أكثر من 150 مليون عالقة','مبلغ كبير يخلي الإدارة العليا تتحرك بسرعة'],slow:['يبيع بس ببطء','الحملة شغالة لكن تكلفة البيع عالية وتحتاج ضبط']};
const LKEY='kon_dm_notes_v1';let NT=JSON.parse(localStorage.getItem(LKEY)||'{}');
const SKEY='kon_swot_v1';let SV=JSON.parse(localStorage.getItem(SKEY)||'[]');
let F={sec:'re',ans:{},nums:{},co:'',pn:'',pt:'',city:'',st:'',ph:'',em:''};
const S2={g:'re',p:'all',q:'',ph:false,pq:'',pd:'all',pc:'all'};
function cp(t){navigator.clipboard.writeText(t).then(()=>{const el=document.getElementById('toast');el.classList.add('on');setTimeout(()=>el.classList.remove('on'),1200)})}
window.KCP=cp;
const tier=s=>s>=65?['حرج','bad']:s>=50?['عالي','warn']:['متوسط','mut'];
const lin=(q)=>'https://www.linkedin.com/search/results/people/?keywords='+encodeURIComponent(q);
const gm=q=>'https://www.google.com/maps/search/'+encodeURIComponent(q);
const gs=q=>'https://www.google.com/search?q='+encodeURIComponent(q);
function first(n){return String(n||'').split(/\s+/)[0]}
function sw(d){const ttl=d.t||'';return `السلام عليكم، معك خالد عبدالرحمن من كُن أنليميتد. ممكن تحولني على مكتب ${/^[A-Za-z]/.test(d.n)?'الأستاذ ':'الأستاذ '}${d.n}${ttl?' ('+ttl+')':''}؟
لو سألوا عن الموضوع: جهزنا له قراءة مختصرة عن ${d.g=='hotel'?'حجوزات الشركات والفعاليات':d.g=='inv'?'فرص مدروسة تناسب محفظتهم':'مبيعات المشاريع'} وأبي خمس دقايق منه أو أرسلها على إيميله
لو مو موجود: ممكن رقم تحويلته المباشرة أو إيميله؟ وأي وقت أنسب أتصل فيه؟`}
function ivr(d){const t=d.pt;return t=='unified'?'رقم موحد: انتظر بدون ما تضغط شي لين يرد موظف أو اختار خدمة العملاء ثم اطلب التحويل على إدارة '+(d.p=='marketing'?'التسويق':'المبيعات')+'. اذا عرفت التحويلة اكتبها مباشرة أول ما يبدأ الترحيب':t=='switchboard'?'سنترال: اطلب الشخص بالاسم والمنصب. اذا ردت الرسالة الآلية اضغط 0 أو انتظر للبدالة':t=='tollfree'?'الرقم المجاني يروح لخدمة العملاء. اطلب منهم رقم المقر أو تحويلك على إدارة المبيعات':t=='mobile'?'جوال: ارسل واتساب قصير أول ثم اتصل بعد ساعة':''}
function emails(d){if(!d.web||!/^[A-Za-z]/.test(d.ne||d.n))return [];const dom=String(d.web).replace(/^https?:\/\//,'').replace(/^www\./,'').split('/')[0];const nm=(d.ne||d.n).toLowerCase().replace(/[^a-z\s]/g,'').trim().split(/\s+/);if(nm.length<2)return [];const f=nm[0],l=nm[nm.length-1];return [`${f}.${l}@${dom}`,`${f[0]}${l}@${dom}`,`${f}@${dom}`]}
/* ---------- الأكثر احتياج ---------- */
function pitchS(x,d){const p=x.pr[0]||{};return `السلام عليكم${d?' أستاذ '+first(d.n):''}، معك خالد عبدالرحمن من كُن أنليميتد
لاحظنا إن ${p.n?'مشروع '+p.n+(p.d?' في '+p.d:''):'مشاريعكم'} معروض من ${p.age||x.age} شهر و${x.pct}% من الوحدات متاحة رغم ${num(x.views)} مشاهدة على سكني
هذا عادة معناه إن فيه نقطة وحدة في رحلة العميل تضيع البيع. جهزنا قراءة مختصرة فيها الفجوات والفرص وخطة 30 يوم تساعد الفريق يحقق الهدف، بدون أي التزام
تبيها على الواتساب أو الإيميل؟`}
function pitchM(x,d){return `السلام عليكم${d?' أستاذ '+first(d.n):''}، معك خالد عبدالرحمن من كُن أنليميتد
مشاريعكم عليها اهتمام واضح (${num(x.views)} مشاهدة على سكني) لكن البيع ما يمشي بنفس السرعة. غالبا الخلل في الاستهداف أو الرسالة أو صفحة الهبوط أو المتابعة بعد أول سؤال، وهذا يضيع جزء من ميزانية الإعلانات
نسوي تحليل كامل للحملات ورحلة العميل ونطلع لكم وين يتسرب العميل بالضبط. أرسل لك القراءة الأولية؟`}
function painCard(x,i){const [tn,tc]=tier(x.sc);const ppl=x.ppl.map(id=>DM[id]);const role=x.dg.includes('leak')?'مدير التسويق':x.al<=30?'المالك أو المدير العام':'مدير المبيعات';
return `<article class="c ${i<10?'one':''}"><div class="top"><div><div class="nm"><span class="rk">${i+1}</span>${esc(x.n)}</div><div class="ct">${esc(x.city)} · ${x.pr.length} من مشاريعه على سكني</div></div><span class="tag ${tc}">${tn} ${x.sc}</span></div>
<div class="kp"><div><b>${x.av}/${x.al}</b>متاح (${x.pct}%)</div><div><b>${x.age} شهر</b>في السوق</div><div><b>${fm(x.stuck)}</b>عالقة بسعر القائمة</div><div><b>~${fm(x.hold)}</b>تكلفة احتفاظ شهريا (تقدير 7%)</div></div>
<div class="dg">${x.dg.map(k=>`<span title="${esc(DG[k][1])}">${DG[k][0]}</span>`).join('')}</div>
<p class="k">${x.dg.map(k=>DG[k][1]).join('. ')}</p>
${x.lf?`<p class="h">${esc(x.lf.f)} <a href="${esc(x.lf.s)}" target="_blank" rel="noopener">المصدر</a></p>`:''}
<details class="more"><summary>المشاريع والمشاهدات</summary><ul>${x.pr.map(p=>`<li>${esc(p.n)}${p.d?' · '+esc(p.d):''}: ${p.av} من ${p.al} متاح · ${p.age} شهر${p.mn?' · يبدأ '+fm(p.mn):''}</li>`).join('')}<li>${num(x.views)} مشاهدة على سكني و${x.sold} وحدة مباعة</li></ul></details>
<h4>مين تكلم: ${role}</h4>${ppl.length?ppl.map(d=>`<div class="pp"><b>${esc(d.n)}</b> · ${esc(d.t)} ${d.li?`<a href="${esc(d.li)}" target="_blank" rel="noopener">لينكدإن</a>`:''}</div>`).join(''):`<p class="k">ما لقيت اسم منشور. ابحث في لينكدإن عن ${role} في الشركة واكتب الاسم في الملاحظات</p>`}
<div class="act">${x.ph?`<a class="bt pri" href="tel:${tel(x.ph)}">اتصال ${esc(x.ph)}${x.pt?' · '+PT[x.pt]:''}</a>`:`<a class="bt pri" href="${gm(x.n)}" target="_blank" rel="noopener">رقمهم في خرائط قوقل</a>`}
${x.em?`<a class="bt" href="mailto:${esc(x.em)}">${esc(x.em)}</a>`:''}${x.ig?`<a class="bt" href="https://instagram.com/${esc(x.ig)}" target="_blank" rel="noopener">انستقرام</a>`:''}${x.web?`<a class="bt" href="https://${esc(String(x.web).replace(/^https?:\/\//,''))}" target="_blank" rel="noopener">الموقع</a>`:''}
<a class="bt" href="${lin(x.n.replace(/^شركة\s*/,'')+' مبيعات')}" target="_blank" rel="noopener">لينكدإن الشركة</a><a class="bt" href="${gs(x.n+' رقم موحد')}" target="_blank" rel="noopener">ابحث عن الرقم</a></div>
<div class="act"><button class="bt" data-pc="s" data-i="${x.id}">رسالة لمدير المبيعات</button><button class="bt" data-pc="m" data-i="${x.id}">رسالة لمدير التسويق</button><button class="bt pri2" data-sw="${x.id}">حلّل وأرسل تقرير</button></div>
${noteBox('p'+x.id)}</article>`}
function noteBox(k){return `<details class="more"><summary>ملاحظاتي (تحويلة، إيميل، نتيجة الاتصال)</summary><textarea data-nt="${k}" placeholder="مثال: التحويلة 2245 · مدير المبيعات اسمه ... · يرجع له بعد الأحد">${esc(NT[k]||'')}</textarea><p class="ct">تنحفظ في جوالك فقط</p></details>`}
function pain(m){const r=PAIN.filter(x=>(S2.pd=='all'||x.dg.includes(S2.pd))&&(S2.pc=='all'||x.city==S2.pc)&&(!S2.pq||x.n.includes(S2.pq)));
const cities=[...new Set(PAIN.map(x=>x.city))];
m.innerHTML=`<div class="note"><b>الأكثر احتياج لنا الحين</b><br>${PAIN.length} مطور مشاريعهم على سكني معروضة من 6 شهور وأكثر وأغلب وحداتها ما انباعت. المجموع ${num(PAIN.reduce((s,x)=>s+x.av,0))} وحدة و${fm(PAIN.reduce((s,x)=>s+x.stuck,0))} ريال بسعر القائمة. مرتبين من الأكثر ضغطا. هذول يعرفون إن عندهم مشكلة ومدير المبيعات تحت ضغط الهدف</div>
<div class="chips">${[['all','كل التشخيصات']].concat(Object.entries(DG).map(([k,v])=>[k,v[0]])).map(([k,v])=>`<button class="chip ${S2.pd==k?'on':''}" data-pd="${k}">${v} ${k=='all'?'':'('+PAIN.filter(x=>x.dg.includes(k)).length+')'}</button>`).join('')}</div>
<div class="chips">${['all'].concat(cities).map(c=>`<button class="chip ${S2.pc==c?'on':''}" data-pcity="${c}">${c=='all'?'كل المدن':c} ${c=='all'?'':'('+PAIN.filter(x=>x.city==c).length+')'}</button>`).join('')}</div>
<input id="q2" placeholder="ابحث باسم المطور" value="${esc(S2.pq)}"><div class="stats">${r.length} مطور</div>`+r.map(x=>painCard(x,PAIN.indexOf(x))).join('')+
`<div class="note"><b>شركات مدرجة أرباحها نازلة</b><br>أرقام من الأخبار وتحتاج تأكيد من تداول</div>`+LISTED.map(l=>`<article class="c"><div class="nm">${esc(l.n)}</div><p class="h">${esc(l.f)} <a href="${esc(l.s)}" target="_blank" rel="noopener">المصدر</a></p><p class="k">${esc(l.x)}</p>
${l.ppl.length?l.ppl.map(id=>DM[id]).map(d=>`<div class="pp"><b>${esc(d.n)}</b> · ${esc(d.t)} ${d.li?`<a href="${esc(d.li)}" target="_blank" rel="noopener">لينكدإن</a>`:''}</div>`).join(''):''}
<div class="act">${l.ph?`<a class="bt pri" href="tel:${tel(l.ph)}">اتصال ${esc(l.ph)}</a>`:''}${l.em?`<a class="bt" href="mailto:${esc(l.em)}">${esc(l.em)}</a>`:''}<a class="bt" href="${lin(l.n+' مبيعات')}" target="_blank" rel="noopener">لينكدإن</a></div></article>`).join('')}
/* ---------- صناع القرار ---------- */
function dmCard(d){const em=emails(d);const pc={li:'من ملفه في لينكدإن',news:'من خبر تعيين أو موقع رسمي',filing:'من إفصاح أو قاعدة بيانات مالية'}[d.pc]||'';
return `<article class="c"><div class="top"><div><div class="nm">${esc(d.n)}${d.ne&&d.ne!=d.n?` <span class="ct">${esc(d.ne)}</span>`:''}</div><div class="ct">${esc(d.t)}</div></div><span class="tag ${d.p=='marketing'||d.p=='sales'?'slot':'form'}">${PP[d.p]||d.p}</span></div>
<p class="b">${esc(d.co)} · ${esc(d.city)}</p>${d.note?`<p class="k">${esc(d.note)}</p>`:''}${d.sak?`<p class="h">${esc(d.sak)}</p>`:''}
<p class="ct">المنصب ${pc} · تأكد إنه ما زال فيه قبل الاتصال</p>
<div class="act">${d.ph?`<a class="bt pri" href="tel:${tel(d.ph)}">اتصال بالشركة ${esc(d.ph)}${d.pt?' · '+PT[d.pt]:''}</a>`:`<a class="bt pri" href="${gm(d.co.replace(/\s*\(.*?\)/g,'')+' '+d.city)}" target="_blank" rel="noopener">رقم الشركة في الخرائط</a>`}
${d.ph2?`<a class="bt" href="tel:${tel(d.ph2)}">${esc(d.ph2)}</a>`:''}${d.em?`<a class="bt" href="mailto:${esc(d.em)}">${esc(d.em)}</a>`:''}
<a class="bt" href="${d.li||lin(d.n+' '+d.co.replace(/\s*\(.*?\)/g,''))}" target="_blank" rel="noopener">${d.li&&d.li.includes('/in/')?'ملفه في لينكدإن':'ابحث عنه في لينكدإن'}</a>${d.src&&d.src!=d.li?`<a class="bt" href="${esc(d.src)}" target="_blank" rel="noopener">المصدر</a>`:''}</div>
${d.ext||d.tip?`<p class="h">التحويلة المعروفة: ${esc(d.ext||'')} ${esc(d.tip||'')}</p>`:''}
${d.ph?`<p class="k">${ivr(d)}</p>`:''}
<div class="act"><button class="bt" data-sws="${d.id}">نص البدالة</button><button class="bt" data-dmm="${d.id}">رسالة لينكدإن</button><button class="bt pri2" data-swd="${d.id}">حلّل وأرسل تقرير</button></div>
${em.length?`<details class="more"><summary>صيغ إيميل محتملة (غير مؤكدة)</summary><ul>${em.map(e=>`<li><a href="mailto:${e}">${e}</a></li>`).join('')}</ul><p class="ct">هذي أشهر صيغ الإيميل في الشركات وما تأكدت منها. الأفضل تطلب الإيميل من البدالة أو ترسل للإيميل العام وتطلب التحويل</p></details>`:''}
${noteBox('d'+d.id)}</article>`}
function lmsg(d){return `السلام عليكم أستاذ ${first(d.n)}، معك خالد عبدالرحمن من كُن أنليميتد في جدة. نشتغل مع ${d.g=='hotel'?'الفنادق على حسابات الشركات والفعاليات':d.g=='inv'?'المستثمرين على فرص مدروسة بملف مخاطر واضح':'المطورين على تحريك المبيعات بقراءة فجوات رحلة العميل والحملات'}. جهزت قراءة قصيرة عن ${d.co.replace(/\s*\(.*?\)/g,'')} فيها نقاط قوة وفرص سريعة، أرسلها لك هنا؟`}
function dm(m){const r=DM.filter(d=>d.g==S2.g&&(S2.p=='all'||d.p==S2.p)&&(!S2.ph||d.ph)&&(!S2.q||(d.n+(d.ne||'')+d.co+d.t+d.city).toLowerCase().includes(S2.q.toLowerCase())))
.sort((a,b)=>((b.p=='marketing'||b.p=='sales')-(a.p=='marketing'||a.p=='sales'))||(!!b.sak-!!a.sak)||(!!b.ph-!!a.ph)||(/Jeddah|Makkah|جدة|مكة/.test(b.city)-/Jeddah|Makkah|جدة|مكة/.test(a.city)));
const cnt=g=>DM.filter(d=>d.g==g).length;
m.innerHTML=`<div class="note"><b>كيف توصل للشخص مباشرة</b><br>1. اتصل برقم الشركة واطلبه بالاسم والمنصب (زر «نص البدالة» يعطيك الكلام)<br>2. اطلب رقم تحويلته وإيميله واكتبهم في «ملاحظاتي» عشان المرة الجاية تدخل التحويلة مباشرة بعد الترحيب<br>3. بالتوازي أرسل رسالة لينكدإن قصيرة وبعدها التقرير<br>الفنادق: اطلب «مكتب المبيعات» من البدالة وأفضل وقت 9:30 إلى 11:30<br><span class="ct">ما لقيت تحويلات شخصية منشورة إلا تحويلة جبل عمر. الأرقام أرقام شركات</span></div>
<div class="chips">${Object.entries(GN).map(([k,v],i)=>`<button class="chip ${S2.g==k?'on':''}" data-g="${k}">${i+1}. ${v} (${cnt(k)})</button>`).join('')}</div>
<div class="chips">${[['all','كل المناصب']].concat(Object.entries(PP)).map(([k,v])=>`<button class="chip ${S2.p==k?'on':''}" data-p2="${k}">${v} (${DM.filter(d=>d.g==S2.g&&(k=='all'||d.p==k)).length})</button>`).join('')}<button class="chip ${S2.ph?'on':''}" data-ph="1">عنده رقم شركة</button></div>
<input id="q3" placeholder="ابحث باسم أو شركة أو مدينة" value="${esc(S2.q)}"><div class="stats">${r.length} شخص · التسويق والمبيعات أول ثم اللي شركته عالقة مبيعاتها</div>`+r.map(dmCard).join('')}
/* ---------- محلل SWOT ---------- */
const COS=[...new Set(DM.map(d=>d.co.replace(/\s*\(.*?\)/g,'').trim()).concat(PAIN.map(x=>x.n)))];
function prefill(o){F=Object.assign({sec:'re',ans:{},nums:{},co:'',pn:'',pt:'',city:'',st:'',ph:'',em:''},o);}
window.KSW_open=function(o){prefill(o);window.KGO('swot')};
function link(){return base+'s/#'+K.enc(F)}
function waText(){const a=K.analyze(F.sec,F.ans,F.nums);return `السلام عليكم${F.pn?' أستاذ '+first(F.pn):''}، معك خالد عبدالرحمن من كُن أنليميتد
جهزنا قراءة مختصرة عن ${F.co} فيها نقاط القوة و${Math.min(3,a.G.length)||'أهم'} فرص سريعة وخطة 30 يوم، بدون أي التزام:
${link()}
لو مناسب نتكلم 20 دقيقة هذا الأسبوع ونمشي عليها مع بعض`}
function mailBody(){return waText()+'\n\nخالد عبدالرحمن\nكُن أنليميتد · جدة\nkon-unlimited.com'}
function swot(m){const D=K.SEC[F.sec];const a=K.analyze(F.sec,F.ans,F.nums);
const ob=D.obs.map(o=>{const v=F.ans[o.k]||'u';return `<div class="ob"><span>${o.l}</span><div class="tri">${[['y','نعم'],['n','لا'],['u','ما أعرف']].map(([k,t])=>`<button class="${v==k?'on '+k:''}" data-ob="${o.k}" data-v="${k}">${t}</button>`).join('')}</div></div>`}).join('');
const lens=Object.entries(a.lens).map(([k,v])=>`<div class="ln"><span>${K.LN[k]}</span><i><b style="width:${v.t?Math.round(v.y/v.t*100):0}%"></b></i><em>${v.t?Math.round(v.y/v.t*100)+'%':'؟'}</em></div>`).join('');
const L=(t,arr,c)=>`<div class="${c}"><b>${t}</b>${arr.length?`<ul>${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="ct">جاوب على الأسئلة فوق</p>'}</div>`;
m.innerHTML=`<div class="note"><b>محلل SWOT والفجوات</b><br>اختار الشركة وجاوب على اللي شفته بنفسك في موقعهم وحساباتهم وقوقل. اللي ما تعرفه خله «ما أعرف» ويتحول لسؤال في الاجتماع بدل ما نخمن. التقرير يطلع برابط ترسله واتساب أو إيميل</div>
<div class="fm"><label>الشركة<input list="cos" id="f_co" value="${esc(F.co)}" placeholder="اكتب أو اختار"></label><datalist id="cos">${COS.map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
<label>القطاع<select id="f_sec">${Object.entries(K.SEC).map(([k,v])=>`<option value="${k}" ${F.sec==k?'selected':''}>${v.name}</option>`).join('')}</select></label>
<label>اسم الشخص<input id="f_pn" value="${esc(F.pn)}"></label><label>منصبه<input id="f_pt" value="${esc(F.pt)}"></label>
<label>المدينة<input id="f_city" value="${esc(F.city)}"></label><label>شي عجبنا عندهم (يظهر في التقرير)<input id="f_st" value="${esc(F.st)}" placeholder="مثال: موقع المشروع ممتاز"></label>
<label>جوال للواتساب (اختياري)<input id="f_ph" value="${esc(F.ph)}" inputmode="tel"></label><label>إيميل (اختياري)<input id="f_em" value="${esc(F.em)}" inputmode="email"></label>
${(D.nums||[]).map(n=>`<label>${n.l}<input id="n_${n.k}" data-num="${n.k}" value="${esc(F.nums[n.k]||'')}" inputmode="decimal"></label>`).join('')}</div>
<h4>اللي شفته (${a.known} من ${a.total})</h4>${ob}
<div class="res"><div class="scr"><b>${a.score==null?'؟':a.score}</b><span>مؤشر الجاهزية${a.score==null?'':' من 100'}</span></div><div class="lens">${lens}</div></div>
<div class="sw">${L('قوة S',a.S,'S')}${L('ضعف W',a.W,'W')}${L('فرص O',a.O,'O')}${L('تهديدات T',a.T,'T')}</div>
<h4>تحليل الفجوات</h4>${a.G.length?`<table class="gt"><tr><th>الفجوة</th><th>الأفضل</th><th>الحل السريع</th><th>من كُن</th></tr>${a.G.map(g=>`<tr><td>${esc(g.w)}<br><span class="ct">${'●'.repeat(g.im)} تأثير</span></td><td>${esc(g.best)}</td><td>${esc(g.fix)}</td><td>${esc(g.kon)}</td></tr>`).join('')}</table>`:'<p class="ct">ما فيه فجوات مؤكدة بعد</p>'}
<h4>فرص ضايعة</h4><ul>${a.G.filter(g=>g.im>=2).map(g=>`<li>${esc(g.soft)}</li>`).join('')||'<li class="ct">تظهر بعد ما تحدد الفجوات</li>'}</ul>
<h4>خطة 30 يوم</h4><ul>${a.plan.map(p=>`<li>${esc(p)}</li>`).join('')||'<li class="ct">تظهر بعد ما تحدد الفجوات</li>'}</ul>
${a.Q.length?`<h4>أسئلة نتأكد منها في الاجتماع</h4><ul>${a.Q.map(q=>`<li>${esc(q)}؟</li>`).join('')}</ul>`:''}
<div class="off"><div class="t">العرض المناسب (داخلي): ${esc(a.offer)}</div><p>الخطوة الأولى المجانية: ${esc(a.first)}</p><p class="p">الأسعار في «احجز الآن» وكلها مقترحة</p></div>
<div class="act"><a class="bt pri" href="${link()}" target="_blank" rel="noopener">افتح التقرير</a><button class="bt" data-sa="wa">واتساب</button><button class="bt" data-sa="mail">إيميل</button><button class="bt" data-sa="cw">انسخ الرسالة</button><button class="bt" data-sa="cl">انسخ الرابط</button><button class="bt" data-sa="save">احفظ</button><button class="bt" data-sa="new">جديد</button></div>
${SV.length?`<h4>تحليلات محفوظة في جوالك</h4>${SV.map((s,i)=>`<div class="pp"><button class="x" data-ld="${i}">${esc(s.co||'بدون اسم')}</button> <span class="ct">${esc(s.d)}</span> <button class="x" data-del="${i}">حذف</button></div>`).join('')}`:''}`}
function fromDM(d){const sak=d.sak?+String(d.sak).match(/\d+/)[0]:0;return {sec:d.g,co:d.co.replace(/\s*\(.*?\)/g,'').trim(),pn:d.n,pt:d.t,city:d.city,em:d.em||'',ans:{},nums:{}}}
function fromPain(x){return {sec:'re',co:x.n,city:x.city,ph:x.pt=='mobile'?x.ph:'',em:x.em||'',ans:{},nums:{av:String(x.pct),mo:String(x.age)},pn:x.ppl.length?DM[x.ppl[0]].n:'',pt:x.ppl.length?DM[x.ppl[0]].t:''}}
window.R2={pain,dm,swot,
click(t){const d=t.dataset;
 if(d.pd){S2.pd=d.pd;return 1}if(d.pcity){S2.pc=d.pcity;return 1}if(d.g){S2.g=d.g;S2.p='all';return 1}if(d.p2){S2.p=d.p2;return 1}if(d.ph){S2.ph=!S2.ph;return 1}
 if(d.pc){const x=PAIN[+d.i];const p=x.ppl.map(i=>DM[i]);cp(d.pc=='s'?pitchS(x,p.find(z=>z.p=='sales')):pitchM(x,p.find(z=>z.p=='marketing')));return 0}
 if(d.sw){window.KSW_open(fromPain(PAIN[+d.sw]));return 0}if(d.swd){window.KSW_open(fromDM(DM[+d.swd]));return 0}
 if(d.sws){cp(sw(DM[+d.sws]));return 0}if(d.dmm){cp(lmsg(DM[+d.dmm]));return 0}
 if(d.ob){F.ans[d.ob]=d.v;return 1}
 if(d.sa){const a=d.sa;if(a=='wa'){const p=tel(F.ph).replace(/^\+/,'').replace(/^0/,'966');open('https://wa.me/'+(p.length>=11?p:'')+'?text='+encodeURIComponent(waText()),'_blank')}
  else if(a=='mail'){location.href='mailto:'+encodeURIComponent(F.em||'')+'?subject='+encodeURIComponent('قراءة مختصرة عن '+F.co)+'&body='+encodeURIComponent(mailBody())}
  else if(a=='cw')cp(waText());else if(a=='cl')cp(link());
  else if(a=='save'){SV=SV.filter(s=>s.co!=F.co);SV.unshift(Object.assign({},F,{d:new Date().toLocaleDateString('ar-SA-u-ca-gregory')}));localStorage.setItem(SKEY,JSON.stringify(SV.slice(0,60)));return 1}
  else if(a=='new'){prefill({});return 1}return 0}
 if(d.ld!=null){prefill(SV[+d.ld]);return 1}
 if(d.del!=null){SV.splice(+d.del,1);localStorage.setItem(SKEY,JSON.stringify(SV));return 1}
 return 0},
input(e){const t=e.target;if(t.dataset.nt){NT[t.dataset.nt]=t.value;localStorage.setItem(LKEY,JSON.stringify(NT));return 0}
 if(t.id=='q2'){S2.pq=t.value;return 'q2'}if(t.id=='q3'){S2.q=t.value;return 'q3'}
 if(t.id&&t.id.startsWith('f_')&&t.id!='f_sec'){F[t.id.slice(2)]=t.value;if(t.id=='f_co'){const x=PAIN.find(p=>p.n==t.value);const d=DM.find(z=>z.co.replace(/\s*\(.*?\)/g,'').trim()==t.value);if(x){Object.assign(F,fromPain(x));return 'r'}if(d&&!F.pn){Object.assign(F,fromDM(d));return 'r'}}return 'soft'}
 if(t.dataset.num){F.nums[t.dataset.num]=t.value;return 'soft'}return 0},
change(e){if(e.target.id=='f_sec'){F.sec=e.target.value;F.ans={};F.nums={};return 1}return 0},
load(i){prefill(SV[i])}
};
})();
