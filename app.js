/*kon-royal*/(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const K='konw-v1';
const S=Object.assign({name:'',lvl:0,done:{},pts:0,st:{},seen:{},tok:'',mid:'',role:''},JSON.parse(localStorage.getItem(K)||'{}'));
const save=()=>localStorage.setItem(K,JSON.stringify(S));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ar=n=>Number(n).toLocaleString('ar-SA');
const ic=(n,c='')=>`<svg class="${c}"><use href="#i-${n}"/></svg>`;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function addPts(n,why){S.pts+=n;save();head();const p=document.createElement('div');p.className='pts-pop';p.textContent='+'+ar(n)+' نقطة'+(why?' · '+why:'');document.body.appendChild(p);setTimeout(()=>p.remove(),1400)}
function confetti(){const c=document.createElement('div');c.className='confetti';const col=['#397468','#b08c44','#dccaa6','#ba5845','#3c7b6e'];for(let i=0;i<60;i++){const e=document.createElement('i');e.style.left=Math.random()*100+'%';e.style.background=col[i%5];e.style.animationDelay=Math.random()*.5+'s';e.style.animationDuration=1.2+Math.random()+'s';c.appendChild(e)}document.body.appendChild(c);setTimeout(()=>c.remove(),2600)}
function head(){$('#meInit').textContent=S.name?S.name.trim()[0]:'؟';$('#mePts').textContent=ar(S.pts);$('#sync').className='sync '+(T.ok?'on':T.at?'off':'')}
function copy(t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('انتسخ'),()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();toast('انتسخ')})}
const fill=(t,o={})=>t.replace(/\[اسمك\]/g,S.name||'[اسمك]').replace(/\[المحل\]/g,o.place||'[المحل]');
const ago=t=>{if(!t)return'';const m=Math.max(0,Math.round((Date.now()-new Date(t))/60000));return m<1?'دحين':m<60?`قبل ${ar(m)} دقيقة`:m<1440?`قبل ${ar(Math.round(m/60))} ساعة`:`قبل ${ar(Math.round(m/1440))} يوم`};

/* ---------- shared board (Supabase RPC, team code gate) ---------- */
const SB='https://brizppbqttdxhvorzvtc.supabase.co/rest/v1/rpc/',KEY='sb_publishable_2cAbZ8ntpw-GFgzBrxVmag_eahu5g4I';
const T={ok:false,at:0,me:'',role:'',members:{},leads:{},feed:[]};
async function api(fn,args){
 const r=await fetch(SB+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args)});
 if(!r.ok)throw new Error('http '+r.status);return r.json();
}
let pollT=0,busy=false;
async function pull(quiet){
 if(!S.tok||busy)return;busy=true;
 try{const d=await api('konw_state',{p_token:S.tok});
  if(d.error==='auth'){S.tok='';save();busy=false;join();return}
  T.ok=true;T.at=Date.now();T.me=d.me;T.role=d.role;T.members={};const tst=new Set();d.members.forEach(m=>{if(/^تجربة/.test(m.name)&&m.id!==d.me)tst.add(m.id);else T.members[m.id]=m});
  T.leads={};d.leads.forEach(l=>T.leads[l.c]=l);T.feed=d.feed.filter(f=>!tst.has(f.m));
  if(Object.keys(S.st||{}).length)await migrate();
 }catch(e){T.ok=false;if(!quiet)toast('النت فيه مشكلة · جربي كمان شوية')}
 busy=false;head();refresh();
}
function poll(){clearInterval(pollT);pollT=setInterval(()=>{if(!document.hidden)pull(true)},15000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull(true)});
/* old per-phone statuses (v1) move to the shared board once */
async function migrate(){
 const map={1:2,2:3,3:4,4:5,5:6};const st=S.st;S.st={};save();
 for(const [c,v] of Object.entries(st)){if(!v||T.leads[c]?.o)continue;try{const r=await api('konw_claim',{p_token:S.tok,p_cid:c});if(r.ok)await api('konw_set',{p_token:S.tok,p_cid:c,p_status:map[v]||0,p_note:''})}catch(e){}}
 busy=false;pull(true);
}
const owner=l=>l&&l.o&&!l.x?l.o:null;
const nm=id=>T.members[id]?.name||'بنت من الفريق';
async function act(fn,args,okMsg){
 try{const r=await api(fn,Object.assign({p_token:S.tok},args));
  if(r.error==='taken'){toast(`المحل ده أخدته ${nm(r.o)} قبلك · اختاري غيره`);await pull(true);return false}
  if(r.error==='max'){toast('عندك ٣٠ محل مفتوح · حدثي حالاتهم أو رجعي بعضهم للقايمة');return false}
  if(r.error==='notyours'){toast('المحل ده مو معاكي');await pull(true);return false}
  if(r.error){toast('صار خطأ · جربي تاني');return false}
  if(okMsg)toast(okMsg);await pull(true);return true;
 }catch(e){toast('النت فيه مشكلة · جربي تاني');return false}
}
let refresh=()=>{};

/* ---------- sheet ---------- */
function sheet(html,onMount){const s=$('#sheet');$('#sheetIn').innerHTML=html;s.hidden=false;onMount&&onMount($('#sheetIn'));s.onclick=e=>{if(e.target===s&&S.tok)closeSheet()}}
function closeSheet(){$('#sheet').hidden=true}

/* ---------- welcome, team code, level ---------- */
const LQ=[['اشتغلتي في المبيعات أو خدمة العملاء قبل كده؟',['لا أبدا','شوية','إيوه فترة']],['تعرفي إيش يعني نظام حجز إلكتروني؟',['لا','سمعت عنه','إيوه أعرفه']],['تحبي تكلمي ناس ما تعرفيهم؟',['أتوتر شوية','عادي','أحبه مرة']]];
function join(after){
 sheet(`<div class="eyebrow">أهلا فيكي في فريق كُن</div><h2>إيش اسمك؟</h2><p class="muted small">يطلع في رسايلك الجاهزة وعند الفريق على المحلات اللي تمسكيها</p><input class="txt" id="nm" placeholder="اسمك الأول" value="${esc(S.name)}" autocomplete="given-name">
 <div style="height:14px"></div><h2 style="font-size:19px">كود الفريق</h2><p class="muted small">خديه من خالد · مرة وحدة بس على الجوال ده</p><input class="txt" id="cd" inputmode="numeric" placeholder="الكود" autocomplete="off" style="letter-spacing:4px;text-align:center">
 <p class="small" id="er" style="color:var(--rose);min-height:20px;margin-top:6px"></p><button class="btn block" id="go">دخول</button>`,r=>{
  const go=async()=>{const n=$('#nm',r).value.trim(),c=$('#cd',r).value.replace(/\D/g,'');if(n.length<2){$('#nm',r).focus();return}if(!c){$('#cd',r).focus();return}
   $('#go',r).disabled=true;$('#go',r).textContent='لحظة...';
   try{const d=await api('konw_join',{p_code:c,p_name:n});
    if(d.error){$('#er',r).textContent=d.error==='code'?'الكود مو صح · تأكدي منه مع خالد':d.error==='busy'?'محاولات كتير · استني ١٠ دقايق':'اكتبي اسمك صح';$('#go',r).disabled=false;$('#go',r).textContent='دخول';return}
    S.name=d.name;S.tok=d.token;S.mid=d.id;S.role=d.role;save();head();poll();pull(true);
    if(S.lvl)closeSheet(),toast('أهلين '+d.name+' 🌿'),go(cur);else level();
   }catch(e){$('#er',r).textContent='النت فيه مشكلة · جربي تاني';$('#go',r).disabled=false;$('#go',r).textContent='دخول'}};
  $('#go',r).onclick=go;$('#cd',r).onkeydown=e=>{if(e.key==='Enter')go()};
 });
}
function level(){
 let step=1,score=0;
 const draw=()=>{
  if(step<=3){const q=LQ[step-1];return sheet(`<div class="eyebrow">سؤال ${ar(step)} من ٣ · عشان نعرف من فين نبدأ معاكي</div><h2 style="margin-bottom:14px">${q[0]}</h2><div class="lvl">${q[1].map((o,i)=>`<button class="choice" data-i="${i}">${o}</button>`).join('')}</div>`,r=>$$('.choice',r).forEach(b=>b.onclick=()=>{score+=+b.dataset.i;step++;draw()}))}
  S.lvl=score<=2?1:score<=4?2:3;save();
  const L=['','خطوة خطوة','المتوسط','المتقدم'][S.lvl];
  sheet(`<div class="badge"><div class="medal">${ic('star')}</div><h2>أهلين ${esc(S.name)}</h2><p class="muted" style="margin-top:6px">مسارك: <b>${L}</b><br>${S.lvl===1?'حنشرح كل كلمة جديدة ومافي ولا سؤال صعب':S.lvl===2?'حنمشي بسرعة متوسطة ونركز على المهم':'فتحنا لك كل الفصول وتقدري تبدأي من أي مكان'}</p></div><div style="height:14px"></div><button class="btn block" id="go">يلا نبدأ الرحلة</button>`,r=>$('#go',r).onclick=()=>{closeSheet();addPts(10,'بداية');go('journey')});
 };draw();
}
$('#meBtn').onclick=()=>{const mine=Object.values(T.leads).filter(l=>owner(l)===T.me);sheet(`<div class="row"><h2 class="sp">${esc(S.name||'ملفي')}</h2><span class="chip b">${ar(S.pts)} نقطة</span></div>
<p class="muted small" style="margin-top:8px">${T.role==='mgr'?'دخول مشرف · تقدري تنقلي أي محل لأي بنت<br>':''}خلصتي ${ar(Object.keys(S.done).length)} من ${ar(CHAPTERS.length)} فصول · ماسكة ${ar(mine.length)} محل · ${T.ok?'متصلة بالفريق '+ago(T.at):'مو متصلة دحين'}</p>
<button class="btn ghost block" id="lv" style="margin-top:10px">أعيدي سؤال المستوى</button>
<button class="btn ghost block" id="lo" style="margin-top:10px;color:var(--rose)">اطلعي من الجوال ده</button>`,r=>{$('#lv',r).onclick=level;$('#lo',r).onclick=()=>{if(confirm('حتطلعي من الفريق على الجوال ده · محلاتك تفضل باسمك')){S.tok='';save();location.reload()}}})};

/* ---------- views ---------- */
let cur='journey';
const VIEWS=()=>({journey:vJourney,leads:vLeads,team:vTeam,tools:vTools,ref:vRef});
function go(t){cur=t;$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));window.scrollTo(0,0);VIEWS()[t]();history.replaceState(null,'','#'+t);if(S.tok&&(t==='leads'||t==='team')&&Date.now()-T.at>3000)pull(true)}
$$('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));

function vJourney(){
 refresh=()=>{};
 const total=CHAPTERS.length,done=CHAPTERS.filter(c=>S.done[c.id]).length,pct=Math.round(done/total*100);
 const nextI=CHAPTERS.findIndex(c=>!S.done[c.id]);
 let h=`<section class="hero"><div class="ring"></div><div class="eyebrow" style="color:#E6CF9C">رحلتك في كُن</div><h1>${S.name?'أهلين '+esc(S.name):'أهلا فيكي'}</h1><p style="margin-top:6px">${done===0?'أول ١٠ دقايق تكفي تعرفي مين إحنا وإيش نقدم':done===total?'خلصتي الرحلة كلها 👏 دحين وقت الميدان':'كملي من مكان ما وقفتي'}</p><div class="prog"><i style="width:${pct}%"></i></div><div class="row small" style="color:rgba(246,240,226,0.8)"><span class="sp">${ar(done)} من ${ar(total)} فصول</span><span>${ar(S.pts)} نقطة</span></div>${nextI>=0?`<button class="btn" style="margin-top:14px;background:#fff;color:var(--teal)" data-open="${nextI}">${done?'كملي':'ابدأي'}: ${esc(CHAPTERS[nextI].t)}</button>`:`<button class="btn" style="margin-top:14px;background:#fff;color:var(--teal)" data-go="leads">افتحي قايمة المحلات</button>`}</section>`;h+=installCard();
 let g='';
 CHAPTERS.forEach((c,i)=>{
  if(c.g!==g){g=c.g;h+=`<div class="group-t">${g}</div>`}
  const isDone=S.done[c.id],isNext=i===nextI,lock=!isDone&&!isNext&&S.lvl<3&&i>nextI;
  h+=`<button class="chap ${isDone?'done':''} ${isNext?'next':''} ${lock?'lock':''}" data-open="${i}" ${lock?'data-lock="1"':''}><span class="n">${isDone?ic('check'):lock?ic('lock'):ar(i+1)}</span><span class="sp"><h3>${esc(c.t)}</h3><small>${ic('clock','').replace('<svg','<svg style="width:14px;height:14px;vertical-align:-2px"')} ${ar(c.m)} دقايق · ${ar(c.pts)} نقطة</small></span></button>`;
 });
 h+=`<div class="card" style="margin-top:16px"><div class="eyebrow">بعد الرحلة</div><h3>تدربي ساعة وبعدين ابدأي</h3><p class="muted small" style="margin-top:6px">اقري السكربت بصوت عالي تلات مرات · جربي النظام بنفسك · خدي ٥ صالونات من فئة أ واقري صفحاتهم في قوقل · وبعدين أول اتصال</p></div>`;
 $('#view').innerHTML=h;
 $$('[data-open]').forEach(b=>b.onclick=()=>{if(b.dataset.lock){toast('كملي الفصل اللي قبله أول');return}play(+b.dataset.open)});
 $$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 installMount();
}



let speaking=false;
function speak(t){if(!('speechSynthesis' in window)){toast('القراءة بالصوت مو موجودة في الجوال ده');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ar-SA';u.rate=.95;const v=speechSynthesis.getVoices().find(v=>/^ar/.test(v.lang));if(v)u.voice=v;u.onend=()=>{speaking=false;$('.pl-ear')?.classList.remove('on')};speechSynthesis.speak(u);speaking=true}
function play(ci){
 const c=CHAPTERS[ci];const sl=c.s.filter(s=>!(s.lv===1&&S.lvl>1));let i=0;let gate=false;
 const el=document.createElement('div');el.className='player';document.body.appendChild(el);document.body.style.overflow='hidden';
 const close=()=>{speechSynthesis?.cancel();el.remove();document.body.style.overflow='';go(cur)};
 const render=()=>{
  const s=sl[i];gate=false;
  el.innerHTML=`<div class="pl-top"><button class="pl-x" aria-label="إغلاق">${ic('x')}</button><div class="bars">${sl.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div><button class="pl-ear" aria-label="اسمعي">${ic('ear')}</button></div><div class="pl-body"><div class="slide-in" id="sb"></div></div><div class="pl-foot">${i>0?`<button class="btn ghost" id="pb" style="flex:0 0 56px">${ic('arrow','').replace('<svg','<svg style="transform:scaleX(-1)"')}</button>`:''}<button class="btn" id="nb">${i===sl.length-1?(s.t==='badge'?'افتحي قايمة المحلات':'خلصت الفصل'):'التالي'}</button></div>`;
  const b=$('#sb',el);b.innerHTML=slide(s,c);mount(s,b);
  $('.pl-x',el).onclick=close;$('#pb',el)&&($('#pb',el).onclick=()=>{i--;render()});
  $('.pl-ear',el).onclick=e=>{if(speaking){speechSynthesis.cancel();speaking=false;e.currentTarget.classList.remove('on');return}e.currentTarget.classList.add('on');speak(b.innerText.replace(/\s+/g,' '))};
  $('#nb',el).onclick=()=>{
   if(gate){toast(gate);return}
   if(i<sl.length-1){i++;render();return}
   if(!S.done[c.id]){S.done[c.id]=1;save();addPts(c.pts,c.t);confetti()}
   const last=s.t==='badge';close();if(last)go('leads');
  };
  if(s.t==='choice'){gate='اختاري جواب أول'}
  if(s.t==='flips'){gate=`افتحي ${ar(s.need)} بطاقات على الأقل`}
 };
 const extras=s=>{let h='';
  if(s.founder){const f=s.founder;h+=`<div class="fdr reveal"><div class="fdr-top"><span class="mono">${f.n[0]}</span><div><b>${f.n}</b><small>${f.r}</small></div></div><div class="fdr-tags">${f.tags.map(t=>`<span>${t}</span>`).join('')}</div><div class="stats">${f.stats.map(x=>`<div><b>${x[0]}</b><small>${x[1]}</small></div>`).join('')}</div><blockquote>${f.q}</blockquote></div>`}
  if(s.cards)h+=`<div class="tiles n${s.cards.length} reveal">${s.cards.map(c=>`<div class="tile ${c[2]||''}">${c[3]?`<i>${c[3]}</i>`:''}<b>${c[0]}</b><small>${c[1]}</small></div>`).join('')}</div>`;
  if(s.ask)h+=`<div class="ask reveal"><span>لما تكلمي صاحبة محل اسأليها</span><b>${s.ask}</b></div>`;
  if(s.demo){const d=s.demo,u=DEMO[d.k];h+=`<div class="demo reveal"><a class="phone" href="${u}" target="_blank" rel="noopener" aria-label="${d.b}" style="--c:${d.c};--a:${d.a}"><span class="notch"></span><iframe src="${u}" loading="lazy" tabindex="-1" title="${d.name}"></iframe><span class="ph-cover"></span></a><div class="demo-side"><div class="demo-k" style="color:${d.c}">${d.kind}</div><h3>${d.name}</h3><ol>${d.steps.map(x=>`<li>${x}</li>`).join('')}</ol></div><div class="demo-cta"><a class="btn block" target="_blank" rel="noopener" href="${u}">${d.b} ${ic('link')}</a><small class="muted">مثال تجريبي ببيانات وهمية</small></div></div>`}
  if(s.tenants)h+=`<div class="tens reveal">${s.tenants.map(t=>`<a class="ten" href="${DEMO[t[0]]}" target="_blank" rel="noopener" style="--c:${t[4]};--a:${t[5]}"><span class="ten-m">${t[3]}</span><span class="ten-t"><b>${t[1]}</b><small>${t[2]}</small></span><span class="ten-go">افتحي ${ic('link')}</span></a>`).join('')}</div><div class="word"><b>لاحظي</b><br>الألوان والشعار والخدمات تتغير مع كل محل والحجز والولاء والعروض شغالة بنفس الطريقة</div>`;
  return h};
 const slide=(s)=>{
  let h=s.h?`<h2>${s.h}</h2>`:'';
  if(s.t==='text'){h+=`<div class="ld reveal">${s.p}</div>`;h+=extras(s);if(s.viz)h+=SVG[s.viz];if(s.word)h+=`<div class="word"><b>${s.word[0]}</b><br>${s.word[1]}</div>`;if(s.words)h+=`<div class="gl" style="margin-top:12px">${s.words.map(w=>`<div><b>${w[0]}</b><br>${w[1]}</div>`).join('')}</div>`;if(s.link)h+=`<a class="btn block" style="margin-top:16px" target="_blank" rel="noopener" href="${DEMO[s.link[1]]}">${s.link[0]} ${ic('link')}</a>`}
  if(s.t==='flips')h+=`<p class="muted">${s.p}</p><div id="fl">${s.i.map((x,k)=>`<button class="flip" data-k="${k}"><span class="q">${x[0]}<span class="tag chip r">صارت معايا</span></span><div class="a">${x[1]}</div></button>`).join('')}</div><p class="muted small" id="fc"></p>`;
  if(s.t==='who'){const ks=Object.keys(s.W);h+=`<p class="muted">${s.p}</p><div class="who">${ks.map((k,j)=>`<button data-w="${k}" class="${j?'':'on'}">${k}</button>`).join('')}</div><div id="wb"></div>`}
  if(s.t==='choice')h+=`<p class="big-q" style="font-size:19px;margin-bottom:14px">${s.q}</p>${s.o.map((o,k)=>`<button class="choice" data-k="${k}">${o[0]}</button>`).join('')}<div id="fbk"></div>`;
  if(s.t==='feat')h+=`<p class="muted">${s.p}</p><div class="feat">${FEATS.map(f=>`<div class="${f[2]?'soon':''}"><b>${f[0]}</b>${f[1]}</div>`).join('')}</div>`;
  if(s.t==='calc')h+=calcHTML();
  if(s.t==='dash')h+=`<p class="muted">دي أقسام لوحة صاحبة المحل في المثال الحي ومعناها بكلام بسيط</p><div class="gl">${DASH.map(d=>`<div><b>${d[0]}</b><br>${d[1]}</div>`).join('')}</div><div class="word"><b>في المثال كمان</b><br>شاشة خاصة لكل وحدة: المالكة والاستقبال والأخصائية</div>`;
  if(s.t==='badge')h=`<div class="badge"><div class="medal">${ic('star')}</div><h2>إنتي جاهزة يا ${esc(S.name||'بطلة')}</h2><p class="muted" style="margin-top:8px">دحين تعرفي مين إحنا وإيش نقدم ولمين وكيف تبدأي المكالمة<br>الخطوة الجاية: خدي ٣ صالونات من فئة أ واقري صفحاتهم وبعدين اتصلي على أولهم</p></div>`;
  return h;
 };
 const mount=(s,b)=>{
  if(s.t==='flips'){let n=0;$$('.flip',b).forEach(f=>f.onclick=()=>{if(!f.classList.contains('open')){f.classList.add('open');n++;$('#fc',b).textContent=`فتحتي ${ar(n)} من ${ar(s.i.length)}`;if(n>=s.need)gate=false}})}
  if(s.t==='who'){const show=k=>{const w=s.W[k];$('#wb',b).innerHTML=`<div class="card wcard" style="margin:0"><div class="wcol"><div class="eyebrow" style="color:var(--rose)">إيش يتعبها اليوم</div>${w.pain.map(p=>`<div class="pain"><span class="d"></span>${p}</div>`).join('')}</div><div class="wcol"><div class="eyebrow" style="color:var(--ok)">إيش يتغير مع كُن</div>${w.gain.map(p=>`<div class="pain g"><span class="d"></span>${p}</div>`).join('')}</div></div>`;$$('.who button',b).forEach(x=>x.classList.toggle('on',x.dataset.w===k))};$$('.who button',b).forEach(x=>x.onclick=()=>show(x.dataset.w));show(Object.keys(s.W)[0])}
  if(s.t==='choice'){$$('.choice',b).forEach(x=>x.onclick=()=>{const o=s.o[+x.dataset.k];$$('.choice',b).forEach(y=>y.classList.remove('right','wrong'));x.classList.add(o[1]?'right':'wrong');$('#fbk',b).innerHTML=`<div class="fb ${o[1]?'ok':'no'}">${o[2]}</div>`;if(o[1]){gate=false;if(!S.seen[c.id+s.q]){S.seen[c.id+s.q]=1;save();addPts(5,'جواب ذكي')}}else gate='جربي جواب تاني'})}
  if(s.t==='calc')calcMount(b);
  $$('[data-demo]',b).forEach(a=>{a.href=DEMO[a.dataset.demo];a.target='_blank';a.rel='noopener'});
 };
 render();
}

/* ---------- empty hour calculator ---------- */
function calcHTML(){return `<div class="calc"><p class="muted">حركي الأرقام وشوفي كم تدفع صاحبة المحل على وقت مافيه عميلات</p>
<label>يومية الأخصائية <span class="val" id="vw"></span></label><input type="range" id="w" min="50" max="400" step="10" value="100">
<label>ساعات فاضية في اليوم لكل أخصائية <span class="val" id="ve"></span></label><input type="range" id="e" min="0" max="8" step="1" value="3">
<label>عدد الأخصائيات <span class="val" id="vs"></span></label><input type="range" id="s" min="1" max="15" step="1" value="4">
<label>متوسط سعر الخدمة <span class="val" id="va"></span></label><input type="range" id="a" min="50" max="600" step="10" value="150">
<div class="result"><div class="small" style="opacity:.8">مدفوع كل شهر على ساعات مافيها عميلات</div><div class="num" id="rm"></div><div class="small" style="opacity:.85" id="rn"></div></div>
<p class="muted small" style="margin-top:10px">الحساب على ١٠ ساعات شغل و٢٦ يوم في الشهر · مثال للتوضيح مو وعد بنتيجة</p></div>`}
function calcMount(b){const f=()=>{const w=+$('#w',b).value,e=+$('#e',b).value,s=+$('#s',b).value,a=+$('#a',b).value;$('#vw',b).textContent=ar(w)+' ريال';$('#ve',b).textContent=ar(e);$('#vs',b).textContent=ar(s);$('#va',b).textContent=ar(a)+' ريال';const m=Math.round(w/10*e*26*s);$('#rm',b).textContent=ar(m)+' ريال';$('#rn',b).textContent=m?`يعادل ${ar(Math.ceil(m/a))} خدمة في الشهر كان ممكن تصير عميلات جداد بعروض الساعات الفاضية`:'مافي ساعات فاضية 👏'};$$('input',b).forEach(i=>i.oninput=f);f()}


/* ---------- leads ---------- */
const KEYS=window.LEADS_KEYS;const LEADS=window.LEADS.map(a=>Object.fromEntries(KEYS.map((k,i)=>[k,a[i]])));
const LBY={};LEADS.forEach(l=>LBY[l.cid]=l);
const KIND={salon:'صالون',spa:'سبا',nails:'أظافر ورموش',clinic:'عيادة تجميل',studio:'بيلاتس ويوغا',gym:'نادي نسائي'};
const STS=['أخدته','ما ردوا','ردت الاستقبال','رسلت واتساب','كلمت المسؤولة','موعد عرض','ما يناسبهم'];
const STP=[0,2,5,5,15,40,2];
const LF={k:'salon',t:'A',q:'',v:'free',n:30};
const pname=l=>l.n.split('|')[0].trim();
function why(l){
 const r=[];
 if(l.gap==='none')r.push('مالهم موقع إلكتروني في صفحتهم على قوقل');
 if(l.gap==='social')r.push('الرابط الوحيد عندهم حساب سوشال فالحجز غالبا بالجوال والواتساب');
 if(l.gap==='platform')r.push('يحجزوا من منصة باسم غيرهم وما عندهم موقع بهويتهم');
 if(l.gap==='own')r.push('عندهم موقع: افتحيه وشوفي فيه حجز وعربون وتذكير ولا لا');
 if(l.rv>=1000)r.push(`الطلب عليهم عالي مرة: ${ar(l.rv)} تقييم`);else if(l.rv>=300)r.push(`طلب حلو: ${ar(l.rv)} تقييم`);
 if(l.ra<4.2)r.push(`تقييمهم ${ar(l.ra)}: اقري التقييمات ودوري على شكاوي التواصل والانتظار`);
 if(l.ch)r.push('فروع أو رقم موحد: القرار غالبا عند الإدارة');
 return r;
}
function svc(l){return{salon:'موقع بهويتهم + حجز وعربون + لوحة تشغيل',spa:'موقع بهويتهم + حجز وباقات + ولاء',nails:'حجز سريع + تذكير + ولاء للزيارات المتكررة',clinic:'موقع بهويتهم + حجز مواعيد + تذكير يقلل الغياب',studio:'حجز الحصص + عضويات وباقات + ولاء',gym:'عضويات + حجز الحصص + تذكير التجديد'}[l.k]}
const waNum=p=>{const d=p.replace(/\D/g,'');return d.startsWith('05')?'966'+d.slice(1):d.startsWith('9665')?d:''};
const mineL=()=>Object.values(T.leads).filter(l=>owner(l)===T.me);
function vLeads(){
 const all=LEADS;const freeA=all.filter(l=>l.tier==='A'&&!owner(T.leads[l.cid])&&T.leads[l.cid]?.s!==6).length;
 const mine=mineL(),open=mine.filter(l=>l.s<5).length,appt=mine.filter(l=>l.s===5).length;
 $('#view').innerHTML=`<div class="eyebrow">محلات جدة النسائية · قايمة الفريق المشتركة</div><h1>مين تكلمي اليوم؟</h1>
 <details class="card morning" ${open?'':'open'}><summary><b>خطة الصباح</b><span class="muted small"> · اضغطي تشوفيها</span></summary>${MORNING.map(m=>`<div class="step"><span class="k t">${m[0]}</span><div>${m[1]}</div></div>`).join('')}</details>
 <div class="stat3"><div><b>${ar(freeA)}</b><small>فئة أ لسه متاحة</small></div><div><b>${ar(open)}</b><small>محلاتي المفتوحة</small></div><div><b>${ar(appt)}</b><small>مواعيد عرض</small></div></div>
 <div class="search">${ic('search')}<input id="q" placeholder="دوري باسم المحل أو الحي" value="${esc(LF.q)}"></div>
 <div class="seg" id="sv">${[['free','المتاحة ومحلاتي'],['mine','محلاتي'],['team','مع البنات'],['all','الكل']].map(([k,v])=>`<button data-v="${k}" class="${LF.v===k?'on':''}">${v}</button>`).join('')}</div>
 <div class="seg" id="sk" style="margin-top:8px">${[['all','كل الأنواع'],...Object.entries(KIND)].map(([k,v])=>`<button data-k="${k}" class="${LF.k===k?'on':''}">${v}</button>`).join('')}</div>
 <div class="seg" id="stt" style="margin-top:8px">${[['A','فئة أ'],['B','فئة ب'],['C','فئة ج'],['all','كل الفئات']].map(([k,v])=>`<button data-t="${k}" class="${LF.t===k?'on':''}">${v}</button>`).join('')}</div>
 <div id="ll" style="margin-top:12px"></div>
 <button class="btn ghost block" id="rep" style="margin-top:6px">${ic('wa')} رسلي تقرير يومك لخالد</button>`;
 $('#q').oninput=e=>{LF.q=e.target.value;LF.n=30;list()};
 $$('#sv button').forEach(b=>b.onclick=()=>{LF.v=b.dataset.v;LF.n=30;vLeads()});
 $$('#sk button').forEach(b=>b.onclick=()=>{LF.k=b.dataset.k;LF.n=30;vLeads()});
 $$('#stt button').forEach(b=>b.onclick=()=>{LF.t=b.dataset.t;LF.n=30;vLeads()});
 $('#rep').onclick=report;
 refresh=()=>{if(!$('#sheet').hidden||document.activeElement?.tagName==='TEXTAREA')return;const y=scrollY;list();scrollTo(0,y)};
 list();
}
function list(){
 const q=LF.q.trim();
 let L=LEADS.filter(l=>{const s=T.leads[l.cid],o=owner(s);
  if(LF.v==='free'&&((o&&o!==T.me)||(!o&&s?.s===6)))return false;if(LF.v==='mine'&&o!==T.me)return false;if(LF.v==='team'&&(!o||o===T.me))return false;
  if(LF.v!=='mine'&&LF.k!=='all'&&l.k!==LF.k)return false;if(LF.v!=='mine'&&LF.t!=='all'&&l.tier!==LF.t)return false;
  return !q||l.n.includes(q)||(l.d||'').includes(q)});
 if(LF.v==='mine')L.sort((a,b)=>(T.leads[a.cid].s>=5)-(T.leads[b.cid].s>=5)||new Date(T.leads[a.cid].u)-new Date(T.leads[b.cid].u));
 const box=$('#ll');
 if(!S.tok){box.innerHTML=`<div class="card">ادخلي بكود الفريق عشان تشوفي القايمة المشتركة<div style="height:10px"></div><button class="btn block" id="jn">دخول</button></div>`;$('#jn').onclick=()=>join();return}
 if(!T.at){box.innerHTML=`<div class="card muted">لحظة نجيب حالة المحلات من الفريق...</div>`;return}
 if(!L.length){box.innerHTML=`<div class="card muted">${LF.v==='mine'?'لسه ما أخدتي ولا محل · افتحي «المتاحة» وخدي أول صالون من فئة أ':LF.v==='team'?'محد من البنات ماسك محل في الفلتر ده':'مافي نتايج · جربي فلتر تاني'}</div>`;return}
 box.innerHTML=L.slice(0,LF.n).map(card).join('')+(L.length>LF.n?`<button class="btn ghost more" id="more">اعرضي أكتر (${ar(L.length-LF.n)})</button>`:'');
 $('#more')&&($('#more').onclick=()=>{LF.n+=30;list()});
 $$('.lead',box).forEach(m);
}
function card(l){
 const s=T.leads[l.cid],o=owner(s),me=o===T.me,mgr=T.role==='mgr',w=why(l);
 const top=`<div class="hd"><span class="tier ${l.tier}">${{A:'أ',B:'ب',C:'ج'}[l.tier]}</span><div class="sp"><h3>${esc(l.n)}</h3><div class="meta">${KIND[l.k]}${l.d?' · '+esc(l.d):''} · ${ic('star','').replace('<svg','<svg style="width:13px;height:13px;vertical-align:-2px;color:var(--brass)"')} ${ar(l.ra)} (${ar(l.rv)})</div></div></div>`;
 const own=o?`<div class="own ${me?'me':''}"><span class="av">${esc(nm(o)[0])}</span><div class="sp"><b>${me?'معاكي إنتي':'مع '+esc(nm(o))}</b> · ${STS[s.s]}<div class="small muted">${ago(s.u)}${s.n?' · '+esc(s.n):''}</div></div></div>`:(s?.s===6?`<div class="own no"><div class="sp"><b>قالوا ما يناسبهم</b>${s.n?'<div class="small muted">'+esc(s.n)+'</div>':''}</div></div>`:'');
 if(!o){
  return `<article class="lead free" data-c="${l.cid}">${top}<div class="why">${w.map(x=>'· '+x).join('<br>')}</div>
  <div class="row wrap" style="gap:6px"><span class="chip t">نعرض: ${svc(l)}</span>${l.mob?'<span class="chip g">جوال · غالبا عليه واتساب</span>':'<span class="chip">رقم أرضي · اطلبي واتساب المسؤولة</span>'}</div>${own}
  <button class="btn block take" data-a="claim">${ic('check')} خديه باسمك</button></article>`;
 }
 if(!me&&!mgr)return `<article class="lead taken" data-c="${l.cid}">${top}${own}</article>`;
 const wa=waNum(l.p),msg=encodeURIComponent(fill(SCRIPTS.wa[1][1],{place:pname(l)}));
 return `<article class="lead mine" data-c="${l.cid}">${top}${own}<div class="why">${w.map(x=>'· '+x).join('<br>')}</div>
 <div class="row wrap" style="gap:6px"><span class="chip t">نعرض: ${svc(l)}</span>${l.mob?'<span class="chip g">جوال · غالبا عليه واتساب</span>':'<span class="chip">رقم أرضي · اطلبي واتساب المسؤولة</span>'}${l.v2?'<span class="chip b">الرقم متأكدين منه من مصدرين</span>':''}</div>
 <div class="acts"><a class="call" href="tel:${l.p.replace(/\s/g,'')}">${ic('phone')}اتصلي</a>${wa?`<a class="wa" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${msg}">${ic('wa')}واتساب</a>`:`<button disabled style="opacity:.4">${ic('wa')}واتساب</button>`}<a target="_blank" rel="noopener" href="https://maps.google.com/?cid=${l.cid}">${ic('map')}قوقل</a>${l.w?`<a target="_blank" rel="noopener" href="${esc(/^https?:/.test(l.w)?l.w:'https://'+l.w)}">${ic('link')}${l.gap==='own'?'الموقع':l.gap==='platform'?'الحجز':'حسابهم'}</a>`:`<button disabled style="opacity:.4">${ic('link')}مافي</button>`}</div>
 <div class="small muted" style="margin-top:8px">الرقم <bdi dir="ltr">${esc(l.p)}</bdi> · من صفحتهم على قوقل ماب</div>
 <div class="st">${STS.map((t,i)=>i?`<button data-s="${i}" class="${s.s===i?'on':''}">${t}</button>`:'').join('')}</div>
 <textarea class="note" placeholder="ملاحظة قصيرة: مين ردت وإيش قالت وإمتى نرجع لهم" maxlength="500">${esc(s.n)}</textarea>
 <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm sp" data-a="note">احفظي الملاحظة</button><button class="btn ghost sm" data-a="rel">رجعيه للقايمة</button></div>
 ${mgr?`<div class="row" style="gap:8px;margin-top:8px"><select class="txt sm" data-a="who">${Object.values(T.members).filter(x=>x.role==='rep').map(x=>`<option value="${x.id}" ${x.id===o?'selected':''}>${esc(x.name)}</option>`).join('')}</select><button class="btn ghost sm" data-a="asg">انقليه</button></div>`:''}</article>`;
}
function m(el){
 const c=el.dataset.c,l=LBY[c];
 $('[data-a="claim"]',el)?.addEventListener('click',async e=>{e.currentTarget.disabled=true;if(await act('konw_claim',{p_cid:c},'المحل صار باسمك 👌 دحين اقريه وبعدين اتصلي')){addPts(1,'')}});
 $$('.st button',el).forEach(b=>b.onclick=async()=>{const v=+b.dataset.s,s=T.leads[c],prev=s.s;$$('.st button',el).forEach(x=>x.classList.toggle('on',x===b));
  if(await act('konw_set',{p_cid:c,p_status:v,p_note:$('.note',el).value})){if(v>prev&&STP[v])addPts(STP[v],STS[v]);if(v===5){confetti();toast('برافو عليكي 👏 قولي لخالد على الموعد دحين')}}});
 $('[data-a="note"]',el)?.addEventListener('click',()=>act('konw_set',{p_cid:c,p_status:T.leads[c].s,p_note:$('.note',el).value},'انحفظت الملاحظة'));
 $('[data-a="rel"]',el)?.addEventListener('click',()=>{if(confirm('ترجعي '+pname(l)+' للقايمة عشان بنت تانية تاخده؟'))act('konw_release',{p_cid:c},'رجع للقايمة')});
 $('[data-a="asg"]',el)?.addEventListener('click',()=>act('konw_assign',{p_cid:c,p_member:$('[data-a="who"]',el).value},'انتقل'));
}
function report(){
 const d=mineL();if(!d.length){toast('لسه ما أخدتي ولا محل');return}
 const today=new Date().toDateString();
 let t=`تقرير ${S.name||''} · ${new Date().toLocaleDateString('ar-SA')}\n`;
 STS.forEach((s,i)=>{const n=d.filter(x=>x.s===i).map(x=>LBY[x.c]?pname(LBY[x.c])+(x.n?' ('+x.n+')':''):'').filter(Boolean);if(n.length)t+=`\n${s} (${ar(n.length)})\n${n.map(x=>'- '+x).join('\n')}\n`});
 t+=`\nاشتغلت اليوم على ${ar(d.filter(x=>new Date(x.u).toDateString()===today).length)} محل`;
 window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');
}

/* ---------- team board ---------- */
const FA={claim:'أخدت',release:'رجعت للقايمة',assign:'نقل',note:'كتبت ملاحظة على'};
function vTeam(){
 const draw=()=>{
  const reps=Object.values(T.members);const rows=reps.map(mb=>{const L=Object.values(T.leads).filter(l=>owner(l)===mb.id);return{mb,open:L.filter(l=>l.s<5).length,talk:L.filter(l=>l.s>=2&&l.s!==6).length,appt:L.filter(l=>l.s===5).length,pts:L.reduce((a,l)=>a+STP.slice(0,l.s+1).reduce((x,y)=>x+y,0),0)}}).filter(r=>r.mb.role==='rep'||r.open||r.appt).sort((a,b)=>b.appt-a.appt||b.talk-a.talk||b.open-a.open);
  const taken=Object.values(T.leads).filter(l=>owner(l)).length;
  $('#view').innerHTML=`<div class="eyebrow">الفريق دحين</div><h1>مين ماسك إيش</h1><p class="muted small" style="margin-top:6px">${T.ok?'يتحدث لحاله كل ١٥ ثانية · آخر تحديث '+ago(T.at):'مو متصلة · افتحي النت'}</p>
  <div class="stat3"><div><b>${ar(taken)}</b><small>محل مع الفريق</small></div><div><b>${ar(Object.values(T.leads).filter(l=>l.s===5&&owner(l)).length)}</b><small>مواعيد عرض</small></div><div><b>${ar(LEADS.length-taken)}</b><small>لسه متاحة</small></div></div>
  <div class="card"><div class="eyebrow">البنات</div>${rows.length?rows.map((r,i)=>`<div class="mrow"><span class="av ${r.mb.id===T.me?'me':''}">${esc(r.mb.name[0])}</span><div class="sp"><b>${esc(r.mb.name)}${r.mb.id===T.me?' (إنتي)':''}</b><div class="small muted">${ar(r.open)} مفتوحة · ${ar(r.talk)} وصلت لهم · ${ar(r.appt)} موعد · ${new Date()-new Date(r.mb.seen)<300000?'<span style="color:var(--ok)">موجودة دحين</span>':'آخر دخول '+ago(r.mb.seen)}</div></div>${i===0&&r.appt?'<span class="chip b">الأولى 🏆</span>':''}</div>`).join(''):'<p class="muted">لسه محد دخل</p>'}</div>
  <div class="card"><div class="eyebrow">آخر الحركات</div>${T.feed.length?T.feed.map(f=>{const l=LBY[f.c];return `<div class="feed"><b>${esc(nm(f.m))}</b> ${f.a==='status'?STS[f.s]:FA[f.a]||''} · ${l?esc(pname(l)):''}<span class="small muted"> · ${ago(f.at)}</span></div>`}).join(''):'<p class="muted">لسه مافي حركات · أول وحدة تاخد محل تطلع هنا</p>'}</div>
  <div class="card"><div class="eyebrow">قواعد الفريق</div><div class="rule">${ic('check')}خدي المحل قبل ما تتصلي</div><div class="rule">${ic('check')}محل عليه اسم بنت تانية خليه لها</div><div class="rule">${ic('check')}حدثي الحالة بعد كل خطوة</div><div class="rule">${ic('check')}المحل اللي ما يتحدث ٣ أيام يرجع للقايمة لحاله</div><div class="rule">${ic('check')}لحد ٣٠ محل مفتوح لكل وحدة</div></div>`;
 };
 refresh=draw;draw();
}

/* ---------- tools ---------- */
function acc(id,icon,title,body,open){return `<div class="acc ${open?'open':''}" id="${id}"><button>${'<span class="ic">'+ic(icon)+'</span>'}${title}${ic('arrow','chev')}</button><div class="in">${body}</div></div>`}
const sc=(lab,t)=>`<div class="script"><span class="lab">${lab}</span>${esc(fill(t))}<button class="cp" data-cp="${esc(fill(t))}" aria-label="انسخي">${ic('copy')}</button></div>`;
function vTools(){
 refresh=()=>{};
 $('#view').innerHTML=`<div class="eyebrow">ارجعي لها في أي وقت</div><h1>أدواتك</h1><div style="height:14px"></div>
 ${acc('a1','phone','سكربت المكالمة',SVG.callflow+SCRIPTS.call.map(x=>sc(x[0],x[1])).join(''),1)}
 ${acc('a2','wa','رسايل الواتساب',`<p class="muted small">اسمك ينضاف لحاله · غيري [المحل] و[الاسم] قبل ما ترسلي · رسالة متابعة وحدة بس لو ما ردوا</p>`+SCRIPTS.wa.map(x=>sc(x[0],x[1])).join(''))}
 ${acc('a3','people','لو قالت',OBJ.map(o=>`<div class="obj"><b>${o[0]}</b><div style="white-space:pre-line">${esc(o[1])}</div></div>`).join(''))}
 ${acc('a4','clock','حاسبة الساعة الفاضية',calcHTML())}
 ${acc('a5','search','اقري المحل قبل ما تتصلي',`<div class="step"><span class="k">١</span><div>افتحي صفحة المحل في قوقل من زر قوقل في البطاقة</div></div><div class="step"><span class="k">٢</span><div>رتبي التقييمات من الأحدث ودوري على: ما يردوا · انتظار · موعد · حجز · واتساب</div></div><div class="step"><span class="k">٣</span><div>افتحي حسابهم وتأكدي إن نفس الرقم مكتوب عندهم</div></div><div class="step"><span class="k">٤</span><div>اكتبي ملاحظة وحدة تبدأي فيها: مثلا «لاحظنا إن العميلات يحبوا خدماتكم ويذكروا إن الوصول لكم صعب»</div></div><div class="word"><b>ليش؟</b><br>التقييم السيئ غالبا يجي بعد ما العميلة حاولت تتصل وترسل واتساب ومحد رد · يعني علامة إن طريق التواصل مقطوع وهادا بالضبط اللي نصلحه</div>`)}
 ${acc('a6','map','زيارة المحل',`<div class="step"><span class="k">١</span><div>روحي في وقت هادي: غالبا قبل الضهر في أيام الأسبوع</div></div><div class="step"><span class="k">٢</span><div>كوني عميلة أول: لاحظي الانتظار والجوال والاستقبال</div></div><div class="step"><span class="k">٣</span><div>اطلبي اسم المسؤولة وموعد قصير ولا تعرضي في الاستقبال قدام العميلات</div></div><div class="step"><span class="k">٤</span><div>افتحي المثال الحي من جوالك واعرضيه في دقيقتين لو الوقت سمح</div></div>`)}
 ${acc('a7','link','المثال الحي',`<p class="muted small">بيانات تجريبية لمحلات مو حقيقية · عادي تعرضيه على أي أحد</p><div class="gl"><div><b>صالون لجين</b><br><a target="_blank" rel="noopener" href="${DEMO.site}">موقع العميلة</a> · <a target="_blank" rel="noopener" href="${DEMO.app}">لوحة صاحبة المحل</a></div><div><b>سبا ورد</b><br><a target="_blank" rel="noopener" href="${DEMO.spa}">موقع العميلة</a></div><div><b>استوديو سكون للبيلاتس واليوغا</b><br><a target="_blank" rel="noopener" href="${DEMO.studio}">موقع العميلة</a></div><div><b>نادي مدى النسائي</b><br><a target="_blank" rel="noopener" href="${DEMO.club}">موقع العميلة</a></div></div>`)}`;
 $$('.acc>button').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));
 $$('[data-cp]').forEach(b=>b.onclick=()=>copy(b.dataset.cp));
 calcMount($('#a4'));
}

/* ---------- reference ---------- */
function vRef(){
 refresh=()=>{};
 $('#view').innerHTML=`<div class="eyebrow">صفحة وحدة تكفي</div><h1>المرجع السريع</h1><div style="height:14px"></div>
 <div class="card"><div class="eyebrow">كُن في جملة</div><p class="big-q" style="font-size:19px">نساعد المحلات والشركات يشتغلوا أسهل ويكسبوا أكتر ودايما نبدأ من المشكلة الحقيقية</p></div>
 <div class="card"><div class="eyebrow">إيش نقدم للمحلات النسائية</div>${SVG.twoparts}<p class="small muted">الواجهة بهوية كل محل · المحرك واحد للكل</p></div>
 <div class="card"><div class="eyebrow">لمين</div><p>نبدأ بالصالونات والسبا<br>وبعدين: أظافر ورموش · أندية نسائية · بيلاتس ويوغا · عيادات الجلدية والتجميل</p></div>
 <div class="card"><div class="eyebrow">مين نريح</div><div class="pain g"><span class="d"></span><div><b>العميلة</b> تحجز بنفسها ويجيها تذكير</div></div><div class="pain g"><span class="d"></span><div><b>الاستقبال</b> اتصالات ورسايل وأغلاط أقل</div></div><div class="pain g"><span class="d"></span><div><b>صاحبة المحل</b> أرقام واضحة وساعات فاضية تتحول لعميلات</div></div></div>
 <div class="card"><div class="eyebrow">سوي</div>${RULES.yes.map(r=>`<div class="rule">${ic('check')}${r}</div>`).join('')}<div class="eyebrow" style="margin-top:12px;color:var(--rose)">لا تسوي</div>${RULES.no.map(r=>`<div class="rule no">${ic('x')}${r}</div>`).join('')}</div>
 <div class="card"><div class="eyebrow">السعر</div><p>أبدا ما نقول رقم<br>نوري صاحبة المحل التصور الكامل وبعد ما تشوف القيمة هي اللي تحدد المبلغ<br>وعندنا معايير للمحلات اللي نشتغل معاها</p></div>
 <div class="card"><div class="eyebrow">كلمات</div><div class="gl">${GLOSS.map(g=>`<div><b>${g[0]}</b> · ${g[1]}</div>`).join('')}</div></div>
 <div class="card"><div class="eyebrow">عندك موعد أو سؤال؟</div><p>قولي لخالد على طول في قروب الفريق<br>أي موعد عرض لازم يوصله في نفس الساعة</p></div>
 <p class="small muted" style="text-align:center">Any challenge...Any way...Anywhere…We'll be there</p>`;
}


/* ---------- web app install ---------- */
var BIP=null;
function isApp(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;if(cur==='journey')go('journey')});
addEventListener('appinstalled',()=>{BIP=null;toast('تمام 👏 التطبيق صار في الشاشة الرئيسية')});
function installCard(){
 if(isApp()||S.noinst)return '';
 const how=isIOS()?`<ol class="inst-steps"><li>اضغطي زر المشاركة <span class="kbd">${ic('home')}</span> تحت في سفاري</li><li>اختاري «إضافة إلى الشاشة الرئيسية»</li><li>افتحي «فريق كُن» من الشاشة زي أي تطبيق</li></ol>`
  :BIP?`<button class="btn block" id="instGo" style="margin-top:10px">${ic('home')} ثبتي التطبيق</button>`
  :`<p class="small muted" style="margin:6px 0 0">من قايمة المتصفح اختاري «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»</p>`;
 return `<section class="card inst"><button class="inst-x" id="instX" aria-label="إخفاء">${ic('x')}</button><div class="row" style="gap:12px;align-items:center"><img src="icon-192.png" alt="" width="52" height="52" style="border-radius:14px"><div><h3>خلي «فريق كُن» تطبيق في جوالك</h3><p class="small muted" style="margin:0">يفتح بشاشة كاملة وبلمسة وحدة كل صباح</p></div></div>${how}</section>`;
}
function installMount(){
 const x=$('#instX');if(x)x.onclick=()=>{S.noinst=1;save();go('journey')};
 const g=$('#instGo');if(g)g.onclick=async()=>{if(!BIP)return;BIP.prompt();const r=await BIP.userChoice;BIP=null;if(r.outcome!=='accepted')toast('تقدري تثبتيه بعدين من هنا');go('journey')};
}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

/* ---------- boot ---------- */
const TABS=['journey','leads','team','tools','ref'];
window.addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(t!==cur&&TABS.includes(t))go(t)});
head();
const h=location.hash.slice(1);go(TABS.includes(h)?h:'journey');
if(!S.tok)join();else if(!S.lvl)level();
if(S.tok){poll();pull(true)}
})();
