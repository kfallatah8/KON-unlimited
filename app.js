/* ميدان كُن v2 */
const SB='https://brizppbqttdxhvorzvtc.supabase.co',KEY='sb_publishable_2cAbZ8ntpw-GFgzBrxVmag_eahu5g4I',SEED_V=2;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STN=Object.fromEntries(STAGES),SIDX=Object.fromEntries(STAGES.map((s,i)=>[s[0],i]));
const OPEN=l=>!['won','lost'].includes(l.stage);

/* ---------- state + sync ---------- */
let S={code:null,me:null,docs:{},since:null,out:[],online:true,tab:'today',
 f:{lead:'mine',stage:'all',q:'',view:'list',task:'mine',tpl:'wa',lib:'msg',sector:'all'},demo:false};
try{const s=JSON.parse(localStorage.getItem('hub')||'{}');Object.assign(S,{code:s.code||null,me:s.me||null,docs:s.docs||{},since:s.since||null,out:s.out||[]});if(s.f)Object.assign(S.f,s.f,{q:''})}catch(e){}
if(new URLSearchParams(location.search).has('demo'))S.demo=true;
const save=()=>{try{localStorage.setItem('hub',JSON.stringify({code:S.code,me:S.me,docs:S.docs,since:S.since,out:S.out,f:S.f}))}catch(e){}};
const uid=p=>p+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const all=k=>Object.values(S.docs).filter(d=>d.kind===k&&!d.deleted).map(d=>d.data);
const get=id=>{const d=id&&S.docs[id];return d&&!d.deleted?d.data:null};
const me=()=>get(S.me);
const first=m=>m?m.name.split(' ')[0]:'';
function put(kind,data){data.id=data.id||uid(kind[0]);data.upd=new Date().toISOString();S.docs[data.id]={id:data.id,kind,data,deleted:false};S.out=S.out.filter(o=>o.id!==data.id);S.out.push({id:data.id,kind,data,deleted:false});save();flush();return data}
function del(id){const d=S.docs[id];if(!d)return;d.deleted=true;S.out=S.out.filter(o=>o.id!==id);S.out.push({id,kind:d.kind,data:d.data,deleted:true});save();flush()}
async function rpc(fn,body){
 if(S.demo)return fn==='hub_pull'?{now:new Date().toISOString(),docs:[]}:{now:new Date().toISOString()};
 const r=await fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok){const e=new Error(await r.text());e.status=r.status;throw e}
 const j=await r.json();if(j&&j.error){const e=new Error(j.error);e.status=401;throw e}return j;
}
let flushing=false;
async function flush(){
 if(flushing||!S.out.length||!S.code)return;flushing=true;
 const batch=S.out.slice(0,200);
 try{await rpc('hub_push',{p_code:S.code,p_docs:batch,p_by:first(me())||null});const ids=new Set(batch.map(b=>b.id+b.data.upd));S.out=S.out.filter(o=>!ids.has(o.id+o.data.upd));S.online=true;save()}
 catch(e){S.online=false;if(e.status===401){S.code=null;save();render()}}
 flushing=false;dotUpd();if(S.out.length&&S.online)setTimeout(flush,50);
}
async function pull(){
 if(!S.code)return 0;
 try{const r=await rpc('hub_pull',{p_code:S.code,p_since:S.since});
  for(const d of r.docs){if(S.out.some(o=>o.id===d.id))continue;S.docs[d.id]={id:d.id,kind:d.kind,data:d.data,deleted:d.deleted}}
  S.since=r.now;S.online=true;save();return r.docs.length}
 catch(e){S.online=false;if(e.status===401){S.code=null;save();render()}return 0}
 finally{dotUpd()}
}
function dotUpd(){const d=$('#dot');if(d){d.className='dot'+(S.online?'':' off');$('#dotT').textContent=S.online?(S.out.length?'يحفظ…':'متزامن'):'بدون نت، محفوظ في جهازك'}}
function toast(t,undo){const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>${undo?'<button id="undo">تراجع</button>':''}`;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),undo?6000:2600);
 if(undo)$('#undo').onclick=()=>{undo();e.classList.remove('on');toast('رجعناه زي ما كان')}}
/* snapshot the store, run a change, offer undo */
function txn(label,fn,after){const before=JSON.parse(JSON.stringify(S.docs));fn();toast(label,()=>{for(const id of Object.keys(S.docs)){const b=before[id],n=S.docs[id];if(!b){if(!n.deleted)del(id)}else if(JSON.stringify(b.data)!==JSON.stringify(n.data)||b.deleted!==n.deleted){if(b.deleted)del(id);else put(b.kind,JSON.parse(JSON.stringify(b.data)))}}closeSheet();render();after&&after()})}

/* ---------- dates + numbers ---------- */
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const iso=d=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
const today=()=>iso(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const daysSince=s=>s?Math.floor((Date.now()-new Date(s).getTime())/864e5):999;
const weekStart=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+1)%7));return d};/* Saturday */
const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const fmtD=s=>{if(!s)return'';const t=today();if(s===t)return'اليوم';if(s===addDays(1))return'بكرة';if(s===addDays(-1))return'أمس';const d=new Date(s+'T12:00');const diff=Math.round((d-new Date(t+'T12:00'))/864e5);if(diff>1&&diff<7)return WD[d.getDay()];return ar(d.getDate())+'/'+ar(d.getMonth()+1)};
const fmtT=t=>{if(!t)return'';let[h,m]=t.split(':').map(Number);const pm=h>=12;h=h%12||12;return ar(h)+(m?':'+ar(String(m).padStart(2,'0')):'')+(pm?' م':' ص')};
const hijri=()=>{try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long'}).format(new Date())}catch(e){return''}};
const greg=()=>new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
const money=n=>n?ar(Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'٬'))+' ر.س':'';
const plural=(n,one,two,few,many)=>n===1?one:n===2?two:ar(n)+' '+(n>2&&n<11?few:many);
const phoneIntl=p=>{let x=String(p||'').replace(/[^\d+]/g,'').replace(/^\+/,'');if(x.startsWith('00'))x=x.slice(2);if(x.startsWith('05'))x='966'+x.slice(1);else if(x.startsWith('5')&&x.length===9)x='966'+x;return x};

/* ---------- seed + migrations ---------- */
function seed(){
 const have=new Set(all('member').map(m=>m.id));
 if(!have.size)SEED_MEMBERS.forEach(([id,name,g,role,pod,t])=>put('member',{id,name,g,role,pod,t}));
 else all('member').forEach(m=>{if(!m.pod){const s=SEED_MEMBERS.find(x=>x[0]===m.id);m.pod=s?s[4]:(m.g==='f'?'women':'men');put('member',m)}});
 SEED_TPL.forEach(([id,type,title,body,tip])=>{const ex=get(id);if(!ex||(!ex.edited&&(ex.v||1)<SEED_V))put('tpl',{id,type,title,body,tip,v:SEED_V})});
}

/* ---------- scoring ---------- */
function acts(f){return all('act').filter(f)}
function weekActs(mid){const ws=weekStart().getTime();return acts(a=>(!mid||a.by===mid)&&new Date(a.at).getTime()>=ws)}
function dayActs(mid,day){return acts(a=>a.by===mid&&iso(a.at)===day)}
const isTouch=a=>['call','wa','email'].includes(a.t)||(a.t==='outcome'&&a.o);
const touches=a=>new Set(a.filter(isTouch).map(x=>(x.lead||x.id)+iso(x.at))).size;
function score(mid,list){const a=list||weekActs(mid);return{calls:touches(a),meets:a.filter(x=>x.o==='meet').length,deals:a.filter(x=>x.o==='won').length,tasks:a.filter(x=>x.t==='task').length}}
function streak(mid){const days=new Set(acts(a=>a.by===mid&&isTouch(a)).map(a=>iso(a.at)));let n=0;const d=new Date();if(!days.has(iso(d)))d.setDate(d.getDate()-1);while(days.has(iso(d))){n++;d.setDate(d.getDate()-1)}return n}
function lastTouch(l){const a=acts(x=>x.lead===l.id&&(isTouch(x)||x.t==='outcome'));return a.length?a.map(x=>x.at).sort().pop():null}
/* priority score 0-100: how much this client deserves your next minute */
function heat(l){
 if(!OPEN(l))return 0;let s={hot:38,warm:24,cold:10}[l.pri]??22;
 s+=[0,6,22,26][SIDX[l.stage]]||0;
 const t=today();if(l.next&&l.next<t)s+=Math.min(18,6+daysSince(l.next)*2);else if(l.next===t)s+=12;
 const lt=lastTouch(l);const idle=daysSince(lt||l.created);if(l.stage!=='new'&&idle>5)s+=8;
 if(l.stage==='new'&&!lt)s+=6;if(l.value)s+=Math.min(8,Math.log10(l.value+1)*1.6);
 if(l.meetAt&&l.meetAt>=t)s+=6;return Math.max(1,Math.min(99,Math.round(s)));
}
function log(t,lead,extra={}){return put('act',Object.assign({t,lead:lead||null,by:S.me,at:new Date().toISOString()},extra))}
function fill(body,lead){const m=me()||{},L=lead||{};return String(body||'').replaceAll('{الاسم}',L.contact||L.name||'').replaceAll('{الشركة}',L.company||L.name||'').replaceAll('{أنا}',m.name||'').replaceAll('{الموعد}',L.meetAt?fmtD(L.meetAt)+(L.meetTime?' الساعة '+fmtT(L.meetTime):''):'').replaceAll('{الخطوة}',L.nextNote||'')}
const greet=m=>{const h=new Date().getHours();return(h<5?'ليلة سعيدة':h<12?'صباح الخير':'مساء الخير')+' يا '+first(m)};

/* ---------- gate ---------- */
function gate(){
 $('#app').innerHTML=`<div class="gate"><div class="brand" style="font-size:36px;justify-content:center"><i>كُن</i>ميدان كُن</div>
 <p class="muted" style="text-align:center;margin:8px 0 30px">مكان الفريق للعملاء والمهام والنتائج</p>
 <label for="pin">رمز الفريق</label><input id="pin" class="pin" inputmode="numeric" autocomplete="one-time-code" maxlength="12">
 <button class="btn gold block" style="margin-top:16px" id="go">ادخل</button><p id="err" class="small" style="color:var(--bad);text-align:center;min-height:1.7em"></p></div>`;
 const go=async()=>{const c=$('#pin').value.trim();if(!c)return;$('#go').textContent='لحظة…';$('#go').disabled=true;
  try{await rpc('hub_pull',{p_code:c,p_since:'2999-01-01'});S.code=c;S.since=null;save();await pull();seed();render()}
  catch(e){$('#go').textContent='ادخل';$('#go').disabled=false;$('#err').textContent=String(e.message).includes('locked')?'محاولات كثيرة، جرب بعد ١٠ دقايق':(e.status?'الرمز غير صحيح':'ما فيه اتصال، جرب مرة ثانية')}};
 $('#go').onclick=go;$('#pin').onkeydown=e=>{if(e.key==='Enter')go()};$('#pin').focus();
}
function whoAmI(){
 const ms=all('member').sort((a,b)=>a.name.localeCompare(b.name,'ar'));
 $('#app').innerHTML=`<div class="gate"><h1>مين أنت؟</h1><p class="muted">اختر اسمك مرة وحدة، والتطبيق يتذكرك على هذا الجهاز</p>
 <div class="who">${ms.map(m=>`<button class="btn" data-id="${m.id}"><span>${esc(m.name)}</span><span class="tiny muted">${esc(m.role||'')}</span></button>`).join('')}</div>
 <button class="btn ghost block" style="margin-top:14px" id="addMe">اسمي مو موجود، أضفني</button></div>`;
 $$('.who button').forEach(b=>b.onclick=()=>{S.me=b.dataset.id;save();render()});
 $('#addMe').onclick=()=>memberForm(null,true);
}

/* ---------- shell ---------- */
const TABS=[['today','اليوم',I.home],['leads','العملاء',I.user],['tasks','المهام',I.task],['lib','الأدوات',I.tools],['team','الفريق',I.people]];
function dueCount(){const t=today();return all('task').filter(x=>!x.done&&x.to===S.me&&x.due&&x.due<=t).length+all('lead').filter(l=>l.owner===S.me&&OPEN(l)&&l.next&&l.next<=t).length}
function render(){
 if(!S.code)return gate();
 if(!me())return whoAmI();
 const dc=dueCount();
 $('#app').innerHTML=`<aside class="side"><div class="brand"><i>كُن</i>ميدان كُن</div>${TABS.map(([k,n,ic])=>`<button data-t="${k}" class="${S.tab===k?'on':''}">${ic}${n}${k==='today'&&dc?`<span class="badge">${ar(dc)}</span>`:''}</button>`).join('')}
 <div class="cta"><div class="keys"><b>اختصارات</b><span><kbd>P</kbd> ساعة الإنجاز</span><span><kbd>N</kbd> عميل جديد</span><span><kbd>T</kbd> مهمة</span><span><kbd>/</kbd> بحث</span></div><button class="btn gold block" id="sideP">${I.bolt} ابدأ ساعة الإنجاز</button><button class="btn ghost block" style="margin-top:8px" id="sideQ">+ إجراء سريع</button></div></aside>
 <div class="top"><div class="brand"><i>كُن</i>ميدان كُن</div><button class="sbox" id="srch2">${I.search}<span>ابحث في العملاء والمهام والرسائل</span><kbd>⌘K</kbd></button><div class="topacts"><div class="sync"><span id="dotT"></span><span id="dot" class="dot"></span></div><button class="ib" id="srch" aria-label="بحث">${I.search}</button></div></div>
 <main class="wrap" id="main"></main>
 <button class="fab" id="fab" aria-label="إجراء سريع">+</button>
 <nav class="tabs">${TABS.map(([k,n,ic])=>`<button data-t="${k}" class="${S.tab===k?'on':''}">${ic}${n}${k==='today'&&dc?`<span class="badge">${ar(dc)}</span>`:''}</button>`).join('')}</nav>`;
 $$('[data-t]').forEach(b=>b.onclick=()=>{closeSheet();S.tab=b.dataset.t;save();render();scrollTo(0,0)});
 $('#fab').onclick=quick;$('#sideQ').onclick=quick;$('#sideP').onclick=()=>power();$('#srch').onclick=search;$('#srch2').onclick=search;
 ({today:vToday,leads:vLeads,tasks:vTasks,lib:vLib,team:vTeam})[S.tab]();dotUpd();
}
function ringSvg(v,t){const p=Math.min(1,t?v/t:0),r=35,c=2*Math.PI*r;return`<svg viewBox="0 0 86 86" role="img" aria-label="${v} من ${t}"><circle cx="43" cy="43" r="${r}" fill="none" stroke="#0C363A" stroke-width="7"/><circle cx="43" cy="43" r="${r}" fill="none" stroke="${p>=1?'#86CFAF':'#D8BE86'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c*p} ${c}" opacity="${p?1:0}" transform="rotate(-90 43 43)"/><text x="43" y="51" text-anchor="middle" fill="#F4EEE2" font-size="22" font-weight="700" font-family="IBM Plex Sans Arabic">${ar(v)}</text></svg>`}

/* ---------- today ---------- */
function nextActions(){
 const t=today(),items=[];
 all('task').filter(x=>!x.done&&x.to===S.me).forEach(x=>items.push({k:'task',id:x.id,h:x.pri==='high'?70:45,late:x.due&&x.due<t,due:x.due,title:x.title,sub:(x.due?fmtD(x.due):'بدون موعد')+(get(x.lead)?'، '+get(x.lead).name:'')}));
 all('lead').filter(l=>l.owner===S.me&&OPEN(l)&&((l.next&&l.next<=t)||(l.stage==='new'&&!l.next))).forEach(l=>items.push({k:'lead',id:l.id,h:heat(l),late:l.next&&l.next<t,due:l.next,title:(l.stage==='new'?'أول تواصل مع ':'تابع ')+l.name,sub:l.nextNote||STN[l.stage]}));
 all('lead').filter(l=>l.owner===S.me&&l.meetAt===t).forEach(l=>items.push({k:'lead',id:l.id,h:95,late:false,due:t,title:'موعد اليوم مع '+l.name,sub:(l.meetTime?fmtT(l.meetTime)+'، ':'')+'جهز أسئلة الاجتماع'}));
 return items.filter(x=>x.k==='lead'||!x.due||x.due<=addDays(1)).sort((a,b)=>(b.late-a.late)||(b.h-a.h));
}
function powerQueue(){const t=today();return all('lead').filter(l=>l.owner===S.me&&OPEN(l)&&(!l.next||l.next<=t)).sort((a,b)=>heat(b)-heat(a)).slice(0,12).map(l=>l.id)}
function daysLeft(){const d=new Date().getDay();return d===5?1:Math.max(1,(4-d+7)%7+1)}/* to Thursday */
function vToday(){
 const m=me(),s=score(S.me),t=m.t||{calls:20,meets:5,deals:1},na=nextActions(),st=streak(S.me),q=powerQueue();
 const todayS=score(S.me,dayActs(S.me,today()));const left=Math.max(0,(t.calls||0)-s.calls);
 const post=all('post').sort((a,b)=>b.at.localeCompare(a.at))[0];
 const myOpen=all('lead').filter(l=>l.owner===S.me&&OPEN(l));const pipeVal=myOpen.reduce((a,l)=>a+(+l.value||0),0);
 const meets=all('lead').filter(l=>l.owner===S.me&&l.meetAt&&l.meetAt>=today()).sort((a,b)=>(a.meetAt+(a.meetTime||'')).localeCompare(b.meetAt+(b.meetTime||''))).slice(0,3);
 $('#main').innerHTML=`<div class="hero"><div class="date">${greg()}${hijri()?' | '+hijri():''}</div><h1>${esc(greet(m))}</h1>
 <p class="muted">${na.length?`عندك ${plural(na.length,'خطوة وحدة','خطوتين','خطوات','خطوة')} اليوم. ابدأ بالأولى بس`:'ما عندك شي متأخر. وقت ممتاز تفتح باب جديد'}${st>1?`، و${ar(st)} أيام ورا بعض وأنت شغال`:''}</p></div>
 ${post&&daysSince(post.at)<4?`<div class="post"><div class="who2">${I.megaphone.replace('<svg','<svg style="width:18px;height:18px;vertical-align:-3px"')} رسالة اليوم من ${esc(first(get(post.by)))}</div><div style="margin-top:6px">${esc(post.text)}</div></div>`:''}
 ${!localStorage.getItem('hub-intro')&&!acts(a=>a.by===S.me).length?`<div class="card intro"><div class="row between"><h3>ابدأ في ثلاث خطوات</h3><button class="ib" id="introX" aria-label="إخفاء">×</button></div>
 <ol><li><b>حط عملاءك.</b> أضف عميل أو الصق قائمة كاملة من إكسل</li><li><b>ابدأ ساعة الإنجاز.</b> عميل ورا عميل، والتطبيق يرتب لك الأولوية ويعطيك السكربت</li><li><b>سجل النتيجة دايما.</b> التطبيق يحدد المتابعة ويذكرك، وآخر اليوم ترسل تقريرك بضغطة</li></ol></div>`:''}
 <div class="dgrid"><div>
 <div class="card lux"><div class="focus"><div class="big">${ar(q.length)}</div><div class="f1"><h3>ساعة الإنجاز</h3><div class="small muted">${q.length?`${plural(q.length,'عميل واحد','عميلين','عملاء','عميل')} جاهزين الحين، مرتبين حسب الأولوية. واحد ورا الثاني بدون تشتيت`:'ما فيه عملاء ينتظرون. أضف عملاء أو خذ من اللي بدون مسؤول'}</div></div></div>
 <button class="btn gold block" style="margin-top:14px" id="pw" ${q.length?'':'disabled'}>${I.bolt} ابدأ الحين</button></div>
 <div class="sec"><div class="sech"><h2>الخطوة الجاية</h2><span class="tiny muted">الأهم أول</span></div>
 <div class="card list">${na.length?na.slice(0,7).map(x=>`<div class="it" data-k="${x.k}" data-id="${x.id}"><div class="av">${x.k==='task'?I.task:I.user}</div><div class="f1"><b>${esc(x.title)}</b><div class="small muted">${x.late?'<span class="tag late">متأخر</span>':''}${esc(x.sub)}</div></div>${x.k==='lead'?`<div class="heat"><b class="${x.h>=70?'badc':x.h>=45?'gold':''}">${ar(x.h)}</b><span>أولوية</span></div>`:''}</div>`).join(''):'<div class="empty">كل شي ماشي تمام</div>'}</div></div>
 </div><div>
 <div class="card"><div class="row between"><h3>هدف الأسبوع</h3><span class="tiny muted">من السبت للخميس</span></div>
 <div class="ring" style="margin-top:10px">
  <div>${ringSvg(s.calls,t.calls)}<div class="tiny muted">تواصل من ${ar(t.calls||0)}</div></div>
  <div>${ringSvg(s.meets,t.meets)}<div class="tiny muted">مواعيد من ${ar(t.meets||0)}</div></div>
  <div>${ringSvg(s.deals,t.deals)}<div class="tiny muted">صفقات من ${ar(t.deals||0)}</div></div></div>
  <p class="small ${left?'muted':'okc'}" style="margin:12px 0 0;text-align:center">${left?`باقي ${ar(left)} تواصل. ${ar(Math.ceil(left/daysLeft()))} في اليوم تكفي`:'وصلت هدف التواصل. أي زيادة الحين مكسب'}</p></div>
 <div class="card"><div class="stats"><div><b>${ar(todayS.calls)}</b><span>تواصل اليوم</span></div><div><b>${ar(myOpen.length)}</b><span>عملاء مفتوحين</span></div><div><b>${ar(meets.length)}</b><span>مواعيد جاية</span></div><div><b>${ar(s.deals)}</b><span>صفقات الأسبوع</span></div></div>
 ${pipeVal?`<p class="tiny muted" style="text-align:center;margin:10px 0 0">القيمة المتوقعة لعملائك المفتوحين ${money(pipeVal)}، للمتابعة الداخلية فقط</p>`:''}</div>
 ${meets.length?`<div class="card list"><h3>مواعيدك الجاية</h3>${meets.map(l=>`<div class="it" data-k="lead" data-id="${l.id}"><div class="av">${I.cal}</div><div class="f1"><b>${esc(l.name)}</b><div class="small muted">${fmtD(l.meetAt)}${l.meetTime?'، '+fmtT(l.meetTime):''}${l.meetPlace?'، '+esc(l.meetPlace):''}</div></div></div>`).join('')}</div>`:''}
 </div></div>
 <div class="sec"><h2>أدواتك السريعة</h2><div class="grid" style="margin-top:12px">${widgets()}</div></div>
 <button class="btn ghost block sec" id="eod">${I.report} تقرير نهاية اليوم</button>`;
 $$('#main .it').forEach(e=>e.onclick=()=>e.dataset.k==='task'?taskForm(get(e.dataset.id)):leadSheet(e.dataset.id));
 if($('#pw'))$('#pw').onclick=()=>power();if($('#introX'))$('#introX').onclick=()=>{localStorage.setItem('hub-intro',1);vToday()};$('#eod').onclick=eodReport;bindWidgets();
}
const W=[['power','ساعة الإنجاز',I.bolt],['call','اتصال',I.call],['wa','واتساب',I.wa],['email','إيميل',I.mail],['newlead','عميل جديد',I.user],['newtask','مهمة',I.task],['script','السكربتات',I.script],['obj','الاعتراضات',I.shield],['qbank','أسئلة الاجتماع',I.q],['offers','العروض',I.gift],['services','خدماتنا',I.star],['mind','علم الإقناع',I.brain],['res','المصادر',I.link],['report','تقرير اليوم',I.report],['post','رسالة للفريق',I.megaphone]];
const widgets=()=>W.map(([k,n,ic])=>`<button class="wd" data-w="${k}">${ic}${n}</button>`).join('');
function bindWidgets(){$$('[data-w]').forEach(b=>b.onclick=()=>widget(b.dataset.w))}
function widget(k){
 if(k==='power')return power();if(k==='newlead')return leadForm();if(k==='newtask')return taskForm();if(k==='report')return eodReport();if(k==='post')return postForm();
 if(k==='call'||k==='wa'||k==='email')return pickLead(k);
 const map={script:['msg','call'],obj:['msg','obj'],qbank:['qbank'],offers:['offers'],services:['services'],mind:['mind'],res:['res']}[k];
 closeSheet();S.tab='lib';S.f.lib=map[0];if(map[1])S.f.tpl=map[1];save();render();scrollTo(0,0);
}
function quick(){openSheet(`<h2>إيش تبغى تسوي؟</h2><div class="grid" style="margin-top:14px">${widgets()}</div>`);bindWidgets()}

/* ---------- power hour: one client at a time ---------- */
function power(queue,i=0,done=0){
 queue=queue||powerQueue();if(!queue.length)return toast('ما فيه عملاء جاهزين الحين');
 if(i>=queue.length){closeSheet();render();return toast(`خلصت ${plural(done,'عميل واحد','عميلين','عملاء','عميل')}. شغل نظيف`)}
 const l=get(queue[i]);if(!l||!OPEN(l))return power(queue,i+1,done);
 const tp=all('tpl').find(t=>t.id===(l.stage==='new'?'t-call1':'t-call2'))||all('tpl').find(t=>t.type==='call');
 const lt=lastTouch(l),o=OUT;
 openSheet(`<div class="cm"><div class="row between"><span class="tiny muted">ساعة الإنجاز، ${ar(i+1)} من ${ar(queue.length)}</span><span class="tag ${l.pri}">أولوية ${ar(heat(l))}</span></div>
 <div class="prog"><i style="width:${(i/queue.length)*100}%"></i></div>
 <div class="lead">${esc(l.name)}</div><div class="muted">${[l.contact,l.sector,STN[l.stage],lt?'آخر تواصل '+fmtD(iso(lt)):'ما تواصلنا للحين'].filter(Boolean).map(esc).join('، ')}</div>
 ${l.nextNote?`<div class="tip">المطلوب: ${esc(l.nextNote)}</div>`:''}${l.notes?`<p class="small muted">${esc(l.notes)}</p>`:''}
 <div class="acts"><button class="btn" id="cC">${I.call}اتصال</button><button class="btn" id="cW">${I.wa}واتساب</button><button class="btn" id="cE">${I.mail}إيميل</button></div>
 ${kit(l,false)}
 ${tp?`<details ${l.stage==='new'?'open':''}><summary class="gold" style="cursor:pointer;font-weight:600">${esc(tp.title)}</summary><div class="tpl" style="margin-top:8px">${esc(fill(tp.body,l))}</div>${tp.tip?`<div class="tip">${esc(tp.tip)}</div>`:''}</details>`:''}
 <h3 style="margin-top:16px">إيش صار؟</h3><div class="chips wr">${o.map(x=>`<button class="chip" data-o="${x[0]}">${x[1]}</button>`).join('')}</div>
 <div id="cmNext" class="hide"><label>المتابعة الجاية</label><div class="chips">${[[1,'بكرة'],[2,'بعد يومين'],[3,'بعد ٣ أيام'],[7,'أسبوع']].map(([d,n])=>`<button class="chip" data-nd="${d}">${n}</button>`).join('')}</div><input type="date" id="cD">
 <div id="cmMeet" class="hide"><div class="two"><div><label>يوم الموعد</label><input type="date" id="cMD"></div><div><label>الساعة</label><input type="time" id="cMT" value="11:00"></div></div></div>
 <label>ملاحظة سريعة</label><input id="cN" placeholder="أهم شي قاله"></div>
 <div class="row" style="margin-top:16px"><button class="btn ghost f1" id="cSkip">تخطي</button><button class="btn gold f1" id="cSave" disabled>احفظ والتالي</button></div></div>`);
 const via=k=>{if(k==='call'){if(!l.phone)return toast('ما فيه رقم جوال');log('call',l.id);location.href='tel:'+l.phone.replace(/\s/g,'')}else tplPick(k,l,()=>power(queue,i,done))};
 $('#cC').onclick=()=>via('call');$('#cW').onclick=()=>via('wa');$('#cE').onclick=()=>via('email');
 let pick=null;
 $$('[data-o]').forEach(b=>b.onclick=()=>{$$('[data-o]').forEach(x=>x.classList.remove('on'));b.classList.add('on');pick=OUT.find(x=>x[0]===b.dataset.o);
  $('#cmNext').classList.remove('hide');$('#cmMeet').classList.toggle('hide',pick[0]!=='meet');$('#cD').value=pick[2]?addDays(pick[2]):'';if(pick[0]==='meet')$('#cMD').value=addDays(2);$('#cSave').disabled=false});
 $$('[data-nd]').forEach(b=>b.onclick=()=>$('#cD').value=addDays(+b.dataset.nd));
 $('#cSkip').onclick=()=>power(queue,i+1,done);
 $('#cSave').onclick=()=>{saveOutcome(l,pick,{next:$('#cD').value,note:$('#cN').value.trim(),meetAt:$('#cMD')?.value,meetTime:$('#cMT')?.value});power(queue,i+1,done+1)};
}
function saveOutcome(l,pick,{next,nextNote,note,meetAt,meetTime,place,seq}){
 const before=l.stage;
 if(['lost','won'].includes(pick[3])||SIDX[pick[3]]>SIDX[l.stage])l.stage=pick[3];
 l.next=next||null;if(nextNote!==undefined)l.nextNote=nextNote;if(!l.owner)l.owner=S.me;
 if(pick[0]==='meet'){l.meetAt=meetAt||addDays(2);l.meetTime=meetTime||'';if(place)l.meetPlace=place;l.next=l.meetAt;l.nextNote='الموعد'+(l.meetTime?' الساعة '+fmtT(l.meetTime):'')}
 if(pick[0]==='no')l.nextNote='نرجع له بعد شهر بلطف';
 put('lead',l);log('outcome',l.id,{o:pick[0],note});
 if((seq??true)&&before==='new'&&['noans','later','info'].includes(pick[0])&&!l.seq)startSeq(l);
 
}
/* follow-up cadence after the first touch */
const SEQ=[[2,'call','اتصال متابعة'],[5,'email','إيميل فيه القراءة أو قيمة'],[9,'wa','آخر متابعة بلطف']];
function startSeq(l){SEQ.forEach(([d,ch,t])=>put('task',{title:t+': '+l.name,to:l.owner||S.me,from:S.me,due:addDays(d),pri:'norm',lead:l.id,ch,seq:true,created:new Date().toISOString()}));l.seq=true;put('lead',l)}

/* psychology layer: what they live with, and the smartest next move */
function kit(l,open){const k=SECTOR_KIT[l.sector]||SECTOR_KIT['أخرى'];
 return`<details class="kit" ${open?'open':''}><summary>${I.brain}<span>قبل ما تتواصل مع ${esc(l.name)}</span></summary>
 <dl><dt>غالبا يعيشون مع</dt><dd>${k.p}</dd><dt>افتح بسؤال</dt><dd class="gold">«${k.q}»</dd><dt>القيمة لهم</dt><dd>${k.v}</dd><dt>القيمة لعملائهم</dt><dd>${k.c}</dd></dl></details>`}
function coach(l){const c=STAGE_COACH[l.stage];if(!c)return'';return`<div class="coach"><div><span class="tiny muted">إيش يحس الحين</span><p>${c[0]}</p></div><div><span class="tiny gold">الخطوة الأذكى</span><p>${c[1]}</p></div></div>${OPEN(l)?kit(l,false):''}`}

/* ---------- leads ---------- */
function filtLeads(){
 const f=S.f,q=f.q.trim();let L=all('lead');
 if(f.lead==='mine')L=L.filter(l=>l.owner===S.me);else if(f.lead==='pool')L=L.filter(l=>!l.owner);else if(f.lead==='women')L=L.filter(l=>l.pod==='women');
 if(f.sector!=='all')L=L.filter(l=>l.sector===f.sector);
 if(q)L=L.filter(l=>[l.name,l.company,l.contact,l.phone,l.email,l.sector,(l.tags||[]).join(' ')].join(' ').toLowerCase().includes(q.toLowerCase()));
 return L;
}
function vLeads(){
 const f=S.f;let L=filtLeads();const base=L;
 if(f.view==='list'){if(f.stage!=='all')L=L.filter(l=>l.stage===f.stage);else L=L.filter(OPEN);L.sort((a,b)=>heat(b)-heat(a))}
 const late=base.filter(l=>OPEN(l)&&l.next&&l.next<today()).length;
 const pipe=STAGES.slice(0,4).map(([k,n])=>[n,base.filter(l=>l.stage===k).length]);
 $('#main').innerHTML=`<div class="row between"><h1>العملاء</h1><div class="row"><div class="seg"><button data-v="list" class="${f.view==='list'?'on':''}">قائمة</button><button data-v="board" class="${f.view==='board'?'on':''}">لوحة</button></div><button class="btn gold sm" id="addL">+ عميل</button></div></div>
 <div class="card"><div class="stats">${pipe.map(([n,c])=>`<div><b>${ar(c)}</b><span>${n}</span></div>`).join('')}</div>${late?`<p class="tiny badc" style="text-align:center;margin:10px 0 0">${plural(late,'متابعة وحدة متأخرة','متابعتين متأخرة','متابعات متأخرة','متابعة متأخرة')}</p>`:''}</div>
 <input id="q" type="search" placeholder="ابحث بالاسم أو الجوال أو القطاع" value="${esc(f.q)}">
 <div class="chips" style="margin-top:10px">${[['mine','عملائي'],['pool','بدون مسؤول'],['women','الأبواب النسائية'],['all','الكل']].map(([k,n])=>`<button class="chip ${f.lead===k?'on':''}" data-lf="${k}">${n}</button>`).join('')}</div>
 <div class="chips"><select id="sec" style="min-height:42px;width:auto;padding:6px 12px;font-size:16px;border-radius:999px"><option value="all">كل القطاعات</option>${SECTORS.map(s=>`<option ${f.sector===s?'selected':''}>${s}</option>`).join('')}</select>${f.view==='list'?[['all','المفتوحين'],...STAGES].map(([k,n])=>`<button class="chip ${f.stage===k?'on':''}" data-sf="${k}">${n}</button>`).join(''):''}</div>
 ${f.view==='board'?board(base):`<div class="card list">${L.length?L.map(leadRow).join(''):`<div class="empty">ما فيه عملاء هنا.<br>أضف عميل أو الصق قائمة كاملة</div>`}</div>`}
 <div class="row"><button class="btn ghost f1" id="imp">الصق قائمة</button><button class="btn ghost f1" id="exp">نزّل كملف</button></div>`;
 $('#addL').onclick=()=>leadForm();$('#imp').onclick=importForm;$('#exp').onclick=exportCsv;
 $('#q').oninput=e=>{S.f.q=e.target.value;clearTimeout(window._qt);window._qt=setTimeout(()=>{vLeads();const i=$('#q');i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)};
 $('#sec').onchange=e=>{S.f.sector=e.target.value;save();vLeads()};
 $$('[data-v]').forEach(b=>b.onclick=()=>{S.f.view=b.dataset.v;save();vLeads()});
 $$('[data-lf]').forEach(b=>b.onclick=()=>{S.f.lead=b.dataset.lf;save();vLeads()});
 $$('[data-sf]').forEach(b=>b.onclick=()=>{S.f.stage=b.dataset.sf;save();vLeads()});
 $$('#main [data-id]').forEach(e=>e.onclick=()=>leadSheet(e.dataset.id));
}
function board(L){return`<div class="board">${STAGES.map(([k,n])=>{const c=L.filter(l=>l.stage===k).sort((a,b)=>heat(b)-heat(a));const v=c.reduce((a,l)=>a+(+l.value||0),0);
 return`<div class="col"><h3><span>${n}</span><span class="muted">${ar(c.length)}</span></h3>${v?`<div class="tiny muted">${money(v)}</div>`:''}${c.slice(0,40).map(l=>`<div class="bc" data-id="${l.id}"><b>${esc(l.name)}</b><div class="tiny muted">${esc(first(get(l.owner))||'بدون مسؤول')}${l.next?'، متابعة '+fmtD(l.next):''}</div>${OPEN(l)?`<span class="tag ${l.pri}">أولوية ${ar(heat(l))}</span>`:''}</div>`).join('')||'<div class="tiny muted" style="padding:10px 0">فاضي</div>'}</div>`}).join('')}</div>`}
function leadRow(l){const late=l.next&&l.next<today()&&OPEN(l);const o=get(l.owner),h=heat(l);
 return`<div class="it" data-id="${l.id}"><div class="av ${l.pod==='women'?'f':''}">${esc((l.name||'؟').trim()[0])}</div><div class="f1"><b>${esc(l.name)}</b>${l.contact?`<span class="muted small">، ${esc(l.contact)}</span>`:''}
 <div><span class="tag ${l.pri||''}">${STN[l.stage]}</span>${late?'<span class="tag late">متابعة متأخرة</span>':l.meetAt&&l.meetAt>=today()?`<span class="tag ok">موعد ${fmtD(l.meetAt)}</span>`:l.next?`<span class="tag">متابعة ${fmtD(l.next)}</span>`:''}${S.f.lead!=='mine'&&o?`<span class="tag">${esc(first(o))}</span>`:''}</div></div>${OPEN(l)?`<div class="heat"><b class="${h>=70?'badc':h>=45?'gold':''}">${ar(h)}</b><span>أولوية</span></div>`:''}</div>`}
function leadForm(l){
 l=l||{stage:'new',pri:'warm',owner:S.me,pod:me()?.pod==='women'?'women':''};const ms=all('member');
 openSheet(`<h2>${l.id?'تعديل العميل':'عميل جديد'}</h2>
 <label>اسم الشركة أو العميل</label><input id="fN" value="${esc(l.name)}" autocomplete="off">
 <label>الشخص المسؤول عندهم</label><input id="fC" value="${esc(l.contact)}" placeholder="مثلا: أ. سارة، مديرة التسويق">
 <div class="two"><div><label>الجوال</label><input id="fP" inputmode="tel" dir="ltr" value="${esc(l.phone)}" placeholder="05xxxxxxxx"></div><div><label>الإيميل</label><input id="fE" inputmode="email" dir="ltr" value="${esc(l.email)}"></div></div>
 <div class="two"><div><label>القطاع</label><select id="fS">${SECTORS.map(s=>`<option ${l.sector===s?'selected':''}>${s}</option>`).join('')}</select></div>
 <div><label>الأولوية</label><select id="fR">${[['hot','حار، جاهز'],['warm','دافي'],['cold','بارد']].map(([k,n])=>`<option value="${k}" ${l.pri===k?'selected':''}>${n}</option>`).join('')}</select></div></div>
 <div class="two"><div><label>المسؤول من الفريق</label><select id="fO"><option value="">بدون مسؤول</option>${ms.map(m=>`<option value="${m.id}" ${l.owner===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select></div>
 <div><label>القيمة المتوقعة (داخلي)</label><input id="fV" type="number" inputmode="numeric" value="${esc(l.value||'')}" placeholder="اختياري"></div></div>
 <label class="row" style="gap:10px;font-weight:500"><input type="checkbox" id="fW" style="width:24px;min-height:24px" ${l.pod==='women'?'checked':''}> من الأبواب النسائية، يتابعه الفريق النسائي</label>
 <label>من وين جا؟</label><input id="fSrc" value="${esc(l.src)}" placeholder="قائمة، توصية، موقع، معرض">
 <label>وسوم</label><input id="fTg" value="${esc((l.tags||[]).join('، '))}" placeholder="مثلا: افتتاح جديد، توسع">
 <label>ملاحظات</label><textarea id="fT">${esc(l.notes)}</textarea>
 <p class="tiny muted">الجوال والإيميل لازم يكونون مؤكدين من أكثر من مصدر. لا تخمن أي رقم أو إيميل</p>
 <button class="btn gold block" id="sv">حفظ</button>${l.id?'<button class="btn ghost block" style="margin-top:10px;color:var(--bad)" id="dl">حذف العميل</button>':''}`);
 $('#sv').onclick=()=>{const n=$('#fN').value.trim();if(!n)return toast('اكتب اسم العميل');
  const ph=phoneIntl($('#fP').value);const dup=ph&&all('lead').find(x=>x.id!==l.id&&phoneIntl(x.phone)===ph);if(dup&&!l.id&&!$('#sv').dataset.c){$('#sv').dataset.c=1;$('#sv').textContent='الرقم موجود عند '+dup.name+'. احفظ برضو؟';return}
  const isNew=!l.id;Object.assign(l,{name:n,contact:$('#fC').value.trim(),phone:$('#fP').value.trim(),email:$('#fE').value.trim(),sector:$('#fS').value,pri:$('#fR').value,owner:$('#fO').value||null,value:+$('#fV').value||0,pod:$('#fW').checked?'women':'',src:$('#fSrc').value.trim(),tags:$('#fTg').value.split(/[،,]/).map(x=>x.trim()).filter(Boolean),notes:$('#fT').value.trim()});
  if(isNew)l.created=new Date().toISOString();put('lead',l);if(isNew)log('new',l.id);toast('انحفظ');render();leadSheet(l.id)};
 if(l.id)$('#dl').onclick=()=>{if(confirmInline('dl'))return;del(l.id);all('task').filter(t=>t.lead===l.id&&!t.done).forEach(t=>del(t.id));closeSheet();render();toast('انحذف')};
}
function confirmInline(id){const b=$('#'+id);if(b.dataset.c)return false;b.dataset.c=1;b.textContent='متأكد؟ اضغط مرة ثانية';return true}
function leadSheet(id){
 const l=get(id);if(!l)return;const A=acts(a=>a.lead===id).sort((a,b)=>b.at.localeCompare(a.at));const o=get(l.owner);
 const tasks=all('task').filter(t=>t.lead===id&&!t.done).sort((a,b)=>String(a.due).localeCompare(String(b.due)));const h=heat(l);
 openSheet(`<div class="lhead"><h2>${esc(l.name)}</h2><div class="muted">${[l.contact,l.sector,o?'مع '+o.name:'بدون مسؤول'].filter(Boolean).map(esc).join('، ')}</div>${OPEN(l)?`<div class="meter" title="الأولوية"><i style="width:${h}%"></i></div><div class="tiny muted">أولوية ${ar(h)} من ١٠٠، ${h>=70?'تواصل اليوم':h>=45?'خلال يومين':'ممكن تنتظر'}</div>`:''}</div>
 <div class="acts"><button class="btn" id="aC">${I.call}اتصال</button><button class="btn" id="aW">${I.wa}واتساب</button><button class="btn" id="aE">${I.mail}إيميل</button></div>
 ${!l.owner?'<button class="btn gold block" id="take">خذه علي</button>':''}
 <h3 style="margin-top:14px">المرحلة</h3><div class="chips">${STAGES.map(([k,n])=>`<button class="chip ${l.stage===k?'on':''}" data-st="${k}">${n}</button>`).join('')}</div>
 ${coach(l)}
 ${l.meetAt?`<div class="card" style="border-color:var(--ln2)"><div class="row between"><b>${I.cal.replace('<svg','<svg style="width:20px;height:20px;vertical-align:-4px;color:var(--br)"')} الموعد ${fmtD(l.meetAt)}${l.meetTime?'، '+fmtT(l.meetTime):''}</b><button class="btn sm ghost" id="ics">أضف للتقويم</button></div>${l.meetPlace?`<div class="small muted">${esc(l.meetPlace)}</div>`:''}<button class="btn block sm" style="margin-top:10px" id="prep">${I.q} أسئلة الاجتماع</button></div>`:''}
 <div class="card"><div class="row between"><b>المتابعة الجاية</b><span class="${l.next&&l.next<today()?'tag late':'muted'}">${l.next?fmtD(l.next):'ما تحددت'}</span></div>
 ${l.nextNote?`<div class="small muted">${esc(l.nextNote)}</div>`:''}<button class="btn gold block" style="margin-top:12px" id="out">سجل نتيجة التواصل</button></div>
 ${l.phone||l.email?`<p class="small muted" dir="ltr" style="text-align:end">${esc(l.phone||'')}${l.email?'  |  '+esc(l.email):''}</p>`:''}
 ${(l.tags||[]).length?`<div>${l.tags.map(t=>`<span class="tag gold">${esc(t)}</span>`).join('')}</div>`:''}
 ${l.value?`<p class="small muted">القيمة المتوقعة ${money(l.value)}، داخلي فقط</p>`:''}
 ${l.notes?`<div class="card small">${esc(l.notes)}</div>`:''}
 ${tasks.length?`<h3>مهام مفتوحة</h3><div class="list">${tasks.map(taskRow).join('')}</div>`:''}
 <div class="row" style="margin-top:12px"><button class="btn ghost f1" id="nt">+ مهمة</button><button class="btn ghost f1" id="nn">+ ملاحظة</button><button class="btn ghost f1" id="ed">تعديل</button></div>
 <h3 style="margin-top:20px">السجل</h3><div class="tl">${A.length?A.slice(0,30).map(a=>`<div><b>${actName(a)}</b> <span class="muted tiny">${esc(first(get(a.by)))}، ${fmtD(iso(a.at))}</span>${a.note?`<div class="small muted">${esc(a.note)}</div>`:''}</div>`).join(''):'<div class="muted small">ما فيه شي للحين</div>'}</div>`);
 $('#ed').onclick=()=>leadForm(l);
 $('#aC').onclick=()=>{if(!l.phone)return toast('ما فيه رقم جوال');log('call',id);location.href='tel:'+l.phone.replace(/\s/g,'');setTimeout(()=>outcome(id),900)};
 $('#aW').onclick=()=>tplPick('wa',l);$('#aE').onclick=()=>tplPick('email',l);
 $('#out').onclick=()=>outcome(id);$('#nt').onclick=()=>taskForm({lead:id,to:l.owner||S.me});
 $('#nn').onclick=()=>{openSheet(`<h2>ملاحظة على ${esc(l.name)}</h2><textarea id="nT" placeholder="أي معلومة تفيد الفريق"></textarea><button class="btn gold block" style="margin-top:12px" id="nS">حفظ</button>`);$('#nT').focus();$('#nS').onclick=()=>{const t=$('#nT').value.trim();if(t)log('note',id,{note:t});leadSheet(id)}};
 if($('#ics'))$('#ics').onclick=()=>ics(l);if($('#prep'))$('#prep').onclick=()=>prep(l);
 if($('#take'))$('#take').onclick=()=>{l.owner=S.me;put('lead',l);log('owner',id);leadSheet(id);toast('صار عندك')};
 $$('[data-st]').forEach(b=>b.onclick=()=>{if(l.stage===b.dataset.st)return;const ns=b.dataset.st;txn(ns==='won'?'مبروك، صفقة جديدة للفريق':'انتقل إلى '+STN[ns],()=>{l.stage=ns;put('lead',l);log('stage',id,{note:STN[ns],o:ns==='won'?'won':undefined})},()=>leadSheet(id));leadSheet(id)});
 bindTasks();
}
function actName(a){return({call:'اتصال',wa:'واتساب',email:'إيميل',new:'انضاف',stage:'غيّر المرحلة',owner:'استلمه',outcome:'النتيجة: '+(OUT.find(o=>o[0]===a.o)?.[1]||''),task:'خلّص مهمة',note:'ملاحظة'})[a.t]||a.t}
function outcome(id){
 const l=get(id);
 openSheet(`<h2>إيش صار مع ${esc(l.name)}؟</h2><p class="muted">اختر النتيجة وحدد الخطوة الجاية، عشان ما يضيع العميل</p>
 <div class="chips wr">${OUT.map(o=>`<button class="chip" data-o="${o[0]}">${o[1]}</button>`).join('')}</div>
 <div id="oM" class="hide"><div class="two"><div><label>يوم الموعد</label><input type="date" id="oMD" value="${addDays(2)}"></div><div><label>الساعة</label><input type="time" id="oMT" value="11:00"></div></div><label>المكان أو الرابط</label><input id="oMP" placeholder="مكتبهم، أو رابط اجتماع"></div>
 <label>المتابعة الجاية</label><div class="chips">${[[1,'بكرة'],[2,'بعد يومين'],[3,'بعد ٣ أيام'],[7,'أسبوع']].map(([d,n])=>`<button class="chip" data-nd="${d}">${n}</button>`).join('')}</div><input type="date" id="oD" value="${addDays(1)}">
 <label>إيش الخطوة الجاية؟</label><input id="oN" placeholder="مثلا: أرسل القراءة، أكلمه الأحد" value="${esc(l.nextNote||'')}">
 <label>ملاحظة</label><textarea id="oT" placeholder="أهم شي قاله"></textarea>
 ${l.stage==='new'&&!l.seq?`<label class="row" style="gap:10px;font-weight:500"><input type="checkbox" id="oSeq" checked style="width:24px;min-height:24px"> شغّل سلسلة المتابعة: اتصال بعد يومين، إيميل بعد ٥، وآخر متابعة بعد ٩</label>`:''}
 <button class="btn gold block" style="margin-top:12px" id="oS">حفظ</button>`);
 let pick=null;
 $$('[data-o]').forEach(b=>b.onclick=()=>{$$('[data-o]').forEach(x=>x.classList.remove('on'));b.classList.add('on');pick=OUT.find(o=>o[0]===b.dataset.o);$('#oD').value=pick[2]?addDays(pick[2]):'';$('#oM').classList.toggle('hide',pick[0]!=='meet')});
 $$('[data-nd]').forEach(b=>b.onclick=()=>$('#oD').value=addDays(+b.dataset.nd));
 $('#oS').onclick=()=>{if(!pick)return toast('اختر النتيجة');
  const o={next:$('#oD').value,nextNote:$('#oN').value.trim(),note:$('#oT').value.trim(),meetAt:$('#oMD').value,meetTime:$('#oMT').value,place:$('#oMP').value.trim(),seq:$('#oSeq')?$('#oSeq').checked:false};
  txn(pick[0]==='won'?'مبروك، صفقة جديدة للفريق':pick[0]==='meet'?'ممتاز، موعد جديد':'انحفظ. خطوة ورا خطوة',()=>saveOutcome(l,pick,o));closeSheet();render()};
}
function tplPick(type,l,back){
 let T=all('tpl').filter(t=>t.type===type);if(l.pod==='women'&&type==='wa')T.sort((a,b)=>(b.id==='t-wa7')-(a.id==='t-wa7'));
 const suggest={new:0,contacted:1,meeting:2,proposal:3}[l.stage]??0;const start=Math.min(T.length-1,l.pod==='women'&&type==='wa'?0:type==='wa'?suggest:0);
 openSheet(`<h2>${type==='wa'?'رسالة واتساب':'إيميل'} لـ ${esc(l.name)}</h2>
 <div class="chips">${T.map((t,i)=>`<button class="chip ${i===start?'on':''}" data-ti="${i}">${esc(t.title)}</button>`).join('')}</div>
 <label>الرسالة، تقدر تعدلها</label><textarea id="msg" style="min-height:230px">${esc(T[start]?fill(T[start].body,l):'')}</textarea>
 <div class="tip" id="tipB">${esc(T[start]?.tip||'')}</div>
 <button class="btn gold block" id="snd">${type==='wa'?I.wa+' افتح الواتساب':I.mail+' افتح الإيميل'}</button>
 <div class="row" style="margin-top:10px"><button class="btn ghost f1" id="cp">انسخ</button>${back?'<button class="btn ghost f1" id="bk">رجوع</button>':''}</div>`);
 $$('[data-ti]').forEach(b=>b.onclick=()=>{$$('[data-ti]').forEach(x=>x.classList.remove('on'));b.classList.add('on');const t=T[+b.dataset.ti];$('#msg').value=fill(t.body,l);$('#tipB').textContent=t.tip||''});
 $('#cp').onclick=()=>{navigator.clipboard?.writeText($('#msg').value);toast('انتسخ')};if(back)$('#bk').onclick=back;
 $('#snd').onclick=()=>{const m=$('#msg').value;
  if(type==='wa'){const p=phoneIntl(l.phone);if(!p)return toast('ما فيه رقم جوال');log('wa',l.id);window.open('https://wa.me/'+p+'?text='+encodeURIComponent(m),'_blank')}
  else{if(!l.email)return toast('ما فيه إيميل');let sub='',body=m;const mm=m.match(/^الموضوع:\s*(.+)\n/);if(mm){sub=mm[1];body=m.slice(mm[0].length).replace(/^\n/,'')}log('email',l.id);location.href='mailto:'+l.email+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body)}
  setTimeout(()=>back?back():outcome(l.id),900)};
}
function pickLead(type){
 const L=all('lead').filter(l=>l.owner===S.me&&OPEN(l)).sort((a,b)=>heat(b)-heat(a));
 openSheet(`<h2>${{call:'اتصل على',wa:'واتساب لـ',email:'إيميل لـ'}[type]} مين؟</h2><input id="pq" type="search" placeholder="ابحث"><div class="list" id="pl"></div><button class="btn ghost block" id="pn">عميل جديد</button>`);
 const draw=()=>{const q=$('#pq').value.trim();$('#pl').innerHTML=(q?all('lead').filter(l=>[l.name,l.contact,l.phone].join(' ').includes(q)):L).slice(0,30).map(leadRow).join('')||'<div class="empty">ما فيه عملاء</div>';
  $$('#pl .it').forEach(e=>e.onclick=()=>{const l=get(e.dataset.id);if(type==='call'){if(!l.phone)return toast('ما فيه رقم');log('call',l.id);location.href='tel:'+l.phone;setTimeout(()=>outcome(l.id),900)}else tplPick(type,l)})};
 draw();$('#pq').oninput=draw;$('#pn').onclick=()=>leadForm();
}
function importForm(){
 openSheet(`<h2>الصق قائمة عملاء</h2><p class="muted">كل عميل في سطر: الاسم، الجوال، الإيميل، القطاع، الشخص. تقدر تنسخها من إكسل مباشرة</p>
 <textarea id="iT" style="min-height:200px" placeholder="مطعم الريف، 0551234567، info@example.com، ضيافة ومطاعم، أ. سامي"></textarea>
 <label>توزعها على</label><select id="iO"><option value="${S.me}">أنا</option><option value="">بدون مسؤول، أي أحد يستلمها</option><option value="_rr">بالتساوي على الفريق</option>${all('member').filter(m=>m.id!==S.me).map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select>
 <label>وسم للقائمة</label><input id="iTag" placeholder="مثلا: معرض ديسمبر">
 <button class="btn gold block" style="margin-top:14px" id="iS">أضف</button>`);
 $('#iS').onclick=()=>{const rows=$('#iT').value.split('\n').map(r=>r.split(/\t|،|,|;/).map(x=>x.trim())).filter(r=>r[0]);
  const ex=new Set(all('lead').map(l=>phoneIntl(l.phone)).filter(Boolean));const team=all('member').filter(m=>m.pod!=='lead').map(m=>m.id);let n=0,d=0;const tag=$('#iTag').value.trim();
  rows.forEach(r=>{const p=phoneIntl(r[1]);if(p&&ex.has(p)){d++;return}if(p)ex.add(p);let ow=$('#iO').value||null;if(ow==='_rr')ow=team[n%team.length]||S.me;
   put('lead',{name:r[0],phone:r[1]||'',email:(r[2]||'').includes('@')?r[2]:'',sector:SECTORS.includes(r[3])?r[3]:'أخرى',contact:r[4]||'',stage:'new',pri:'warm',owner:ow,src:'قائمة ملصوقة',tags:tag?[tag]:[],created:new Date().toISOString()});n++});
  closeSheet();render();toast(`انضاف ${ar(n)}${d?`، و${ar(d)} مكرر ما انضاف`:''}`)};
}
function exportCsv(){
 const L=filtLeads(),h=['الاسم','الشخص','الجوال','الإيميل','القطاع','المرحلة','الأولوية','المسؤول','المتابعة','الخطوة','الموعد','الوسوم','ملاحظات'];
 const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const rows=L.map(l=>[l.name,l.contact,l.phone,l.email,l.sector,STN[l.stage],heat(l),get(l.owner)?.name,l.next,l.nextNote,l.meetAt,(l.tags||[]).join('، '),l.notes].map(q).join(','));
 const blob=new Blob(['\ufeff'+[h.map(q).join(','),...rows].join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kon-clients-'+today()+'.csv';a.click();toast('نزل الملف')}
function ics(l){
 const d=(l.meetAt||today()).replace(/-/g,''),t=(l.meetTime||'11:00').replace(':','')+'00';const end=String(+t.slice(0,2)+1).padStart(2,'0')+t.slice(2);
 const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//KON//Midan//AR','BEGIN:VEVENT','UID:'+l.id+'@kon','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=Asia/Riyadh:'+d+'T'+t,'DTEND;TZID=Asia/Riyadh:'+d+'T'+end,'SUMMARY:موعد مع '+l.name,'LOCATION:'+(l.meetPlace||''),'DESCRIPTION:'+(l.contact||'')+' '+(l.phone||''),'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:تذكير','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download='meeting.ics';a.click();
}
function prep(l){
 const svc=SERVICES.filter(s=>(l.sector||'').includes('عقار')?/مجسم|أطلس|مقر|مواقع/.test(s.n):true).slice(0,4);
 openSheet(`<h2>جهز اجتماعك مع ${esc(l.name)}</h2><div class="tip">الهدف إنه يكتشف الفجوة بنفسه. اسأل واسمع أكثر ما تتكلم، وقبل ما تطلع ثبت الخطوة الجاية</div>
 ${QBANK.map(([g,qs])=>`<h3 style="margin-top:16px">${g}</h3><ul class="qa">${qs.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`).join('')}
 <h3 style="margin-top:16px">خدمات ممكن تناسبه</h3>${svc.map(s=>`<div class="card small"><b>${s.n}</b><div class="muted">${s.v}</div><div class="gold">سؤال يفتحها: ${esc(s.q)}</div></div>`).join('')}
 <button class="btn block" id="pb">رجوع للعميل</button>`);$('#pb').onclick=()=>leadSheet(l.id);
}

/* ---------- tasks + agenda ---------- */
function vTasks(){
 const f=S.f.task;let T=all('task');const t=today();
 if(f==='mine')T=T.filter(x=>x.to===S.me);else if(f==='given')T=T.filter(x=>x.from===S.me&&x.to!==S.me);
 const open=T.filter(x=>!x.done).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9'))||((b.pri==='high')-(a.pri==='high')));
 const groups=[['متأخرة',open.filter(x=>x.due&&x.due<t)],['اليوم',open.filter(x=>x.due===t)],['بكرة',open.filter(x=>x.due===addDays(1))],['بعدين',open.filter(x=>x.due&&x.due>addDays(1))],['بدون موعد',open.filter(x=>!x.due)]].filter(g=>g[1].length);
 const done=T.filter(x=>x.done).sort((a,b)=>String(b.doneAt).localeCompare(String(a.doneAt))).slice(0,8);
 const meets=all('lead').filter(l=>l.meetAt&&l.meetAt>=t&&(f==='all'||l.owner===S.me)).sort((a,b)=>(a.meetAt+(a.meetTime||'')).localeCompare(b.meetAt+(b.meetTime||'')));
 $('#main').innerHTML=`<div class="row between"><h1>المهام</h1><button class="btn gold sm" id="addT">+ مهمة</button></div>
 <div class="chips" style="margin-top:12px">${[['mine','مهامي'],['given','عطيتها لغيري'],['all','كل الفريق']].map(([k,n])=>`<button class="chip ${f===k?'on':''}" data-tf="${k}">${n}</button>`).join('')}</div>
 <div class="dgrid"><div>${groups.length?groups.map(([n,g])=>`<div class="sech" style="margin-top:14px"><h3 class="${n==='متأخرة'?'badc':''}">${n}</h3><span class="tiny muted">${ar(g.length)}</span></div><div class="card list" style="margin-top:6px">${g.map(taskRow).join('')}</div>`).join(''):'<div class="card empty">ما فيه مهام مفتوحة. يوم نظيف</div>'}
 ${done.length?`<h3 class="sec muted">خلصت مؤخرا</h3><div class="card list">${done.map(taskRow).join('')}</div>`:''}</div>
 <div><div class="sech" style="margin-top:14px"><h3>المواعيد الجاية</h3><span class="tiny muted">${ar(meets.length)}</span></div><div class="card list">${meets.length?meets.map(l=>`<div class="it" data-lead="${l.id}"><div class="av">${I.cal}</div><div class="f1"><b>${esc(l.name)}</b><div class="small muted">${fmtD(l.meetAt)}${l.meetTime?'، '+fmtT(l.meetTime):''}${f==='all'?'، '+esc(first(get(l.owner))):''}</div></div></div>`).join(''):'<div class="empty">ما فيه مواعيد. أول موعد يبدأ من اتصال</div>'}</div></div></div>`;
 $('#addT').onclick=()=>taskForm();
 $$('[data-tf]').forEach(b=>b.onclick=()=>{S.f.task=b.dataset.tf;save();vTasks()});
 $$('[data-lead]').forEach(e=>e.onclick=()=>leadSheet(e.dataset.lead));bindTasks();
}
function taskRow(t){const late=!t.done&&t.due&&t.due<today();const to=get(t.to),L=get(t.lead);const ic={call:I.call,wa:I.wa,email:I.mail}[t.ch];
 return`<div class="it" data-tk="${t.id}"><button class="check ${t.done?'on':''}" data-ck="${t.id}" aria-label="خلصت">${t.done?I.check.replace('<svg','<svg style="width:18px;height:18px"'):''}</button><div class="f1"><b class="${t.done?'done':''}">${esc(t.title)}</b>
 <div>${t.pri==='high'?'<span class="tag hot">مهم</span>':''}${late?'<span class="tag late">متأخرة</span>':''}${t.due?`<span class="tag">${fmtD(t.due)}</span>`:''}${to&&t.to!==S.me?`<span class="tag">${esc(first(to))}</span>`:''}${t.from&&t.from!==t.to&&t.to===S.me?`<span class="tag gold">من ${esc(first(get(t.from)))}</span>`:''}</div></div>${ic&&L&&!t.done?`<button class="ib" data-ch="${t.id}" aria-label="نفذ">${ic}</button>`:''}</div>`}
function bindTasks(){
 $$('[data-ck]').forEach(b=>b.onclick=e=>{e.stopPropagation();const t=get(b.dataset.ck);const inSheet=sheetOpen();const re=()=>inSheet&&t.lead?leadSheet(t.lead):render();
  txn(t.done?'رجعت المهمة مفتوحة':['أحسنت، وحدة أقل','تمام، كمل','شغل نظيف'][Math.floor(Math.random()*3)],()=>{t.done=!t.done;t.doneAt=t.done?new Date().toISOString():null;put('task',t);if(t.done)log('task',t.lead,{note:t.title})});re()});
 $$('[data-ch]').forEach(b=>b.onclick=e=>{e.stopPropagation();const t=get(b.dataset.ch),l=get(t.lead);if(t.ch==='call'){if(!l.phone)return toast('ما فيه رقم');log('call',l.id);location.href='tel:'+l.phone;setTimeout(()=>outcome(l.id),900)}else tplPick(t.ch,l)});
 $$('[data-tk]').forEach(e=>e.onclick=()=>taskForm(get(e.dataset.tk)));
}
function taskForm(t){
 t=t||{};const ms=all('member'),L=all('lead').filter(OPEN);
 openSheet(`<h2>${t.id?'المهمة':'مهمة جديدة'}</h2>
 <label>إيش المطلوب؟</label><input id="tT" value="${esc(t.title)}" placeholder="مثلا: أرسل القراءة لمطعم الريف">
 <label>لمين؟</label><select id="tTo">${ms.map(m=>`<option value="${m.id}" ${(t.to||S.me)===m.id?'selected':''}>${esc(m.name)}${m.id===S.me?' (أنا)':''}</option>`).join('')}</select>
 <label>متى؟</label><div class="chips">${[['0','اليوم'],['1','بكرة'],['3','بعد ٣ أيام'],['7','الأسبوع الجاي']].map(([d,n])=>`<button class="chip" data-dd="${d}">${n}</button>`).join('')}</div><input type="date" id="tD" value="${t.due||''}">
 <div class="two"><div><label>الأهمية</label><select id="tP"><option value="norm">عادية</option><option value="high" ${t.pri==='high'?'selected':''}>مهمة</option></select></div>
 <div><label>نوعها</label><select id="tC"><option value="">عامة</option>${[['call','اتصال'],['wa','واتساب'],['email','إيميل']].map(([k,n])=>`<option value="${k}" ${t.ch===k?'selected':''}>${n}</option>`).join('')}</select></div></div>
 <label>مرتبطة بعميل؟</label><select id="tL"><option value="">لا</option>${L.map(l=>`<option value="${l.id}" ${t.lead===l.id?'selected':''}>${esc(l.name)}</option>`).join('')}</select>
 <label>تفاصيل</label><textarea id="tN">${esc(t.notes)}</textarea>
 ${t.from?`<p class="tiny muted">أضافها ${esc(get(t.from)?.name||'')}${t.created?'، '+fmtD(iso(t.created)):''}</p>`:''}
 <button class="btn gold block" style="margin-top:14px" id="tS">حفظ</button>${t.id?'<button class="btn ghost block" style="margin-top:10px;color:var(--bad)" id="tX">حذف</button>':''}`);
 $$('[data-dd]').forEach(b=>b.onclick=()=>$('#tD').value=addDays(+b.dataset.dd));
 $('#tS').onclick=()=>{const ti=$('#tT').value.trim();if(!ti)return toast('اكتب المهمة');
  Object.assign(t,{title:ti,to:$('#tTo').value,due:$('#tD').value||null,pri:$('#tP').value,ch:$('#tC').value||null,lead:$('#tL').value||null,notes:$('#tN').value.trim()});if(!t.from)t.from=S.me;if(!t.created)t.created=new Date().toISOString();
  put('task',t);closeSheet();render();toast(t.to===S.me?'انضافت لمهامك':'وصلت لـ '+first(get(t.to)))};
 if(t.id)$('#tX').onclick=()=>{if(confirmInline('tX'))return;del(t.id);closeSheet();render()};
}

/* ---------- library ---------- */
function vLib(){
 const f=S.f;const tabs=[['msg','الرسائل والسكربتات'],['qbank','أسئلة الاجتماع'],['services','خدماتنا'],['offers','العروض'],['mind','علم الإقناع'],['res','المصادر']];
 let body='';
 if(f.lib==='msg'){const T=all('tpl').filter(t=>t.type===f.tpl);
  body=`<div class="chips">${[['wa','واتساب'],['email','إيميل'],['call','اتصال'],['obj','الاعتراضات']].map(([k,n])=>`<button class="chip ${f.tpl===k?'on':''}" data-tp="${k}">${n}</button>`).join('')}</div>
  <p class="small muted">{الاسم} و{الشركة} و{أنا} تتعبى لحالها لما تفتح الرسالة من صفحة العميل. الرسائل للعميل بالعربي الرسمي البسيط</p>
  ${T.map(t=>`<div class="card"><div class="row between"><h3>${esc(t.title)}</h3><button class="btn ghost sm" data-te="${t.id}">تعديل</button></div><div class="tpl" style="margin-top:10px">${esc(t.body)}</div>${t.tip?`<div class="tip">${esc(t.tip)}</div>`:''}<button class="btn block sm" style="margin-top:6px" data-tc="${t.id}">انسخ</button></div>`).join('')}
  <button class="btn ghost block" id="tAdd">+ أضف رسالة للفريق</button>`}
 else if(f.lib==='qbank')body=`<div class="tip">خله يكتشف الفجوة بنفسه. اسأل، واسمع، ولخص اللي قاله بكلامه، وثبت الخطوة الجاية قبل ما تطلع</div>`+QBANK.map(([g,qs])=>`<div class="card"><h3>${g}</h3><ul class="qa">${qs.map(q=>`<li>${esc(q)}</li>`).join('')}</ul></div>`).join('');
 else if(f.lib==='services')body=`<p class="muted">كل خدمة فيها قيمة للشركة نفسها وقيمة لعملائها. ركز على القيمة ولا تذكر أي سعر</p>`+SERVICES.map(s=>`<div class="card"><h3>${s.n}</h3><p>${s.d}</p><p class="small"><span class="gold">لهم:</span> ${s.v}</p><p class="small"><span class="okc">لعملائهم:</span> ${s.c}</p><p class="small muted">${s.a}</p><div class="tip">سؤال يفتحها: ${esc(s.q)}</div></div>`).join('');
 else if(f.lib==='offers')body=OFFERS.map(o=>`<div class="card"><h3>${o.n}</h3><p>${o.d}</p><div class="tip">${o.t}</div></div>`).join('');
 else if(f.lib==='mind')body=`<p class="muted">مبادئ من علم السلوك نستخدمها في كل تواصل، بصدق وبدون ضغط</p>`+MIND.map(([n,d],i)=>`<div class="card"><div class="row"><div class="av">${ar(i+1)}</div><div class="f1"><h3>${n}</h3><p class="muted" style="margin:2px 0 0">${d}</p></div></div></div>`).join('');
 else{const g=[...new Set(RES.map(r=>r[2]))];body=g.map(x=>`<h3 class="sec">${x}</h3><div class="card list">${RES.filter(r=>r[2]===x).map(([n,u])=>`<a class="it" href="${u}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="av">${I.link}</div><div class="f1"><b>${n}</b><div class="tiny muted" dir="ltr" style="text-align:end">${u.replace('https://','')}</div></div></a>`).join('')}</div>`).join('')}
 $('#main').innerHTML=`<h1>الأدوات</h1><div class="chips" style="margin-top:12px">${tabs.map(([k,n])=>`<button class="chip ${f.lib===k?'on':''}" data-lb="${k}">${n}</button>`).join('')}</div>${body}`;
 $$('[data-lb]').forEach(b=>b.onclick=()=>{S.f.lib=b.dataset.lb;save();vLib()});
 $$('[data-tp]').forEach(b=>b.onclick=()=>{S.f.tpl=b.dataset.tp;save();vLib()});
 $$('[data-tc]').forEach(b=>b.onclick=()=>{navigator.clipboard?.writeText(fill(get(b.dataset.tc).body,null));toast('انتسخ')});
 $$('[data-te]').forEach(b=>b.onclick=()=>tplForm(get(b.dataset.te)));
 if($('#tAdd'))$('#tAdd').onclick=()=>tplForm({type:f.tpl});
}
function tplForm(t){
 openSheet(`<h2>${t.id?'تعديل الرسالة':'رسالة جديدة'}</h2><label>النوع</label><select id="yT">${[['wa','واتساب'],['email','إيميل'],['call','اتصال'],['obj','اعتراض']].map(([k,n])=>`<option value="${k}" ${t.type===k?'selected':''}>${n}</option>`).join('')}</select>
 <label>العنوان</label><input id="yN" value="${esc(t.title)}"><label>النص</label><textarea id="yB" style="min-height:220px">${esc(t.body)}</textarea>
 <label>ليش تنفع؟ (اختياري)</label><input id="yP" value="${esc(t.tip)}">
 <p class="tiny muted">استخدم {الاسم} {الشركة} {أنا} {الموعد} {الخطوة}. للإيميل اكتب أول سطر: الموضوع: …</p>
 <button class="btn gold block" id="yS">حفظ للفريق كله</button>${t.id?'<button class="btn ghost block" style="margin-top:10px;color:var(--bad)" id="yX">حذف</button>':''}`);
 $('#yS').onclick=()=>{Object.assign(t,{type:$('#yT').value,title:$('#yN').value.trim()||'بدون عنوان',body:$('#yB').value,tip:$('#yP').value.trim(),edited:true});put('tpl',t);closeSheet();S.f.tpl=t.type;render();toast('انحفظت للفريق')};
 if(t.id)$('#yX').onclick=()=>{if(confirmInline('yX'))return;del(t.id);closeSheet();render()};
}

/* ---------- team + manager view ---------- */
function funnel(mid){const L=all('lead').filter(l=>l.owner===mid);const n=L.length,c=L.filter(l=>SIDX[l.stage]>=1).length,m=L.filter(l=>['meeting','proposal','won'].includes(l.stage)).length,w=L.filter(l=>l.stage==='won').length;const late=L.filter(l=>OPEN(l)&&l.next&&l.next<today()).length;const stale=L.filter(l=>OPEN(l)&&l.stage!=='new'&&daysSince(lastTouch(l)||l.created)>7).length;return{n,c,m,w,late,stale}}
const pct=(a,b)=>b?ar(Math.round(a/b*100))+'٪':'—';
function vTeam(){
 const ms=all('member').map(m=>({m,s:score(m.id),st:streak(m.id),fu:funnel(m.id)})).sort((a,b)=>(b.s.deals*10+b.s.meets*3+b.s.calls)-(a.s.deals*10+a.s.meets*3+a.s.calls));
 const tot=score(),tg=all('member').reduce((a,m)=>({calls:a.calls+(m.t?.calls||0),meets:a.meets+(m.t?.meets||0),deals:a.deals+(m.t?.deals||0)}),{calls:0,meets:0,deals:0});
 const L=all('lead'),open=L.filter(OPEN).length,won=L.filter(l=>l.stage==='won').length,pool=L.filter(l=>!l.owner&&OPEN(l)).length,late=L.filter(l=>OPEN(l)&&l.next&&l.next<today()).length;
 const feed=all('act').filter(a=>a.t!=='new').sort((a,b)=>b.at.localeCompare(a.at)).slice(0,14);
 const wins=all('act').filter(a=>a.o==='won').sort((a,b)=>b.at.localeCompare(a.at)).slice(0,5);
 const bar=(v,t,n)=>`<div style="margin:10px 0"><div class="row between small"><span>${n}</span><span class="muted">${ar(v)} من ${ar(t)}</span></div><div class="bar"><i style="width:${Math.min(100,t?v/t*100:0)}%"></i></div></div>`;
 $('#main').innerHTML=`<div class="row between"><h1>الفريق</h1><button class="btn sm ghost" id="pst">${I.megaphone} رسالة للفريق</button></div><p class="muted">نتايج هذا الأسبوع من السبت</p>
 <div class="dgrid"><div>
 <div class="card lux"><h3>الفريق كله</h3>${bar(tot.calls,tg.calls,'تواصل')}${bar(tot.meets,tg.meets,'مواعيد')}${bar(tot.deals,tg.deals,'صفقات')}
 <div class="stats" style="margin-top:12px"><div><b>${ar(open)}</b><span>مفتوح</span></div><div><b>${ar(won)}</b><span>تمت</span></div><div><b>${ar(pool)}</b><span>بدون مسؤول</span></div><div><b class="${late?'badc':''}">${ar(late)}</b><span>متأخرة</span></div></div></div>
 <h3 class="sec">ترتيب الأسبوع</h3><div class="card list">${ms.map(({m,s,st,fu},i)=>`<div class="it" data-m="${m.id}"><div class="av ${m.g==='f'?'f':''}">${i<3&&(s.calls||s.meets)?['١','٢','٣'][i]:esc(m.name[0])}</div><div class="f1"><b>${esc(m.name)}</b>${m.id===S.me?' <span class="tag gold">أنت</span>':''}<div class="tiny muted">${esc(m.role||'')}، ${PODS[m.pod]||''}</div>
 <div class="small" style="margin-top:4px">${s.calls||s.meets||s.deals?`${ar(s.calls)} تواصل، ${ar(s.meets)} موعد، ${ar(s.deals)} صفقة${st>1?`، ${ar(st)} أيام متواصلة`:''}`:'<span class="muted">ما بدأ هالأسبوع للحين</span>'}</div>
 ${fu.n?`<div class="tiny muted">من ${ar(fu.n)} عميل: تواصل ${pct(fu.c,fu.n)}، مواعيد ${pct(fu.m,fu.c)}، إغلاق ${pct(fu.w,fu.m)}${fu.late?`، <span class="badc">${ar(fu.late)} متأخرة</span>`:''}${fu.stale?`، ${ar(fu.stale)} واقفة من أسبوع`:''}</div>`:''}</div></div>`).join('')}</div>
 <button class="btn ghost block" id="addM">+ أضف عضو أو عضوة</button></div>
 <div>${wins.length?`<h3 class="sec">آخر الصفقات</h3><div class="card list">${wins.map(a=>`<div class="it" data-lead="${a.lead}"><div class="av">${I.star}</div><div class="f1"><b>${esc(get(a.lead)?.name||'عميل')}</b><div class="tiny muted">${esc(first(get(a.by)))}، ${fmtD(iso(a.at))}</div></div></div>`).join('')}</div>`:''}
 <h3 class="sec">اللي صار الحين</h3><div class="card"><div class="tl">${feed.length?feed.map(a=>`<div><b>${esc(first(get(a.by)))}</b> <span class="small">${actName(a)}${get(a.lead)?' مع '+esc(get(a.lead).name):''}</span> <span class="tiny muted">${fmtD(iso(a.at))}</span></div>`).join(''):'<div class="muted small">ما فيه نشاط للحين</div>'}</div></div>
 <div class="card small muted">أنت داخل باسم <b style="color:var(--tx)">${esc(me().name)}</b>. <a href="#" id="sw">مو أنت؟ غيّر</a> | <a href="#" id="nt">تنبيهات المتابعة</a> | <a href="#" id="lo">اطلع</a></div></div></div>`;
 $$('[data-m]').forEach(e=>e.onclick=()=>memberSheet(e.dataset.m));
 $$('[data-lead]').forEach(e=>e.onclick=()=>leadSheet(e.dataset.lead));
 $('#addM').onclick=()=>memberForm(null);$('#pst').onclick=postForm;
 $('#sw').onclick=e=>{e.preventDefault();S.me=null;save();render()};
 $('#nt').onclick=async e=>{e.preventDefault();if(!('Notification' in window))return toast('جهازك ما يدعم التنبيهات من المتصفح');const p=await Notification.requestPermission();toast(p==='granted'?'بننبهك بالمتابعات وقت ما تفتح التطبيق':'ما تفعلت التنبيهات')};
 $('#lo').onclick=e=>{e.preventDefault();localStorage.removeItem('hub');location.reload()};
}
function memberSheet(id){
 const m=get(id),fu=funnel(id),s=score(id);const L=all('lead').filter(l=>l.owner===id&&OPEN(l)).sort((a,b)=>heat(b)-heat(a));
 const T=all('task').filter(t=>t.to===id&&!t.done);
 openSheet(`<div class="row between" style="padding-inline-end:46px"><div><h2>${esc(m.name)}</h2><div class="muted small">${esc(m.role||'')}، ${PODS[m.pod]||''}</div></div><button class="btn sm ghost" id="me">تعديل</button></div>
 <div class="card"><div class="stats"><div><b>${ar(s.calls)}</b><span>تواصل</span></div><div><b>${ar(s.meets)}</b><span>مواعيد</span></div><div><b>${ar(s.deals)}</b><span>صفقات</span></div><div><b>${ar(streak(id))}</b><span>أيام متواصلة</span></div></div></div>
 <div class="card small">من ${ar(fu.n)} عميل: وصلنا لـ ${pct(fu.c,fu.n)}، وصار موعد مع ${pct(fu.m,fu.c)}، وأغلقنا ${pct(fu.w,fu.m)}${fu.late?`. <span class="badc">${ar(fu.late)} متابعة متأخرة</span>`:''}${fu.stale?`. ${ar(fu.stale)} عميل واقف من أسبوع`:''}</div>
 <button class="btn gold block" id="gt">+ عط ${esc(first(m))} مهمة</button>
 <h3 class="sec">عملاؤه المفتوحين</h3><div class="list">${L.slice(0,15).map(leadRow).join('')||'<div class="empty">ما عنده عملاء مفتوحين</div>'}</div>
 ${T.length?`<h3 class="sec">مهامه المفتوحة</h3><div class="list">${T.map(taskRow).join('')}</div>`:''}`);
 $('#me').onclick=()=>memberForm(m);$('#gt').onclick=()=>taskForm({to:id});
 $$('#sheetBody [data-id]').forEach(e=>e.onclick=()=>leadSheet(e.dataset.id));bindTasks();
}
function memberForm(m,self){
 m=m||{g:'m',pod:'men',t:{calls:20,meets:5,deals:1}};
 openSheet(`<h2>${m.id?esc(m.name):'عضو جديد'}</h2><label>الاسم</label><input id="mN" value="${esc(m.name)}">
 <label>رجل أو امرأة</label><div class="chips"><button class="chip ${m.g!=='f'?'on':''}" data-g="m">رجل</button><button class="chip ${m.g==='f'?'on':''}" data-g="f">امرأة</button></div>
 <div class="two"><div><label>الدور</label><input id="mR" value="${esc(m.role)}" placeholder="مبيعات، عمليات"></div><div><label>الفريق</label><select id="mP">${Object.entries(PODS).map(([k,n])=>`<option value="${k}" ${m.pod===k?'selected':''}>${n}</option>`).join('')}</select></div></div>
 <h3 class="sec">أهداف الأسبوع</h3><div class="two"><div><label>تواصل</label><input id="mC" type="number" inputmode="numeric" value="${m.t?.calls??20}"></div><div><label>مواعيد</label><input id="mM" type="number" inputmode="numeric" value="${m.t?.meets??5}"></div></div>
 <label>صفقات</label><input id="mD" type="number" inputmode="numeric" value="${m.t?.deals??1}">
 <button class="btn gold block" style="margin-top:14px" id="mS">حفظ</button>`);
 let g=m.g||'m';$$('[data-g]').forEach(b=>b.onclick=()=>{g=b.dataset.g;$$('[data-g]').forEach(x=>x.classList.toggle('on',x===b));if(g==='f')$('#mP').value='women'});
 $('#mS').onclick=()=>{const n=$('#mN').value.trim();if(!n)return toast('اكتب الاسم');Object.assign(m,{name:n,g,role:$('#mR').value.trim(),pod:$('#mP').value,t:{calls:+$('#mC').value||0,meets:+$('#mM').value||0,deals:+$('#mD').value||0}});put('member',m);if(self){S.me=m.id;save()}closeSheet();render()};
}
function postForm(){
 openSheet(`<h2>رسالة للفريق</h2><p class="muted">تطلع للكل في صفحة اليوم لمدة ٣ أيام</p><textarea id="pT" placeholder="مثلا: تركيزنا هالأسبوع على المطورين اللي عندهم مشاريع على المخطط"></textarea><button class="btn gold block" style="margin-top:12px" id="pS">انشر</button>`);
 $('#pT').focus();$('#pS').onclick=()=>{const t=$('#pT').value.trim();if(!t)return;put('post',{text:t,by:S.me,at:new Date().toISOString()});closeSheet();S.tab='today';render();toast('وصلت للفريق')};
}
function eodReport(){
 const d=today(),A=dayActs(S.me,d),s=score(S.me,A),m=me();
 const leads=[...new Set(A.map(a=>a.lead).filter(Boolean))].map(get).filter(Boolean);
 const doneT=A.filter(a=>a.t==='task').length,tom=all('lead').filter(l=>l.owner===S.me&&OPEN(l)&&l.next===addDays(1)).length+all('task').filter(t=>t.to===S.me&&!t.done&&t.due===addDays(1)).length;
 const txt=`تقرير ${first(m)}، ${greg()}\n\nتواصل: ${ar(s.calls)}\nمواعيد جديدة: ${ar(s.meets)}\nصفقات: ${ar(s.deals)}\nمهام خلصت: ${ar(doneT)}\n${leads.length?'\nاشتغلت على: '+leads.slice(0,8).map(l=>l.name).join('، ')+'\n':''}\nبكرة عندي ${ar(tom)} متابعة ومهمة`;
 openSheet(`<h2>تقرير نهاية اليوم</h2><textarea id="rT" style="min-height:260px">${esc(txt)}</textarea><button class="btn gold block" style="margin-top:12px" id="rW">${I.wa} أرسله واتساب</button><button class="btn ghost block" style="margin-top:10px" id="rC">انسخ</button>`);
 $('#rW').onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent($('#rT').value),'_blank');$('#rC').onclick=()=>{navigator.clipboard?.writeText($('#rT').value);toast('انتسخ')};
}
function search(){
 openSheet(`<h2>ابحث في كل شي</h2><input id="gq" type="search" placeholder="عميل، مهمة، رسالة، خدمة"><div id="gr" class="list" style="margin-top:8px"></div>`);
 const run=()=>{const q=$('#gq').value.trim().toLowerCase();if(!q){$('#gr').innerHTML='<div class="empty">اكتب أي كلمة</div>';return}
  const L=all('lead').filter(l=>[l.name,l.contact,l.phone,l.email,l.notes,(l.tags||[]).join(' ')].join(' ').toLowerCase().includes(q)).slice(0,10);
  const T=all('task').filter(t=>!t.done&&t.title.toLowerCase().includes(q)).slice(0,6),P=all('tpl').filter(t=>(t.title+t.body).includes(q)).slice(0,5),V=SERVICES.filter(s=>(s.n+s.d).includes(q)).slice(0,4);
  $('#gr').innerHTML=(L.length?'<h3>عملاء</h3>'+L.map(leadRow).join(''):'')+(T.length?'<h3 class="sec">مهام</h3>'+T.map(taskRow).join(''):'')+(P.length?'<h3 class="sec">رسائل</h3>'+P.map(t=>`<div class="it" data-p="${t.id}"><div class="av">${I.script}</div><div class="f1"><b>${esc(t.title)}</b></div></div>`).join(''):'')+(V.length?'<h3 class="sec">خدمات</h3>'+V.map(s=>`<div class="it" data-sv="1"><div class="av">${I.star}</div><div class="f1"><b>${s.n}</b><div class="small muted">${s.v}</div></div></div>`).join(''):'')||'<div class="empty">ما لقيت شي</div>';
  $$('#gr [data-id]').forEach(e=>e.onclick=()=>leadSheet(e.dataset.id));bindTasks();
  $$('#gr [data-p]').forEach(e=>e.onclick=()=>tplForm(get(e.dataset.p)));$$('#gr [data-sv]').forEach(e=>e.onclick=()=>widget('services'))};
 $('#gq').oninput=run;run();setTimeout(()=>$('#gq').focus(),50);
}

/* ---------- sheet ---------- */
function openSheet(h){$('#sheetBody').innerHTML=h;$('#sheet').classList.add('on');$('#sheet .panel').scrollTop=0;document.body.style.overflow='hidden'}
function closeSheet(){$('#sheet').classList.remove('on');document.body.style.overflow=''}
$('#sheet').onclick=e=>{if(e.target.id==='sheet')closeSheet()};$('#sheetX').onclick=closeSheet;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();if(!S.code||!me())return;if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();return search()}
 if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)||sheetOpen())return;
 const k=e.key.toLowerCase(),map={p:()=>power(),n:()=>leadForm(),t:()=>taskForm(),'/':search};if(map[k]){e.preventDefault();map[k]()}
 else if(/^[1-5]$/.test(k)){S.tab=TABS[+k-1][0];save();render()}});
const sheetOpen=()=>$('#sheet').classList.contains('on');
function notifyDue(){try{if(!('Notification' in window)||Notification.permission!=='granted')return;const k='nt-'+today();if(localStorage.getItem(k))return;const n=dueCount();if(n){new Notification('ميدان كُن',{body:`عندك ${n} متابعة ومهمة اليوم`,icon:'icon-180.png'});localStorage.setItem(k,1)}}catch(e){}}

/* ---------- boot ---------- */
(async()=>{render();
 if(S.code){await pull();seed();flush();if(!sheetOpen())render();notifyDue();
  const w=new URLSearchParams(location.search).get('w');if(w&&me())widget(w)}
 setInterval(async()=>{if(document.hidden||!S.code)return;const n=await pull();flush();if(n&&!sheetOpen())render()},20000);
 document.addEventListener('visibilitychange',async()=>{if(!document.hidden&&S.code){const n=await pull();if(n&&!sheetOpen())render()}});
 window.addEventListener('online',flush);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
