(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem('tamo.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('tamo.'+k,JSON.stringify(v))}catch(e){}}};
let lang=store.get('lang','en');
const L=(en,ar)=>lang==='ar'?ar:en;
const CL=[
 {id:'reformer',n:['Reformer Flow','ريفورمر فلو'],d:['Full body work on the reformer. Springs set the load and you set the pace.','تمرين كامل للجسم على الريفورمر · النوابض تحدد المقاومة وأنت تحددين الإيقاع'],lv:['All levels','كل المستويات'],min:50,cap:8,price:150,img:'calling',kind:'r'},
 {id:'wunda',n:['Wunda Chair','وندا تشير'],d:['Mobility, control and stability on the chair. Small moves that reach deep.','مرونة وتحكم وثبات على الكرسي · حركات صغيرة تصل عميقا'],lv:['Some experience','خبرة بسيطة'],min:45,cap:6,price:150,img:'wunda',kind:'c'},
 {id:'flex',n:['Flexibility','المرونة'],d:['Improve your range of motion, release muscle tension and move with more ease.','وسعي مدى حركتك وخففي شد العضلات وتحركي براحة أكبر'],lv:['All levels','كل المستويات'],min:45,cap:8,price:130,img:'flex',kind:'r'},
 {id:'private',n:['Private Session','جلسة خاصة'],d:['One coach and one client. A plan built around your body and your goals.','مدربة واحدة وعميلة واحدة · خطة مبنية على جسمك وأهدافك'],lv:['By appointment','بموعد'],min:55,cap:1,price:350,img:'sweater',kind:'p'}];
const PK=[
 {id:'intro',n:['Intro pass','باقة البداية'],price:299,per:['3 classes','3 حصص'],f:[['For new clients','للعميلات الجدد'],['Valid for 14 days','صالحة 14 يوما'],['Any group class','أي حصة جماعية']]},
 {id:'eight',n:['Eight classes','ثماني حصص'],price:960,per:['8 classes','8 حصص'],feat:1,f:[['120 SAR per class','120 ريال للحصة'],['Valid for 6 weeks','صالحة 6 أسابيع'],['Choose your reformer every time','اختاري جهازك في كل مرة'],['Free reschedule up to 12 hours before','تغيير الموعد مجانا قبل 12 ساعة']]},
 {id:'month',n:['Monthly unlimited','شهري مفتوح'],price:1650,per:['30 days','30 يوما'],f:[['One class every day','حصة كل يوم'],['Priority on the waiting list','أولوية في قائمة الانتظار'],['One guest pass','دعوة ضيفة واحدة']]}];
const DN=[['Sun','الأحد'],['Mon','الاثنين'],['Tue','الثلاثاء'],['Wed','الأربعاء'],['Thu','الخميس'],['Fri','الجمعة'],['Sat','السبت']];
const MN=[['Jan','يناير'],['Feb','فبراير'],['Mar','مارس'],['Apr','أبريل'],['May','مايو'],['Jun','يونيو'],['Jul','يوليو'],['Aug','أغسطس'],['Sep','سبتمبر'],['Oct','أكتوبر'],['Nov','نوفمبر'],['Dec','ديسمبر']];
const TIMES=['07:30','09:00','10:30','12:00','17:00','18:30','19:45'];
const ROT=['reformer','wunda','reformer','flex','reformer','wunda','reformer','flex','private'];
const cls=id=>CL.find(c=>c.id===id);
const rnd=s=>{let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%1000)/1000}};
const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return d});
const key=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const dlabel=(d,i)=>i===0?L('Today','اليوم'):i===1?L('Tomorrow','غدا'):L(...DN[d.getDay()]);
const dfull=d=>L(DN[d.getDay()][0]+' '+d.getDate()+' '+MN[d.getMonth()][0],DN[d.getDay()][1]+' '+d.getDate()+' '+MN[d.getMonth()][1]);
const t12=t=>{let[h,m]=t.split(':').map(Number);const p=h<12?L('am','ص'):L('pm','م');h=h%12||12;return h+':'+String(m).padStart(2,'0')+' '+p};
let mine=store.get('booking',null);
if(mine&&new Date(mine.at)<new Date())mine=null;
function slotsFor(di){const d=days[di],dow=d.getDay(),now=new Date();
 return TIMES.filter((_,i)=>dow===5?i>=4:true).map((t,i)=>{const c=cls(ROT[(i+dow*2)%ROT.length]);const r=rnd(key(d)+t);const taken=new Set();const n=c.cap===1?(r()<.35?1:0):Math.min(c.cap,Math.floor(r()*(c.cap+1.5)));while(taken.size<n)taken.add(1+Math.floor(r()*c.cap));
  const at=new Date(d);const[h,m]=t.split(':');at.setHours(+h,+m);
  if(mine&&mine.day===key(d)&&mine.t===t)taken.add(mine.seat);
  return{t,c,taken,left:c.cap-taken.size,past:at<now,at,di}})}
const find=(di,cid)=>slotsFor(di).filter(s=>!s.past&&s.left>0&&(!cid||s.c.id===cid));
/* ---------- static text ---------- */
function paint(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 $$('[data-en]').forEach(e=>e.innerHTML=e.dataset[lang]);$('#lang').textContent=lang==='ar'?'English':'عربي';
 renderClasses();renderDays();renderSlots();renderPacks();renderQuick();renderMine()}
/* ---------- classes ---------- */
let curC='reformer';
function renderClasses(){$('#clist').innerHTML=CL.map(c=>`<button class="crow" data-c="${c.id}" aria-current="${c.id===curC}"><h3>${L(...c.n)}</h3><p>${L(...c.d)}</p><div class="meta"><b>${c.price} ${L('SAR','ريال')}</b><span>${c.min} ${L('min','دقيقة')} · ${L(...c.lv)}</span></div></button>`).join('');showC(curC,true)}
function showC(id,now){curC=id;const c=cls(id);$$('.crow').forEach(r=>r.setAttribute('aria-current',r.dataset.c===id));const im=$('#cimg');const sw=()=>{im.src='img/'+c.img+'.webp';im.alt=L(...c.n);im.style.opacity=1};if(now)sw();else{im.style.opacity=0;setTimeout(sw,220)}
 $('#ccap').textContent=c.cap===1?L('One to one','جلسة فردية'):L('Up to '+c.cap+' in class','حتى '+c.cap+' في الحصة')}
$('#clist').addEventListener('mouseover',e=>{const r=e.target.closest('.crow');if(r&&r.dataset.c!==curC)showC(r.dataset.c)});
$('#clist').addEventListener('focusin',e=>{const r=e.target.closest('.crow');if(r&&r.dataset.c!==curC)showC(r.dataset.c)});
$('#clist').addEventListener('click',e=>{const r=e.target.closest('.crow');if(r){showC(r.dataset.c);open({c:r.dataset.c})}});
$('#cbook').addEventListener('click',()=>open({c:curC}));
/* ---------- schedule ---------- */
let curD=0;
function renderDays(){$('#days').innerHTML=days.map((d,i)=>`<button class="day" aria-pressed="${i===curD}" data-d="${i}"><span>${dlabel(d,i)}</span><b>${d.getDate()}</b></button>`).join('')}
$('#days').addEventListener('click',e=>{const b=e.target.closest('.day');if(b){curD=+b.dataset.d;renderDays();renderSlots()}});
function renderSlots(){const ss=slotsFor(curD).filter(s=>!s.past);
 $('#slots').innerHTML=ss.length?ss.map(s=>{const me=mine&&mine.day===key(days[curD])&&mine.t===s.t;const full=s.left<=0&&!me;const pct=Math.round((s.c.cap-s.left)/s.c.cap*100);
  return`<div class="slot${me?' booked':''}"><time>${t12(s.t)}</time><div><h4>${L(...s.c.n)}</h4><span>${s.c.min} ${L('min','دقيقة')} · ${L(...s.c.lv)}</span></div>
  <div class="left${s.left<=2&&!full?' few':''}"><span>${me?L('You are in · spot '+mine.seat,'أنت مسجلة · مكان '+mine.seat):full?L('Full','مكتملة'):s.c.cap===1?L('Available','متاحة'):L(s.left+' of '+s.c.cap+' spots left','باقي '+s.left+' من '+s.c.cap)}</span><i><s style="width:${pct}%"></s></i></div>
  ${me?`<button class="btn ghost sm" data-mine>${L('View booking','عرض الحجز')}</button>`:`<button class="btn dark sm" ${full?'disabled':''} data-t="${s.t}">${full?L('Join waitlist','قائمة الانتظار'):L('Reserve','احجزي')}</button>`}</div>`}).join(''):`<p class="lead" style="padding:30px 0">${L('No more classes today. Pick another day.','انتهت حصص اليوم · اختاري يوما آخر')}</p>`}
$('#slots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.mine!==undefined)return open({view:1});const s=slotsFor(curD).find(x=>x.t===b.dataset.t);open({c:s.c.id,di:curD,t:s.t,step:s.c.cap===1?3:2})});
/* ---------- packages ---------- */
function renderPacks(){$('#packs').innerHTML=PK.map(p=>`<div class="pack${p.feat?' feat':''}"><span class="cap">${L(...p.per)}</span><h3>${L(...p.n)}</h3><ul>${p.f.map(f=>`<li>${L(...f)}</li>`).join('')}</ul><div class="price">${p.price.toLocaleString('en')}<small>${L('SAR','ريال')}</small></div><button class="btn ${p.feat?'dark':'light'}" data-p="${p.id}">${L('Start with this','ابدئي بهذه')}</button></div>`).join('')}
$('#packs').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)open({pack:b.dataset.p})});
/* ---------- quick bar ---------- */
function renderQuick(){const qc=$('#qc'),qd=$('#qd');const cv=qc.value||'reformer',dv=qd.value||'0';
 qc.innerHTML=CL.map(c=>`<option value="${c.id}">${L(...c.n)}</option>`).join('');qc.value=cv;
 qd.innerHTML=days.map((d,i)=>`<option value="${i}">${i<2?dlabel(d,i):dfull(d)}</option>`).join('');qd.value=dv;quickTimes()}
function quickTimes(){const ss=find(+$('#qd').value,$('#qc').value);$('#qt').innerHTML=ss.length?ss.map(s=>`<option value="${s.t}">${t12(s.t)} · ${s.c.cap===1?L('open','متاحة'):L(s.left+' left','باقي '+s.left)}</option>`).join(''):`<option value="">${L('No class this day','لا توجد حصة')}</option>`}
$('#qc').addEventListener('change',quickTimes);$('#qd').addEventListener('change',quickTimes);
$('#qb').addEventListener('submit',e=>{e.preventDefault();const t=$('#qt').value,c=$('#qc').value;open(t?{c,di:+$('#qd').value,t,step:cls(c).cap===1?3:2}:{c,di:+$('#qd').value,step:1})});
/* ---------- booking sheet ---------- */
const dlg=$('#dlg');let S={};
function open(o={}){if(o.view&&mine){S={step:4};dlg.showModal();return render()}
 S={step:0,c:null,di:curD,t:null,seat:null,pack:null,name:store.get('name',''),phone:store.get('phone',''),...o};
 if(S.c&&o.step===undefined)S.step=1;if(S.pack&&!S.c)S.step=0;dlg.showModal();render()}
function close(){dlg.close()}
$('#dx').addEventListener('click',close);dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
$$('[data-book]').forEach(b=>b.addEventListener('click',()=>open()));
$('#mine').addEventListener('click',()=>open({view:1}));
const slot=()=>S.t?slotsFor(S.di).find(s=>s.t===S.t):null;
function render(){const b=$('#sbody'),sum=$('#sum');$$('#steps i').forEach((i,n)=>i.classList.toggle('on',n<=Math.min(S.step,3)));b.scrollTop=0;
 const c=S.c&&cls(S.c),pk=S.pack&&PK.find(p=>p.id===S.pack);
 const back=S.step>0&&S.step<4?`<button class="back" data-back>${L('Back','رجوع')}</button>`:'';
 if(S.step===0){b.innerHTML=`<h3 id="st">${L('Which class?','أي حصة؟')}</h3><p class="sub">${pk?L('You picked the '+pk.n[0]+'. Now choose your first class.','اخترت '+pk.n[1]+' · اختاري الآن حصتك الأولى'):L('Every class is capped. You choose your own spot.','كل حصة بعدد محدود وأنت تختارين مكانك')}</p>`+CL.map(x=>`<button class="opt" data-c="${x.id}" aria-pressed="${x.id===S.c}"><b>${L(...x.n)}</b><span>${x.min} ${L('min','دقيقة')} · ${L(...x.lv)}</span><em>${x.price}</em></button>`).join('')}
 else if(S.step===1){const ss=slotsFor(S.di).filter(s=>s.c.id===S.c);
  b.innerHTML=back+`<h3 id="st">${L('When?','متى؟')}</h3><p class="sub">${L(...c.n)} · ${c.min} ${L('min','دقيقة')}</p><div class="days" role="group">${days.map((d,i)=>`<button class="day" data-d="${i}" aria-pressed="${i===S.di}"><span>${dlabel(d,i)}</span><b>${d.getDate()}</b></button>`).join('')}</div>
  <div class="times">${ss.length?ss.map(s=>`<button class="time" data-t="${s.t}" aria-pressed="${s.t===S.t}" ${s.past||s.left<=0?'disabled':''}><b>${t12(s.t)}</b><span>${s.left<=0?L('Full','مكتملة'):c.cap===1?L('Open','متاحة'):L(s.left+' left','باقي '+s.left)}</span></button>`).join(''):`<p class="sub" style="grid-column:1/-1">${L('No '+c.n[0]+' on this day. Try another day.','لا توجد حصة '+c.n[1]+' في هذا اليوم · جربي يوما آخر')}</p>`}</div>`}
 else if(S.step===2){const s=slot();const chair=c.kind==='c';const cols=chair?3:4;
  b.innerHTML=back+`<h3 id="st">${L('Choose your spot','اختاري مكانك')}</h3><p class="sub">${dfull(days[S.di])} · ${t12(S.t)} · ${L(...c.n)}</p>
  <div class="room"><div class="lbl"><span>${L('Mirror wall','جدار المرايا')}</span><span>${L('Windows','النوافذ')}</span></div><div class="grid" style="grid-template-columns:repeat(${cols},1fr)">${[...Array(c.cap)].map((_,i)=>`<button class="seat${chair?' chair':''}" data-s="${i+1}" aria-pressed="${S.seat===i+1}" ${s.taken.has(i+1)?'disabled':''} aria-label="${L('Spot','مكان')} ${i+1}">${i+1}</button>`).join('')}</div><div class="lbl" style="margin:12px 0 0;justify-content:center">${L('Entrance','المدخل')}</div></div>
  <div class="legend"><span><i></i>${L('Free','متاح')}</span><span><i class="t"></i>${L('Taken','محجوز')}</span><span><i class="s"></i>${L('Yours','مكانك')}</span></div>`}
 else if(S.step===3){b.innerHTML=back+`<h3 id="st">${L('Your details','بياناتك')}</h3><p class="sub">${L('We send your confirmation and a reminder two hours before class.','نرسل لك التأكيد وتذكيرا قبل الحصة بساعتين')}</p>
  <div class="field"><label for="fn">${L('Full name','الاسم الكامل')}</label><input id="fn" autocomplete="name" value="${S.name.replace(/"/g,'&quot;')}"><span class="err" id="en"></span></div>
  <div class="field"><label for="fp">${L('Mobile number','رقم الجوال')}</label><input id="fp" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="05X XXX XXXX" value="${S.phone}"><span class="err" id="ep"></span></div>
  <p class="sub" style="margin:6px 0 0">${pk?L('Pay for the '+pk.n[0]+' at the studio or by link. This class is taken from it.','ادفعي قيمة '+pk.n[1]+' في الاستوديو أو عبر رابط · وتخصم هذه الحصة منها'):L('Pay at the studio or use a class from your package.','ادفعي في الاستوديو أو استخدمي حصة من باقتك')}</p>`}
 else{const m=mine,mc=cls(m.c),d=new Date(m.at);b.innerHTML=`<div class="check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h3 id="st">${L('You are booked'+(m.name?', '+m.name.split(' ')[0]:''),'تم حجزك'+(m.name?' يا '+m.name.split(' ')[0]:''))}</h3><p class="sub">${L('See you on the mat. Arrive ten minutes early.','نراك في الاستوديو · احضري قبل الموعد بعشر دقائق')}</p>
  <div class="ticket"><div class="top"><span class="cap">${L('TAMO class pass','بطاقة حصة تامو')} · ${m.ref}</span><h4>${L(...mc.n)}</h4></div><dl>
  <div><dt>${L('Day','اليوم')}</dt><dd>${dfull(d)}</dd></div><div><dt>${L('Time','الوقت')}</dt><dd>${t12(m.t)}</dd></div>
  <div><dt>${mc.kind==='c'?L('Chair','الكرسي'):mc.cap===1?L('Format','النوع'):L('Reformer','الجهاز')}</dt><dd>${mc.cap===1?L('Private','خاصة'):L('No. ','رقم ')+m.seat}</dd></div><div><dt>${L('Payment','الدفع')}</dt><dd>${m.pack?L(...PK.find(p=>p.id===m.pack).n):mc.price+' '+L('SAR at studio','ريال في الاستوديو')}</dd></div></dl></div>
  <div class="acts"><button class="btn dark" data-ics>${L('Add to calendar','أضيفي للتقويم')}</button><a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=TAMO+Pilates+Studio+Jeddah">${L('Get directions','الاتجاهات')}</a><button class="btn ghost" data-cancel>${L('Cancel this booking','إلغاء الحجز')}</button></div>
  <p class="tiny">${L('Demonstration only. On the live site this reaches the studio and the client instantly.','للعرض فقط · في الموقع الفعلي يصل الحجز للاستوديو والعميلة فورا')}</p>`}
 /* summary bar */
 if(S.step===4){sum.style.display='none';return}sum.style.display='';
 const s=slot();const line=[c&&L(...c.n),S.t&&dfull(days[S.di])+' · '+t12(S.t),S.seat&&L('Spot ','مكان ')+S.seat].filter(Boolean).join(' · ');
 const can=[!!S.c,!!S.t,!!S.seat||(c&&c.cap===1),true][S.step];
 const lbl=[L('Continue','متابعة'),L('Continue','متابعة'),L('Continue','متابعة'),L('Confirm booking','تأكيد الحجز')][S.step];
 sum.innerHTML=`<div><b>${pk?pk.price.toLocaleString('en')+' '+L('SAR','ريال'):c?c.price+' '+L('SAR','ريال'):L('Reserve','احجزي')}</b>${line||L('Choose a class to start','اختاري حصة للبدء')}</div><button class="btn dark" data-next ${can?'':'disabled style="opacity:.35"'}>${lbl}</button>`}
function next(){const c=S.c&&cls(S.c);
 if(S.step===0&&S.c){S.step=1;if(!S.t){const f=find(S.di,S.c)[0];}}
 else if(S.step===1&&S.t)S.step=c.cap===1?3:2;
 else if(S.step===2&&S.seat)S.step=3;
 else if(S.step===3){const n=$('#fn').value.trim(),p=$('#fp').value.replace(/[\s-]/g,'');let ok=true;$('#en').textContent='';$('#ep').textContent='';
  if(n.length<2){$('#en').textContent=L('Enter your name','اكتبي اسمك');ok=false}
  if(!/^(05\d{8}|\+?9665\d{8})$/.test(p)){$('#ep').textContent=L('Enter a Saudi mobile number that starts with 05','اكتبي رقم جوال سعودي يبدأ بـ 05');ok=false}
  if(!ok)return;store.set('name',n);store.set('phone',p);const s=slot();
  mine={c:S.c,day:key(days[S.di]),t:S.t,at:s.at.toISOString(),seat:S.seat||1,pack:S.pack,name:n,ref:'TM-'+String(Date.now()).slice(-5)};store.set('booking',mine);S.step=4;renderSlots();renderMine();quickTimes()}
 render()}
$('#sum').addEventListener('click',e=>{if(e.target.closest('[data-next]')&&!e.target.closest('[disabled]'))next()});
$('#sbody').addEventListener('click',e=>{const t=e.target;let b;
 if(t.closest('[data-back]')){S.step=S.step===3&&cls(S.c).cap===1?1:S.step-1;return render()}
 if(b=t.closest('.opt')){S.c=b.dataset.c;S.t=null;S.seat=null;S.step=1;return render()}
 if(b=t.closest('.day')){S.di=+b.dataset.d;S.t=null;S.seat=null;return render()}
 if(b=t.closest('.time')){S.t=b.dataset.t;S.seat=null;S.step=cls(S.c).cap===1?3:2;return render()}
 if(b=t.closest('.seat')){S.seat=+b.dataset.s;return render()}
 if(t.closest('[data-ics]'))return ics();
 if(t.closest('[data-cancel]')){mine=null;store.set('booking',null);renderSlots();renderMine();quickTimes();close()}});
$('#sbody').addEventListener('keydown',e=>{if(e.key==='Enter'&&S.step===3){e.preventDefault();next()}});
function ics(){const m=mine,c=cls(m.c),a=new Date(m.at),z=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',e=new Date(a.getTime()+c.min*6e4);
 const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TAMO//Class//EN','BEGIN:VEVENT','UID:'+m.ref+'@tamo','DTSTAMP:'+z(new Date()),'DTSTART:'+z(a),'DTEND:'+z(e),'SUMMARY:TAMO · '+c.n[0],'LOCATION:TAMO Pilates Studio\\, Saud Al Faisal St\\, Al Khalidiyah\\, Jeddah','DESCRIPTION:Spot '+m.seat+' · Ref '+m.ref,'BEGIN:VALARM','TRIGGER:-PT2H','ACTION:DISPLAY','DESCRIPTION:TAMO class','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const u=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));const l=document.createElement('a');l.href=u;l.download='tamo-class.ics';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function renderMine(){const b=$('#mine');b.classList.toggle('on',!!mine);if(mine){const d=new Date(mine.at);b.lastElementChild.textContent=L(DN[d.getDay()][0],DN[d.getDay()][1])+' '+t12(mine.t)}}
/* ---------- misc ---------- */
$('#lang').addEventListener('click',()=>{lang=lang==='ar'?'en':'ar';store.set('lang',lang);paint();if(dlg.open)render()});
const mb=$('#mbar');addEventListener('scroll',()=>mb.classList.toggle('show',scrollY>innerHeight*.7),{passive:true});
paint();
})();
