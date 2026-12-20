(()=>{
const X=window.SITE,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(X.key+'.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(X.key+'.'+k,JSON.stringify(v))}catch(e){}}};
let lang=store.get('lang',X.lang||'ar');const L=(en,ar)=>lang==='ar'?ar:en,T=a=>a[lang==='ar'?1:0];
const F=X.fleet,EX=X.extras,car=id=>F.find(c=>c.id===id);
const HOW=[{id:'office',n:['Collect at the office','استلام من المكتب'],d:['Ready when you arrive','جاهزة عند وصولك'],fee:0},{id:'home',n:['Deliver to my address','توصيل إلى عنواني'],d:['Anywhere in Jeddah','داخل جدة'],fee:X.fees.home},{id:'air',n:['Meet me at the airport','استلام في المطار'],d:['King Abdulaziz Airport','مطار الملك عبدالعزيز'],fee:X.fees.air}];
const TIMES=['08:00','09:00','10:00','11:00','12:00','13:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00'];
const MN=[['Jan','يناير'],['Feb','فبراير'],['Mar','مارس'],['Apr','أبريل'],['May','مايو'],['Jun','يونيو'],['Jul','يوليو'],['Aug','أغسطس'],['Sep','سبتمبر'],['Oct','أكتوبر'],['Nov','نوفمبر'],['Dec','ديسمبر']];
const DN=[['Sun','الأحد'],['Mon','الاثنين'],['Tue','الثلاثاء'],['Wed','الأربعاء'],['Thu','الخميس'],['Fri','الجمعة'],['Sat','السبت']];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=new Date();today.setHours(0,0,0,0);const tom=new Date(today);tom.setDate(tom.getDate()+1);
const dfull=d=>T(DN[d.getDay()])+' '+d.getDate()+' '+T(MN[d.getMonth()]);
const t12=t=>{let[h,m]=t.split(':').map(Number);const p=h<12?L('am','ص'):L('pm','م');h=h%12||12;return h+':'+String(m).padStart(2,'0')+' '+p};
const num=n=>Math.round(n).toLocaleString('en');const sar=()=>L('SAR','ريال');
const rate=(c,n)=>c.day*(n>=30?.62:n>=7?.85:1);
const hash=s=>{let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0)};
const stock=(c,date)=>1+hash(c.id+date)%4;
const SIL={sedan:'<svg viewBox="0 0 260 84" aria-hidden="true"><path class="b" d="M6 60c0-10 7-15 20-17l30-5c14-13 30-22 52-22h36c20 0 36 9 51 22l32 5c14 2 23 8 23 17v6H6z"/><path class="g" d="M70 38c11-9 23-14 38-14h14v14zm60-14h16c14 0 26 5 37 14h-53z"/><circle class="w" cx="66" cy="66" r="15"/><circle class="w" cx="196" cy="66" r="15"/></svg>',
 suv:'<svg viewBox="0 0 260 84" aria-hidden="true"><path class="b" d="M6 62V44c0-6 4-9 10-10l26-4c12-14 24-22 46-22h72c16 0 30 8 42 22l34 6c12 2 18 8 18 16v10H6z"/><path class="g" d="M54 32c9-10 19-16 34-16h26v16zm68-16h36c12 0 22 6 31 16h-67z"/><circle class="w" cx="66" cy="66" r="16"/><circle class="w" cx="198" cy="66" r="16"/></svg>'};
let per=store.get('per','day');let mine=store.get('booking',null);if(mine&&new Date(mine.ret)<new Date())mine=null;
function total(S){const c=car(S.car);if(!c)return null;const r=rate(c,S.n),base=r*S.n,how=HOW.find(h=>h.id===S.how).fee;
 const ex=EX.filter(e=>S.ex.includes(e.id)).reduce((a,e)=>a+(e.per==='day'?e.price*S.n:e.price),0);const sub=base+how+ex;return{r,base,how,ex,sub,vat:sub*.15,all:sub*1.15}}
/* ---------- page ---------- */
function paint(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 $$('[data-en]').forEach(e=>e.innerHTML=e.dataset[lang]);$('#lang').textContent=lang==='ar'?'English':'عربي';
 renderFleet();renderQuote();renderMine();if(X.paint)X.paint(lang)}
function priceFor(c){return per==='day'?[c.day,L('per day','لليوم')]:per==='week'?[rate(c,7)*7,L('per week','للأسبوع')]:[rate(c,30)*30,L('per month','للشهر')]}
function renderFleet(){const el=$('#fleet');if(!el)return;$$('#per [data-per]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.per===per));
 el.innerHTML=F.map(c=>{const[p,u]=priceFor(c);return`<article class="car"><div class="sil ${c.body}">${SIL[c.body]}</div><div class="cinfo"><span class="cat">${T(c.cat)}</span><h3>${T(c.n)}</h3><p class="spec">${c.seats} ${L('seats','مقاعد')} · ${c.bags} ${L('bags','حقائب')} · ${L('Automatic','أوتوماتيك')}</p></div><div class="cprice"><b>${num(p)}</b><span>${sar()} ${u}</span></div><button class="btn dark" data-car="${c.id}">${L('Reserve this car','احجز هذه السيارة')}</button></article>`}).join('')}
document.addEventListener('click',e=>{let b;if(b=e.target.closest('[data-per]')){per=b.dataset.per;store.set('per',per);renderFleet()}
 else if(b=e.target.closest('[data-car]'))open({car:b.dataset.car,step:0})
 else if(b=e.target.closest('[data-book]'))open()});
function renderQuote(){const q=$('#q');if(!q)return;const qd=$('#qd');if(!qd.value){qd.value=iso(tom)}qd.min=iso(today);
 const qn=$('#qn'),v=qn.value||'3';qn.innerHTML=[1,2,3,5,7,14,30].map(n=>`<option value="${n}">${n===1?L('1 day','يوم واحد'):n===2?L('2 days','يومان'):n===7?L('1 week','أسبوع'):n===30?L('1 month','شهر'):L(n+' days',n+' أيام')}</option>`).join('');qn.value=v;
 const qw=$('#qw'),w=qw.value||'office';qw.innerHTML=HOW.map(h=>`<option value="${h.id}">${T(h.n)}</option>`).join('');qw.value=w;quoteOut()}
function quoteOut(){const o=$('#qout');if(!o)return;const n=+$('#qn').value;const min=Math.min(...F.map(c=>rate(c,n)*n));o.innerHTML=`${L('from','من')} <b>${num(min)}</b> ${sar()}`}
['change','input'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest('#q'))quoteOut()}));
document.addEventListener('submit',e=>{if(e.target.id==='q'){e.preventDefault();open({date:$('#qd').value||iso(tom),n:+$('#qn').value,how:$('#qw').value,step:1})}});
/* ---------- flow ---------- */
const dlg=$('#dlg');let S={};
function open(o={}){if(o.view&&mine){S={step:4};dlg.showModal();return render()}
 S={step:0,date:($('#qd')&&$('#qd').value)||iso(tom),time:'10:00',n:($('#qn')&&+$('#qn').value)||3,how:($('#qw')&&$('#qw').value)||'office',car:null,ex:[],name:store.get('name',''),phone:store.get('phone',''),idt:'sa',addr:'',...o};dlg.showModal();render()}
$('#dx').addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
if($('#mine'))$('#mine').addEventListener('click',()=>open({view:1}));
const pick=d=>new Date(d+'T00:00:00'),retOf=S=>{const d=pick(S.date);d.setDate(d.getDate()+S.n);return d};
function render(){const b=$('#sbody'),sum=$('#sum');$$('#steps i').forEach((i,n)=>i.classList.toggle('on',n<=Math.min(S.step,3)));b.scrollTop=0;
 const back=S.step>0&&S.step<4?`<button class="back" data-back>${L('Back','رجوع')}</button>`:'';const c=S.car&&car(S.car);
 if(S.step===0){b.innerHTML=`<h3 id="st">${L('Your trip','رحلتك')}</h3><p class="sub">${c?L('For the '+c.n[0]+'. ','لسيارة '+c.n[1]+' · ')+L('Tell us when and where.','حدد الموعد وطريقة الاستلام'):L('When do you need the car and how do you want to receive it?','متى تحتاج السيارة وكيف تريد استلامها؟')}</p>
  <div class="row2"><div class="field"><label for="fd">${L('Pick up date','تاريخ الاستلام')}</label><input id="fd" type="date" min="${iso(today)}" value="${S.date}"></div>
  <div class="field"><label for="ft">${L('Time','الوقت')}</label><select id="ft">${TIMES.map(t=>`<option value="${t}" ${t===S.time?'selected':''}>${t12(t)}</option>`).join('')}</select></div></div>
  <div class="field"><label>${L('How many days?','كم يوما؟')}</label><div class="stepper"><button data-n="-1" aria-label="${L('Fewer days','أقل')}">−</button><output>${S.n} ${S.n>10||lang!=='ar'?L(S.n===1?'day':'days','يوما'):S.n===1?'يوم':S.n===2?'يومان':'أيام'}</output><button data-n="1" aria-label="${L('More days','أكثر')}">+</button></div><p class="hint">${L('Return','الإرجاع')} ${dfull(retOf(S))} · ${S.n>=30?L('monthly rate applied, 38% less','سعر الشهر مطبق · أقل 38%'):S.n>=7?L('weekly rate applied, 15% less','سعر الأسبوع مطبق · أقل 15%'):L('7 days or more costs 15% less per day','7 أيام أو أكثر أقل 15% لليوم')}</p></div>
  <div class="field"><label>${L('Handover','الاستلام')}</label>${HOW.map(h=>`<button class="opt" data-how="${h.id}" aria-pressed="${h.id===S.how}"><b>${T(h.n)}</b><span>${T(h.d)}</span><em>${h.fee?'+'+h.fee:L('Free','مجانا')}</em></button>`).join('')}</div>`}
 else if(S.step===1){b.innerHTML=back+`<h3 id="st">${L('Choose your car','اختر سيارتك')}</h3><p class="sub">${dfull(pick(S.date))} · ${S.n} ${L('days','يوم')} · ${T(HOW.find(h=>h.id===S.how).n)}</p>`+F.map(x=>{const st=stock(x,S.date);return`<button class="opt caropt" data-pick="${x.id}" aria-pressed="${x.id===S.car}"><span class="sil ${x.body}">${SIL[x.body]}</span><b>${T(x.n)}</b><span>${T(x.cat)} · ${x.seats} ${L('seats','مقاعد')} · ${st<=1?L('last one for this date','آخر سيارة لهذا التاريخ'):L(st+' available','متوفر '+st)}</span><em>${num(rate(x,S.n)*S.n)}<small>${num(rate(x,S.n))} ${L('a day','لليوم')}</small></em></button>`}).join('')}
 else if(S.step===2){b.innerHTML=back+`<h3 id="st">${L('Make it yours','أضف ما تحتاجه')}</h3><p class="sub">${L('Optional. You can also add these at the office.','اختياري · ويمكنك إضافتها في المكتب أيضا')}</p>`+EX.map(e=>`<button class="opt" data-ex="${e.id}" aria-pressed="${S.ex.includes(e.id)}"><b>${T(e.n)}</b><span>${T(e.d)}</span><em>+${e.price}<small>${e.per==='day'?L('a day','لليوم'):L('once','مرة واحدة')}</small></em></button>`).join('')}
 else if(S.step===3){b.innerHTML=back+`<h3 id="st">${L('Driver details','بيانات السائق')}</h3><p class="sub">${L('We prepare the unified electronic contract before you arrive, so handover takes minutes.','نجهز العقد الإلكتروني الموحد قبل وصولك فيتم التسليم في دقائق')}</p>
  <div class="field"><label for="fn">${L('Full name as on ID','الاسم كما في الهوية')}</label><input id="fn" autocomplete="name" value="${S.name.replace(/"/g,'&quot;')}"><span class="err" id="en"></span></div>
  <div class="field"><label for="fp">${L('Mobile number','رقم الجوال')}</label><input id="fp" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="05X XXX XXXX" value="${S.phone}"><span class="err" id="ep"></span></div>
  <div class="field"><label>${L('I hold','أحمل')}</label><div class="seg">${[['sa',['Saudi ID','هوية وطنية']],['iq',['Iqama','إقامة']],['vi',['Visitor passport','جواز زائر']]].map(([k,n])=>`<button data-idt="${k}" aria-pressed="${S.idt===k}">${T(n)}</button>`).join('')}</div>
  <p class="hint">${S.idt==='vi'?L('Bring your passport, entry visa and an international or home licence.','أحضر الجواز وتأشيرة الدخول ورخصة دولية أو رخصة بلدك'):S.idt==='iq'?L('Bring your valid Iqama and Saudi or GCC licence.','أحضر الإقامة السارية ورخصة سعودية أو خليجية'):L('Bring your national ID and a valid licence. Minimum age 21.','أحضر الهوية الوطنية ورخصة سارية · العمر 21 سنة على الأقل')}</p></div>
  ${S.how==='home'?`<div class="field"><label for="fa">${L('Delivery address in Jeddah','عنوان التوصيل في جدة')}</label><input id="fa" value="${S.addr.replace(/"/g,'&quot;')}" placeholder="${L('District and street','الحي والشارع')}"><span class="err" id="ea"></span></div>`:''}`}
 else{const m=mine,mc=car(m.car),d=pick(m.date);b.innerHTML=`<div class="check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h3 id="st">${L('Reserved'+(m.name?', '+m.name.split(' ')[0]:''),'تم الحجز'+(m.name?' يا '+m.name.split(' ')[0]:''))}</h3><p class="sub">${L('Your car is held. The office confirms by phone within minutes.','سيارتك محجوزة · يؤكد المكتب معك هاتفيا خلال دقائق')}</p>
  <div class="ticket"><div class="top"><span class="cap">${T(X.brand)} · ${m.ref}</span><h4>${T(mc.n)}</h4></div><dl>
  <div><dt>${L('Pick up','الاستلام')}</dt><dd>${dfull(d)} · ${t12(m.time)}</dd></div><div><dt>${L('Return','الإرجاع')}</dt><dd>${dfull(new Date(m.ret))}</dd></div>
  <div><dt>${L('Handover','طريقة الاستلام')}</dt><dd>${T(HOW.find(h=>h.id===m.how).n)}</dd></div><div><dt>${L('Total with VAT','الإجمالي مع الضريبة')}</dt><dd>${num(m.all)} ${sar()}</dd></div></dl></div>
  <ol class="nextsteps"><li>${L('The office calls you to confirm','يتصل بك المكتب للتأكيد')}</li><li>${L('You approve the electronic contract on your phone','توافق على العقد الإلكتروني من جوالك')}</li><li>${L('You receive the car and pay','تستلم السيارة وتدفع')}</li></ol>
  <div class="acts"><button class="btn dark" data-ics>${L('Add to calendar','أضف للتقويم')}</button><a class="btn ghost" href="tel:${X.tel}">${L('Call the office','اتصل بالمكتب')}</a><button class="btn ghost" data-cancel>${L('Cancel this reservation','إلغاء الحجز')}</button></div>
  <p class="tiny">${L('Demonstration only. On the live site the reservation reaches the office instantly.','للعرض فقط · في الموقع الفعلي يصل الحجز للمكتب فورا')}</p>`}
 if(S.step===4){sum.style.display='none';return}sum.style.display='';const t=total(S);
 const can=[!!S.date,!!S.car,true,true][S.step];const lbl=S.step===3?L('Confirm reservation','تأكيد الحجز'):L('Continue','متابعة');
 sum.innerHTML=`<div><b>${t?num(t.all)+' '+sar():L('No payment now','لا دفع الآن')}</b>${t?L('with VAT','شامل الضريبة')+' · '+S.n+' '+L('days','يوم')+(t.how?' · '+L('delivery','توصيل')+' '+t.how:'')+(t.ex?' · '+L('extras','إضافات')+' '+num(t.ex):''):L('Pay when you receive the car','الدفع عند استلام السيارة')}</div><button class="btn dark" data-next ${can?'':'disabled'}>${lbl}</button>`}
function next(){if(S.step===0){S.date=$('#fd').value||S.date;S.time=$('#ft').value;S.step=S.car?2:1}
 else if(S.step===1&&S.car)S.step=2;else if(S.step===2)S.step=3;
 else if(S.step===3){const n=$('#fn').value.trim(),p=$('#fp').value.replace(/[\s-]/g,'');let ok=true;$('#en').textContent='';$('#ep').textContent='';
  if(n.length<2){$('#en').textContent=L('Enter your name','اكتب اسمك');ok=false}
  if(!/^(05\d{8}|\+?9665\d{8}|\+\d{9,14})$/.test(p)){$('#ep').textContent=L('Enter a mobile number, for example 05X XXX XXXX','اكتب رقم جوال مثل 05X XXX XXXX');ok=false}
  if(S.how==='home'){S.addr=$('#fa').value.trim();if(S.addr.length<4){$('#ea').textContent=L('Enter the delivery address','اكتب عنوان التوصيل');ok=false}}
  if(!ok)return;store.set('name',n);store.set('phone',p);const t=total(S);
  mine={car:S.car,date:S.date,time:S.time,n:S.n,how:S.how,ret:retOf(S).toISOString(),all:t.all,name:n,ref:X.ref+'-'+String(Date.now()).slice(-5)};store.set('booking',mine);S.step=4;renderMine()}
 render()}
$('#sum').addEventListener('click',e=>{if(e.target.closest('[data-next]')&&!e.target.closest('[disabled]'))next()});
const keep=()=>{if($('#fd')){S.date=$('#fd').value||S.date;S.time=$('#ft').value}if($('#fn')){S.name=$('#fn').value;S.phone=$('#fp').value;if($('#fa'))S.addr=$('#fa').value}};
$('#sbody').addEventListener('click',e=>{const t=e.target;let b;
 if(t.closest('[data-back]')){S.step--;return render()}
 if(b=t.closest('[data-n]')){keep();S.n=Math.max(1,Math.min(60,S.n+ +b.dataset.n));return render()}
 if(b=t.closest('[data-how]')){keep();S.how=b.dataset.how;return render()}
 if(b=t.closest('[data-pick]')){S.car=b.dataset.pick;S.step=2;return render()}
 if(b=t.closest('[data-ex]')){const id=b.dataset.ex;S.ex=S.ex.includes(id)?S.ex.filter(x=>x!==id):[...S.ex,id];return render()}
 if(b=t.closest('[data-idt]')){keep();S.idt=b.dataset.idt;return render()}
 if(t.closest('[data-ics]'))return ics();
 if(t.closest('[data-cancel]')){mine=null;store.set('booking',null);renderMine();dlg.close()}});
$('#sbody').addEventListener('change',e=>{if(e.target.id==='fd'){keep();render()}});
function ics(){const m=mine,c=car(m.car),a=new Date(m.date+'T'+m.time+':00'),z=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',e=new Date(a.getTime()+36e5);
 const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//'+X.key+'//Rental//EN','BEGIN:VEVENT','UID:'+m.ref+'@'+X.key,'DTSTAMP:'+z(new Date()),'DTSTART:'+z(a),'DTEND:'+z(e),'SUMMARY:'+X.brand[0]+' · '+c.n[0],'LOCATION:'+X.loc,'DESCRIPTION:Ref '+m.ref,'END:VEVENT','END:VCALENDAR'].join('\r\n');
 const u=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));const l=document.createElement('a');l.href=u;l.download=X.key+'-rental.ics';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function renderMine(){const b=$('#mine');if(!b)return;b.classList.toggle('on',!!mine);if(mine)b.lastElementChild.textContent=T(car(mine.car).n)+' · '+pick(mine.date).getDate()+' '+T(MN[pick(mine.date).getMonth()])}
$('#lang').addEventListener('click',()=>{lang=lang==='ar'?'en':'ar';store.set('lang',lang);paint();if(dlg.open)render()});
const mb=$('#mbar');if(mb)addEventListener('scroll',()=>mb.classList.toggle('show',scrollY>innerHeight*.7),{passive:true});
if(X.ready)X.ready({open,L:()=>lang});paint();
})();
