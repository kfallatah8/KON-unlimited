(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const K='konw-v1';
const S=Object.assign({name:'',lvl:0,done:{},pts:0,st:{},seen:{}},JSON.parse(localStorage.getItem(K)||'{}'));
const save=()=>localStorage.setItem(K,JSON.stringify(S));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ar=n=>Number(n).toLocaleString('ar-SA');
const ic=(n,c='')=>`<svg class="${c}"><use href="#i-${n}"/></svg>`;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1800)}
function addPts(n,why){S.pts+=n;save();head();const p=document.createElement('div');p.className='pts-pop';p.textContent='+'+ar(n)+' نقطة'+(why?' · '+why:'');document.body.appendChild(p);setTimeout(()=>p.remove(),1400)}
function confetti(){const c=document.createElement('div');c.className='confetti';const col=['#0E7F74','#A9844B','#E6CF9C','#B5574A','#12A596'];for(let i=0;i<60;i++){const e=document.createElement('i');e.style.left=Math.random()*100+'%';e.style.background=col[i%5];e.style.animationDelay=Math.random()*.5+'s';e.style.animationDuration=1.2+Math.random()+'s';c.appendChild(e)}document.body.appendChild(c);setTimeout(()=>c.remove(),2600)}
function head(){$('#meInit').textContent=S.name?S.name.trim()[0]:'؟';$('#mePts').textContent=ar(S.pts)}
function copy(t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('تم النسخ'),()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();toast('تم النسخ')})}
const fill=(t,o={})=>t.replace(/\[اسمك\]/g,S.name||'[اسمك]').replace(/\[المحل\]/g,o.place||'[المحل]');

/* ---------- sheet ---------- */
function sheet(html,onMount){const s=$('#sheet');$('#sheetIn').innerHTML=html;s.hidden=false;onMount&&onMount($('#sheetIn'));s.onclick=e=>{if(e.target===s)closeSheet()}}
function closeSheet(){$('#sheet').hidden=true}

/* ---------- welcome & level ---------- */
const LQ=[['هل عملت في المبيعات أو خدمة العملاء قبل؟',['لا أبدا','قليلا','نعم لفترة']],['هل تعرفين ماذا يعني نظام حجز إلكتروني؟',['لا','سمعت عنه','نعم أعرفه']],['هل تحبين تتكلمين مع ناس لا تعرفينهم؟',['أتوتر قليلا','عادي','أحبه']]];
function welcome(){
 let step=0,score=0;
 const draw=()=>{
  if(step===0)return sheet(`<div class="eyebrow">أهلا بك في فريق كُن</div><h2>ما اسمك؟</h2><p class="muted small">نستخدمه في رسائلك الجاهزة</p><input class="txt" id="nm" placeholder="اسمك الأول" value="${esc(S.name)}"><div style="height:14px"></div><button class="btn block" id="go">التالي</button>`,r=>{$('#go',r).onclick=()=>{const v=$('#nm',r).value.trim();if(!v){$('#nm',r).focus();return}S.name=v;save();head();step=1;draw()}});
  if(step<=3){const q=LQ[step-1];return sheet(`<div class="eyebrow">سؤال ${ar(step)} من ٣ · حتى نعرف من أين نبدأ معك</div><h2 style="margin-bottom:14px">${q[0]}</h2><div class="lvl">${q[1].map((o,i)=>`<button class="choice" data-i="${i}">${o}</button>`).join('')}</div>`,r=>$$('.choice',r).forEach(b=>b.onclick=()=>{score+=+b.dataset.i;step++;draw()}))}
  S.lvl=score<=2?1:score<=4?2:3;save();
  const L=['','البداية خطوة بخطوة','المتوسط','المتقدم'][S.lvl];
  sheet(`<div class="badge"><div class="medal">${ic('star')}</div><h2>أهلا ${esc(S.name)}</h2><p class="muted" style="margin-top:6px">مسارك: <b>${L}</b><br>${S.lvl===1?'سنشرح كل كلمة جديدة ولا يوجد أي سؤال صعب':S.lvl===2?'سنمشي بسرعة متوسطة ونركز على الأهم':'فتحنا لك كل الفصول وتقدرين تبدئين من أي مكان'}</p></div><div style="height:14px"></div><button class="btn block" id="go">ابدئي الرحلة</button>`,r=>$('#go',r).onclick=()=>{closeSheet();addPts(10,'بداية');go('journey')});
 };draw();
}
$('#meBtn').onclick=()=>sheet(`<div class="row"><h2 class="sp">${esc(S.name||'ملفي')}</h2><span class="chip b">${ar(S.pts)} نقطة</span></div>
<p class="muted small" style="margin-top:8px">أنهيتِ ${ar(Object.keys(S.done).length)} من ${ar(CHAPTERS.length)} فصول · تواصلتِ مع ${ar(Object.values(S.st).filter(v=>v>0).length)} محل</p>
<button class="btn ghost block" id="lv" style="margin-top:10px">أعيدي سؤال المستوى</button>
<button class="btn ghost block" id="rs" style="margin-top:10px;color:var(--rose)">ابدئي من الصفر</button>`,r=>{$('#lv',r).onclick=welcome;$('#rs',r).onclick=()=>{if(confirm('سيتم مسح تقدمك وحالات المحلات على هذا الجوال')){localStorage.removeItem(K);location.reload()}}});

/* ---------- views ---------- */
let cur='journey';
function go(t){cur=t;$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));window.scrollTo(0,0);({journey:vJourney,leads:vLeads,tools:vTools,ref:vRef})[t]();history.replaceState(null,'','#'+t)}
$$('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));

function vJourney(){
 const total=CHAPTERS.length,done=CHAPTERS.filter(c=>S.done[c.id]).length,pct=Math.round(done/total*100);
 const nextI=CHAPTERS.findIndex(c=>!S.done[c.id]);
 let h=`<section class="hero"><div class="ring"></div><div class="eyebrow" style="color:#E6CF9C">رحلتك في كُن</div><h1>${S.name?'أهلا '+esc(S.name):'أهلا بك'}</h1><p style="margin-top:6px">${done===0?'أول ١٠ دقائق تكفي لتعرفي من نحن وماذا نقدم':done===total?'أنهيتِ الرحلة كاملة 👏 الآن وقت الميدان':'أكملي من حيث وقفتِ'}</p><div class="prog"><i style="width:${pct}%"></i></div><div class="row small" style="color:rgba(255,255,255,.8)"><span class="sp">${ar(done)} من ${ar(total)} فصول</span><span>${ar(S.pts)} نقطة</span></div>${nextI>=0?`<button class="btn" style="margin-top:14px;background:#fff;color:var(--teal)" data-open="${nextI}">${done?'أكملي':'ابدئي'}: ${esc(CHAPTERS[nextI].t)}</button>`:`<button class="btn" style="margin-top:14px;background:#fff;color:var(--teal)" data-go="leads">افتحي قائمة المحلات</button>`}</section>`;
 let g='';
 CHAPTERS.forEach((c,i)=>{
  if(c.g!==g){g=c.g;h+=`<div class="group-t">${g}</div>`}
  const isDone=S.done[c.id],isNext=i===nextI,lock=!isDone&&!isNext&&S.lvl<3&&i>nextI;
  h+=`<button class="chap ${isDone?'done':''} ${isNext?'next':''} ${lock?'lock':''}" data-open="${i}" ${lock?'data-lock="1"':''}><span class="n">${isDone?ic('check'):lock?ic('lock'):ar(i+1)}</span><span class="sp"><h3>${esc(c.t)}</h3><small>${ic('clock','').replace('<svg','<svg style="width:14px;height:14px;vertical-align:-2px"')} ${ar(c.m)} دقائق · ${ar(c.pts)} نقطة</small></span></button>`;
 });
 h+=`<div class="card" style="margin-top:16px"><div class="eyebrow">بعد الرحلة</div><h3>تدربي ساعة ثم ابدئي</h3><p class="muted small" style="margin-top:6px">اقرئي السكربت بصوت عال ثلاث مرات · جربي النظام بنفسك · اختاري ٥ محلات من الفئة أ واقرئي صفحاتهم في قوقل · ثم أول اتصال</p></div>`;
 $('#view').innerHTML=h;
 $$('[data-open]').forEach(b=>b.onclick=()=>{if(b.dataset.lock){toast('أكملي الفصل الحالي أولا');return}play(+b.dataset.open)});
 $$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
}

/* ---------- story player ---------- */
let speaking=false;
function speak(t){if(!('speechSynthesis' in window)){toast('القراءة الصوتية غير متاحة على هذا الجهاز');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ar-SA';u.rate=.95;const v=speechSynthesis.getVoices().find(v=>/^ar/.test(v.lang));if(v)u.voice=v;u.onend=()=>{speaking=false;$('.pl-ear')?.classList.remove('on')};speechSynthesis.speak(u);speaking=true}
function play(ci){
 const c=CHAPTERS[ci];const sl=c.s.filter(s=>!(s.lv===1&&S.lvl>1));let i=0;let gate=false;
 const el=document.createElement('div');el.className='player';document.body.appendChild(el);document.body.style.overflow='hidden';
 const close=()=>{speechSynthesis?.cancel();el.remove();document.body.style.overflow='';go(cur)};
 const render=()=>{
  const s=sl[i];gate=false;
  el.innerHTML=`<div class="pl-top"><button class="pl-x" aria-label="إغلاق">${ic('x')}</button><div class="bars">${sl.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div><button class="pl-ear" aria-label="اسمعي">${ic('ear')}</button></div><div class="pl-body"><div class="slide-in" id="sb"></div></div><div class="pl-foot">${i>0?`<button class="btn ghost" id="pb" style="flex:0 0 56px">${ic('arrow','').replace('<svg','<svg style="transform:scaleX(-1)"')}</button>`:''}<button class="btn" id="nb">${i===sl.length-1?(s.t==='badge'?'افتحي قائمة المحلات':'أنهيت الفصل'):'التالي'}</button></div>`;
  const b=$('#sb',el);b.innerHTML=slide(s,c);mount(s,b);
  $('.pl-x',el).onclick=close;$('#pb',el)&&($('#pb',el).onclick=()=>{i--;render()});
  $('.pl-ear',el).onclick=e=>{if(speaking){speechSynthesis.cancel();speaking=false;e.currentTarget.classList.remove('on');return}e.currentTarget.classList.add('on');speak(b.innerText.replace(/\s+/g,' '))};
  $('#nb',el).onclick=()=>{
   if(gate){toast(gate);return}
   if(i<sl.length-1){i++;render();return}
   if(!S.done[c.id]){S.done[c.id]=1;save();addPts(c.pts,c.t);confetti()}
   const last=s.t==='badge';close();if(last)go('leads');
  };
  if(s.t==='choice'){gate='اختاري إجابة أولا'}
  if(s.t==='flips'){gate=`افتحي ${ar(s.need)} بطاقات على الأقل`}
 };
 const slide=(s)=>{
  let h=s.h?`<h2>${s.h}</h2>`:'';
  if(s.t==='text'){h+=`<div class="ld reveal">${s.p}</div>`;if(s.viz)h+=SVG[s.viz];if(s.word)h+=`<div class="word"><b>${s.word[0]}</b><br>${s.word[1]}</div>`;if(s.words)h+=`<div class="gl" style="margin-top:12px">${s.words.map(w=>`<div><b>${w[0]}</b><br>${w[1]}</div>`).join('')}</div>`;if(s.link)h+=`<a class="btn block" style="margin-top:16px" target="_blank" rel="noopener" href="${DEMO[s.link[1]]}">${s.link[0]} ${ic('link')}</a>`}
  if(s.t==='flips')h+=`<p class="muted">${s.p}</p><div id="fl">${s.i.map((x,k)=>`<button class="flip" data-k="${k}"><span class="q">${x[0]}<span class="tag chip r">صار معي</span></span><div class="a">${x[1]}</div></button>`).join('')}</div><p class="muted small" id="fc"></p>`;
  if(s.t==='who'){const ks=Object.keys(s.W);h+=`<p class="muted">${s.p}</p><div class="who">${ks.map((k,j)=>`<button data-w="${k}" class="${j?'':'on'}">${k}</button>`).join('')}</div><div id="wb"></div>`}
  if(s.t==='choice')h+=`<p class="big-q" style="font-size:19px;margin-bottom:14px">${s.q}</p>${s.o.map((o,k)=>`<button class="choice" data-k="${k}">${o[0]}</button>`).join('')}<div id="fbk"></div>`;
  if(s.t==='feat')h+=`<p class="muted">${s.p}</p><div class="feat">${FEATS.map(f=>`<div class="${f[2]?'soon':''}"><b>${f[0]}</b>${f[1]}</div>`).join('')}</div>`;
  if(s.t==='calc')h+=calcHTML();
  if(s.t==='dash')h+=`<p class="muted">هذه أقسام لوحة صاحبة المحل في المثال الحي وماذا تعني بكلمات بسيطة</p><div class="gl">${DASH.map(d=>`<div><b>${d[0]}</b><br>${d[1]}</div>`).join('')}</div><div class="word"><b>في المثال أيضا</b><br>شاشة خاصة لكل دور: المالكة والاستقبال والأخصائية</div>`;
  if(s.t==='badge')h=`<div class="badge"><div class="medal">${ic('star')}</div><h2>أنتِ جاهزة يا ${esc(S.name||'بطلة')}</h2><p class="muted" style="margin-top:8px">تعرفين الآن من نحن وماذا نقدم ولمن وكيف تبدأ المكالمة<br>الخطوة التالية: اختاري ٣ محلات من الفئة أ واقرئي صفحاتهم ثم اتصلي بأولها</p></div>`;
  return h;
 };
 const mount=(s,b)=>{
  if(s.t==='flips'){let n=0;$$('.flip',b).forEach(f=>f.onclick=()=>{if(!f.classList.contains('open')){f.classList.add('open');n++;$('#fc',b).textContent=`فتحتِ ${ar(n)} من ${ar(s.i.length)}`;if(n>=s.need)gate=false}})}
  if(s.t==='who'){const show=k=>{const w=s.W[k];$('#wb',b).innerHTML=`<div class="card" style="margin:0"><div class="eyebrow" style="color:var(--rose)">ما يتعبها اليوم</div>${w.pain.map(p=>`<div class="pain"><span class="d"></span>${p}</div>`).join('')}<div class="eyebrow" style="color:var(--ok);margin-top:12px">ما يتغير مع كُن</div>${w.gain.map(p=>`<div class="pain g"><span class="d"></span>${p}</div>`).join('')}</div>`;$$('.who button',b).forEach(x=>x.classList.toggle('on',x.dataset.w===k))};$$('.who button',b).forEach(x=>x.onclick=()=>show(x.dataset.w));show(Object.keys(s.W)[0])}
  if(s.t==='choice'){$$('.choice',b).forEach(x=>x.onclick=()=>{const o=s.o[+x.dataset.k];$$('.choice',b).forEach(y=>y.classList.remove('right','wrong'));x.classList.add(o[1]?'right':'wrong');$('#fbk',b).innerHTML=`<div class="fb ${o[1]?'ok':'no'}">${o[2]}</div>`;if(o[1]){gate=false;if(!S.seen[c.id+s.q]){S.seen[c.id+s.q]=1;save();addPts(5,'إجابة ذكية')}}else gate='جربي إجابة أخرى'})}
  if(s.t==='calc')calcMount(b);
  $$('[data-demo]',b).forEach(a=>{a.href=DEMO[a.dataset.demo];a.target='_blank';a.rel='noopener'});
 };
 render();
}

/* ---------- empty hour calculator ---------- */
function calcHTML(){return `<div class="calc"><p class="muted">حركي الأرقام وشوفي كم تدفع صاحبة المحل على وقت بلا عميلات</p>
<label>يومية الأخصائية <span class="val" id="vw"></span></label><input type="range" id="w" min="50" max="400" step="10" value="100">
<label>ساعات فاضية في اليوم لكل أخصائية <span class="val" id="ve"></span></label><input type="range" id="e" min="0" max="8" step="1" value="3">
<label>عدد الأخصائيات <span class="val" id="vs"></span></label><input type="range" id="s" min="1" max="15" step="1" value="4">
<label>متوسط سعر الخدمة <span class="val" id="va"></span></label><input type="range" id="a" min="50" max="600" step="10" value="150">
<div class="result"><div class="small" style="opacity:.8">مدفوع شهريا على ساعات بلا عميلات</div><div class="num" id="rm"></div><div class="small" style="opacity:.85" id="rn"></div></div>
<p class="muted small" style="margin-top:10px">الحساب على ١٠ ساعات عمل و٢٦ يوما في الشهر · مثال توضيحي وليس وعدا بنتيجة</p></div>`}
function calcMount(b){const f=()=>{const w=+$('#w',b).value,e=+$('#e',b).value,s=+$('#s',b).value,a=+$('#a',b).value;$('#vw',b).textContent=ar(w)+' ريال';$('#ve',b).textContent=ar(e);$('#vs',b).textContent=ar(s);$('#va',b).textContent=ar(a)+' ريال';const m=Math.round(w/10*e*26*s);$('#rm',b).textContent=ar(m)+' ريال';$('#rn',b).textContent=m?`يعادل ${ar(Math.ceil(m/a))} خدمة في الشهر كان يمكن أن تكون عميلات جديدات بعروض الساعات الفاضية`:'لا توجد ساعات فاضية 👏'};$$('input',b).forEach(i=>i.oninput=f);f()}

/* ---------- leads ---------- */
const KEYS=window.LEADS_KEYS;const LEADS=window.LEADS.map(a=>Object.fromEntries(KEYS.map((k,i)=>[k,a[i]])));
const KIND={salon:'صالون',spa:'سبا',nails:'أظافر ورموش',clinic:'عيادة تجميل',studio:'بيلاتس ويوغا',gym:'نادي نسائي'};
const STS=['لم نتواصل','ردت الاستقبال','أرسلت واتساب','وصلت للمسؤولة','موعد عرض','لا يناسب'];
const STP=[0,5,5,15,40,2];
const LF={k:'all',t:'A',q:'',mine:0,n:30};
function why(l){
 const r=[];
 if(l.gap==='none')r.push('لا يوجد لهم موقع إلكتروني في صفحتهم على قوقل');
 if(l.gap==='social')r.push('رابطهم الوحيد حساب تواصل اجتماعي فالحجز غالبا عبر الجوال والواتساب');
 if(l.gap==='platform')r.push('يحجزون عبر منصة باسم غيرهم ولا يملكون موقعا بهويتهم');
 if(l.gap==='own')r.push('لديهم موقع: افتحيه وتأكدي هل فيه حجز وعربون وتذكير');
 if(l.rv>=1000)r.push(`طلب عال جدا: ${ar(l.rv)} تقييم`);else if(l.rv>=300)r.push(`طلب جيد: ${ar(l.rv)} تقييم`);
 if(l.ra<4.2)r.push(`تقييمهم ${ar(l.ra)}: اقرئي التقييمات وابحثي عن شكاوى التواصل والانتظار`);
 if(l.ch)r.push('سلسلة أو رقم موحد: القرار غالبا عند الإدارة');
 return r;
}
function svc(l){return{salon:'موقع بهويتهم + حجز وعربون + لوحة تشغيل',spa:'موقع بهويتهم + حجز وباقات + ولاء',nails:'حجز سريع + تذكير + ولاء للزيارات المتكررة',clinic:'موقع بهويتهم + حجز مواعيد + تذكير وتقليل الغياب',studio:'حجز الحصص + عضويات وباقات + ولاء',gym:'عضويات + حجز الحصص + تذكير التجديد'}[l.k]}
const waNum=p=>{const d=p.replace(/\D/g,'');return d.startsWith('05')?'966'+d.slice(1):d.startsWith('9665')?d:''};
function vLeads(){
 const all=LEADS;const cnt={A:0,B:0,C:0};all.forEach(l=>cnt[l.tier]++);
 const mine=Object.entries(S.st).filter(([k,v])=>v>0);
 $('#view').innerHTML=`<div class="eyebrow">محلات جدة النسائية</div><h1>من تتصلين اليوم؟</h1>
 <p class="muted small" style="margin-top:6px">${ar(all.length)} محلا مرتبة حسب الحاجة والطلب وسهولة الوصول<br>كل رقم مأخوذ من صفحة المحل نفسه على قوقل ماب يوم ٢٢ ديسمبر ٢٠٢٦ ولا يوجد أي رقم مخمن</p>
 <div class="stat3"><div><b>${ar(cnt.A)}</b><small>فئة أ ابدئي بها</small></div><div><b>${ar(mine.length)}</b><small>تواصلتِ معها</small></div><div><b>${ar(Object.values(S.st).filter(v=>v===4).length)}</b><small>مواعيد عرض</small></div></div>
 <div class="search">${ic('search')}<input id="q" placeholder="ابحثي باسم المحل أو الحي" value="${esc(LF.q)}"></div>
 <div class="seg" id="sk">${[['all','الكل'],...Object.entries(KIND)].map(([k,v])=>`<button data-k="${k}" class="${LF.k===k?'on':''}">${v}</button>`).join('')}</div>
 <div class="seg" id="stt" style="margin-top:8px">${[['A','فئة أ'],['B','فئة ب'],['C','فئة ج'],['all','كل الفئات'],['mine','قائمتي']].map(([k,v])=>`<button data-t="${k}" class="${(LF.mine?'mine':LF.t)===k?'on':''}">${v}</button>`).join('')}</div>
 <div id="ll" style="margin-top:12px"></div>
 <button class="btn ghost block" id="rep" style="margin-top:6px">${ic('wa')} أرسلي تقرير يومك</button>`;
 $('#q').oninput=e=>{LF.q=e.target.value;LF.n=30;list()};
 $$('#sk button').forEach(b=>b.onclick=()=>{LF.k=b.dataset.k;LF.n=30;vLeads()});
 $$('#stt button').forEach(b=>b.onclick=()=>{if(b.dataset.t==='mine'){LF.mine=1}else{LF.mine=0;LF.t=b.dataset.t}LF.n=30;vLeads()});
 $('#rep').onclick=report;
 list();
}
function list(){
 const q=LF.q.trim();
 let L=LEADS.filter(l=>(LF.k==='all'||l.k===LF.k)&&(LF.mine?S.st[l.cid]>0:(LF.t==='all'||l.tier===LF.t))&&(!q||l.n.includes(q)||(l.d||'').includes(q)));
 const box=$('#ll');
 if(!L.length){box.innerHTML=`<div class="card muted">${LF.mine?'لم تسجلي أي تواصل بعد · افتحي فئة أ وابدئي':'لا توجد نتائج'}</div>`;return}
 box.innerHTML=L.slice(0,LF.n).map(card).join('')+(L.length>LF.n?`<button class="btn ghost more" id="more">عرض المزيد (${ar(L.length-LF.n)})</button>`:'');
 $('#more')&&($('#more').onclick=()=>{LF.n+=30;list()});
 $$('.lead',box).forEach(m);
}
function card(l){
 const s=S.st[l.cid]||0,wa=waNum(l.p),w=why(l);
 const msg=encodeURIComponent(fill(SCRIPTS.wa[1][1],{place:l.n.split('|')[0].trim()}));
 return `<article class="lead" data-c="${l.cid}"><div class="hd"><span class="tier ${l.tier}">${{A:'أ',B:'ب',C:'ج'}[l.tier]}</span><div class="sp"><h3>${esc(l.n)}</h3><div class="meta">${KIND[l.k]}${l.d?' · '+esc(l.d):''} · ${ic('star','').replace('<svg','<svg style="width:13px;height:13px;vertical-align:-2px;color:var(--brass)"')} ${ar(l.ra)} (${ar(l.rv)})</div></div></div>
 <div class="why">${w.map(x=>'· '+x).join('<br>')}</div>
 <div class="row wrap" style="gap:6px"><span class="chip t">نعرض: ${svc(l)}</span>${l.mob?'<span class="chip g">جوال · غالبا عليه واتساب</span>':'<span class="chip">رقم أرضي · اطلبي واتساب المسؤولة</span>'}${l.v2?'<span class="chip b">الرقم مؤكد من مصدرين</span>':''}</div>
 <div class="acts"><a class="call" href="tel:${l.p.replace(/\s/g,'')}">${ic('phone')}اتصال</a>${wa?`<a class="wa" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${msg}">${ic('wa')}واتساب</a>`:`<button disabled style="opacity:.4">${ic('wa')}واتساب</button>`}<a target="_blank" rel="noopener" href="https://maps.google.com/?cid=${l.cid}">${ic('map')}قوقل</a>${l.w?`<a target="_blank" rel="noopener" href="${esc(/^https?:/.test(l.w)?l.w:'https://'+l.w)}">${ic('link')}${l.gap==='own'?'الموقع':l.gap==='platform'?'الحجز':'حسابهم'}</a>`:`<button disabled style="opacity:.4">${ic('link')}لا يوجد</button>`}</div>
 <div class="small muted" style="margin-top:8px">الرقم <bdi dir="ltr">${esc(l.p)}</bdi> · من صفحتهم على قوقل ماب</div>
 <div class="st">${STS.map((t,i)=>`<button data-s="${i}" class="${s===i?'on':''}">${t}</button>`).join('')}</div></article>`;
}
function m(el){const c=el.dataset.c;$$('.st button',el).forEach(b=>b.onclick=()=>{const v=+b.dataset.s,prev=S.st[c]||0;S.st[c]=v;save();$$('.st button',el).forEach(x=>x.classList.toggle('on',x===b));if(v>prev&&STP[v])addPts(STP[v],STS[v]);if(v===4){confetti();toast('ممتاز 👏 أخبري خالد بالموعد الآن')}})}
function report(){
 const d=Object.entries(S.st).filter(([k,v])=>v>0);if(!d.length){toast('لم تسجلي أي تواصل بعد');return}
 const by=STS.map((t,i)=>[t,d.filter(([k,v])=>v===i).map(([k])=>LEADS.find(l=>l.cid===k)?.n.split('|')[0].trim()).filter(Boolean)]);
 let t=`تقرير ${S.name||''} · ${new Date().toLocaleDateString('ar-SA')}\n`;by.forEach(([s,n],i)=>{if(i&&n.length)t+=`\n${s} (${n.length})\n${n.map(x=>'- '+x).join('\n')}\n`});
 window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');
}

/* ---------- tools ---------- */
function acc(id,icon,title,body,open){return `<div class="acc ${open?'open':''}" id="${id}"><button>${'<span class="ic">'+ic(icon)+'</span>'}${title}${ic('arrow','chev')}</button><div class="in">${body}</div></div>`}
const sc=(lab,t)=>`<div class="script"><span class="lab">${lab}</span>${esc(fill(t))}<button class="cp" data-cp="${esc(fill(t))}" aria-label="نسخ">${ic('copy')}</button></div>`;
function vTools(){
 $('#view').innerHTML=`<div class="eyebrow">ارجعي لها في أي وقت</div><h1>أدواتك</h1><div style="height:14px"></div>
 ${acc('a1','phone','سكربت المكالمة',SVG.callflow+SCRIPTS.call.map(x=>sc(x[0],x[1])).join(''),1)}
 ${acc('a2','wa','رسائل الواتساب',`<p class="muted small">اسمك يضاف تلقائيا · غيري [المحل] و[الاسم] قبل الإرسال · رسالة متابعة واحدة فقط إن لم ترد</p>`+SCRIPTS.wa.map(x=>sc(x[0],x[1])).join(''))}
 ${acc('a3','people','إذا قالت',OBJ.map(o=>`<div class="obj"><b>${o[0]}</b><div style="white-space:pre-line">${esc(o[1])}</div></div>`).join(''))}
 ${acc('a4','clock','حاسبة الساعة الفاضية',calcHTML())}
 ${acc('a5','search','اقرئي المحل قبل الاتصال',`<div class="step"><span class="k">١</span><div>افتحي صفحة المحل في قوقل من زر قوقل في البطاقة</div></div><div class="step"><span class="k">٢</span><div>رتبي التقييمات بالأحدث وابحثي عن: ما يردون · انتظار · موعد · حجز · واتساب</div></div><div class="step"><span class="k">٣</span><div>افتحي حسابهم وتأكدي أن الرقم نفسه مكتوب عندهم</div></div><div class="step"><span class="k">٤</span><div>اكتبي ملاحظة واحدة تبدئين بها: مثلا «لاحظنا أن العميلات يحببن خدماتكم ويذكرن صعوبة الوصول لكم»</div></div><div class="word"><b>لماذا؟</b><br>التقييم السيئ غالبا يأتي بعد أن حاولت العميلة الاتصال والواتساب ولم يرد أحد · يعني هو علامة على طريق تواصل مقطوع وهذا بالضبط ما نصلحه</div>`)}
 ${acc('a6','map','زيارة المحل',`<div class="step"><span class="k">١</span><div>زوري في وقت هادئ: غالبا قبل الظهر في أيام الأسبوع</div></div><div class="step"><span class="k">٢</span><div>كوني عميلة أولا: لاحظي الانتظار والجوال والاستقبال</div></div><div class="step"><span class="k">٣</span><div>اطلبي اسم المسؤولة وموعدا قصيرا ولا تعرضي في الاستقبال أمام العميلات</div></div><div class="step"><span class="k">٤</span><div>افتحي المثال الحي من جوالك واعرضيه في دقيقتين إن سمح الوقت</div></div>`)}
 ${acc('a7','link','المثال الحي',`<p class="muted small">بيانات تجريبية لمحلات غير حقيقية · آمن تعرضينه على أي أحد</p><div class="gl"><div><b>صالون لجين</b><br><a target="_blank" rel="noopener" href="${DEMO.site}">موقع العميلة</a> · <a target="_blank" rel="noopener" href="${DEMO.app}">لوحة صاحبة المحل</a></div><div><b>سبا ورد</b><br><a target="_blank" rel="noopener" href="${DEMO.spa}">موقع العميلة</a></div><div><b>استوديو سكون للبيلاتس واليوغا</b><br><a target="_blank" rel="noopener" href="${DEMO.studio}">موقع العميلة</a></div><div><b>نادي مدى النسائي</b><br><a target="_blank" rel="noopener" href="${DEMO.club}">موقع العميلة</a></div></div>`)}`;
 $$('.acc>button').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));
 $$('[data-cp]').forEach(b=>b.onclick=()=>copy(b.dataset.cp));
 calcMount($('#a4'));
}

/* ---------- reference ---------- */
function vRef(){
 $('#view').innerHTML=`<div class="eyebrow">صفحة واحدة تكفي</div><h1>المرجع السريع</h1><div style="height:14px"></div>
 <div class="card"><div class="eyebrow">كُن في جملة</div><p class="big-q" style="font-size:19px">نساعد المحلات والشركات أن تعمل بشكل أسهل وتكسب أكثر ونبدأ دائما من المشكلة الحقيقية</p></div>
 <div class="card"><div class="eyebrow">ماذا نقدم للمحلات النسائية</div>${SVG.twoparts}<p class="small muted">الواجهة بهوية كل محل · المحرك واحد للجميع</p></div>
 <div class="card"><div class="eyebrow">لمن</div><p>صالونات · سبا · أظافر ورموش · أندية نسائية · بيلاتس ويوغا · عيادات الجلدية والتجميل</p></div>
 <div class="card"><div class="eyebrow">من نريح</div><div class="pain g"><span class="d"></span><div><b>العميلة</b> تحجز بنفسها وتأتيها التذكيرات</div></div><div class="pain g"><span class="d"></span><div><b>الاستقبال</b> أقل اتصالات ورسائل وأخطاء</div></div><div class="pain g"><span class="d"></span><div><b>صاحبة المحل</b> أرقام واضحة وساعات فاضية تتحول لعميلات</div></div></div>
 <div class="card"><div class="eyebrow">افعلي</div>${RULES.yes.map(r=>`<div class="rule">${ic('check')}${r}</div>`).join('')}<div class="eyebrow" style="margin-top:12px;color:var(--rose)">لا تفعلي</div>${RULES.no.map(r=>`<div class="rule no">${ic('x')}${r}</div>`).join('')}</div>
 <div class="card"><div class="eyebrow">السعر</div><p>لا نذكر رقما أبدا<br>نعرض التصور الكامل للمحل وبعد ما ترى صاحبته القيمة هي من تحدد المبلغ<br>وعندنا معايير للمحلات التي نعمل معها</p></div>
 <div class="card"><div class="eyebrow">كلمات</div><div class="gl">${GLOSS.map(g=>`<div><b>${g[0]}</b> · ${g[1]}</div>`).join('')}</div></div>
 <div class="card"><div class="eyebrow">عندك موعد أو سؤال؟</div><p>أخبري خالد مباشرة في مجموعة الفريق<br>أي موعد عرض يصله خلال نفس الساعة</p></div>
 <p class="small muted" style="text-align:center">Any challenge...Any way...Anywhere…We'll be there</p>`;
}

/* ---------- boot ---------- */
window.addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(t!==cur&&['journey','leads','tools','ref'].includes(t))go(t)});
head();
const h=location.hash.slice(1);go(['journey','leads','tools','ref'].includes(h)?h:'journey');
if(!S.name||!S.lvl)welcome();
})();
