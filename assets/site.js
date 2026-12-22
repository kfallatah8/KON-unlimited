(()=>{const d=document,de=d.documentElement,L=de.lang==='en'?'en':'ar';
const T=(ar,en)=>L==='en'?en:ar;
/* theme */
const saved=localStorage.getItem('kg-theme');if(saved)de.dataset.theme=saved;
d.querySelectorAll('[data-theme-toggle]').forEach(b=>b.addEventListener('click',()=>{const n=de.dataset.theme==='dark'?'light':'dark';de.dataset.theme=n;localStorage.setItem('kg-theme',n)}));
/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.reveal').forEach(el=>io.observe(el));
/* reading bar */
const rb=d.querySelector('.readbar');if(rb){const f=()=>{const h=de.scrollHeight-innerHeight;rb.style.width=(h>0?scrollY/h*100:0)+'%'};addEventListener('scroll',f,{passive:true});f()}
/* toast */
const toast=m=>{let t=d.querySelector('.toast');if(!t){t=d.createElement('div');t.className='toast';t.setAttribute('role','status');d.body.append(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600)};
window.kgToast=toast;
/* reading streak */
try{const k='kg-days',today=new Date().toISOString().slice(0,10);const days=JSON.parse(localStorage.getItem(k)||'[]');if(!days.includes(today)){days.push(today);localStorage.setItem(k,JSON.stringify(days.slice(-60)))}
let s=0;for(let i=0;;i++){const dd=new Date(Date.now()-i*864e5).toISOString().slice(0,10);if(days.includes(dd))s++;else break}
d.querySelectorAll('[data-streak]').forEach(e=>e.textContent=s)}catch(e){}
/* daily question */
d.querySelectorAll('.qbox[data-qs]').forEach(box=>{const qs=JSON.parse(box.dataset.qs);const day=Math.floor(Date.now()/864e5);const q=qs[day%qs.length];
box.querySelector('.q').textContent=q.q;const opts=box.querySelector('.opts');const why=box.querySelector('.why');why.textContent=q.why;
q.o.forEach((o,i)=>{const b=d.createElement('button');b.className='opt';b.type='button';b.textContent=o;b.onclick=()=>{if(box.classList.contains('done'))return;box.classList.add('done');b.classList.add(i===q.a?'right':'wrong');opts.children[q.a].classList.add('right');toast(i===q.a?T('اجابة صحيحة +10 نقاط','Correct  +10 points'):T('تعلمت شيئا جديدا اليوم','You just learned something'));if(i===q.a)addXP(10)};opts.append(b)})});
function addXP(n){const x=+(localStorage.getItem('kg-xp')||0)+n;localStorage.setItem('kg-xp',x);d.querySelectorAll('[data-xp]').forEach(e=>e.textContent=x)}
window.kgAddXP=addXP;d.querySelectorAll('[data-xp]').forEach(e=>e.textContent=localStorage.getItem('kg-xp')||0);
/* newsletter */
d.querySelectorAll('form[data-nl]').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const fd=Object.fromEntries(new FormData(f));const b=f.querySelector('button');b.disabled=true;
try{const r=await fetch('/api/subscribe/',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...fd,lang:L,page:location.pathname})});if(!r.ok)throw 0;f.innerHTML='<p style="margin:0;font-size:18px">'+T('وصل اشتراكك  شكرا لك','You are in. Thank you')+'</p>'}catch(_){b.disabled=false;toast(T('تعذر الارسال  حاول مرة اخرى','Could not send. Please try again'))}}));
/* copy link */
d.querySelectorAll('[data-share]').forEach(b=>b.addEventListener('click',async()=>{const u=location.href;try{if(navigator.share)await navigator.share({title:d.title,url:u});else{await navigator.clipboard.writeText(u);toast(T('تم نسخ الرابط','Link copied'))}}catch(e){}}));
/* tools registry */
const fmt=(n,dp=0)=>isFinite(n)?Number(n).toLocaleString(L==='en'?'en-US':'en-US',{maximumFractionDigits:dp,minimumFractionDigits:dp}):'—';
const val=(r,id)=>parseFloat((r.querySelector('#'+id)||{}).value)||0;
const set=(r,id,v)=>{const e=r.querySelector('#'+id);if(e)e.textContent=v};
const tools={
 /* cost of buying property as non-Saudi */
 owncost(r){const p=val(r,'price'),br=val(r,'broker'),rett=val(r,'rett'),y=val(r,'years'),g=val(r,'growth'),sale=p*Math.pow(1+g/100,y);
  const buy=p*rett/100+p*br/100, sellFee=sale*0.02, sellBr=sale*br/100;
  set(r,'o_buy',fmt(buy)+' SAR');set(r,'o_total',fmt(p+buy)+' SAR');set(r,'o_sale',fmt(sale)+' SAR');set(r,'o_fee',fmt(sellFee)+' SAR');
  set(r,'o_net',fmt(sale-sellFee-sellBr-(p+buy))+' SAR');set(r,'o_be',fmt(((buy+ (p*1.0)*(0.02+br/100))/p)*100,1)+'%')},
 /* rental yield */
 yield(r){const p=val(r,'price'),rent=val(r,'rent'),occ=val(r,'occ'),svc=val(r,'svc'),mg=val(r,'mgmt'),closing=val(r,'closing');
  const gross=rent*occ/100, net=gross-svc-gross*mg/100, inv=p*(1+closing/100);
  set(r,'y_g',fmt(gross/p*100,2)+'%');set(r,'y_n',fmt(net/inv*100,2)+'%');set(r,'y_net',fmt(net)+' SAR');set(r,'y_pb',net>0?fmt(inv/net,1)+T(' سنة',' yrs'):'—')},
 /* break-even */
 breakeven(r){const f=val(r,'fixed'),pr=val(r,'price'),vc=val(r,'var'),cm=pr-vc;
  set(r,'b_cm',fmt(cm,1));set(r,'b_cmr',fmt(cm/pr*100,1)+'%');set(r,'b_u',cm>0?fmt(Math.ceil(f/cm)):'—');set(r,'b_rev',cm>0?fmt(f/(cm/pr)):'—');set(r,'b_day',cm>0?fmt(Math.ceil(f/cm/30)):'—')},
 /* LTV CAC */
 ltv(r){const aov=val(r,'aov'),freq=val(r,'freq'),gm=val(r,'gm'),life=val(r,'life'),cac=val(r,'cac');
  const ltv=aov*freq*life*gm/100, ratio=cac>0?ltv/cac:0, pb=aov*freq*gm/100>0?cac/(aov*freq*gm/100/12):0;
  set(r,'l_ltv',fmt(ltv));set(r,'l_ratio',fmt(ratio,1)+'×');set(r,'l_pb',fmt(pb,1)+T(' شهر',' mo'));
  const v=r.querySelector('#l_verdict');if(v)v.textContent=ratio>=3?T('صحي  تقدر تصرف اكثر على الاستحواذ','Healthy  you can afford to spend more on acquisition'):ratio>=1?T('هامش ضيق  ارفع التكرار او الهامش قبل ما تزيد الاعلان','Thin  raise repeat rate or margin before scaling ads'):T('تخسر مع كل عميل جديد  اوقف الصرف وراجع العرض','You lose money on every new customer  pause spend and fix the offer')},
 /* premium residency finder */
 residency(r){const sel=k=>[...r.querySelectorAll('[data-k="'+k+'"][aria-pressed=true]')].map(b=>b.dataset.v);
  const goal=sel('goal'),have=sel('have');const out=r.querySelector('.res');const P=JSON.parse(r.dataset.products);
  const score=p=>p.tags.filter(t=>goal.includes(t)||have.includes(t)).length;
  const list=P.map(p=>({...p,s:score(p)})).sort((a,b)=>b.s-a.s);
  out.innerHTML='';list.forEach((p,i)=>{const c=d.createElement('div');c.className='card'+(p.s&&i<2?' fit':'');
   c.innerHTML='<span class="tag'+(p.s&&i<2?'':' b')+'">'+(p.s&&i<2?T('الاقرب لك','Closest fit'):T('خيار اخر','Other option'))+'</span><h3></h3><p class="w"></p><p class="small muted f"></p>';
   c.querySelector('h3').textContent=p.name;c.querySelector('.w').textContent=p.who;c.querySelector('.f').textContent=p.fee;out.append(c)})},
 /* ownership matrix */
 matrix(r){const who=(r.querySelector('[data-k=who][aria-pressed=true]')||{}).dataset?.v,where=(r.querySelector('[data-k=where][aria-pressed=true]')||{}).dataset?.v;
  const M=JSON.parse(r.dataset.m);const box=r.querySelector('.answer');if(!who||!where){box.textContent=T('اختر من انت واين تريد التملك','Choose who you are and where you want to own');return}
  const a=M[who][where];box.innerHTML='<b class="'+a[0]+'"></b><p style="margin:6px 0 0"></p>';box.querySelector('b').textContent=a[1];box.querySelector('p').textContent=a[2]},
 /* OKR builder */
 okr(r){const o=r.querySelector('#obj').value.trim();const krs=[...r.querySelectorAll('.kr')].map(k=>{const [n,a,b]=[...k.querySelectorAll('input')].map(i=>i.value);return{n,a:+a,b:+b}}).filter(k=>k.n);
  const pre=r.querySelector('#okr_out');pre.textContent=(o?T('الهدف  ','Objective  ')+o+'\n':'')+krs.map((k,i)=>`${T('نتيجة','KR')} ${i+1}  ${k.n}  ${T('من','from')} ${k.a} ${T('الى','to')} ${k.b}`).join('\n');
  const warn=r.querySelector('#okr_warn');const issues=[];if(o&&/\d/.test(o))issues.push(T('الهدف يكتب بالكلمات والارقام تكون في النتائج','Keep numbers out of the objective and inside key results'));krs.forEach((k,i)=>{if(!(k.b>k.a||k.b<k.a))issues.push(T('النتيجة '+(i+1)+' تحتاج رقم بداية ورقم هدف مختلفين','KR '+(i+1)+' needs a different start and target'))});if(krs.length>5)issues.push(T('اكثر من خمس نتائج يشتت الفريق','More than five key results dilutes focus'));
  warn.textContent=issues.join(' · ')}
};
d.querySelectorAll('[data-tool]').forEach(r=>{const fn=tools[r.dataset.tool];if(!fn)return;
 r.querySelectorAll('[data-k]').forEach(b=>b.addEventListener('click',()=>{const multi=b.closest('[data-multi]');if(!multi)r.querySelectorAll('[data-k="'+b.dataset.k+'"]').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'&&multi?'false':'true');fn(r)}));
 r.addEventListener('input',()=>fn(r));fn(r);
 const once=()=>{const k='kg-tool-'+r.dataset.tool;if(!localStorage.getItem(k)){localStorage.setItem(k,1);addXP(5)}};r.addEventListener('change',once,{once:true})});
/* course engine */
const C=d.querySelector('[data-course]');if(C){const data=JSON.parse(d.getElementById('course-data').textContent);const key='kg-c-'+data.id;
 const st=JSON.parse(localStorage.getItem(key)||'{"done":[],"cur":0}');const save=()=>localStorage.setItem(key,JSON.stringify(st));
 const nav=C.querySelector('.lessons'),stage=C.querySelector('.stage'),bar=d.querySelector('.xp .bar i'),pc=d.querySelector('[data-pc]');
 const render=()=>{nav.innerHTML='';data.lessons.forEach((l,i)=>{const li=d.createElement('li');if(st.done.includes(i))li.className='done';const b=d.createElement('button');b.type='button';if(i===st.cur)b.setAttribute('aria-current','true');b.innerHTML='<span class="ck">'+(st.done.includes(i)?'✓':i+1)+'</span><span></span>';b.lastChild.textContent=l.t;b.onclick=()=>{st.cur=i;save();render();stage.scrollIntoView({behavior:'smooth',block:'start'})};li.append(b);nav.append(li)});
  const l=data.lessons[st.cur];stage.innerHTML='<p class="kicker"></p><h2></h2><div class="prose"></div><div class="quiz"></div>';stage.querySelector('.kicker').textContent=T('الدرس ','Lesson ')+(st.cur+1)+' / '+data.lessons.length+' · '+l.m+T(' دقائق',' min');stage.querySelector('h2').textContent=l.t;stage.querySelector('.prose').innerHTML=l.h;
  const qz=stage.querySelector('.quiz');let right=0,answered=0;l.q.forEach((q,qi)=>{const box=d.createElement('div');box.className='qbox';box.style.marginTop='18px';box.innerHTML='<p class="kicker">'+T('سؤال ','Question ')+(qi+1)+'</p><p class="q"></p><div class="opts"></div><p class="why"></p>';box.querySelector('.q').textContent=q.q;box.querySelector('.why').textContent=q.why;
   q.o.forEach((o,oi)=>{const b=d.createElement('button');b.type='button';b.className='opt';b.textContent=o;b.onclick=()=>{if(box.classList.contains('done'))return;box.classList.add('done');answered++;if(oi===q.a){right++;b.classList.add('right')}else{b.classList.add('wrong');box.querySelectorAll('.opt')[q.a].classList.add('right')}
    if(answered===l.q.length){if(!st.done.includes(st.cur)){st.done.push(st.cur);addXP(20+right*10)}save();const nx=d.createElement('div');nx.style.marginTop='22px';const last=st.cur>=data.lessons.length-1;nx.innerHTML='<p>'+(right===l.q.length?T('اداء كامل','Perfect score'):T('انتهيت من الدرس','Lesson complete'))+' · '+right+'/'+l.q.length+'</p>';const nb=d.createElement('button');nb.className='btn';nb.textContent=last?T('اعرض شهادتك','See your certificate'):T('الدرس التالي','Next lesson');nb.onclick=()=>{if(!last){st.cur++;save();render();stage.scrollIntoView({behavior:'smooth'})}else showCert()};nx.append(nb);qz.append(nx);upd()}};box.querySelector('.opts').append(b)});qz.append(box)});upd()};
 const upd=()=>{const p=Math.round(st.done.length/data.lessons.length*100);bar.style.width=p+'%';pc.textContent=p+'%';if(p===100)C.querySelector('[data-cert]').hidden=false};
 const showCert=()=>{const c=C.querySelector('[data-cert]');c.hidden=false;c.scrollIntoView({behavior:'smooth'});toast(T('مبروك  اكملت الدورة','Congratulations  course complete'))};
 render();}
})();
