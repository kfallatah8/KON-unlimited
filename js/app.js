/* Leen app */
(function(){
const E=window.LeenEngine,I=window.LeenI18n,FIG=window.LeenFig,POSES=window.LeenPoses;
const KEY='leen.v1';
const blank=()=>({p:{lang:'ar',goals:[],notes:[],equip:['wall','towel'],minutes:15,days:4,lvl:1,stage:'none',cycle:{on:false,len:28,per:5}},log:[],ck:{},tests:[],pf:[],prog:null,set:{voice:1,rate:1,remind:'20:00'},shuffle:0});
let S;try{S=JSON.parse(localStorage.getItem(KEY))||blank()}catch(e){S=blank()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const L=()=>I[S.p.lang||'ar'];
const t=k=>k.split('.').reduce((o,x)=>o==null?o:o[x],L())??k;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const app=$('#app');
const exT=id=>{const e=E.byId[id];return e[S.p.lang]||e.ar};
const num=n=>String(n);
const fmt=s=>{s=Math.max(0,Math.ceil(s));const m=Math.floor(s/60),r=s%60;return num(m?m+':'+String(r).padStart(2,'0'):r)};
const ICON={
today:'<path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7v5l3 2"/><circle cx="19" cy="5" r="2"/>',
programs:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>',
library:'<circle cx="12" cy="5" r="2"/><path d="M12 7v6M8 21l4-8 4 8M6 11h12"/>',
body:'<path d="M12 21c-4-3-8-6.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 4.5-4 8-8 11z"/>',
progress:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
back:'<path d="M15 18l-6-6 6-6"/>',fwd:'<path d="M9 18l6-6-6-6"/>',
play:'<path d="M7 4l13 8-13 8z"/>',pause:'<path d="M8 5v14M16 5v14"/>',
prev:'<path d="M19 20L9 12l10-8zM5 19V5"/>',nextI:'<path d="M5 4l10 8-10 8zM19 5v14"/>',
x:'<path d="M18 6L6 18M6 6l12 12"/>',feather:'<path d="M20 4C10 4 6 10 6 20M6 14h8"/>',bolt:'<path d="M12 2v6M12 22v-4M4.9 4.9l3 3M16 16l3 3M2 12h6M16 12h6"/>',
cam:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',vol:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8a5 5 0 0 1 0 8"/>',mute:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M22 9l-6 6M16 9l6 6"/>',
shuffle:'<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'};
const ic=(n,c='')=>`<svg viewBox="0 0 24 24" class="${c}">${ICON[n]}</svg>`;
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),2800)}
const fl=()=>S.p.lang==='ar';
/* ---------- figures ---------- */
const live=[];
function mountFigs(root){
  (root||document).querySelectorAll('[data-fig]').forEach(h=>{
    if(h._m)return;const id=h.dataset.fig,ex={...POSES[id],...(E.byId[id].wall?{}:{})};
    const still=h.dataset.still==='1';
    h._m=FIG.mount(h,{...POSES[id],wall:POSES[id].wall},{still,frame:+(h.dataset.frame||0)});
    if(!still)live.push(h._m);
  });
}
let io;
function lazyFigs(){
  io&&io.disconnect();
  io=new IntersectionObserver(es=>es.forEach(en=>{const h=en.target;if(en.isIntersecting){if(!h._m)h._m=FIG.mount(h,POSES[h.dataset.lazy],{});else h._m.play()}else if(h._m)h._m.stop()}),{rootMargin:'80px'});
  document.querySelectorAll('[data-lazy]').forEach(h=>io.observe(h));
}
/* ---------- router ---------- */
let route='today',param=null;
function go(r){location.hash=r}
function parse(){const h=location.hash.slice(1)||'today';const [a,b]=h.split('/');route=a;param=b||null}
window.addEventListener('hashchange',()=>{parse();render()});
function setLang(){document.documentElement.lang=S.p.lang;document.documentElement.dir=L().dir;document.title=t('app')+' | '+t('tag')}
function tabbar(){
  const tabs=['today','programs','library','body','progress'];
  return `<nav class="tabbar"><div class="in">${tabs.map(k=>`<button class="tab ${route===k||(k==='programs'&&route==='program')||(k==='library'&&route==='ex')?'on':''}" data-go="${k}">${ic(k)}<span>${t('tabs.'+k)}</span></button>`).join('')}</div></nav>`;
}
function render(){
  setLang();live.splice(0).forEach(m=>m.stop());
  if(!S.p.onboarded){app.innerHTML=renderOB();bindOB();return}
  const V={today:vToday,programs:vPrograms,program:vProgram,library:vLibrary,ex:vEx,body:vBody,progress:vProgress,settings:vSettings}[route]||vToday;
  app.innerHTML=`<div class="fade">${V()}</div>`+tabbar();
  mountFigs(app);lazyFigs();window.scrollTo(0,0);
  V._bind&&V._bind();
}
/* ---------- onboarding ---------- */
let ob={i:0};
const OB=['welcome','name','stage','goals','level','notes','time','cycle','ready'];
function obOpt(key,val,label,multi,sel){const on=multi?sel.includes(val):sel===val;return `<button class="opt ${on?'on':''}" data-ob="${key}" data-v="${val}" data-m="${multi?1:0}"><span>${label}</span><i class="tick"></i></button>`}
function renderOB(){
  const p=S.p,step=OB[ob.i],pct=Math.round(ob.i/(OB.length-1)*100);
  const nav=(ok=true,label)=>`<div class="sp"></div><button class="btn block" data-act="obNext" ${ok?'':'disabled'}>${label||t('next')}</button>${ob.i>0?`<div class="sp"></div><button class="btn block ghost" data-act="obBack">${t('back')}</button>`:''}`;
  const head=(q,h)=>`<div class="prog"><i style="width:${pct}%"></i></div><h1>${q}</h1>${h?`<p class="mute" style="margin-top:8px">${h}</p>`:''}<div class="sp"></div>`;
  let b='';
  if(step==='welcome'){
    return `<div class="welcome fade"><div class="row between"><span class="brand">${t('by')}</span><div class="seg" style="width:140px"><button class="${fl()?'on':''}" data-act="lang" data-v="ar">عربي</button><button class="${!fl()?'on':''}" data-act="lang" data-v="en">EN</button></div></div>
    <div class="sp2"></div><div class="figbox" style="padding:22px 10px 6px"><div data-fig="mermaid"></div></div><div class="sp2"></div>
    <div class="mark">${t('app')}</div><div class="sp"></div><h2>${t('ob.w1')}</h2><p class="mute" style="margin-top:10px">${t('ob.w2')}</p><p class="mute" style="margin-top:6px">${t('ob.w3')}</p>
    <div class="grow" style="flex:1"></div><div class="sp"></div><p class="tiny mute" style="text-align:center">${t('ob.privacy')}</p><div class="sp"></div><button class="btn block" data-act="obNext">${t('start')}</button></div>`;
  }
  if(step==='name')b=head(t('ob.nameQ'))+`<input class="field" id="obName" placeholder="${t('ob.nameP')}" value="${esc(p.name||'')}" maxlength="24" autocomplete="given-name">`+nav();
  if(step==='stage'){
    b=head(t('ob.stageQ'))+['none','preg','post','meno'].map(v=>obOpt('stage',v,t('ob.stage.'+v),0,p.stage)).join('');
    if(p.stage==='preg')b+=`<div class="sp"></div><h3>${t('ob.triQ')}</h3><div class="sp"></div><div class="seg">${[1,2,3].map(n=>`<button class="${(p.tri||1)===n?'on':''}" data-act="tri" data-v="${n}">${t('ob.tri')[n-1]}</button>`).join('')}</div>`;
    if(p.stage==='post')b+=`<div class="sp"></div><h3>${t('ob.birthQ')}</h3><div class="sp"></div><input type="date" id="obBirth" class="field" max="${E.today()}" value="${p.birth||''}"><div class="sp"></div><h3>${t('ob.birthT')}</h3><div class="sp"></div><div class="seg">${['v','c'].map(v=>`<button class="${(p.birthType||'v')===v?'on':''}" data-act="bt" data-v="${v}">${t('ob.bt.'+v)}</button>`).join('')}</div>`;
    b+=nav(!(p.stage==='post'&&!p.birth));
  }
  if(step==='goals')b=head(t('ob.goalsQ'),t('ob.goalsH'))+['core','back','posture','mobility','glutes','pelvic','relax','balance','arms'].map(v=>obOpt('goals',v,t('goals.'+v),1,p.goals)).join('')+nav(p.goals.length>0);
  if(step==='level')b=head(t('ob.levelQ'))+[1,2,3].map(v=>obOpt('lvl',v,t('ob.levels')[v-1],0,Math.round(p.lvl))).join('')+nav();
  if(step==='notes')b=head(t('ob.notesQ'),t('ob.notesH'))+['back','knee','wrist','neck','diastasis','leak','osteo','bp'].map(v=>obOpt('notes',v,t('notes.'+v),1,p.notes)).join('')+nav(true,p.notes.length?t('next'):t('skip'));
  if(step==='time')b=head(t('ob.timeQ'))+`<div class="seg">${[5,10,15,20,30].map(n=>`<button class="${p.minutes===n?'on':''}" data-act="mins" data-v="${n}">${num(n)}</button>`).join('')}</div><p class="tiny mute" style="margin-top:6px">${t('mins')}</p><div class="sp"></div><h3>${t('ob.daysQ')}</h3><div class="sp"></div><div class="seg">${[2,3,4,5,6].map(n=>`<button class="${p.days===n?'on':''}" data-act="days" data-v="${n}">${num(n)}</button>`).join('')}</div><div class="sp"></div><h3>${t('ob.eqQ')}</h3><div class="sp"></div>`+['wall','towel','bottles'].map(v=>obOpt('equip',v,t('eq.'+v),1,p.equip)).join('')+nav();
  if(step==='cycle'){const c=p.cycle;b=head(t('ob.cycleQ'),t('ob.cycleH'))+`<div class="seg"><button class="${c.on?'on':''}" data-act="cyc" data-v="1">${t('ob.cycleOn')}</button><button class="${!c.on?'on':''}" data-act="cyc" data-v="0">${t('ob.cycleOff')}</button></div>`+(c.on?`<div class="sp"></div><h3>${t('ob.lastQ')}</h3><div class="sp"></div><input type="date" class="field" id="obLast" max="${E.today()}" value="${c.last||''}"><div class="sp"></div><h3>${t('ob.lenQ')}</h3><div class="sp"></div><input type="number" class="field" id="obLen" min="21" max="40" value="${c.len||28}">`:'')+(p.stage==='preg'||p.stage==='post'?'':'')+nav(!(c.on&&!c.last));}
  if(step==='ready'){
    const pr=E.recommendProgram(p);
    b=head(t('ob.ready'),t('ob.readyH'))+`<div class="card"><span class="eyebrow">${t('prog.recommended')}</span><div class="sp" style="height:8px"></div><h2>${t('progs.'+pr+'.t')}</h2><p class="mute" style="margin-top:6px">${t('progs.'+pr+'.d')}</p><div class="hair"></div><div class="chips">${p.goals.map(g=>`<span class="chip">${t('goals.'+g)}</span>`).join('')}<span class="chip">${num(p.minutes)} ${t('mins')}</span><span class="chip">${num(p.days)} × ${fl()?'أسبوعيا':'weekly'}</span></div></div><div class="sp"></div><p class="note">${t('ob.safety')}</p>`+`<div class="sp"></div><button class="btn block cu" data-act="obFinish">${t('ob.go')}</button><div class="sp"></div><button class="btn block ghost" data-act="obBack">${t('back')}</button>`;
  }
  return `<div class="ob fade">${b}</div>`;
}
function obCapture(){
  const n=$('#obName');if(n)S.p.name=n.value.trim().slice(0,24);
  const b=$('#obBirth');if(b)S.p.birth=b.value||null;
  const l=$('#obLast');if(l)S.p.cycle.last=l.value||null;
  const ln=$('#obLen');if(ln)S.p.cycle.len=Math.max(21,Math.min(40,+ln.value||28));
}
function bindOB(){mountFigs(app);['#obBirth','#obLast'].forEach(s=>{const e=$(s);e&&e.addEventListener('change',()=>{obCapture();render()})})}
/* ---------- delegated events ---------- */
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
  const o=e.target.closest('[data-ob]');if(o){obCapture();const k=o.dataset.ob,v=isNaN(o.dataset.v)?o.dataset.v:+o.dataset.v;
    if(o.dataset.m==='1'){const a=S.p[k];const i=a.indexOf(v);if(i>=0)a.splice(i,1);else{if(k==='goals'&&a.length>=3)a.shift();a.push(v)}}else S.p[k]=v;save();render();return}
  const a=e.target.closest('[data-act]');if(!a)return;const v=a.dataset.v;const fn=ACT[a.dataset.act];if(fn)fn(v,a,e);
});
const ACT={
  lang(v){S.p.lang=v;save();render()},
  obNext(){obCapture();ob.i=Math.min(OB.length-1,ob.i+1);save();render()},
  obBack(){obCapture();ob.i=Math.max(0,ob.i-1);render()},
  tri(v){S.p.tri=+v;save();render()},bt(v){obCapture();S.p.birthType=v;save();render()},
  mins(v){S.p.minutes=+v;save();render()},days(v){S.p.days=+v;save();render()},
  cyc(v){obCapture();S.p.cycle.on=v==='1';save();render()},
  obFinish(){S.p.onboarded=true;S.p.since=E.today();const pr=E.recommendProgram(S.p);S.prog={id:pr,start:E.today(),done:0};save();go('today');render();setTimeout(()=>startSession(todaySession()),300)},
};
window.__leen={S,save,render,ACT,t,esc,num,fmt,ic,toast,exT,go,mountFigs,lazyFigs,fl,get route(){return route},get param(){return param},live};
/* ---------- today ---------- */
function recent(){const r={};S.log.slice(-3).forEach(l=>(l.ex||[]).forEach(id=>r[id]=(r[id]||0)+1));return r}
function weekStart(d){const x=new Date(d||E.today());x.setDate(x.getDate()-x.getDay());return E.iso(x)}
function weekCount(){const ws=weekStart();return new Set(S.log.filter(l=>l.d>=ws).map(l=>l.d)).size}
let override=null;
function todaySession(){
  const p=S.p,ck=S.ck[E.today()],cy=E.cycle(p);const dt=E.dayTone(p,ck,cy);
  let focus=null,minutes=p.minutes,title=null,prog=null;
  if(override){return override}
  if(S.prog&&E.progById[S.prog.id]){const pr=E.progById[S.prog.id];if(pr.fit(p)){focus=E.progDay(pr,S.prog.done);prog=pr.id;minutes=pr.mins||p.minutes;title=t('progs.'+pr.id+'.t')+' · '+t('prog.day')+' '+num(S.prog.done+1)}}
  if(ck&&ck.pain>=6)focus=['back','mobility','relax'];
  if(cy&&cy.phase==='men'&&cy.day<=3&&!(ck&&ck.en>=4))focus=['relax','pelvic','mobility'];
  const tone=dt.tone;
  const capP={...p};if(prog){const pr=E.progById[prog];capP.lvl=Math.min(p.lvl,pr.lvlCap)}
  const s=E.build(capP,{focus,minutes,tone,seed:E.today()+'|'+(S.shuffle||0),recent:recent()});
  const why=[...dt.why];if(p.stage==='preg')why.push('preg');if(!why.length)why.push('goal');
  return {...s,title:title||t('tone.'+tone),prog,why};
}
function mainMove(s){const m=s.steps.find(x=>!['breath','seatedBreath','pelvicFloor'].includes(x.id))||s.steps[0];return m.id}
function quickSession(k){
  const p=S.p;const o={five:{minutes:5},low:{minutes:10,tone:-1,focus:['relax','mobility','breath']},backDay:{minutes:12,tone:-1,focus:['back','mobility']},sleep:{minutes:10,tone:-1,focus:['relax','breath']},desk:{minutes:6,focus:['posture']},strong:{minutes:Math.max(20,p.minutes),tone:1}}[k];
  const s=E.build(p,{...o,seed:E.today()+k+(S.shuffle||0),recent:recent()});
  return {...s,title:t('quick.'+k+'.t'),why:[o.tone<0?'lowEnergy':'goal'],quick:k};
}
function vToday(){
  const p=S.p,h=new Date().getHours(),ck=S.ck[E.today()],cy=E.cycle(p);
  const s=todaySession();const mm=mainMove(s);
  const wc=weekCount(),goal=p.days||4;
  const ws=new Date(weekStart());
  const scale=(k,max)=>`<div class="ckrow"><span class="small mute">${t('today.'+k)}</span><div class="scale">${[...Array(max).keys()].map(i=>`<button data-act="ck" data-k="${k}" data-v="${k==='pain'?i*2:i+1}" class="${ck&&ck[k]===(k==='pain'?i*2:i+1)?'on':''}">${num(k==='pain'?i*2:i+1)}</button>`).join('')}</div></div>`;
  const doneToday=S.log.some(l=>l.d===E.today());
  const pr=S.prog&&E.progById[S.prog.id];
  return `<div class="top"><div><span class="brand">${t('app')}</span><h1 style="margin-top:4px">${t('greet')[h<12?0:1]}${p.name?' '+esc(p.name):''}</h1></div><button class="iconbtn" data-go="settings" aria-label="${t('st.title')}">${ic('gear')}</button></div>
  ${wc>=goal&&!doneToday?`<div class="card" style="margin-bottom:12px"><h3>${t('today.rest')}</h3><p class="mute small" style="margin-top:4px">${t('today.restH')}</p></div>`:''}
  <div class="card hero"><div class="figbox"><div data-fig="${mm}"></div></div><div class="body">
   <span class="eyebrow">${t('today.title')}</span><h2 style="margin-top:6px">${esc(s.title)}</h2>
   <div class="meta"><span><b>${num(Math.round(s.total/60))}</b> ${t('mins')}</span><span><b>${num(new Set(s.steps.map(x=>x.id)).size)}</b> ${t('play.moves')}</span><span>${t('lib.level')[s.level]}</span></div>
   <div class="sp" style="height:10px"></div>${s.why.slice(0,3).map(w=>`<div class="why"><i></i><span>${t('why.'+w)}</span></div>`).join('')}
   <div class="sp"></div><div class="row"><button class="btn cu" style="flex:1" data-act="startToday">${t('today.start')}</button><button class="iconbtn" style="width:52px;height:52px" data-act="shuffle" aria-label="${t('today.shuffle')}">${ic('shuffle')}</button></div>
  </div></div>
  <div class="sp"></div>
  <div class="card"><div class="row between"><h3>${t('today.check')}</h3>${ck?`<span class="badge ok">${t('done')}</span>`:''}</div><p class="small mute" style="margin-top:2px">${t('today.checkH')}</p>${scale('en',5)}${scale('pain',6)}${scale('sleep',5)}</div>
  <div class="sp"></div>
  <p class="eyebrow">${t('today.quick')}</p><div class="sp" style="height:10px"></div>
  <div class="grid2">${['five','low','backDay','sleep','desk','strong'].map(k=>`<button class="qk" data-act="quick" data-v="${k}"><b>${t('quick.'+k+'.t')}</b><span>${t('quick.'+k+'.d')}</span></button>`).join('')}</div>
  <div class="sp"></div>
  <div class="card"><div class="row between"><h3>${t('today.week')}</h3><span class="small mute">${num(wc)} ${t('today.of')} ${num(goal)} ${t('today.sessions')}</span></div><div class="sp" style="height:12px"></div>
  <div class="week">${[...Array(7).keys()].map(i=>{const d=new Date(ws);d.setDate(d.getDate()+i);const k=E.iso(d);const on=S.log.some(l=>l.d===k);return `<div><div class="d">${t('days')[i]}</div><div class="dot ${on?'on':''} ${k===E.today()?'now':''}">${num(d.getDate())}</div></div>`}).join('')}</div></div>
  <div class="sp"></div>
  ${pr?`<button class="card" style="width:100%;text-align:start" data-go="program/${pr.id}"><span class="eyebrow">${t('today.program')}</span><div class="row between" style="margin-top:6px"><h3>${t('progs.'+pr.id+'.t')}</h3><span class="small mute">${num(S.prog.done)}/${num(pr.days)}</span></div><div class="sp" style="height:10px"></div><div class="bar"><i style="width:${Math.min(100,S.prog.done/pr.days*100)}%"></i></div></button>`:`<button class="card" style="width:100%;text-align:start" data-go="programs"><h3>${t('today.noProg')}</h3></button>`}
  ${cy?`<div class="sp"></div><button class="card" style="width:100%;text-align:start" data-go="body"><div class="row between"><div><span class="eyebrow">${t('body.cycle')}</span><h3 style="margin-top:4px">${t('body.phase.'+cy.phase)}</h3></div><span class="mute small">${t('body.cycleDay')} ${num(cy.day)}</span></div><p class="small mute" style="margin-top:6px">${t('body.phaseTip.'+cy.phase)}</p></button>`:''}
  <div class="sp"></div><p class="tiny mute" style="text-align:center">${t('st.disclaimer')}</p>`;
}
Object.assign(ACT,{
  ck(v,a){const k=a.dataset.k;const d=S.ck[E.today()]||{en:3,pain:0,sleep:3};d[k]=+v;d.set=1;S.ck[E.today()]=d;save();override=null;render()},
  startToday(){startSession(todaySession())},
  shuffle(){S.shuffle=(S.shuffle||0)+1;save();render()},
  quick(v){startSession(quickSession(v))},
});
/* ---------- programs ---------- */
function vPrograms(){
  const p=S.p,rec=E.recommendProgram(p);
  const card=pr=>{const fit=pr.fit(p),act=S.prog&&S.prog.id===pr.id;return `<button class="li" style="width:100%;text-align:start;${fit?'':'opacity:.45'}" data-go="program/${pr.id}"><div class="th figbox"><div data-lazy="${progFig(pr.id)}"></div></div><div class="grow"><div class="row wrap" style="gap:6px">${act?`<span class="badge ok">${t('prog.active')}</span>`:pr.id===rec?`<span class="badge">${t('prog.recommended')}</span>`:''}${fit?'':`<span class="badge dim">${t('prog.locked')}</span>`}</div><h3 style="margin-top:4px">${t('progs.'+pr.id+'.t')}</h3><p class="small mute">${t('progs.'+pr.id+'.w')} · ${num(pr.days)} ${t('prog.days')}</p></div></button>`};
  return `<div class="top"><h1>${t('tabs.programs')}</h1></div><div class="card flat" style="padding:0 4px">${E.PROGRAMS.map(card).join('')}</div>`;
}
function progFig(id){return {found:'hundred',back:'catCow',core:'deadBug',post:'heelSlide',preg:'mermaid',meno:'squat',posture:'swanPrep',wall:'wallSit',sleep:'childPose',mini:'bridge'}[id]}
function vProgram(){
  const pr=E.progById[param];if(!pr)return vPrograms();const p=S.p,fit=pr.fit(p),act=S.prog&&S.prog.id===pr.id;
  const done=act?S.prog.done:0;
  return `<div class="top"><button class="iconbtn" data-go="programs">${ic(fl()?'fwd':'back')}</button></div>
  <div class="figbox" style="padding:18px 10px 4px"><div data-fig="${progFig(pr.id)}"></div></div><div class="sp"></div>
  <span class="eyebrow">${t('progs.'+pr.id+'.w')}</span><h1 style="margin-top:6px">${t('progs.'+pr.id+'.t')}</h1><p class="mute" style="margin-top:8px">${t('progs.'+pr.id+'.d')}</p>
  <div class="sp"></div>
  ${fit?(act?`<button class="btn block cu" data-act="startToday">${t('prog.today')}</button><div class="sp" style="height:10px"></div><button class="btn block ghost" data-act="stopProg">${t('prog.stop')}</button>`:`<button class="btn block cu" data-act="startProg" data-v="${pr.id}">${t('prog.start')}</button>`):`<p class="note">${t('prog.locked')}</p>`}
  <div class="sp"></div><div class="row between"><h3>${num(pr.days)} ${t('prog.days')}</h3>${act?`<span class="small mute">${num(done)} ${t('prog.done')}</span>`:''}</div><div class="sp" style="height:12px"></div>
  <div class="cal">${[...Array(pr.days).keys()].map(i=>`<i class="${i<done?'on':''}" title="${E.progDay(pr,i).map(f=>t('goals.'+f)).join(' · ')}">${num(i+1)}</i>`).join('')}</div>
  <div class="sp"></div><div class="card"><p class="small mute">${[...new Set(pr.plan.flatMap(x=>x.split(',')))].map(f=>t('goals.'+f)).join(' · ')}</p></div>`;
}
Object.assign(ACT,{
  startProg(v){S.prog={id:v,start:E.today(),done:0};save();toast(t('progs.'+v+'.t'));go('today')},
  stopProg(){S.prog=null;save();render()},
});
/* ---------- library ---------- */
let libF={q:'',f:'all',showAll:false};
function vLibrary(){
  const {ok}=E.safety(S.p);
  const focusList=['all','core','back','posture','glutes','legs','arms','mobility','pelvic','balance','relax'];
  let list=E.EX.filter(e=>libF.f==='all'||e.focus.includes(libF.f));
  const q=libF.q.trim().toLowerCase();if(q)list=list.filter(e=>(e.ar.n+' '+e.en.n).toLowerCase().includes(q));
  const safeL=list.filter(ok),off=list.filter(e=>!ok(e));
  const card=(e,o)=>`<button class="lc ${o?'off':''}" data-go="ex/${e.id}"><div class="figbox"><div data-lazy="${e.id}"></div></div><div class="t"><b>${exT(e.id).n}</b><span class="tiny mute">${t('lib.level')[e.lvl]} · ${t('pos.'+e.pos)}</span></div></button>`;
  return `<div class="top"><h1>${t('lib.title')}</h1><span class="mute small">${num(E.EX.length)}</span></div>
  <input class="search" id="libQ" placeholder="${t('lib.search')}" value="${esc(libF.q)}" type="search"><div class="sp" style="height:12px"></div>
  <div class="scrollx">${focusList.map(f=>`<button class="chip ${libF.f===f?'on':''}" data-act="libF" data-v="${f}">${f==='all'?t('lib.all'):t('goals.'+f)}</button>`).join('')}</div><div class="sp"></div>
  <div class="row between"><span class="eyebrow">${t('lib.safe')} · ${num(safeL.length)}</span></div><div class="sp" style="height:10px"></div>
  <div class="lib">${safeL.map(e=>card(e)).join('')}</div>
  ${off.length?`<div class="sp"></div><button class="row between" style="width:100%" data-act="libAll"><span class="eyebrow">${t('lib.hidden')} · ${num(off.length)}</span><span class="link">${libF.showAll?'−':'+'}</span></button><div class="sp" style="height:10px"></div>${libF.showAll?`<div class="lib">${off.map(e=>card(e,1)).join('')}</div>`:''}`:''}`;
}
vLibrary._bind=()=>{const q=$('#libQ');if(q){q.addEventListener('input',()=>{libF.q=q.value;const pos=q.selectionStart;render();const n=$('#libQ');n.focus();n.setSelectionRange(pos,pos)})}};
Object.assign(ACT,{libF(v){libF.f=v;render()},libAll(){libF.showAll=!libF.showAll;render()}});
function banReason(e){
  const p=S.p,n=p.notes||[],r=[];const ps=E.postStage(p);
  if(p.stage==='preg')r.push(t('ob.stage.preg'));
  if(ps)r.push(t('ob.stage.post'));
  const map={knee:'knee',wrist:'wrist',neck:'neck'};
  for(const k in map)if(e.tags.includes(k)&&n.includes(k))r.push(t('notes.'+k));
  if((e.tags.includes('flex')||e.tags.includes('plank'))&&n.includes('diastasis'))r.push(t('notes.diastasis'));
  if(e.tags.includes('flex')&&n.includes('back'))r.push(t('notes.back'));
  if(e.tags.includes('flex')&&n.includes('osteo'))r.push(t('notes.osteo'));
  if(e.eq.includes('wall')&&!(p.equip||[]).includes('wall'))r.push(t('eq.wall'));
  return [...new Set(r)];
}
function vEx(){
  const e=E.byId[param];if(!e)return vLibrary();const x=exT(e.id);const {ok}=E.safety(S.p);const fine=ok(e);
  return `<div class="top"><button class="iconbtn" data-go="library">${ic(fl()?'fwd':'back')}</button><span class="badge ${fine?'ok':'dim'}">${fine?t('lib.safe'):t('lib.hidden')}</span></div>
  <div class="figbox" style="padding:18px 8px 6px"><div data-fig="${e.id}"></div></div><div class="sp"></div>
  <span class="eyebrow">${t('lib.level')[e.lvl]} · ${t('pos.'+e.pos)}</span><h1 style="margin-top:6px">${x.n}</h1>
  <div class="chips" style="margin-top:12px">${e.focus.map(f=>`<span class="chip">${t('goals.'+f)}</span>`).join('')}${e.eq.map(q=>`<span class="chip">${t('eq.'+q)}</span>`).join('')}</div>
  ${fine?'':`<div class="sp"></div><p class="note">${t('lib.why')}: ${banReason(e).join(' · ')}</p>`}
  <div class="sp"></div><h3>${t('lib.how')}</h3><ol class="steps" style="margin-top:6px">${x.s.map(s=>`<li>${s}</li>`).join('')}</ol>
  <div class="sp"></div><dl class="kv"><div><dt>${t('lib.cue')}</dt><dd>${x.c}</dd></div><div><dt>${t('lib.mistake')}</dt><dd>${x.m}</dd></div><div><dt>${t('lib.easy')}</dt><dd>${x.e}</dd></div><div><dt>${t('lib.hard')}</dt><dd>${x.h}</dd></div></dl>
  <div class="sp"></div>${fine?`<button class="btn block cu" data-act="tryEx" data-v="${e.id}">${t('lib.try')}</button>`:''}`;
}
ACT.tryEx=v=>{const e=E.byId[v];const st=e.sided?[{id:v,secs:30,side:1,reps:0},{id:v,secs:30,side:2,reps:0}]:[{id:v,secs:60,side:0,reps:0}];startSession({steps:st,total:60,title:exT(v).n,level:e.lvl,tone:0,why:[],single:1})};
/* ---------- voice + sound ---------- */
let voices=[];const loadV=()=>{try{voices=speechSynthesis.getVoices()}catch(e){}};if('speechSynthesis'in window){loadV();speechSynthesis.onvoiceschanged=loadV}
function say(txt){
  if(!S.set.voice||!('speechSynthesis'in window))return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);const lg=fl()?'ar':'en';u.lang=fl()?'ar-SA':'en-GB';const v=voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith(lg)&&/female|zira|samantha|maged|laila|mariam|hoda|serena|karen|moira/i.test(v.name))||voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith(lg));if(v)u.voice=v;u.rate=(S.set.rate||1)*(fl()?.92:.98);u.pitch=1.02;speechSynthesis.speak(u)}catch(e){}
}
let actx;function tone(f=660,d=.12,g=.06){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),v=actx.createGain();o.type='sine';o.frequency.value=f;v.gain.value=0;v.gain.linearRampToValueAtTime(g,actx.currentTime+.02);v.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+d+.2);o.connect(v).connect(actx.destination);o.start();o.stop(actx.currentTime+d+.25)}catch(e){}}
let wake=null;async function lockScreen(on){try{if(on&&'wakeLock'in navigator){wake=await navigator.wakeLock.request('screen')}else if(wake){await wake.release();wake=null}}catch(e){}}
/* ---------- player ---------- */
const TR=7;let P=null;
function startSession(s){
  if(!s||!s.steps.length)return;
  const pb=(S.ck[E.today()]||{}).pain;
  P={s,i:0,phase:'prep',left:5,dur:5,paused:false,last:0,raf:0,started:Date.now(),done:[],swaps:0,pb,cam:null,cueI:0,cueT:0,spoke:{}};
  const el=document.createElement('div');el.id='player';document.body.appendChild(el);document.body.style.overflow='hidden';
  lockScreen(true);tone(520,.05,.001);
  drawPlayer(true);P.last=performance.now();P.raf=requestAnimationFrame(tick);
}
function cur(){return P.s.steps[P.i]}
function nxt(){return P.s.steps[P.i+1]}
function drawPlayer(full){
  const el=$('#player');if(!el)return;const st=cur(),x=exT(st.id),n=nxt();
  const segs=P.s.steps.map((s,i)=>`<i class="${i<P.i?'d':i===P.i?'c':''}"></i>`).join('');
  const sideTag=st.side?`<span class="badge sidetag">${t('play.side'+st.side)}</span>`:'';
  el.innerHTML=`<div class="pin"><div class="row between" style="margin-bottom:10px"><button class="iconbtn" data-act="pQuit" aria-label="${t('play.end')}">${ic('x')}</button><div style="text-align:center;flex:1;min-width:0"><div class="small mute" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(P.s.title||'')}</div><div class="tiny mute">${num(P.i+1)} / ${num(P.s.steps.length)}</div></div><button class="iconbtn" data-act="pVoice" aria-label="voice">${ic(S.set.voice?'vol':'mute')}</button></div>
  <div class="segs">${segs}</div>
  <div class="pstage"><div class="pfig">${sideTag}<div class="figbox ${st.side===2?'flip':''}" id="pfig"></div>${P.cam?`<div class="mirror"><video id="pcam" playsinline muted autoplay></video></div>`:''}<div id="pprep"></div></div>
  <div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" stroke="rgba(239,230,214,.12)"/><circle id="parc" cx="60" cy="60" r="54" stroke="var(--cu2)" stroke-linecap="round" stroke-dasharray="339.3" stroke-dashoffset="0"/></svg><div class="tx" id="ptime">${fmt(P.left)}</div></div>
  <div class="pname"><h2>${x.n}</h2><p class="small mute" id="preps">${st.reps?`≈ ${num(st.reps)} ${t('play.reps')}`:''}</p></div>
  <div class="pcue" id="pcue">${P.phase==='trans'?t('play.rest'):x.s[0]}</div>
  ${n?`<div class="pnext"><div class="th figbox ${n.side===2?'flip':''}"><div data-fig="${n.id}" data-still="1" data-frame="1"></div></div><div><div class="tiny mute">${t('play.next')}</div><b style="font-size:14.5px">${exT(n.id).n}${n.side?` · ${t('play.side'+n.side)}`:''}</b></div></div>`:''}
  </div>
  <div class="pctl"><button data-act="pEasier">${ic('feather')}<span>${t('play.easier')}</span></button><button data-act="pPrev">${ic(fl()?'nextI':'prev')}<span>${t('back')}</span></button><button class="main" data-act="pToggle" aria-label="${t('play.pause')}" id="ptog">${ic(P.paused?'play':'pause')}</button><button data-act="pNext">${ic(fl()?'prev':'nextI')}<span>${t('skip')}</span></button><button data-act="pHurt">${ic('bolt')}<span>${t('play.hurts')}</span></button></div>
  <div class="row" style="justify-content:center;margin-top:10px"><button class="link" data-act="pCam">${ic('cam','')} ${t('play.mirror')}</button></div></div>`;
  const svgI=el.querySelector('.link svg');if(svgI){svgI.style.cssText='width:16px;height:16px;vertical-align:-3px;stroke:currentColor;fill:none;stroke-width:1.7'}
  P.fig=FIG.mount($('#pfig'),POSES[st.id],{speed:1});if(P.phase==='trans'||P.paused)P.fig.stop();
  mountFigs(el);
  if(P.cam){const v=$('#pcam');v.srcObject=P.cam;v.play().catch(()=>{})}
  if(P.phase==='prep')$('#pprep').innerHTML=`<div class="prep"><div><div class="small mute">${t('play.ready')}</div><div class="n" id="pn">${num(Math.ceil(P.left))}</div><p class="small mute" style="max-width:260px;margin:10px auto 0">${t('play.stopNow')}</p></div></div>`;
}
function setPhase(ph){
  const st=cur();
  if(ph==='work'){P.phase='work';P.dur=P.left=st.secs;P.cueI=0;P.cueT=0;P.fig&&P.fig.play();const x=exT(st.id);say(x.n+(st.side===2?'، '+t('play.side2'):'')+'. '+x.s[0]);$('#pprep')&&($('#pprep').innerHTML='');const c=$('#pcue');c&&(c.textContent=x.s[0]);}
  if(ph==='trans'){P.phase='trans';P.dur=P.left=TR;P.fig&&P.fig.stop();const n=nxt();const c=$('#pcue');if(c)c.textContent=t('play.rest');if(n)say(t('play.next')+' '+exT(n.id).n)}
}
function advance(){
  P.done.push(cur().id);
  if(P.i>=P.s.steps.length-1){finish();return}
  P.i++;drawPlayer();setPhase('work');
}
function tick(now){
  if(!P)return;const dt=(now-P.last)/1000;P.last=now;
  if(!P.paused){
    P.left-=dt;
    const arc=$('#parc');if(arc)arc.setAttribute('stroke-dashoffset',(339.3*(1-P.left/P.dur)).toFixed(1));
    const tm=$('#ptime');if(tm)tm.textContent=fmt(P.left);
    if(P.phase==='prep'){const pn=$('#pn');if(pn)pn.textContent=num(Math.max(1,Math.ceil(P.left)))}
    const whole=Math.ceil(P.left);
    if(whole<=3&&whole>=1&&!P.spoke[P.phase+P.i+whole]){P.spoke[P.phase+P.i+whole]=1;tone(P.phase==='work'?740:600,.08,.05)}
    if(P.phase==='work'){
      const x=exT(cur().id);P.cueT+=dt;const lines=[...x.s.slice(1),x.c];
      if(P.cueT>Math.max(6,P.dur/(lines.length+1))&&P.cueI<lines.length){P.cueT=0;const c=$('#pcue');if(c){c.style.opacity=0;const ln=lines[P.cueI];setTimeout(()=>{c.textContent=ln;c.style.opacity=1},300)}if(P.cueI===lines.length-1||P.cueI===0)say(lines[P.cueI]);P.cueI++}
      if(P.dur>=30&&P.left<=10.2&&!P.spoke['ten'+P.i]){P.spoke['ten'+P.i]=1;say(fl()?'عشر ثوان':'Ten seconds')}
    }
    if(P.left<=0){
      if(P.phase==='prep')setPhase('work');
      else if(P.phase==='work'){tone(880,.15,.06);if(nxt())setPhase('trans');else advance()}
      else if(P.phase==='trans')advance();
    }
  }
  P.raf=requestAnimationFrame(tick);
}
function closePlayer(){if(!P)return;cancelAnimationFrame(P.raf);P.fig&&P.fig.stop();if(P.cam)P.cam.getTracks().forEach(x=>x.stop());try{speechSynthesis.cancel()}catch(e){}lockScreen(false);const el=$('#player');el&&el.remove();document.body.style.overflow='';P=null}
function finish(){
  const secs=Math.round((Date.now()-P.started)/1000);const s=P.s;const res={secs,ids:[...new Set(P.done)],pb:P.pb,prog:s.prog,title:s.title,single:s.single,swaps:P.swaps};
  cancelAnimationFrame(P.raf);P.fig&&P.fig.stop();if(P.cam){P.cam.getTracks().forEach(x=>x.stop());P.cam=null}
  say(t('play.finished')+'. '+t('play.finishedH'));tone(660,.2,.05);setTimeout(()=>tone(880,.3,.05),180);
  const el=$('#player');P.res=res;P.rate=0;P.pa=res.pb!=null?res.pb:null;
  el.innerHTML=`<div class="pin" style="justify-content:center"><div class="figbox" style="padding:18px 8px 6px"><div data-fig="childPose"></div></div><div class="sp"></div><h1 style="text-align:center">${t('play.finished')}${S.p.name?' '+esc(S.p.name):''}</h1><p class="mute" style="text-align:center;margin-top:6px">${t('play.finishedH')}</p><div class="sp"></div>
  <div class="stats"><div class="stat"><b>${num(Math.max(1,Math.round(secs/60)))}</b><span>${t('pr.minutes')}</span></div><div class="stat"><b>${num(res.ids.length)}</b><span>${t('play.moves')}</span></div><div class="stat"><b>${num(S.log.length+1)}</b><span>${t('pr.sessions')}</span></div></div>
  <div class="sp"></div><h3>${t('play.rate')}</h3><div class="sp" style="height:10px"></div><div class="seg" id="prate">${[1,0,-1].map((r,i)=>`<button class="${r===0?'on':''}" data-act="pRate" data-v="${r}">${t('play.rates')[i]}</button>`).join('')}</div>
  ${res.pb!=null?`<div class="sp"></div><div class="row between"><h3>${t('play.painAfter')}</h3><b id="paV">${num(res.pb)}</b></div><input type="range" min="0" max="10" step="1" value="${res.pb}" id="paR">`:''}
  <div class="sp"></div><button class="btn block cu" data-act="pSave">${t('play.saveEnd')}</button></div>`;
  mountFigs(el);const r=$('#paR');r&&r.addEventListener('input',()=>{P.pa=+r.value;$('#paV').textContent=num(r.value)});
}
Object.assign(ACT,{
  pToggle(){if(!P)return;P.paused=!P.paused;if(P.paused){P.fig&&P.fig.stop();try{speechSynthesis.cancel()}catch(e){}}else{P.last=performance.now();if(P.phase==='work')P.fig&&P.fig.play()}$('#ptog').innerHTML=ic(P.paused?'play':'pause')},
  pNext(){if(!P)return;if(P.phase==='prep'){setPhase('work');return}advance()},
  pPrev(){if(!P)return;if(P.i>0){P.i--;P.done.pop()}drawPlayer();setPhase('work')},
  pQuit(){if(!P)return;if(P.done.length>=2||(Date.now()-P.started)>120000)finish();else{closePlayer();render()}},
  pVoice(){S.set.voice=S.set.voice?0:1;save();if(!S.set.voice)try{speechSynthesis.cancel()}catch(e){};const b=document.querySelector('[data-act=pVoice]');b&&(b.innerHTML=ic(S.set.voice?'vol':'mute'));toast(S.set.voice?t('play.voiceOn'):t('play.voiceOff'))},
  pEasier(){if(!P)return;const x=exT(cur().id);const c=$('#pcue');if(c)c.textContent=t('play.easyNow')+': '+x.e;say(x.e);P.left=Math.min(P.left,Math.max(10,P.left*.7));S.p.lvl=Math.max(1,S.p.lvl-.1);save()},
  pHurt(){if(!P)return;const st=cur();const rep=E.swap(S.p,st.id,P.s.steps.map(x=>x.id));P.swaps++;
    S.p.hurt=S.p.hurt||{};S.p.hurt[st.id]=(S.p.hurt[st.id]||0)+1;save();
    if(rep){const secs=st.secs;P.s.steps=P.s.steps.map(x=>x.id===st.id?{...x,id:rep.id,reps:0,side:rep.sided?x.side||1:0}:x);if(!rep.sided)P.s.steps=P.s.steps.filter((x,i,a)=>!(x.id===rep.id&&x.side===2&&a[i-1]&&a[i-1].id===rep.id));drawPlayer();setPhase('work');toast(t('play.swapped'))}else advance()},
  async pCam(){if(!P)return;if(P.cam){P.cam.getTracks().forEach(x=>x.stop());P.cam=null;drawPlayer();return}
    try{P.cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});drawPlayer();toast(t('play.mirrorH'))}catch(e){toast(t('play.mirrorH'))}},
  pRate(v){P.rate=+v;document.querySelectorAll('#prate button').forEach(b=>b.classList.toggle('on',b.dataset.v===v))},
  pSave(){if(!P)return;const r=P.res;const mins=Math.max(1,Math.round(r.secs/60));
    S.log.push({d:E.today(),ts:Date.now(),min:mins,ex:r.ids,title:r.title,prog:r.prog||null,rate:P.rate,pb:r.pb,pa:P.pa});
    E.adapt(S.p,P.rate);
    if(r.prog&&S.prog&&S.prog.id===r.prog&&!S.log.slice(0,-1).some(l=>l.d===E.today()&&l.prog===r.prog)){S.prog.done=Math.min(E.progById[r.prog].days,S.prog.done+1)}
    S.shuffle=0;save();closePlayer();go('today');render();toast(t('done'))},
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&P&&!P.paused&&P.phase!=='prep'){}else if(!document.hidden&&P&&wake===null)lockScreen(true)});
/* ---------- body ---------- */
function ringSvg(frac,size=92){const r=40,c=2*Math.PI*r;return `<svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="${r}" fill="none" stroke="rgba(239,230,214,.12)" stroke-width="5"/><circle cx="46" cy="46" r="${r}" fill="none" stroke="var(--cu2)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c*(1-frac)).toFixed(1)}"/></svg>`}
function pfWeek(){const ws=weekStart();return S.pf.filter(x=>x.d>=ws).length}
function vBody(){
  const p=S.p,cy=E.cycle(p),ps=E.postStage(p);
  let h=`<div class="top"><h1>${t('body.title')}</h1></div>`;
  if(cy){const np=E.nextPeriod(p);h+=`<div class="card"><span class="eyebrow">${t('body.cycle')}</span><div class="sp" style="height:10px"></div><div class="phase"><div class="cring">${ringSvg(cy.day/cy.len)}<b>${num(cy.day)}</b></div><div><h2>${t('body.phase.'+cy.phase)}</h2><p class="small mute">${t('body.cycleDay')} ${num(cy.day)} ${t('body.of')} ${num(cy.len)}</p><p class="small" style="margin-top:6px">${t('body.phaseTip.'+cy.phase)}</p></div></div><div class="hair"></div><div class="row between"><span class="small mute">${t('body.nextPeriod')} ${np?new Date(np).toLocaleDateString(fl()?'ar-SA-u-ca-gregory':'en-GB',{day:'numeric',month:'long'}):''}</span><button class="btn sm ghost" data-act="periodToday">${t('body.periodToday')}</button></div><div class="sp" style="height:12px"></div><p class="note">${t('body.cycleNote')}</p></div><div class="sp"></div>`}
  else if(p.stage!=='preg'&&p.stage!=='post')h+=`<button class="card" style="width:100%;text-align:start" data-act="cycleSetup"><span class="eyebrow">${t('body.cycle')}</span><h3 style="margin-top:4px">${t('body.cycleSetup')}</h3><p class="small mute" style="margin-top:4px">${t('ob.cycleH')}</p></button><div class="sp"></div>`;
  if(ps){h+=`<div class="card"><span class="eyebrow">${t('body.post')}</span><div class="sp" style="height:10px"></div><div class="phase"><div class="cring">${ringSvg(Math.min(1,ps.weeks/16))}<b>${num(ps.weeks)}</b></div><div><p class="small mute">${t('body.postW')}</p><h3 style="margin-top:4px">${t('body.postS')[ps.stage]}</h3></div></div><div class="hair"></div><h3>${t('body.dr')}</h3><ol class="steps" style="margin-top:6px">${t('body.drSteps').map(s=>`<li>${s}</li>`).join('')}</ol></div><div class="sp"></div>`}
  if(p.stage==='preg'){h+=`<div class="card"><span class="eyebrow">${t('body.preg')} · ${t('ob.tri')[(p.tri||1)-1]}</span><p class="small" style="margin-top:8px">${t('body.pregRule')}</p><div class="hair"></div><h3>${t('body.pregStop')}</h3><div class="chips" style="margin-top:10px">${t('body.pregSigns').map(s=>`<span class="chip">${s}</span>`).join('')}</div></div><div class="sp"></div>`}
  h+=`<div class="card"><div class="row between"><div><span class="eyebrow">${t('body.pf')}</span><h3 style="margin-top:4px">${t('body.pfH')}</h3></div><div class="th" style="width:90px"><div class="figbox"><div data-lazy="pelvicFloor"></div></div></div></div><div class="sp" style="height:12px"></div><div class="row between"><span class="small mute">${num(pfWeek())} ${t('body.pfSets')}</span><button class="btn sm cu" data-act="pfOpen">${t('body.pfStart')}</button></div></div><div class="sp"></div>`;
  h+=`<span class="eyebrow">${t('body.breathe')}</span><div class="sp" style="height:10px"></div><div class="grid2" style="grid-template-columns:repeat(3,1fr)">${['b360','box','b478'].map(k=>`<button class="qk" data-act="brOpen" data-v="${k}"><b>${t('body.br.'+k+'.t')}</b><span>${t('body.br.'+k+'.d')}</span></button>`).join('')}</div><div class="sp"></div>`;
  h+=`<div class="card"><span class="eyebrow">${t('body.posture')}</span><h3 style="margin-top:4px">${t('body.postureH')}</h3><div class="sp" style="height:12px"></div><button class="btn sm ghost" data-act="deskBreak">${t('body.desk')}</button></div>`;
  return h;
}
function modal(html){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="sheet fade">${html}</div>`;m.addEventListener('click',e=>{if(e.target===m)closeModal()});document.body.appendChild(m);return m}
let MT=null;function closeModal(){if(MT){clearTimeout(MT.t);MT.stop=1;MT=null}try{speechSynthesis.cancel()}catch(e){}document.querySelectorAll('.modal').forEach(m=>m.remove());lockScreen(false)}
function orbRun(steps,onDone){ // steps: [{label,secs,scale}]
  MT={stop:0};lockScreen(true);let i=0;const core=$('.orb .core'),lbl=$('.orb .lbl'),cnt=$('#orbN');
  const run=()=>{if(!MT||MT.stop)return;if(i>=steps.length){onDone&&onDone();return}const s=steps[i++];core.style.transitionDuration=Math.max(.25,s.secs*.9)+'s';core.style.transform=`scale(${s.scale})`;lbl.textContent=s.label;if(s.say)say(s.label);if(cnt)cnt.textContent=num(Math.ceil(i/ (s.per||1)));if(s.beep)tone(620,.05,.03);MT.t=setTimeout(run,s.secs*1000)};run();
}
Object.assign(ACT,{
  periodToday(){S.p.cycle.last=E.today();S.p.cycle.on=true;save();render();toast(t('done'))},
  cycleSetup(){const m=modal(`<h2>${t('ob.cycleQ')}</h2><p class="small mute" style="margin-top:6px">${t('ob.cycleH')}</p><div class="sp"></div><label class="small mute">${t('ob.lastQ')}</label><input type="date" class="field" id="mLast" max="${E.today()}"><div class="sp"></div><label class="small mute">${t('ob.lenQ')}</label><input type="number" class="field" id="mLen" value="28" min="21" max="40"><div class="sp"></div><button class="btn block cu" data-act="cycleSave">${t('save')}</button>`)},
  cycleSave(){const l=$('#mLast').value;if(!l)return;S.p.cycle={on:true,last:l,len:Math.max(21,Math.min(40,+$('#mLen').value||28)),per:5};save();closeModal();render()},
  pfOpen(){modal(`<div class="row between"><h2>${t('body.pf')}</h2><button class="iconbtn" data-act="mClose">${ic('x')}</button></div><p class="small mute" style="margin-top:6px">${exT('pelvicFloor').s.join(' · ')}</p><div class="orb"><div class="core"></div><div class="lbl">${t('body.pfStart')}</div></div><p class="small mute" style="text-align:center" id="orbN"></p><div class="sp"></div><div class="seg" id="pfLv"><button class="on" data-act="pfLv" data-v="3">${num(3)} ${t('sec')}</button><button data-act="pfLv" data-v="5">${num(5)} ${t('sec')}</button><button data-act="pfLv" data-v="10">${num(10)} ${t('sec')}</button></div><div class="sp"></div><button class="btn block cu" data-act="pfGo" id="pfGo">${t('body.pfStart')}</button>`);ACT._pf=3},
  pfLv(v){ACT._pf=+v;document.querySelectorAll('#pfLv button').forEach(b=>b.classList.toggle('on',b.dataset.v===v))},
  pfGo(){const h=ACT._pf||3,steps=[];for(let k=0;k<8;k++){steps.push({label:t('body.hold'),secs:h,scale:1,say:1,beep:1});steps.push({label:t('body.relax'),secs:h,scale:.45,say:1})}steps.push({label:t('body.quickF'),secs:3,scale:.45,say:1});for(let k=0;k<10;k++){steps.push({label:t('body.hold'),secs:1,scale:.85,beep:1});steps.push({label:t('body.relax'),secs:1,scale:.5})}
    $('#pfGo').disabled=true;orbRun(steps,()=>{S.pf.push({d:E.today(),h});save();$('.orb .lbl').textContent=t('done');say(t('body.pfDone'));toast(t('body.pfDone'));setTimeout(()=>{closeModal();render()},1500)})},
  brOpen(v){const b=t('body.br.'+v);modal(`<div class="row between"><h2>${b.t}</h2><button class="iconbtn" data-act="mClose">${ic('x')}</button></div><p class="small mute" style="margin-top:6px">${b.d}</p><div class="orb"><div class="core"></div><div class="lbl">${t('body.inh')}</div></div><div class="seg" id="brLen"><button data-act="brLen" data-v="1">${num(1)} ${t('min')}</button><button class="on" data-act="brLen" data-v="3">${num(3)} ${t('min')}</button><button data-act="brLen" data-v="5">${num(5)} ${t('min')}</button></div><div class="sp"></div><button class="btn block cu" data-act="brGo" data-v="${v}" id="brGo">${t('start')}</button>`);ACT._br=3},
  brLen(v){ACT._br=+v;document.querySelectorAll('#brLen button').forEach(b=>b.classList.toggle('on',b.dataset.v===v))},
  brGo(v){const pt=t('body.br.'+v).p,cyc=pt.reduce((a,b)=>a+b,0),n=Math.round((ACT._br||3)*60/cyc),steps=[];
    for(let k=0;k<n;k++){steps.push({label:t('body.inh'),secs:pt[0],scale:1,say:k<2});if(pt[1])steps.push({label:t('body.hld'),secs:pt[1],scale:1,say:k<2});steps.push({label:t('body.exh'),secs:pt[2],scale:.45,say:k<2});if(pt[3])steps.push({label:t('body.hld'),secs:pt[3],scale:.45})}
    $('#brGo').disabled=true;orbRun(steps,()=>{$('.orb .lbl').textContent=t('done');S.log.push({d:E.today(),ts:Date.now(),min:ACT._br||3,ex:[S.p.stage==='preg'?'seatedBreath':'breath'],title:t('body.br.'+v+'.t'),rate:0,breath:1});save();setTimeout(()=>{closeModal();render()},1400)})},
  mClose(){closeModal()},
  deskBreak(){const {ok}=E.safety(S.p);const ids=['chinTuck','spineTwist','mermaid','armRaise','rollDown'].filter(i=>ok(E.byId[i])).slice(0,4);startSession({steps:ids.map(id=>({id,secs:30,side:0,reps:0})),total:ids.length*37,title:t('body.posture'),level:1,tone:0,why:[]})},
});
/* ---------- progress ---------- */
function vProgress(){
  const lg=S.log;const mins=lg.reduce((a,b)=>a+(b.min||0),0);
  let streak=0;{let w=new Date(weekStart());const set=new Set(lg.map(l=>weekStart(l.d)));if(!set.has(E.iso(w)))w.setDate(w.getDate()-7);while(set.has(E.iso(w))){streak++;w.setDate(w.getDate()-7)}}
  const pp=lg.filter(l=>l.pb!=null&&l.pa!=null);const avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length):0;
  const pb=avg(pp.map(l=>l.pb)),pa=avg(pp.map(l=>l.pa));
  const days=[...Array(14).keys()].map(i=>{const d=new Date();d.setDate(d.getDate()-13+i);return S.ck[E.iso(d)]});
  const spark=()=>{const pts=days.map((c,i)=>c?[i*20+5,58-(c.en-1)*12]:null);const ln=pts.filter(Boolean);if(ln.length<2)return `<p class="small mute">${t('today.checkH')}</p>`;return `<svg viewBox="0 0 270 66" style="width:100%"><path d="M${ln.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="var(--cu2)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>${ln.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--ink)"/>`).join('')}</svg>`};
  const now=new Date(),y=now.getFullYear(),m=now.getMonth(),first=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate();
  const ds=new Set(lg.map(l=>l.d));
  const cal=[...Array(first).fill('<i class="x"></i>'),...[...Array(dim).keys()].map(i=>{const k=E.iso(new Date(y,m,i+1));return `<i class="${ds.has(k)?'on':''}">${num(i+1)}</i>`})].join('');
  const tests=S.tests.slice(-6);
  const tchart=(key)=>{const v=tests.map(x=>+x[key]||0);if(v.length<1)return '';const mx=Math.max(...v,1);return `<div class="row" style="align-items:flex-end;gap:6px;height:54px">${v.map(n=>`<div style="flex:1;background:var(--cu);opacity:.85;border-radius:6px 6px 2px 2px;height:${Math.max(6,n/mx*54)}px"></div>`).join('')}</div>`};
  return `<div class="top"><h1>${t('pr.title')}</h1><span class="badge">${t('pr.levelNow')}: ${t('lib.level')[Math.round(S.p.lvl)]}</span></div>
  <div class="stats"><div class="stat"><b>${num(lg.length)}</b><span>${t('pr.sessions')}</span></div><div class="stat"><b>${num(mins)}</b><span>${t('pr.minutes')}</span></div><div class="stat"><b>${num(streak)}</b><span>${t('pr.weeks')}</span></div></div>
  <div class="sp"></div><div class="card"><h3>${t('pr.painDrop')}</h3><div class="sp" style="height:10px"></div>${pp.length?`<div class="row" style="gap:20px"><div><span class="small mute">${t('pr.before')}</span><div style="font-family:var(--fl);font-size:40px;line-height:1">${num(pb.toFixed(1))}</div></div><div style="font-size:24px;color:var(--mute)">${fl()?'←':'→'}</div><div><span class="small mute">${t('pr.after')}</span><div style="font-family:var(--fl);font-size:40px;line-height:1;color:var(--ok)">${num(pa.toFixed(1))}</div></div></div><p class="tiny mute" style="margin-top:8px">${num(pp.length)} ${t('pr.sessions')}</p>`:`<p class="small mute">${t('pr.painNone')}</p>`}</div>
  <div class="sp"></div><div class="card"><h3>${t('pr.energy')}</h3><div class="sp" style="height:8px"></div>${spark()}</div>
  <div class="sp"></div><div class="card"><div class="row between"><h3>${t('pr.month')}</h3><span class="small mute">${now.toLocaleDateString(fl()?'ar-SA-u-ca-gregory':'en-GB',{month:'long'})}</span></div><div class="sp" style="height:12px"></div><div class="cal">${t('days').map(d=>`<i class="x tiny">${d.slice(0,fl()?3:2)}</i>`).join('')}${cal}</div></div>
  <div class="sp"></div><div class="card"><h3>${t('pr.tests')}</h3><p class="small mute" style="margin-top:2px">${t('pr.testsH')}</p><div class="sp" style="height:12px"></div>
   ${['plank','bridge','reach'].map(k=>`<div style="margin-bottom:14px"><div class="row between"><span class="small">${t('pr.'+k+'T')}</span><b>${tests.length?num(tests[tests.length-1][k]||0):'·'}</b></div>${tchart(k)}</div>`).join('')}
   <button class="btn sm ghost" data-act="addTest">${t('pr.addTest')}</button></div>
  <div class="sp"></div><h3>${t('pr.history')}</h3><div class="sp" style="height:6px"></div>${lg.length?lg.slice(-20).reverse().map(l=>`<div class="li"><div class="grow"><b style="font-size:14.5px">${esc(l.title||'')}</b><div class="tiny mute">${new Date(l.d).toLocaleDateString(fl()?'ar-SA-u-ca-gregory':'en-GB',{weekday:'long',day:'numeric',month:'short'})}</div></div><span class="small mute">${num(l.min)} ${t('mins')}</span></div>`).join(''):`<p class="small mute">${t('pr.empty')}</p>`}`;
}
ACT.addTest=()=>{modal(`<h2>${t('pr.tests')}</h2><div class="sp"></div>${['plank','bridge','reach'].map(k=>`<label class="small mute">${t('pr.'+k+'T')}</label><input type="number" class="field" id="t_${k}" min="0" max="600" inputmode="numeric"><div class="sp" style="height:12px"></div>`).join('')}<button class="btn block cu" data-act="saveTest">${t('save')}</button>`)};
ACT.saveTest=()=>{const r={d:E.today()};['plank','bridge','reach'].forEach(k=>r[k]=Math.max(0,+$('#t_'+k).value||0));S.tests.push(r);save();closeModal();render()};
/* ---------- settings ---------- */
function vSettings(){
  const p=S.p,sw=(on,act)=>`<button class="switch ${on?'on':''}" data-act="${act}" aria-pressed="${on}"></button>`;
  return `<div class="top"><button class="iconbtn" data-go="today">${ic(fl()?'fwd':'back')}</button><h2>${t('st.title')}</h2><span style="width:42px"></span></div>
  <div class="set"><span>${t('st.lang')}</span><div class="seg" style="width:150px"><button class="${fl()?'on':''}" data-act="lang" data-v="ar">عربي</button><button class="${!fl()?'on':''}" data-act="lang" data-v="en">EN</button></div></div>
  <div class="set"><span>${t('st.voice')}</span>${sw(S.set.voice,'tVoice')}</div>
  <div class="set" style="display:block"><div class="row between"><span>${t('st.rate')}</span><b>${num((S.set.rate||1).toFixed(1))}</b></div><input type="range" min=".7" max="1.3" step=".1" value="${S.set.rate||1}" id="sRate"></div>
  <div class="set"><div><span>${t('st.ramadan')}</span><p class="tiny mute">${t('st.ramadanH')}</p></div>${sw(p.ramadan,'tRam')}</div>
  <div class="set" style="display:block"><span>${t('st.remind')}</span><p class="tiny mute" style="margin:2px 0 10px">${t('st.remindH')}</p><div class="row"><input type="time" id="sTime" value="${S.set.remind||'20:00'}"><button class="btn sm ghost" data-act="ics">${t('st.remindBtn')}</button></div></div>
  <div class="set" style="display:block"><span>${t('ob.timeQ')}</span><div class="sp" style="height:10px"></div><div class="seg">${[5,10,15,20,30].map(n=>`<button class="${p.minutes===n?'on':''}" data-act="sMins" data-v="${n}">${num(n)}</button>`).join('')}</div></div>
  <div class="set" style="display:block"><span>${t('ob.notesQ')}</span><div class="sp" style="height:10px"></div><div class="chips">${['back','knee','wrist','neck','diastasis','leak','osteo','bp'].map(v=>`<button class="chip ${p.notes.includes(v)?'on':''}" data-act="sNote" data-v="${v}">${t('notes.'+v)}</button>`).join('')}</div></div>
  <div class="set" style="display:block"><span>${t('ob.eqQ')}</span><div class="sp" style="height:10px"></div><div class="chips">${['wall','towel','bottles'].map(v=>`<button class="chip ${p.equip.includes(v)?'on':''}" data-act="sEq" data-v="${v}">${t('eq.'+v)}</button>`).join('')}</div></div>
  <div class="set"><span>${t('st.redo')}</span><button class="btn sm ghost" data-act="redo">${t('edit')}</button></div>
  <div class="sp"></div><div class="card"><h3>${t('st.install')}</h3><p class="small mute" style="margin-top:4px">${t('st.installH')}</p>${window.__bip?`<div class="sp" style="height:10px"></div><button class="btn sm cu" data-act="install">${t('st.install')}</button>`:''}</div>
  <div class="sp"></div><span class="eyebrow">${t('st.data')}</span>
  <div class="set"><span>${t('ob.privacy')}</span></div>
  <div class="row wrap" style="margin-top:12px"><button class="btn sm ghost" data-act="exp">${t('st.export')}</button><label class="btn sm ghost">${t('st.import')}<input type="file" accept="application/json" id="sImp" hidden></label><button class="btn sm ghost" style="color:#e9a28c" data-act="wipe">${t('st.wipe')}</button></div>
  <div class="sp"></div><div class="card"><h3>${t('st.about')}</h3><p class="small mute" style="margin-top:4px">${t('st.aboutT')}</p><div class="sp" style="height:8px"></div>${t('st.aboutL').map(s=>`<div class="why"><i></i><span>${s}</span></div>`).join('')}<div class="hair"></div><p class="tiny mute">${t('st.sources')}: <a class="link" href="https://gymnation.com/health-fitness-report-2026/" target="_blank" rel="noopener">GymNation 2026</a> · <a class="link" href="https://pubmed.ncbi.nlm.nih.gov/24984069/" target="_blank" rel="noopener">Pilates &amp; low back pain review</a> · <a class="link" href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11537609/" target="_blank" rel="noopener">Female fitness app users</a> · <a class="link" href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11023973/" target="_blank" rel="noopener">Diastasis recti rehab review</a> · <a class="link" href="https://www.frontiersin.org/journals/global-womens-health/articles/10.3389/fgwh.2025.1707792/full" target="_blank" rel="noopener">Saudi women activity 2025</a></p><div class="hair"></div><p class="tiny mute">${t('st.disclaimer')}</p><p class="tiny mute" style="margin-top:6px">${t('app')} · ${t('by')}</p></div>`;
}
vSettings._bind=()=>{const r=$('#sRate');r&&r.addEventListener('change',()=>{S.set.rate=+r.value;save();render();say(t('play.ready'))});const tm=$('#sTime');tm&&tm.addEventListener('change',()=>{S.set.remind=tm.value;save()});const f=$('#sImp');f&&f.addEventListener('change',async()=>{try{const d=JSON.parse(await f.files[0].text());if(d&&d.p){S=d;save();location.reload()}}catch(e){toast('×')}})};
Object.assign(ACT,{
  tVoice(){S.set.voice=S.set.voice?0:1;save();render()},tRam(){S.p.ramadan=!S.p.ramadan;save();render()},
  sMins(v){S.p.minutes=+v;save();render()},
  sNote(v){const a=S.p.notes,i=a.indexOf(v);i>=0?a.splice(i,1):a.push(v);save();render()},
  sEq(v){const a=S.p.equip,i=a.indexOf(v);i>=0?a.splice(i,1):a.push(v);save();render()},
  redo(){S.p.onboarded=false;ob.i=1;save();render()},
  ics(){const tm=(S.set.remind||'20:00').replace(':','');const d=E.today().replace(/-/g,'');const uid='leen-'+Date.now()+'@leen';
    const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Leen//Pilates//AR','BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+d+'T'+tm+'00','DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:'+(fl()?'لين · جلسة بيلاتس':'Leen · Pilates session'),'DESCRIPTION:'+location.origin,'URL:'+location.origin,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+(fl()?'وقت جلستك':'Time for your session'),'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download='leen-reminder.ics';a.click()},
  exp(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='leen-'+E.today()+'.json';a.click()},
  wipe(){if(confirm(t('st.wipeQ'))){localStorage.removeItem(KEY);location.reload()}},
  async install(){if(window.__bip){window.__bip.prompt();window.__bip=null;render()}},
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__bip=e});
/* ---------- boot ---------- */
parse();render();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
