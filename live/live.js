(function(){
"use strict";
const D = window.MADAR;
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY = "madar-visit-v1";
const S = Object.assign({intent:null,budget:null,saved:[],meetings:[],visited:[],asked:[],votes:[],poll:null,watched:false,low:false,name:"",mobile:""}, JSON.parse(localStorage.getItem(KEY)||"{}"));
const save = ()=>localStorage.setItem(KEY, JSON.stringify(S));
const fmtT = d => d.toLocaleTimeString("ar-SA-u-nu-latn",{hour:"numeric",minute:"2-digit"});
const toast = (t)=>{const el=$("#toast");el.textContent=t;el.classList.add("show");clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove("show"),2600)};
const byId = id => D.ex.find(e=>e.id===id);

/* live numbers: gentle drift so the room feels alive, labelled as demo */
let live = {in:1840+Math.floor(Math.random()*120), meet:212, staff:D.ex.reduce((a,e)=>a+e.staff,0)};
function tick(){
  live.in += Math.round((Math.random()-.42)*14);
  if(Math.random()<.25) live.meet++;
  $("#liveNow").textContent = live.in.toLocaleString("en") + " زائر الآن";
  if($("#cIn")){ $("#cIn").textContent=live.in.toLocaleString("en"); $("#cMeet").textContent=live.meet+S.meetings.length; $("#cStaff").textContent=live.staff; }
  const v=$("#viewers"); if(v) v.textContent=Math.round(live.in*.46).toLocaleString("en");
}
setInterval(tick,3000);

/* ---------- matching ---------- */
function score(e){
  let s=0, why=[];
  if(S.intent && e.tags.includes(S.intent)){s+=3; why.push(S.intent==="home"?"يناسب السكن العائلي":S.intent==="invest"?"مناسب للاستثمار":S.intent==="land"?"يخدم ملاك الأراضي":"");}
  if(S.budget!==null && e.b.includes(S.budget)){s+=2; why.push("ضمن ميزانيتك");}
  if(e.staff>0){s+=.5; why.push(e.staff+" ممثل متصل الآن");}
  if(S.intent==="look" && e.hall==="finance"){s+=2; why.push("بداية مفيدة لمن يتعرف على السوق");}
  return {e,s,why:why.filter(Boolean)};
}
function ranked(){ return D.ex.map(score).sort((a,b)=>b.s-a.s); }
function exCard(r, extra){
  const e=r.e, hall=D.halls.find(h=>h.id===e.hall);
  return `<a class="pick" href="#booth/${e.id}">
    <div class="h"><b>${esc(e.n)}</b><span class="live"><i></i>${e.visitors} هنا</span></div>
    <div class="why">${r.why.length?`${esc(r.why[0])}${r.why.slice(1).map(w=>`<span> · ${esc(w)}</span>`).join("")}`:`<span>${esc(e.pitch)}</span>`}</div>
    <div class="meta"><span>${esc(hall.t)}</span><span>${esc(e.area)}</span><span>${esc(e.rating)}</span></div>${extra||""}</a>`;
}

/* ---------- canvas visuals (abstract stage light, no stock footage) ---------- */
function stageArt(cv){
  const ctx=cv.getContext("2d"); let t=0, raf;
  function fit(){const r=cv.getBoundingClientRect(); const dpr=Math.min(2,devicePixelRatio||1); cv.width=r.width*dpr; cv.height=r.height*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);}
  fit(); addEventListener("resize",fit);
  function draw(){
    const w=cv.clientWidth,h=cv.clientHeight; t+=.012;
    ctx.fillStyle="#010d0f"; ctx.fillRect(0,0,w,h);
    const g=ctx.createRadialGradient(w*.5+Math.sin(t)*w*.08,-h*.2,10,w*.5,h*.3,h*1.3);
    g.addColorStop(0,"rgba(230,208,156,.34)"); g.addColorStop(.35,"rgba(30,112,106,.20)"); g.addColorStop(1,"rgba(1,16,18,0)");
    ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
    // podium
    ctx.fillStyle="rgba(242,236,221,.06)"; ctx.fillRect(w*.38,h*.62,w*.24,h*.38);
    ctx.fillStyle="rgba(198,167,105,.5)"; ctx.fillRect(w*.38,h*.62,w*.24,2);
    // speaker silhouette
    ctx.fillStyle="rgba(2,19,22,.92)"; ctx.beginPath(); ctx.arc(w*.5,h*.36,h*.09,0,7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w*.5,h*.66,h*.17,h*.2,0,Math.PI,0); ctx.fill();
    // voice bars
    const n=28; for(let i=0;i<n;i++){const x=w*.08+i*(w*.84/n); const a=(Math.sin(t*6+i*.7)+Math.sin(t*3.3+i*1.9))*.5; const bh=6+Math.abs(a)*h*.08; ctx.fillStyle="rgba(198,167,105,.28)"; ctx.fillRect(x,h*.9-bh,3,bh);}
    raf=requestAnimationFrame(draw);
  }
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){t=1;draw();cancelAnimationFrame(raf);} else draw();
}

/* ---------- views ---------- */
const views=["enter","lobby","stage","halls","booth","me"];
function show(name){
  views.forEach(v=>$("#v-"+v).classList.toggle("on",v===name));
  $$(".tab[data-go]").forEach(b=>b.setAttribute("aria-current", b.dataset.go===name?"page":"false"));
  $(".tabbar").style.display = name==="enter"?"none":"";
  scrollTo({top:0});
}
function route(){
  const h=location.hash.slice(1)||"";
  if(!S.intent && h!=="enter"){ location.replace("#enter"); return; }
  const [v,arg]=h.split("/");
  if(v==="booth" && byId(arg)){ renderBooth(arg); show("booth"); return; }
  if(v==="stage"){ renderStage(); show("stage"); return; }
  if(v==="halls"){ renderHalls(); show("halls"); return; }
  if(v==="me"){ renderMe(); show("me"); return; }
  if(v==="enter"){ renderEnter(); show("enter"); return; }
  renderLobby(); show("lobby");
}
addEventListener("hashchange",route);
$$(".tab[data-go]").forEach(b=>b.addEventListener("click",()=>location.hash=b.dataset.go));

/* enter */
function renderEnter(){
  $("#intentChoices").innerHTML = D.intents.map(i=>`<button class="choice" data-i="${i.id}" aria-pressed="${S.intent===i.id}"><b>${esc(i.t)}</b><span>${esc(i.d)}</span></button>`).join("");
  $("#budgetChips").innerHTML = D.budgets.map((b,i)=>`<button class="chip" data-b="${i}" aria-pressed="${S.budget===i}">${esc(b)}</button>`).join("");
  let pick=S.intent;
  $$("#intentChoices .choice").forEach(c=>c.onclick=()=>{pick=c.dataset.i; $$("#intentChoices .choice").forEach(x=>x.setAttribute("aria-pressed",x===c)); $("#toBudget").disabled=false;});
  $("#toBudget").disabled=!pick;
  $("#toBudget").onclick=()=>{S.intent=pick; save(); if(pick==="look"){enterDone();return;} $("#enter1").hidden=true; $("#enter2").hidden=false; $("#budgetChips .chip")?.focus();};
  $$("#budgetChips .chip").forEach(c=>c.onclick=()=>{S.budget=+c.dataset.b; $$("#budgetChips .chip").forEach(x=>x.setAttribute("aria-pressed",x===c));});
  $("#goIn").onclick=()=>{save();enterDone();};
  $("#skipBudget").onclick=()=>{S.budget=null;save();enterDone();};
}
function enterDone(){
  const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(RM){ location.hash="lobby"; toast("رتبنا القاعة حسب هدفك"); return; }
  const v=$("#veil"), svg=$("#veilSvg"), C=110, R=88, top=ranked().slice(0,3).map(r=>r.e.id);
  let h='<circle cx="110" cy="110" r="100" class="ring" stroke-dasharray="2 6"/><circle cx="110" cy="110" r="88" class="ring"/><circle cx="110" cy="110" r="14" fill="rgb(198 167 105 / .22)" stroke="#c6a769"/>';
  D.ex.forEach((e,i)=>{const a=-Math.PI/2+i/D.ex.length*6.283, x=C+Math.cos(a)*R, y=C+Math.sin(a)*R;
    if(top.includes(e.id)) h+=`<path class="th" data-id="${e.id}" d="M110 110 Q${(C+x)/2+Math.sin(a)*20} ${(C+y)/2-Math.cos(a)*20} ${x} ${y}"/>`;
    h+=`<circle class="n" data-id="${e.id}" cx="${x}" cy="${y}" r="5"/>`;});
  svg.innerHTML=h; v.classList.add("on");
  const T=$("#veilT"), Sx=$("#veilS");
  T.textContent="نقرأ القاعة لأجلك"; Sx.textContent=D.ex.length+" أجنحة في "+D.halls.length+" قاعات";
  const ns=[...svg.querySelectorAll(".n")]; let k=0;
  const sweep=setInterval(()=>{ns.forEach(n=>n.classList.remove("hit")); ns[k%ns.length].classList.add("hit"); k++;},90);
  setTimeout(()=>{clearInterval(sweep); ns.forEach(n=>n.classList.toggle("hit",top.includes(n.dataset.id))); svg.querySelectorAll(".th").forEach((t,i)=>setTimeout(()=>t.classList.add("on"),i*160)); T.textContent="وجدنا ثلاثة تناسبك"; Sx.textContent="من أصل "+D.ex.length+" ومع كل واحد سبب اختياره";},1300);
  setTimeout(()=>{location.hash="lobby"; v.classList.remove("on");},2700);
}

/* lobby */
let lobbyArt=false;
function currentSession(){ const n=new Date(); return D.sessions.find(s=>n>=s.t&&n<s.end)||D.sessions.find(s=>n<s.t)||D.sessions[0]; }
function renderLobby(){
  const h=new Date().getHours(); $("#hello").textContent=(h<12?"صباح الخير":"مساء الخير")+" · المعرض مرتب حسب هدفك";
  const cur=currentSession(), i=D.sessions.indexOf(cur), nx=D.sessions[i+1];
  $("#nowTitle").textContent=cur.title; $("#nowNext").textContent=nx?("بعدها "+fmtT(nx.t)+" · "+nx.title):"";
  if(!lobbyArt){stageArt($("#lobbyCanvas"));lobbyArt=true;}
    const top=ranked().slice(0,3);
  $("#matchList").innerHTML=top.map(r=>exCard(r)).join("");
  $("#matchWhy").textContent="ثلاثة أجنحة من أصل "+D.ex.length+" هي الأقرب لهدفك";
  renderProgress($("#progressBox"));
  tick();
}
function steps(){
  return [
    ["دخلت المعرض",true],
    ["حددت هدفك",!!S.intent],
    ["زرت ثلاثة أجنحة ("+Math.min(3,S.visited.length)+" من 3)",S.visited.length>=3],
    ["شاهدت جلسة على المسرح",S.watched],
    ["حجزت لقاء مع عارض",S.meetings.length>0]
  ];
}
function renderProgress(el){
  const st=steps(), done=st.filter(s=>s[1]).length, C=2*Math.PI*42, off=C*(1-done/st.length);
  el.innerHTML=`<svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="42" class="ring"/><circle cx="48" cy="48" r="42" class="ring-gold" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 48 48)"/><text x="48" y="50" class="lbl">${done}/${st.length}</text></svg>
  <h3>زيارتك<small>${done<st.length?"كل خطوة تقربك من قرار واضح":"اكتملت زيارتك"}</small></h3>
  <ol>${st.map(s=>`<li class="${s[1]?"done":""}">${esc(s[0])}</li>`).join("")}</ol>
  ${done<st.length?(S.meetings.length?"":`<p class="nudge">من يحجز لقاء واحدا يخرج غالبا بخطوة واضحة لا بقائمة أسماء</p>`):`<a class="btn block" href="#me">اعرض خلاصة زيارتك</a>`}`;
}

/* stage */
let stageArtOn=false, capI=0, capH;
function renderStage(){
  const cur=currentSession();
  $("#stTitle").textContent=cur.title; $("#stWho").textContent=cur.who+" · "+cur.hall;
  if(!stageArtOn){stageArt($("#stageCanvas"));stageArtOn=true;}
  clearInterval(capH);
  const nextCap=()=>{$("#captions").textContent=D.captions[capI%D.captions.length];capI++;};
  nextCap(); capH=setInterval(nextCap,3600);
  if(!S.watched){ setTimeout(()=>{ if(location.hash==="#stage"){S.watched=true;save();toast("سجلنا حضورك للجلسة في زيارتك");}},12000); }
  $("#reacts").innerHTML=["👏","💡","❤️","🤝"].map(r=>`<button class="chip" data-r="${r}" aria-label="تفاعل ${r}">${r}</button>`).join("");
  $$("#reacts .chip").forEach(b=>b.onclick=()=>{const f=document.createElement("span");f.className="float";f.textContent=b.dataset.r;f.style.insetInlineStart=(20+Math.random()*60)+"%";$("#screen").appendChild(f);setTimeout(()=>f.remove(),2300);});
  renderQA();
  const opts=["خلال شهر","خلال ستة أشهر","خلال سنة","لم أقرر"], base=[18,41,23,18];
  const drawPoll=()=>{
    const tot=base.reduce((a,b)=>a+b,0)+(S.poll!==null?1:0);
    $("#poll").querySelectorAll(".opt").forEach(x=>x.remove());
    opts.forEach((o,i)=>{const v=base[i]+(S.poll===i?1:0), p=Math.round(v/tot*100); const b=document.createElement("button"); b.className="opt"; b.innerHTML=`<s style="width:${S.poll!==null?p:0}%"></s><span><b style="font-weight:${S.poll===i?700:500}">${o}</b>${S.poll!==null?`<span class="num">${p}%</span>`:""}</span>`; b.onclick=()=>{S.poll=i;save();drawPoll();}; $("#poll").appendChild(b);});
  };
  drawPoll();
  $("#agenda").innerHTML=D.sessions.map(s=>`<div class="slotrow"><time class="num">${fmtT(s.t)}</time><div><b>${esc(s.title)}</b><div class="faint">${esc(s.who)}</div></div></div>`).join("");
}
function renderQA(){
  const list=D.questions.concat(S.asked.map(q=>({q,v:0,mine:true})));
  list.forEach((x,i)=>x.k=i);
  const vs=list.map(x=>({...x,v:x.v+(S.votes.includes(x.q)?1:0)})).sort((a,b)=>b.v-a.v);
  $("#qa").innerHTML=vs.map(x=>`<div class="q"><p>${esc(x.q)}${x.mine?' <small>سؤالك</small>':""}</p><button class="vote num ${S.votes.includes(x.q)?"on":""}" data-q="${esc(x.q)}" aria-label="صوت لهذا السؤال">▲ ${x.v}</button></div>`).join("");
  $$("#qa .vote").forEach(b=>b.onclick=()=>{const q=b.dataset.q; S.votes=S.votes.includes(q)?S.votes.filter(x=>x!==q):S.votes.concat(q); save(); renderQA();});
}
$("#askForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#askIn").value.trim();if(v.length<4){toast("اكتب السؤال كاملا");return;}S.asked.push(v);save();$("#askIn").value="";renderQA();toast("وصل سؤالك للمتحدث");});

/* halls */
let hallFilter="all";
function renderHalls(){
  const f=[["all","الكل"],["mine","يناسب هدفي"],["staff","ممثل متصل"]];
  $("#filters").innerHTML=f.map(x=>`<button class="chip" data-f="${x[0]}" aria-pressed="${hallFilter===x[0]}">${x[1]}</button>`).join("");
  $$("#filters .chip").forEach(b=>b.onclick=()=>{hallFilter=b.dataset.f;renderHalls();});
  $("#hallList").innerHTML=D.halls.map(h=>{
    let items=D.ex.filter(e=>e.hall===h.id).map(score);
    if(hallFilter==="mine") items=items.filter(r=>S.intent&&r.e.tags.includes(S.intent));
    if(hallFilter==="staff") items=items.filter(r=>r.e.staff>0);
    if(!items.length) return "";
    return `<div class="hall"><h2>${esc(h.t)}</h2><p class="sub">${esc(h.d)}</p><div class="picks plain">${items.map(r=>exCard(r)).join("")}</div></div>`;
  }).join("") || `<p class="empty" style="margin-top:30px">لا يوجد جناح بهذا الشرط الآن</p>`;
}

/* booth */
function slotsFor(e){
  const start=new Date(); start.setSeconds(0,0); start.setMinutes(Math.ceil((start.getMinutes()+10)/15)*15);
  const out=[]; let seed=e.id.length*7;
  for(let i=0;i<8;i++){const t=new Date(start.getTime()+i*15*60000); seed=(seed*31+11)%97; out.push({t,taken:seed%3===0});}
  return out;
}
function renderBooth(id){
  const e=byId(id), hall=D.halls.find(h=>h.id===e.hall), r=score(e);
  if(!S.visited.includes(id)){S.visited.push(id);save(); if(S.visited.length===3) toast("زرت ثلاثة أجنحة تقدمت زيارتك خطوة");}
  const mine=S.meetings.find(m=>m.ex===id);
  const sl=slotsFor(e), left=sl.filter(s=>!s.taken).length;
  $("#v-booth").innerHTML=`
  <a href="#halls" class="back">→ ${esc(hall.t)}</a>
  <div class="bhead">
    <span class="live"><i></i>${e.staff} ممثل متصل · ${e.visitors} زائر في الجناح</span>
    <h1>${esc(e.n)}</h1><p>${esc(e.pitch)}</p>
    <p class="faint">${esc(e.area)} · ${esc(e.rating)}</p>
    ${r.why.length?`<p class="why">اخترناه لك لأنه ${r.why.map(esc).join(" · ")}</p>`:""}
  </div>
  <div class="sec"><h2>المعروض</h2><p class="sub">احفظ ما يعجبك في حقيبتك وارجع له بعد المعرض</p>
    <div class="units">${e.units.map((u,i)=>{const k=id+":"+i, on=S.saved.includes(k);return `<div class="unit"><div><b>${esc(u[0])}</b><span>${esc(u[1])} · ${esc(u[2])}</span></div><button class="save ${on?"on":""}" data-k="${k}" aria-pressed="${on}">${on?"محفوظ":"احفظ"}</button></div>`}).join("")}</div>
  </div>
  <div class="sec" id="meetSec">${mine?ticketHTML(mine):`
    <h2>لقاء خاص خمس عشرة دقيقة</h2>
    <p class="sub">مكالمة فيديو مع ممثل ${esc(e.n)} داخل القاعة · <span class="left">${left} مواعيد متبقية اليوم</span></p>
    <div class="slots" id="slots">${sl.map((s,i)=>`<button class="slot num" data-i="${i}" ${s.taken?"disabled aria-label='محجوز'":""} aria-pressed="false">${fmtT(s.t)}</button>`).join("")}</div>
    <form class="form" id="bookForm" hidden>
      <input class="field" id="bName" placeholder="الاسم" autocomplete="name" value="${esc(S.name)}" aria-label="الاسم">
      <input class="field num" id="bMob" placeholder="رقم الجوال 05xxxxxxxx" inputmode="tel" autocomplete="tel" value="${esc(S.mobile)}" aria-label="رقم الجوال" dir="ltr" style="text-align:right">
      <p class="note" style="margin-top:10px">نذكرك قبل اللقاء بعشر دقائق ولا نشارك رقمك إلا مع هذا العارض</p>
      <p class="err" id="bErr" role="alert"></p>
      <button class="btn block" id="bookBtn">أكد اللقاء</button>
    </form>`}
  </div>
  <div class="sec"><h2>اسأل الجناح</h2>
    <div class="chat" id="bChat" style="margin-top:16px"><div class="msg them">أهلا بك في ${esc(e.n)} كيف أقدر أساعدك</div></div>
    <div class="sugs">${["هل يوجد خصم لحضور المعرض","ما موعد التسليم","هل يقبلون التمويل"].map(q=>`<button class="chip" data-q="${q}">${q}</button>`).join("")}</div>
  </div>`;
  $$("#v-booth .save").forEach(b=>b.onclick=()=>{const k=b.dataset.k,on=S.saved.includes(k);S.saved=on?S.saved.filter(x=>x!==k):S.saved.concat(k);save();b.classList.toggle("on",!on);b.textContent=on?"احفظ":"محفوظ";b.setAttribute("aria-pressed",!on);if(!on)toast("أضيف إلى حقيبتك");});
  let pick=null;
  $$("#slots .slot").forEach(b=>b.onclick=()=>{pick=+b.dataset.i;$$("#slots .slot").forEach(x=>x.setAttribute("aria-pressed",x===b));const f=$("#bookForm");f.hidden=false;(S.name?$("#bMob"):$("#bName")).focus();$("#bookBtn").textContent="أكد اللقاء الساعة "+fmtT(sl[pick].t);});
  const form=$("#bookForm");
  if(form) form.onsubmit=ev=>{ev.preventDefault();
    const nm=$("#bName").value.trim(), mb=$("#bMob").value.replace(/\D/g,"");
    if(nm.length<2){$("#bErr").textContent="اكتب اسمك";$("#bName").focus();return;}
    if(!/^05\d{8}$/.test(mb)){$("#bErr").textContent="رقم الجوال يبدأ بـ 05 ومن عشرة أرقام";$("#bMob").focus();return;}
    if(pick===null){$("#bErr").textContent="اختر موعدا";return;}
    const btn=$("#bookBtn"); btn.disabled=true; btn.textContent="جار التأكيد";
    setTimeout(()=>{S.name=nm;S.mobile=mb;const m={ex:id,t:sl[pick].t.toISOString(),code:"MD-"+Math.random().toString(36).slice(2,6).toUpperCase()};S.meetings.push(m);save();live.meet++;$("#meetSec").innerHTML=ticketHTML(m);wireTicket(m);toast("تم حجز اللقاء");},650);
  };
  if(mine) wireTicket(mine);
  const answers={"هل يوجد خصم لحضور المعرض":"نعم للحجز خلال أيام المعرض سعر خاص يوضحه الممثل في اللقاء","ما موعد التسليم":"التسليم المذكور في العقد وضمان وافي يحمي دفعاتك","هل يقبلون التمويل":"نعم ونعمل مع جناح تمويل ميسر في قاعة الخدمات"};
  $$("#v-booth .sugs .chip").forEach(b=>b.onclick=()=>{const c=$("#bChat");c.insertAdjacentHTML("beforeend",`<div class="msg me">${esc(b.dataset.q)}</div>`);setTimeout(()=>c.insertAdjacentHTML("beforeend",`<div class="msg them">${esc(answers[b.dataset.q])}<br><span class="demo">رد تجريبي</span></div>`),700);b.remove();});
}
function ticketHTML(m){
  const e=byId(m.ex), t=new Date(m.t);
  return `<div class="ticket"><i class="notch a"></i><i class="notch b"></i><p class="eyebrow">لقاؤك مؤكد</p><h3>${esc(e.n)}</h3>
  <div class="tr"><span class="faint">الموعد</span><b class="num">${fmtT(t)}</b></div>
  <div class="tr"><span class="faint">المدة</span><b>خمس عشرة دقيقة فيديو</b></div>
  <div class="tr"><span class="faint">رمز اللقاء</span><b class="code" dir="ltr">${m.code}</b></div>
  <div class="acts"><button class="btn sm line" data-ics>أضف للتقويم</button><a class="btn sm line" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent("لقائي مع "+e.n+" في مدار العقار الساعة "+fmtT(t)+" رمز "+m.code)}">أرسله لنفسي</a></div></div>`;
}
function wireTicket(m){
  const b=$("[data-ics]"); if(!b) return;
  b.onclick=()=>{const e=byId(m.ex),t=new Date(m.t),z=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
    const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//KON//Madar//AR","BEGIN:VEVENT","UID:"+m.code+"@madar","DTSTAMP:"+z(new Date()),"DTSTART:"+z(t),"DTEND:"+z(new Date(t.getTime()+15*60000)),"SUMMARY:لقاء مع "+e.n+" · مدار العقار","DESCRIPTION:رمز اللقاء "+m.code,"BEGIN:VALARM","TRIGGER:-PT10M","ACTION:DISPLAY","DESCRIPTION:لقاؤك بعد عشر دقائق","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="madar-"+m.code+".ics";a.click();};
}

/* me */
function renderMe(){
  const saved=S.saved.map(k=>{const [id,i]=k.split(":");const e=byId(id);return e?{e,u:e.units[+i]}:null}).filter(Boolean);
  const st=steps(), done=st.filter(s=>s[1]).length;
  const intent=D.intents.find(i=>i.id===S.intent);
  const next = S.meetings.length ? "احضر لقاءك واطلب من الممثل عرض السعر مكتوبا" : saved.length ? "احجز لقاء 15 دقيقة مع "+saved[0].e.n+" قبل أن تمتلئ المواعيد" : "افتح المرشد واكتب ما تبحث عنه بكلماتك";
  $("#v-me").innerHTML=`
  <div class="recap">
    <p class="eyebrow">خلاصة زيارتك حتى الآن</p>
    <h1>${intent?esc(intent.t):"زيارتك"}</h1>
    <p>${S.budget!==null?"ميزانية "+esc(D.budgets[S.budget]):"بلا ميزانية محددة"}</p>
    <div class="ledger three me"><div><b class="num">${S.visited.length}</b><span>أجنحة زرتها</span></div><div><b class="num">${saved.length}</b><span>في حقيبتك</span></div><div><b class="num">${S.meetings.length}</b><span>لقاء محجوز</span></div></div>
    <div class="nextstep"><small>خطوتك التالية</small><p>${esc(next)}</p></div>
  </div>
  <div class="sec journey" id="meProg"></div>
  <div class="sec"><h2>لقاءاتي</h2><div style="border-top:1px solid var(--line);margin-top:14px">${S.meetings.length?S.meetings.map(m=>{const e=byId(m.ex);return `<a class="slotrow" href="#booth/${e.id}"><time class="num">${fmtT(new Date(m.t))}</time><div><b>${esc(e.n)}</b><div class="faint code" dir="ltr" style="text-align:right">${m.code}</div></div></a>`}).join(""):`<p class="empty">لم تحجز لقاء بعد</p>`}</div></div>
  <div class="sec"><h2>حقيبتي</h2><div class="units" style="margin-top:14px">${saved.length?saved.map(s=>`<a class="unit" href="#booth/${s.e.id}"><div><b>${esc(s.u[0])}</b><span>${esc(s.e.n)} · ${esc(s.u[2])}</span></div><span class="gold">←</span></a>`).join(""):`<p class="empty">احفظ وحدات من الأجنحة لتجدها هنا بعد المعرض</p>`}</div></div>
  <div class="sec"><h2>بعد المعرض</h2><p class="sub">القاعة تبقى مفتوحة طوال السنة وحقيبتك محفوظة على هذا الجهاز</p>
    <div class="me-acts"><a class="btn block" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent("خلاصة زيارتي لمدار العقار: "+S.visited.length+" أجنحة و"+saved.length+" وحدات محفوظة و"+S.meetings.length+" لقاء")}">أرسل الخلاصة لنفسي</a>
    <button class="ghost" id="resetBtn" style="justify-self:center">ابدأ زيارة جديدة</button></div></div>`;
  renderProgress($("#meProg"));
  $("#resetBtn").onclick=()=>{localStorage.removeItem(KEY);location.hash="enter";location.reload();};
}

/* concierge */
const sheet=$("#sheet"), bg=$("#sheetBg");
function openGuide(){sheet.classList.add("on");bg.classList.add("on");setTimeout(()=>$("#gIn").focus(),300); if(!$("#gChat").children.length) say("them","أهلا بك قل لي ما تبحث عنه وأختار لك ثلاثة أجنحة فقط بدل أن تتجول في ثمانية");}
function closeGuide(){sheet.classList.remove("on");bg.classList.remove("on");$("#guideBtn").focus();}
$("#guideBtn").onclick=openGuide; bg.onclick=closeGuide;
addEventListener("keydown",e=>{if(e.key==="Escape"&&sheet.classList.contains("on"))closeGuide();});
function say(who,html){$("#gChat").insertAdjacentHTML("beforeend",`<div class="msg ${who}">${html}</div>`);sheet.scrollTop=sheet.scrollHeight;}
$("#gSugs").innerHTML=["شقة قريبة من المدارس بأقل من مليون","أبغى استثمار بعائد تأجير","عندي أرض وأبغى مطور","أبغى تمويل قبل ما أختار"].map(q=>`<button class="chip">${q}</button>`).join("");
$$("#gSugs .chip").forEach(b=>b.onclick=()=>ask(b.textContent));
$("#gForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#gIn").value.trim();if(v)ask(v);$("#gIn").value="";});
function ask(q){
  say("me",esc(q));
  const t=q.replace(/[أإآ]/g,"ا");
  let intent=null, hall=null, budget=null;
  if(/سكن|اسكن|عائل|مدارس|بيت|شقه|شقة|فيلا|فله/.test(t)) intent="home";
  if(/استثمار|عائد|تاجير|ايجار|دخل/.test(t)) intent="invest";
  if(/ارض|مخطط|قطعه|قطعة/.test(t)) intent="land";
  if(/تمويل|قرض|بنك|اقساط/.test(t)) hall="finance";
  const m=t.match(/(\d+(?:\.\d+)?)\s*(الف|ألف|مليون)?/);
  if(/اقل من مليون|بأقل من مليون|باقل من مليون/.test(t)) budget=1;
  else if(m){let v=parseFloat(m[1]); if(m[2]==="مليون"||v<20) v*=1000; budget=v<700?0:v<1200?1:v<2000?2:3;}
  setTimeout(()=>{
    let list=D.ex.map(e=>{let s=0,why=[];
      if(intent&&e.tags.includes(intent)){s+=3;why.push(intent==="home"?"سكن عائلي":intent==="invest"?"مناسب للاستثمار":"يخدم ملاك الأراضي");}
      if(hall&&e.hall===hall){s+=4;why.push("جهة تمويل في المعرض");}
      if(budget!==null&&e.b.includes(budget)){s+=2;why.push("ضمن الميزانية التي ذكرتها");}
      if(/مدارس/.test(t)&&/المدارس/.test(e.pitch)){s+=2;why.push("قريب من المدارس");}
      if(/تاجير|ايجار/.test(t)&&/التأجير/.test(e.pitch)){s+=2;why.push("مصمم للتأجير القصير");}
      return {e,s,why};}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,3);
    if(!list.length){say("them","لم أفهم طلبك تماما جرب مثلا <b>شقة بثلاث غرف في شمال جدة</b> أو <b>أبغى تمويل</b>");return;}
    say("them","هذه أقرب ثلاثة أجنحة لطلبك<div class='picks'>"+list.map(x=>`<a class="pick" href="#booth/${x.e.id}"><div class="h"><b>${esc(x.e.n)}</b></div><div class="why">${x.why.map(esc).join(" · ")}</div></a>`).join("")+"</div>");
    $$("#gChat a.pick").forEach(a=>a.onclick=()=>closeGuide());
    if(intent&&!S.intent){S.intent=intent;save();}
  },550);
}

/* low data */
function applyLow(){document.body.classList.toggle("lowdata",S.low);$("#lowBtn").setAttribute("aria-pressed",S.low);}
$("#lowBtn").onclick=()=>{S.low=!S.low;save();applyLow();toast(S.low?"وضع الشبكة الضعيفة · الصوت والنص فقط":"عاد العرض الكامل");};
applyLow();
tick(); route();
})();
