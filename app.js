(function(){
const P=window.PEOPLE,O=window.OVER,R=window.ROLES,S=window.SECTORS;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST=JSON.parse(localStorage.getItem('kdm_st')||'{}');
const ME=JSON.parse(localStorage.getItem('kdm_me')||'{"name":"خالد","role":"المؤسس","phone":"","org":"كُن"}');
const key=p=>(p.n+'|'+p.co);
const POS={marketing:'التسويق',sales:'المبيعات',investment:'الاستثمار',development:'تطوير الأعمال',operations:'العمليات والتشغيل',ceo:'قيادة تنفيذية'};
const TABS=[['today','ابدأ اليوم'],['marketing','مدراء التسويق'],['sales','مدراء المبيعات'],['investment','مدراء الاستثمار'],['development','مدراء التطوير'],['operations','مدراء العمليات والتشغيل'],['women','المديرات التنفيذيات'],['over','القطاعات المنسية'],['lang','لغة كل منصب'],['route','كيف نوصل لصاحب القرار'],['lists','قوائمنا الجاهزة'],['all','الكل']];
let tab=(location.hash||'#today').slice(1);if(!TABS.find(t=>t[0]===tab))tab='today';
let q='',fCity='',fConf='';

$('#stats').innerHTML=[['اسم',P.length],['في جدة ومكة',P.filter(p=>p.jed).length],['معه رقم شركة',P.filter(p=>p.cph).length],['مؤكد',P.filter(p=>p.ok).length],['مديرة',P.filter(p=>p.list==='women'||p.g==='f').length],['قطاع منسي',O.length],['شركة في القطاعات المنسية',O.reduce((a,s)=>a+s.companies.length,0)]].map(([l,v])=>`<span class="stat"><b>${v}</b>${l}</span>`).join('');
function drawTabs(){$('#tabs').innerHTML=TABS.map(([k,l])=>`<button class="tab ${k===tab?'on':''}" data-t="${k}">${l}</button>`).join('')}
$('#tabs').onclick=e=>{const t=e.target.dataset.t;if(!t)return;tab=t;location.hash=t;drawTabs();draw();scrollTo(0,0)};

function role(p){return R[p.p]||R.ceo}
function fill(s,p,link){const nm=(p.n||'').split(' ')[0];return s.replace(/\{name\}/g,nm).replace(/\{co\}/g,p.coa||p.co).replace(/\{link\}/g,link||'[رابط لمحة كُن]')}
function digits(s){let d=String(s||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('05'))d='966'+d.slice(1);return d}
const gq=s=>'https://www.google.com/search?q='+encodeURIComponent(s);
const liq=p=>'https://www.linkedin.com/search/results/people/?keywords='+encodeURIComponent((p.ne||p.n)+' '+p.co);

function card(p){
  const k=key(p),st=ST[k]||'';
  const sec=S[p.s]||S.other;
  return `<div class="card">
   <h3>${esc(p.n)}</h3>${p.ne?`<div class="en">${esc(p.ne)}</div>`:''}
   <div class="role">${esc(p.t)}</div>
   <div class="co">${esc(p.coa||p.co)}${p.coa&&p.co?` · <span style="color:var(--mute)">${esc(p.co)}</span>`:''}</div>
   <div class="meta">${p.city?`<span class="b ${p.jed?'j':''}">${esc(p.city)}</span>`:''}<span class="b">${esc(POS[p.p]||p.p)}</span><span class="b">${esc(sec[0])}</span>
    ${p.ok?'<span class="b ok">مؤكد من مصدر</span>':'<span class="b no">يحتاج تحقق قبل الاتصال</span>'}${p.yr?`<span class="b">${p.yr}</span>`:''}</div>
   ${p.note?`<div class="note">${esc(p.note)}</div>`:''}
   <div class="acts">
    <button class="btn pri" data-a="brief" data-k="${esc(k)}">ملف المكالمة</button>
    <button class="btn t" data-a="lamha" data-k="${esc(k)}">لمحة بضغطة</button>
    ${p.ph?`<a class="btn" href="tel:${esc(p.ph)}">اتصال</a>`:''}${p.cph?`<a class="btn" href="tel:${esc(p.cph.replace(/[^+\d]/g,''))}">اتصل بالشركة ${esc(p.cph)}</a>`:''}${p.cem?`<a class="btn" href="mailto:${esc(p.cem)}">${esc(p.cem)}</a>`:''}
    ${p.em?`<a class="btn" href="mailto:${esc(p.em)}">إيميل</a>`:''}
    ${p.li?`<a class="btn" target="_blank" rel="noopener" href="${esc(p.li.startsWith('http')?p.li:'https://'+p.li)}">لينكدإن</a>`:`<a class="btn" target="_blank" rel="noopener" href="${liq(p)}">ابحث لينكدإن</a>`}
    ${p.cph?'':`<a class="btn" target="_blank" rel="noopener" href="${gq((p.coa||p.co)+' الرقم الموحد تواصل')}">ابحث رقم الشركة</a>`}
    ${p.src?`<a class="btn" target="_blank" rel="noopener" href="${esc(p.src)}">المصدر</a>`:''}
   </div>
   <div class="st">${['اتصلت','موعد','لاحقا','لا'].map(s=>`<button class="btn ${st===s?'on':''}" data-a="st" data-s="${s}" data-k="${esc(k)}">${s}</button>`).join('')}</div>
  </div>`;
}
function filters(list){
  return `<div class="tools"><input id="q" placeholder="ابحث باسم أو شركة أو قطاع" value="${esc(q)}">
   <select id="fc"><option value="">كل المدن</option><option value="j" ${fCity==='j'?'selected':''}>جدة ومكة فقط</option></select>
   <select id="fo"><option value="">الكل</option><option value="ok" ${fConf==='ok'?'selected':''}>المؤكد فقط</option></select></div>`;
}
function apply(list){
  return list.filter(p=>(!fCity||p.jed)&&(!fConf||p.ok)&&(!q||(p.n+p.ne+p.co+p.coa+p.t+p.s+p.city+p.note).toLowerCase().includes(q.toLowerCase()))).sort((a,b)=>b.sc-a.sc);
}
function people(list,intro){
  const l=apply(list);
  return (intro||'')+filters()+`<div class="grid">${l.map(card).join('')||'<div class="empty">ما في نتائج</div>'}</div>`;
}
function roleIntro(k){const r=R[k];return `<div class="sec"><h2>${r.title}</h2><div class="note">${r.thinks}</div>
 <h4>قلها بلغته</h4>${r.say.map(s=>`<span class="b ok" style="display:inline-block;margin:2px">${s}</span>`).join('')}
 <h4>لا تقول</h4>${r.avoid.map(s=>`<span class="b no" style="display:inline-block;margin:2px">${s}</span>`).join('')}
 <div style="margin-top:8px"><a href="#lang" onclick="setTimeout(()=>document.getElementById('r-${k}')?.scrollIntoView(),50)">الملف الكامل للمنصب ←</a></div></div>`}

function draw(){
  const m=$('#main');let h='';
  if(tab==='today'){
    const top=P.filter(p=>p.jed).sort((a,b)=>b.sc-a.sc);
    h=`<div class="sec"><h2>ابدأ اليوم من هنا</h2><div class="note">أسماء جدة ومكة مرتبة: المؤكد والأحدث أول. الخطوة: افتح «ملف المكالمة» ← اتصل على رقم الشركة واطلب مكتب الاسم ← إذا وصلت له استخدم سطر الافتتاح ← أرسل «لمحة بضغطة» واتساب أو إيميل ← احجز ٢٠ دقيقة<br><span style="color:var(--warn)">قائمة الاتصال المباشر اليوم بأرقام الهواتف: <a target="_blank" rel="noopener" href="https://kon-jeddah-today.vercel.app">اجتماعات جدة اليوم</a></span></div></div>`+people(top);
  }else if(['marketing','sales','investment','development','operations'].includes(tab)){
    h=people(P.filter(p=>p.p===tab&&p.list!=='women'),roleIntro(tab))+(P.some(p=>p.p===tab&&p.list==='women')?`<div class="sec" style="margin-top:12px"><h2>مديرات في نفس المنصب</h2></div><div class="grid">${apply(P.filter(p=>p.p===tab&&p.list==='women')).map(card).join('')}</div>`:'');
  }else if(tab==='women'){
    h=people(P.filter(p=>p.list==='women'||p.g==='f'),`<div class="sec"><h2>المديرات التنفيذيات</h2><div class="note">مؤسسات ورئيسات تنفيذيات ومديرات في قطاعات كُن. يتواصل معهن فريق كُن النسائي أولا. الطريق الأقرب: لينكدإن الشخصي أو مكتب الرئيسة التنفيذية عبر رقم الشركة أو مركز خديجة بنت خويلد في غرفة جدة كبوابة جماعية<br>لغة الخطاب: ملف «القيادة التنفيذية» + احترام الوقت + فكرة تخص شركتها بالذات</div></div>`);
  }else if(tab==='over'){
    h=`<div class="sec"><h2>القطاعات المنسية</h2><div class="note">قطاعات عليها طلب عالي أو نظام جديد يجبرها تتغير وما أحد يخدمها صح. مرتبة بالإلحاح. أول سطر في كل قطاع هو سبب الاتصال اليوم</div></div>`+
    O.map((s,i)=>`<div class="sec"><h2><span class="u">${s.urgency}</span>${esc(s.sector_ar)}</h2><div class="en" style="color:var(--mute);font-size:12.5px">${esc(s.sector_en)}</div>
     <h4>ليش الحين</h4><div class="note">${esc(s.why_now)}</div>
     <ul>${(s.facts||[]).map(f=>`<li>${esc(f.text)} ${f.source_url?`<a target="_blank" rel="noopener" href="${esc(f.source_url)}">مصدر</a>`:''}</li>`).join('')}</ul>
     ${s.size?`<h4>الحجم</h4><div class="note">${esc(s.size)}</div>`:''}
     <h4>وش يوجعهم</h4><ul>${s.pains.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
     <h4>ما أحد يقدمه</h4><div class="note">${esc(s.nobody_offers)}</div>
     <h4>حل كُن الجاهز</h4><div class="note">${esc(s.kon_solution)}</div>
     <h4>فكرة جديدة</h4><div class="note">${esc(s.new_idea)}</div>
     <h4>صاحب القرار</h4><div class="note">${esc(s.target_title)}</div>
     ${s.companies.length?`<h4>شركات (${s.companies.length})</h4><table><tr><th>الشركة</th><th>المدينة</th><th>تواصل منشور</th><th></th></tr>${s.companies.map(c=>`<tr><td>${esc(c.name_ar||c.name)}${c.note?`<div style="color:var(--mute);font-size:12px">${esc(c.note)}</div>`:''}</td><td>${esc(c.city)}</td><td>${c.phone?`<a href="tel:${esc(c.phone)}">${esc(c.phone)}</a><br>`:''}${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a><br>`:''}${c.website?`<a target="_blank" rel="noopener" href="${esc(c.website)}">الموقع</a>`:''}</td><td>${c.confidence==='confirmed'?'<span class="b ok">مؤكد</span>':'<span class="b no">تحقق</span>'} <button class="btn t" data-a="olamha" data-i="${i}" data-c="${esc(c.name_ar||c.name)}">لمحة</button></td></tr>`).join('')}</table>`:'<div class="warn">الشركات لهذا القطاع في الجولة الثانية من البحث</div>'}
    </div>`).join('');
  }else if(tab==='lang'){
    h=Object.entries(R).filter(([k])=>!['founder','hr'].includes(k)).map(([k,r])=>`<div class="sec" id="r-${k}"><h2>${r.title}</h2>
     <h4>كيف يفكر</h4><div class="note">${r.thinks}</div>
     <h4>على وش يُقاس</h4><ul>${r.kpis.map(x=>`<li>${x}</li>`).join('')}</ul>
     <h4>أكبر ٥ أوجاع</h4><ul>${r.pains.map(x=>`<li>${x}</li>`).join('')}</ul>
     <h4>حلول كُن الجاهزة له</h4><ul>${r.kon.map(([a,b])=>`<li><b>${a}</b>: ${b}</li>`).join('')}</ul>
     <h4>كلمات تفتح الباب</h4>${r.say.map(s=>`<span class="b ok" style="display:inline-block;margin:2px">${s}</span>`).join('')}
     <h4>كلمات تقفله</h4>${r.avoid.map(s=>`<span class="b no" style="display:inline-block;margin:2px">${s}</span>`).join('')}
     <h4>افتتاح المكالمة</h4><pre>${fill(r.call,{n:'',co:'شركتهم'})}</pre>
     <h4>الاعتراضات</h4><ul>${r.objections.map(([a,b])=>`<li><b>«${a}»</b> ${fill(b,{n:'',co:'شركتهم'})}</li>`).join('')}</ul>
     <h4>الطلب</h4><div class="note">${r.ask}</div></div>`).join('');
  }else if(tab==='route'){
    h=`<div class="sec"><h2>كيف نوصل لصاحب القرار دايركت</h2>
    <h4>القاعدة</h4><div class="note">الأرقام الشخصية للمدراء غير منشورة غالبا ولا نستخدم مواقع تسريب أو بيع بيانات (نظام حماية البيانات الشخصية). نوصل عبر الطرق المنشورة للشركة ونخلي البوابة توصلنا</div>
    <h4>الطريق في ٥ خطوات</h4><ol>
     <li><b>رقم الشركة الموحد</b>: «السلام عليكم ممكن مكتب الأستاذ فلان مدير التسويق؟ عندي ملاحظة جهزناها له عن حملة رمضان». الاسم + المنصب + سبب محدد يفتح الباب أكثر من «أبي المسؤول»</li>
     <li><b>السكرتارية</b>: لا تبيع لها. اسألها: «وش أفضل طريقة أرسل له الملاحظة؟ إيميله أو واتساب المكتب؟» وسجّل اسمها وكلمها باسمها المرة الجاية</li>
     <li><b>لينكدإن</b>: طلب تواصل بسطر واحد بدون بيع: «جهزنا ملاحظة قصيرة عن {الشركة} قبل رمضان. أرسلها لك؟» ثم اللمحة بعد القبول</li>
     <li><b>إيميل القسم أو info@</b> بعنوان فيه اسمه: «إلى الأستاذ فلان: ثلاث فرص لـ{الشركة}» مع رابط اللمحة</li>
     <li><b>من فوق لتحت</b>: إذا وصلنا للرئيس التنفيذي وحوّلنا للمدير، نفتح مع المدير بـ«الأستاذ فلان اقترح أكلمك» وهذي أقوى بداية</li></ol>
    <h4>بوابات جماعية</h4><ul><li>غرفة جدة ولجانها ومجالسها (مركز خديجة بنت خويلد للسيدات)</li><li>معارض ومؤتمرات: Cityscape وFuture Hospitality Summit ومعرض جدة للتجميل وسوق العقار</li><li>جوائز Effie السعودية ومحكميها لمدراء التسويق</li><li>منتدى العمرة والزيارة لشركات العمرة</li></ul>
    <h4>المتابعة</h4><div class="note">يوم ١ رسالة إذن ← يوم ٤ متابعة بقيمة جديدة ← يوم ١٠ إغلاق لطيف. وقف فورا عند «لا»</div></div>`;
  }else if(tab==='lists'){
    const L=[['قائمة الاتصال اليوم: 232 نشاط بدون موقع','https://kon-callnow.vercel.app'],['المكاتب الهندسية: 290 مكتب','https://kon-eng-leads.vercel.app'],['المطورين المتعثرة مبيعاتهم: 61 مطور','https://kon-stalled-devs.vercel.app'],['صناديق الريت مرتبة بالحاجة','https://kon-funds.vercel.app'],['الاتصال المؤسسي: 22 جهة','https://kon-comms.vercel.app'],['طلبات اعتماد وخمسات المفتوحة','https://kon-requests.vercel.app'],['أطلس: أول 10 مطورين','https://kon-atlas-outreach.vercel.app'],['اجتماعات جدة اليوم: 58 شركة بأرقامها','https://kon-jeddah-today.vercel.app'],['لمحة كُن: صانع التقرير','https://kon-lamha.vercel.app'],['عرض الشركات والصناديق','https://kon-offer.vercel.app'],['أول حملة مدفوعة','https://kon-campaign.vercel.app']];
    h=`<div class="sec"><h2>قوائمنا الجاهزة</h2><div class="note">كل القوائم اللي بنيناها في مكان واحد</div><ul>${L.map(([a,b])=>`<li><a target="_blank" rel="noopener" href="${b}">${a}</a></li>`).join('')}</ul></div>`;
  }else{h=people(P)}
  m.innerHTML=h;
  const qi=$('#q');if(qi){qi.oninput=e=>{q=e.target.value;const pos=qi.selectionStart;draw();const n=$('#q');n.focus();n.setSelectionRange(pos,pos)};$('#fc').onchange=e=>{fCity=e.target.value;draw()};$('#fo').onchange=e=>{fConf=e.target.value;draw()}}
}
const byKey=k=>P.find(p=>key(p)===k);
function blk(t,txt){return `<h4>${t}</h4><div class="blk"><pre>${esc(txt)}</pre><button class="btn" data-a="copy">نسخ</button></div>`}
function brief(p){
  const r=role(p),sec=S[p.s]||S.other;
  const wa=fill(r.wa,p),em=r.email;
  $('#sheet').innerHTML=`<button class="x" data-a="close">×</button><h2>${esc(p.n)}</h2><div class="role">${esc(p.t)} · ${esc(p.coa||p.co)}</div>
   ${p.ok?'':'<div class="warn">المنصب غير مؤكد أو المصدر قديم: تأكد من البوابة قبل ما تناديه بالاسم</div>'}
   <h4>ليش الحين</h4><div class="note">${esc(p.note||'')}</div>
   <h4>كيف يفكر</h4><div class="note">${r.thinks}</div>
   <h4>أوجاعه المتوقعة</h4><ul>${r.pains.slice(0,4).map(x=>`<li>${x}</li>`).join('')}${sec[1]?`<li><b>قطاعه:</b> ${sec[1]}</li>`:''}</ul>
   <h4>حلنا الأنسب</h4><ul><li><b>للقطاع:</b> ${sec[2]}</li>${r.kon.slice(0,3).map(([a,b])=>`<li><b>${a}</b>: ${b}</li>`).join('')}</ul>
   <h4>الطريق إليه</h4><ol><li>رقم الشركة واطلب مكتبه بالاسم ${p.cph?`<a href="tel:${esc(p.cph.replace(/[^+\d]/g,''))}"><b>${esc(p.cph)}</b></a> ${p.cok?'(من مصدر رسمي)':'(من دليل: تأكد)'} `:''}${p.cem?`· <a href="mailto:${esc(p.cem)}">${esc(p.cem)}</a> `:''}<a target="_blank" rel="noopener" href="${gq((p.coa||p.co)+' الرقم الموحد')}">ابحث الرقم</a></li><li>${p.li?`<a target="_blank" rel="noopener" href="${esc(p.li.startsWith('http')?p.li:'https://'+p.li)}">لينكدإن الشخصي</a>`:`<a target="_blank" rel="noopener" href="${liq(p)}">ابحث عنه في لينكدإن</a>`}</li><li>إيميل القسم باسمه في العنوان${p.em?`: <a href="mailto:${esc(p.em)}">${esc(p.em)}</a>`:''}</li></ol>
   ${blk('افتتاح المكالمة',fill(r.call,p))}
   ${blk('واتساب (رسالة إذن)',wa)}
   ${blk('إيميل',`العنوان: ${fill(em.s,p)}\n\n${fill(em.b,p)}`)}
   <h4>الاعتراضات</h4><ul>${r.objections.map(([a,b])=>`<li><b>«${a}»</b> ${fill(b,p)}</li>`).join('')}</ul>
   <h4>الطلب في نهاية المكالمة</h4><div class="note">${r.ask}</div>
   <div class="acts"><button class="btn pri" data-a="lamha" data-k="${esc(key(p))}">اصنع لمحة كُن له</button></div>`;
  $('#m').classList.add('on');
}
function lamhaForm(p,ops,strengths){
  $('#sheet').innerHTML=`<button class="x" data-a="close">×</button><h2>لمحة كُن لـ${esc(p.coa||p.co)}</h2>
   <div class="warn">جاهزة بضغطة لكن «وش لاحظنا» مكتوبة كتوقع مبني على المنصب والقطاع. اكتب ملاحظة حقيقية واحدة على الأقل من موقعهم أو حساباتهم قبل الإرسال: هذا اللي يخليه يسمعك</div>
   <label>اسم المستلم</label><input class="f" id="l_n" value="${esc((p.n||'').split(' ').slice(0,2).join(' '))}">
   <label>ما لفتنا فيكم (سطر لكل نقطة)</label><textarea class="f" id="l_g">${esc(strengths.join('\n'))}</textarea>
   ${ops.map((o,i)=>`<div class="op"><label>الفرصة ${i+1}</label><input class="f" id="l_t${i}" value="${esc(o.title)}"><label>وش لاحظنا</label><textarea class="f" id="l_s${i}">${esc(o.seen)}</textarea><label>ليش تفرق</label><textarea class="f" id="l_i${i}">${esc(o.impact)}</textarea><label>خطوة هالأسبوع</label><textarea class="f" id="l_p${i}">${esc(o.step)}</textarea></div>`).join('')}
   <label>اسمك</label><input class="f" id="l_mn" value="${esc(ME.name)}"><label>صفتك</label><input class="f" id="l_mr" value="${esc(ME.role)}"><label>جوالك للرد (اختياري)</label><input class="f" id="l_mp" value="${esc(ME.phone)}" inputmode="tel">
   <div class="acts"><button class="btn pri" data-a="mk">أنشئ الرابط</button></div><div id="l_out"></div>`;
  $('#m').classList.add('on');
  $('#sheet').dataset.co=p.coa||p.co;$('#sheet').dataset.sec=(S[p.s]||S.other)[0];$('#sheet').dataset.city=p.city||'';$('#sheet').dataset.p=p.p||'ceo';$('#sheet').dataset.n=(p.n||'').split(' ')[0];
}
function opsFor(p){
  const r=role(p),sec=S[p.s]||S.other;
  const base={
    marketing:[['حملة رمضان ١٤٤٨ جاهزة قبل المنافسين','نتوقع إن التخطيط لرمضان بدأ والمحتوى ما زال قيد الإنتاج','الأسبوعين الأولى من رمضان فيها أعلى تفاعل وأرخص وصول','نرسل لكم ٣ أفكار إعلان بالذكاء الاصطناعي بإسم علامتكم مجانا'],['صفحة هبوط تقيس من الإعلان للطلب','كثير من الشركات تقيس الوصول ولا تقيس تكلفة العميل الفعلية','تبرير ميزانية ٢٠٢٧ يصير بالأرقام','نراجع صفحة واحدة ونعطيكم ٥ تعديلات تحويل'],['صوت العميل مقابل المنافس','التقييمات العامة فيها كلام يتكرر ما يوصل للتسويق','الرسالة اللي يبيها العميل موجودة في تقييماته','نجمع لكم أكثر ٥ عبارات تتكرر في تقييماتكم ومنافسيكم']],
    sales:[['العميل يتجول في الوحدة قبل البناء','عرض الوحدات غالبا مخططات وصور ثابتة','العميل اللي يتخيل الوحدة يقرر أسرع','نحول مخطط وحدة وحدة لنسخة 3D تجربونها مع عملاء حقيقيين'],['متابعة كل عميل محتمل','الطلبات تجي من الواتساب والإعلانات وتضيع بين الفريق','كل عميل ما انتابع خلال ساعة تقل فرصته','نركب لوحة متابعة بسيطة لفريق واحد لمدة ٣٠ يوم'],['مواعيد مؤهلة لفريقك','فريق المبيعات يقضي وقت في عملاء غير جادين','وقت المندوب يروح على اللي بيشتري','نجهز سكربت تأهيل من ٥ أسئلة للفريق']],
    investment:[['تقييم مخاطر قبل الالتزام','العروض توصل بصيغ مختلفة وصعب تقارنها','قرار أسرع بنفس الدقة','نشغل حصانة كُن على عرض واحد عندكم مجانا'],['القيمة الخفية في الأصول الحالية','بعض الأصول أداءها التشغيلي أقل من موقعها','رفع الدخل بدون شراء أصل جديد','نقرأ أصل واحد ونعطي ٣ روافع دخل'],['فرص غير معروضة','أفضل الفرص ما توصل عبر الوسطاء','تدفق فرص مدروسة بنموذج عمل','نرسل فرصة وحدة تطابق معاييركم بعد ٢٠ دقيقة']],
    development:[['شراكة جاهزة بطرفها الثاني','فرص الشراكة تتأخر لأن تجهيزها ياخذ وقت','إيراد جديد بدون توظيف','نعرض فرصة شراكة محددة لكم'],['عرض مشروعكم الجديد بأسابيع','المشاريع الجديدة تحتاج موقع وعرض 3D وملف','أول انطباع يحدد سرعة الصفقة','نجهز صفحة عرض واحدة لمشروع'],['ترتيب الفرص بمعايير','الفرص كثيرة والوقت قليل','تركيز الفريق على الأعلى عائد','نقيم ٣ فرص عندكم بكاشف الفرص']],
    operations:[['الحجوزات والطلبات آلية','الطلبات تجي واتساب وتلفون وتتسجل يدوي','أقل اتصالات وأخطاء في ضغط الموسم','نعرض نظام التشغيل بإسمكم ١٥ دقيقة'],['لوحة يومية للإدارة','الأداء الحقيقي يتجمع يدوي آخر الشهر','قرار يومي بدل شهري','نصمم لوحة من ٥ أرقام لكم'],['جاهزية رمضان والموسم','الطاقة تنضغط في المواسم','موسم بدون فوضى','خطة تشغيل موسم في صفحة']],
    ceo:[['قسم تطوير أعمال بدون توظيف','الفريق مشغول بالتشغيل اليومي','نمو بدون تكلفة توظيف','نعرض أول ٣٠ يوم بمؤشر واحد'],['القيمة اللي ما تبان من أول نظرة','حضوركم العام ما يعكس حجمكم الحقيقي','السوق والمستثمر يحكمون من أول انطباع','نرسل قراءة كُن مجانية قبل ٣١ يناير'],['نظام تشغيل لقطاعكم','الأدوات متفرقة بين أنظمة وواتساب','وقت الإدارة يرجع للنمو',`نعرض ${sec[2]}`]]
  };
  return (base[p.p]||base.ceo).map(a=>({title:a[0],seen:a[1],impact:a[2],step:a[3],evidence:''}));
}
async function mk(){
  const sh=$('#sheet');ME.name=$('#l_mn').value;ME.role=$('#l_mr').value;ME.phone=$('#l_mp').value;localStorage.setItem('kdm_me',JSON.stringify(ME));
  const ops=[0,1,2].map(i=>({title:$('#l_t'+i).value,seen:$('#l_s'+i).value,impact:$('#l_i'+i).value,step:$('#l_p'+i).value,evidence:''}));
  const d={lang:'ar',co:sh.dataset.co,sector:sh.dataset.sec,city:sh.dataset.city,date:new Date().toISOString().slice(0,10),contact:$('#l_n').value,me:{name:ME.name,role:ME.role,phone:digits(ME.phone),org:'كُن'},strengths:$('#l_g').value.split('\n').filter(Boolean),ops};
  if(!window.Lamha){$('#l_out').innerHTML='<div class="warn">محرك لمحة ما تحمّل. تأكد من الإنترنت وحدّث الصفحة</div>';return}
  const link='https://kon-lamha.vercel.app/r/#d='+await Lamha.encode(d);
  const r=R[sh.dataset.p]||R.ceo,pp={n:$('#l_n').value,co:sh.dataset.co,coa:sh.dataset.co};
  const msg=fill(r.wa.split('\n').slice(0,-1).join('\n'),pp)+'\n'+link;
  $('#l_out').innerHTML=`<h4>الرابط جاهز</h4><div class="lnk">${esc(link)}</div><div class="acts"><a class="btn pri" target="_blank" rel="noopener" href="${esc(link)}">افتح اللمحة</a><button class="btn" data-a="cp" data-v="${esc(link)}">نسخ الرابط</button><a class="btn t" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">أرسل واتساب</a></div>${blk('إيميل مع الرابط',`العنوان: ${fill(r.email.s,pp)}\n\n${fill(r.email.b,pp,link)}`)}`;
}
function copy(t,b){navigator.clipboard?.writeText(t).then(()=>{const o=b.textContent;b.textContent='تم';setTimeout(()=>b.textContent=o,1200)})}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b){if(e.target.id==='m')$('#m').classList.remove('on');return}
  const a=b.dataset.a;
  if(a==='brief')brief(byKey(b.dataset.k));
  else if(a==='lamha'){const p=byKey(b.dataset.k);lamhaForm(p,opsFor(p),[p.note?('توقيتكم: '+p.note.split(/[.;]/)[0]):'حضوركم في السوق واضح ويستاهل يظهر أقوى'].filter(Boolean))}
  else if(a==='olamha'){const s=O[+b.dataset.i];const p={n:'',co:b.dataset.c,coa:b.dataset.c,s:'other',city:'',p:'ceo',note:''};lamhaForm(p,s.pains.slice(0,3).map((x,i)=>({title:i===0?'أول فرصة':'فرصة '+(i+1),seen:x,impact:s.why_now.split('.')[0],step:i===0?s.kon_solution:s.new_idea,evidence:''})),[s.facts?.[0]?.text||''])}
  else if(a==='mk')mk();
  else if(a==='close')$('#m').classList.remove('on');
  else if(a==='copy')copy(b.previousElementSibling.textContent,b);
  else if(a==='cp')copy(b.dataset.v,b);
  else if(a==='st'){const k=b.dataset.k;ST[k]=ST[k]===b.dataset.s?'':b.dataset.s;localStorage.setItem('kdm_st',JSON.stringify(ST));draw()}
});
drawTabs();draw();
})();
