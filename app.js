/* أكاديمية كُن v2 — 24-hour onboarding engine.
   Progress lives on the phone (localStorage, one record per person) and can be saved to a shared profile (api/profile). */
(function(){
'use strict';
const A = window.ACAD, $app = document.getElementById('app');
const KEY = 'kon-academy-v1';
const CORE = ['who','value','words','truth','mind','systems'];
const WIDGETS = { next:'مهمتك التالية', journey:'رحلة ٢٤ ساعة', goal:'هدف اليوم والسلسلة', tiles:'التحديات والمراجعة', path:'مسارك', week:'خطة أسبوعك الأول', pocket:'بطاقة الجيب', tools:'أدواتك في الميدان', badges:'الشارات' };
const DEF_ORDER = ['next','journey','goal','tiles','path','week','pocket','tools','badges'];
const THEMES = { dark:'داكن', emerald:'زمردي', teal:'تركوازي عتيق' };

/* ---------- storage ---------- */
let DB; try{ DB = JSON.parse(localStorage.getItem(KEY)) || {} }catch(e){ DB = {} }
DB.p = DB.p || {};
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(DB)) }catch(e){} };
const me = () => DB.p[DB.cur];
const dstr = d => d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const today = () => dstr(new Date());
const yesterday = () => dstr(new Date(Date.now()-864e5));
const person = u => A.people.find(p => p.id === u.pid);
function norm(u){ // fill fields added after v1
  u.dash = u.dash || {}; u.dash.order = u.dash.order || DEF_ORDER.slice(); DEF_ORDER.forEach(w=>{ if(!u.dash.order.includes(w)) u.dash.order.push(w) });
  u.dash.hidden = u.dash.hidden || []; u.dash.goal = u.dash.goal || 60; u.dash.theme = u.dash.theme || 'dark';
  u.base = u.base || {}; u.extra = u.extra || []; u.week = u.week || {}; u.start = u.start || Date.now();
  u.review = u.review || []; u.badges = u.badges || []; u.field = u.field || {}; u.done = u.done || {};
  u.streak = u.streak || {last:'',n:0};
  return u }
const pathOf = u => person(u).path.concat(u.extra.filter(m => !person(u).path.includes(m)));

/* ---------- helpers ---------- */
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replace(/ {2}/g,'\u2003');
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.random()*(i+1)|0; [a[i],a[j]] = [a[j],a[i]] } return a };
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const pct = (a,b) => b ? Math.round(a/b*100) : 0;
function view(html){ $app.innerHTML = '<div class="screen">'+html+'</div>'; window.scrollTo(0,0) }
function toast(t){ const el = document.createElement('div'); el.className='toast'; el.textContent=t; document.body.appendChild(el); setTimeout(()=>el.remove(),2400) }
function fly(t){ const el = document.createElement('div'); el.className='xpfly'; el.textContent=t; document.body.appendChild(el); setTimeout(()=>el.remove(),1000) }
function theme(){ const u = me(); document.body.className = 't-' + ((u && u.dash && u.dash.theme) || 'dark') }

const P = {
  gem:'M6 3h12l4 6-10 12L2 9zM2 9h20M9 3l3 18M15 3l-3 18', scale:'M12 3v18M5 7h14M5 7l-3 7a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0zM8 21h8',
  quill:'M20 4C11 5 6 11 4 20M20 4c-2 6-6 9-11 10M9 14l-3-1', check:'M20 6 9 17l-5-5',
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  spark:'M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3', shield:'M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z',
  flag:'M4 22V4M4 4h12l-2 4 2 4H4', key:'M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z',
  route:'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a4 4 0 0 1 4-4h6M18 9v6a4 4 0 0 1-4 4H8',
  seal:'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14 7 22l5-3 5 3-1.5-8', bag:'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
  chip:'M7 7h10v10H7zM10 2v5M14 2v5M10 17v5M14 17v5M2 10h5M2 14h5M17 10h5M17 14h5', heart:'M12 21s-8-5-8-11a5 5 0 0 1 8-3 5 5 0 0 1 8 3c0 6-8 11-8 11z',
  frame:'M3 3h18v18H3zM3 16l5-5 4 4 3-3 6 6', door:'M5 21V3h11v18M16 21h3M12 12h.01',
  link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', bolt:'M13 2 4 14h7l-1 8 9-12h-7z',
  redo:'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5', crown:'M3 18h18M4 18 3 7l5 4 4-6 4 6 5-4-1 11',
  flame:'M12 22a7 7 0 0 0 7-7c0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8a7 7 0 0 0 7 7z', send:'M22 2 11 13M22 2l-7 20-4-9-9-4z',
  sound:'M11 5 6 9H2v6h4l5 4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12', mute:'M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6',
  back:'M9 6l6 6-6 6', out:'M15 6l-6 6 6 6', close:'M6 6l12 12M18 6 6 18', play:'M7 4v16l13-8z',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  doc:'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6', down:'M12 3v12M6 10l6 6 6-6M4 21h16', cloud:'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z',
  sliders:'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4', up:'M6 15l6-6 6 6', dn:'M6 9l6 6 6-6',
  plus:'M12 5v14M5 12h14', card:'M3 6h18v12H3zM3 10h18', team:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-5-6'
};
const ic = (n, c) => '<svg class="icon'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'"/></svg>';
const badgeIcon = {first:'spark',perfect:'star',combo5:'bolt',field:'flag',boss:'crown',blitz:'bolt',streak3:'flame',path:'route',review:'redo',diamond:'gem',ready:'seal',day1:'clock'};

const GEMC = { coal:['#1b1b1b','#3d3d3d','#5a5a5a'], graphite:['#2d353b','#55626b','#8d9aa3'], quartz:['#9c968b','#d8d1c3','#fbf8f0'],
  sapphire:['#122c63','#2550a3','#7aa2ea'], emerald:['#0a3f31','#16785d','#59cfa5'], diamond:['#7c9aa1','#d4ecef','#ffffff'] };
function gem(lv, size){ const c = GEMC[lv]||GEMC.coal, id = 'g'+Math.random().toString(36).slice(2,7);
  return '<svg class="gem" '+(size?'style="width:'+size+'px;height:'+size+'px"':'')+' viewBox="0 0 100 100"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c[2]+'"/><stop offset=".55" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[0]+'"/></linearGradient></defs>'+
  '<polygon points="25,14 75,14 94,38 50,92 6,38" fill="url(#'+id+')"/><polygon points="25,14 75,14 66,38 34,38" fill="'+c[2]+'" opacity=".55"/>'+
  '<polygon points="6,38 34,38 50,92" fill="'+c[0]+'" opacity=".35"/><polygon points="94,38 66,38 50,92" fill="'+c[2]+'" opacity=".22"/>'+
  '<polyline points="6,38 94,38" stroke="'+c[2]+'" stroke-opacity=".5" fill="none"/><polygon points="25,14 75,14 94,38 50,92 6,38" fill="none" stroke="#c4a468" stroke-opacity=".55" stroke-width="1.2"/></svg>' }
function ring(v, size, label){ const r = size/2-5, C = 2*Math.PI*r;
  return `<svg class="ring" style="width:${size}px;height:${size}px" viewBox="0 0 ${size} ${size}"><circle class="bg" cx="${size/2}" cy="${size/2}" r="${r}"/><circle class="fg" cx="${size/2}" cy="${size/2}" r="${r}" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-Math.min(1,v))}"/>${label?`<text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" class="ringt">${label}</text>`:''}</svg>` }

/* ---------- levels / xp ---------- */
function levelOf(xp){ let L = A.levels[0], i = 0; A.levels.forEach((l,k)=>{ if(xp>=l.xp){ L=l; i=k } }); const N = A.levels[i+1]; return { L, i, N, pct: N ? (xp-L.xp)/(N.xp-L.xp) : 1 } }
function addXP(n){
  const u = me(); const before = levelOf(u.xp).i; u.xp += n;
  if(!u.daily || u.daily.date !== today()) u.daily = { date: today(), xp: 0 };
  u.daily.xp += n; touchStreak(); save();
  const after = levelOf(u.xp);
  if(after.i > before){ if(after.L.id==='diamond') award('diamond'); return after.L }
  return null;
}
function touchStreak(){ const u = me(), t = today(); if(u.streak.last === t) return;
  u.streak.n = (u.streak.last === yesterday()) ? u.streak.n + 1 : 1; u.streak.last = t; if(u.streak.n >= 3) award('streak3') }
function award(id){ const u = me(); if(u.badges.includes(id)) return false; u.badges.push(id); save();
  const b = A.badges.find(x=>x.id===id); if(b) setTimeout(()=>toast('شارة جديدة: '+b.name), 400); return true }

let AC;
function tone(type){ const u = me(); if(u && u.sound === false) return;
  try{ AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const seq = type==='ok' ? [[660,0],[880,.09]] : type==='up' ? [[523,0],[659,.1],[784,.2],[1046,.3]] : [[220,0]];
    seq.forEach(([f,t])=>{ const o = AC.createOscillator(), g = AC.createGain(); o.type='sine'; o.frequency.value=f;
      g.gain.setValueAtTime(.0001, AC.currentTime+t); g.gain.exponentialRampToValueAtTime(.08, AC.currentTime+t+.02);
      g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime+t+.22); o.connect(g).connect(AC.destination); o.start(AC.currentTime+t); o.stop(AC.currentTime+t+.25) });
  }catch(e){}
  if(navigator.vibrate) navigator.vibrate(type==='ok'?12:type==='no'?[30,40,30]:20) }
function speak(t){ try{ speechSynthesis.cancel(); const s = new SpeechSynthesisUtterance(t.replace(/\n/g,'  ')); s.lang='ar-SA'; s.rate=.95; speechSynthesis.speak(s) }catch(e){ toast('القراءة الصوتية غير متاحة في هذا الجهاز') } }

/* ---------- 24-hour journey: stage 1 = first 3 core units, stage 2 = next 3 core, stage 3 = role units, stage 4 = boss + exam ---------- */
function stageOf(u, m){ const core = CORE.filter(c=>pathOf(u).includes(c)), i = core.indexOf(m); return i < 0 ? 2 : i < 3 ? 0 : 1 }
function journey(u){
  const p = pathOf(u), hrs = (Date.now()-u.start)/36e5;
  return A.stages.map((s,k)=>{
    const mods = k===3 ? [] : p.filter(m => stageOf(u,m)===k);
    const done = k===3 ? !!u.exam : mods.every(m=>u.done[m]);
    return { ...s, k, mods, done, due: new Date(u.start + s.at*36e5), late: !done && hrs > s.at };
  });
}
const hhmm = d => { let h = d.getHours(), m = d.getMinutes(); const pm = h>=12; h = h%12||12; return ar(h)+':'+ar(String(m).padStart(2,'0'))+(pm?' م':' ص') };

/* ================= START ================= */
function splash(){
  document.body.className = 't-dark';
  const qs = new URLSearchParams(location.search);
  if(qs.get('p')) return publicProfile(qs.get('p'));
  if(qs.has('team')) return teamBoard();
  view(`
    <div class="row between"><span class="wm">كُن <b>·</b> الأكاديمية</span></div>
    <div class="spacer"></div>
    <div style="display:flex;justify-content:center;margin:10px 0 22px">${gem('diamond',118)}</div>
    <p class="eyebrow" style="text-align:center">من الفحم إلى الألماس في ٢٤ ساعة</p>
    <h1 style="text-align:center">كل ما تحتاجه لتبدأ مع كُن<br>في يوم واحد</h1>
    <p class="mute" style="text-align:center">قراءة سريعة لما تعرفه  ثم مسار مصمم لك أنت<br>ينتهي بتقرير جاهزيتك وتنطلق إلى الميدان</p>
    <div class="spacer"></div>
    <button class="btn primary" data-go="who">ابدأ رحلتي</button>
    ${Object.keys(DB.p).length ? '<div class="gap"></div><button class="btn ghost" data-go="switch">متابعة تقدمي</button>' : ''}
    <div class="gap"></div><button class="link" style="align-self:center" data-go="restore">${ic('cloud')} لدي رمز استعادة من جهاز آخر</button>
    <div class="foot">KON Unlimited · Any challenge...Any way...Anywhere…We'll be there</div>`);
  bind({ who: pickPerson, switch: switchPerson, restore });
}

function pickPerson(){
  view(`
    <div class="top"><button class="iconbtn" data-go="back" aria-label="رجوع">${ic('back')}</button><span class="grow"></span></div>
    <p class="eyebrow">الخطوة ١ من ٥</p><h2>من أنت في فريق كُن؟</h2>
    <p class="mute small">اختر بطاقتك ليتشكل مسارك حسب دورك وخبرتك</p>
    <div class="people">${A.people.map(p=>`
      <button class="person" data-p="${p.id}"><div class="monogram">${esc((p.name||p.role).trim()[0])}</div>
      <div><b>${esc(p.name||p.role)}</b><br><span>${esc(p.name?p.role:'أدخل اسمك')}</span></div></button>`).join('')}
    </div>`);
  bind({ back: splash });
  $app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const p = A.people.find(x=>x.id===b.dataset.p); if(p.ask) askName(p); else startProfile(p, p.name) });
}
function askName(p){
  view(`<div class="top"><button class="iconbtn" data-go="back">${ic('back')}</button></div>
    <p class="eyebrow">${esc(p.role)}</p><h2>ما اسمك؟</h2>
    <input class="field" id="nm" autocomplete="name" placeholder="اكتب اسمك الأول والأخير">
    <div class="gap"></div><button class="btn primary" id="go" disabled>متابعة</button>`);
  bind({ back: pickPerson });
  const i = $app.querySelector('#nm'), g = $app.querySelector('#go');
  i.oninput = () => g.disabled = i.value.trim().length < 2; g.onclick = () => startProfile(p, i.value.trim()); i.focus();
}
function startProfile(p, name){
  const key = p.id + (p.ask ? ':' + name : '');
  if(DB.p[key] && DB.p[key].ready){ DB.cur = key; save(); return home() }
  DB.p[key] = norm({ pid:p.id, name, style:null, xp:0, done:{}, field:{}, boss:null, review:[], streak:{last:'',n:0}, daily:{date:today(),xp:0}, badges:[], blitz:0, sound:true, since:today() });
  DB.cur = key; save(); startCheck();
}

/* Start check: thinking style (4) → what you already know (6) → goal → confidence → best time */
function startCheck(){
  const u = me(), st = { i:0, tally:{} };
  const base = CORE.map(m => { const M = A.modules[m]; return { m, q: M.qs.find(q=>q.type==='mc'||q.type==='tf') } });
  const steps = A.styleQuiz.map(q=>({t:'style',q})).concat(base.map(b=>({t:'base',...b}))).concat([{t:'goal'},{t:'conf'},{t:'time'}]);
  next();
  function head(label){ return `<div class="lessonbar"><div class="prog"><i style="width:${st.i/steps.length*100}%"></i></div><span class="combo">${ar(st.i+1)}/${ar(steps.length)}</span></div><p class="eyebrow">${label}</p>` }
  function choose(q, set){ $app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { set(b.dataset.k); b.classList.add('sel'); save(); st.i++; setTimeout(next,200) }) }
  function next(){
    if(st.i >= steps.length){ u.style = Object.entries(st.tally).sort((a,b)=>b[1]-a[1])[0][0]; u.start = Date.now(); u.ready = true; save(); return revealPath() }
    const s = steps[st.i];
    if(s.t==='style'){
      view(head('الخطوة ٢ من ٥ · نكتشف طريقة تفكيرك')+`<div class="q">${esc(s.q.q)}</div><div class="opts">${s.q.a.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}</div><div class="foot">لا توجد إجابة خاطئة هنا</div>`);
      choose(s.q, k => { const x = s.q.a[+k][1]; st.tally[x]=(st.tally[x]||0)+1 });
    } else if(s.t==='base'){
      view(head('الخطوة ٣ من ٥ · ماذا تعرف الآن')+`<div id="qh"></div><div class="gap"></div><button class="link" data-go="skip">لا أعرف  أريد أن أتعلمها</button><div class="foot">ما تعرفه مسبقا نختصره لك  فتصل أسرع</div>`);
      bind({ skip: () => { u.base[s.m] = false; save(); st.i++; next() } });
      renderQ(s.q, $app.querySelector('#qh'), ok => { u.base[s.m] = ok; save(); st.i++; setTimeout(next, ok?350:650) });
    } else if(s.t==='goal'){
      const q = A.goalQuiz;
      view(head('الخطوة ٤ من ٥ · هدفك')+`<div class="q">${esc(q.q)}</div><div class="opts">${q.a.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>`);
      choose(q, k => u.goal = q.a[+k][1]);
    } else if(s.t==='conf'){
      const q = A.confQuiz;
      view(head('الخطوة ٤ من ٥ · ثقتك')+`<div class="q">${esc(q.q)}</div><div class="scale">${q.a.map((o,k)=>`<button class="opt" data-k="${k+1}"><b>${ar(k+1)}</b><span>${esc(o)}</span></button>`).join('')}</div><div class="foot">نسألك نفس السؤال في النهاية لنرى الفرق</div>`);
      choose(q, k => u.conf0 = +k);
    } else {
      const q = A.timeQuiz;
      view(head('الخطوة ٥ من ٥ · وقتك')+`<div class="q">${esc(q.q)}</div><div class="opts">${q.a.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>`);
      choose(q, k => u.ltime = q.a[+k][1]);
    }
  }
}

function revealPath(){
  const u = me(), p = person(u), s = A.styles[u.style], P = pathOf(u);
  const known = CORE.filter(m=>u.base[m]), mins = P.reduce((a,m)=>a+(u.base[m]?2:A.modules[m].mins),0), J = journey(u);
  view(`
    <p class="eyebrow">قراءتك الأولى</p>
    <h1>${esc(s.name)}</h1><p class="mute">${esc(s.line)}</p>
    <div class="card hero"><p class="small" style="margin:0 0 6px;color:var(--brass2)">مرحبا ${esc(u.name)}</p><p style="margin:0">${esc(p.hello)}</p></div>
    <div class="card"><div class="row">${ic('check')}<div class="grow"><b>تعرف ${ar(known.length)} من ${ar(CORE.length)} أساسيات مسبقا</b><p class="mute small" style="margin:0">${known.length?'اختصرناها لك إلى مراجعة سريعة: '+known.map(m=>esc(A.modules[m].title)).join('  ·  '):'سنبنيها معك من البداية خطوة بخطوة'}</p></div></div></div>
    <div class="card"><div class="row" style="align-items:flex-start">${ic('clock')}<div class="grow"><b>رحلتك: ${ar(mins)} دقيقة تعلم موزعة على ٢٤ ساعة</b>
      <div class="tl">${J.map(j=>`<div class="tlr"><i></i><b>${esc(j.name)}</b><span>${j.k===3?'التحدي واختبار الجاهزية':ar(j.mods.length)+' وحدات'} · قبل ${hhmm(j.due)}</span></div>`).join('')}</div></div></div></div>
    <div class="card"><div class="row">${ic('spark')}<div class="grow"><b>مفتاحك في التعلم</b><p class="mute small" style="margin:0">${esc(s.tip)}</p></div></div></div>
    <div class="spacer"></div><div class="gap"></div>
    <button class="btn primary" data-go="home">ابدأ الساعة الأولى</button>`);
  bind({ home });
}

function switchPerson(){
  const keys = Object.keys(DB.p).filter(k=>DB.p[k].ready);
  view(`<div class="top"><button class="iconbtn" data-go="back">${ic('back')}</button></div>
    <h2>من يتعلم الآن؟</h2>
    <div class="opts">${keys.map(k=>{ const u = DB.p[k], lv = levelOf(u.xp); return `<button class="opt row" data-k="${esc(k)}">${gem(lv.L.id)}<span class="grow"><b>${esc(u.name)}</b><br><span class="mute small">${esc(person(u).role)} · ${esc(lv.L.name)} · ${ar(u.xp)} نقطة</span></span></button>` }).join('')}</div>
    <div class="gap"></div><button class="btn ghost" data-go="add">إضافة شخص آخر</button>`);
  bind({ back: () => me() && me().ready ? home() : splash(), add: pickPerson });
  $app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { DB.cur = b.dataset.k; save(); home() });
}

/* ================= HOME (customizable) ================= */
function unlocked(u, idx){ const p = pathOf(u); return idx === 0 || !!u.done[p[idx-1]] }
function home(){
  const u = me(); if(!u || !u.ready) return splash(); norm(u); theme();
  if(!u.daily || u.daily.date !== today()){ u.daily = {date:today(), xp:0}; save() }
  const p = person(u), lv = levelOf(u.xp), P = pathOf(u);
  const nextIdx = P.findIndex(m => !u.done[m]), allDone = nextIdx === -1;
  const doneCount = P.filter(m=>u.done[m]).length;
  const bossOpen = CORE.every(m => u.done[m] || !P.includes(m));
  const hr = new Date().getHours(), hi = hr<12?'صباح الخير':'مساء الخير';
  const W = {};

  W.next = () => {
    if(u.exam) return `<div class="card hero"><p class="eyebrow">رحلتك اكتملت</p><h2 style="margin:.1em 0 .3em">جاهزيتك ${ar(u.exam.ready)}٪</h2><p class="mute small">${esc(u.exam.label)}</p><button class="btn primary" data-go="report">${ic('doc')} تقريري</button></div>`;
    if(allDone) return `<div class="card hero"><p class="eyebrow">المرحلة الأخيرة</p><h2 style="margin:.1em 0 .3em">${u.boss&&u.boss.won?'اختبار الجاهزية':'التحدي الكبير ثم الاختبار'}</h2><p class="mute small">${u.boss&&u.boss.won?'١٢ سؤالا من كل مسارك  ثم تقرير جاهزيتك':'واجه موقفا حقيقيا من مجال عملك'}</p><button class="btn primary" data-go="${u.boss&&u.boss.won?'exam':'boss'}">${u.boss&&u.boss.won?'ابدأ الاختبار':'ابدأ التحدي'}</button>${u.boss&&u.boss.won?'':'<div class="gap"></div><button class="link" data-go="exam">تخطي التحدي إلى الاختبار</button>'}</div>`;
    const M = A.modules[P[nextIdx]], fast = u.base[P[nextIdx]];
    return `<div class="card hero"><p class="eyebrow">${esc(hi)} ${esc(u.name.split(' ')[0])} · مهمتك التالية · ${fast?'مراجعة سريعة':ar(M.mins)+' دقائق'}</p>
      <h2 style="margin:.1em 0 .1em">${esc(M.title)}</h2><p class="mute small">${esc(M.sub)}</p>
      <button class="btn primary" data-go="next">${ic('play')} ابدأ الآن</button></div>` };

  W.journey = () => { const J = journey(u), hrs = Math.max(0,(Date.now()-u.start)/36e5), left = Math.max(0, 24-hrs);
    return `<div class="card"><div class="row between"><b>رحلة ٢٤ ساعة</b><span class="chip">${ic('clock')} ${u.exam?'اكتملت':left>0?'بقي '+ar(Math.ceil(left))+' ساعة':'تجاوزت اليوم الأول'}</span></div>
      <div class="tl">${J.map(j=>`<div class="tlr ${j.done?'done':j.late?'late':''}"><i>${j.done?'✓':''}</i><b>${esc(j.name)}</b><span>${j.done?'أنجزت':j.late?'تأخرت قليلا  أكملها الآن':'قبل '+hhmm(j.due)} · ${esc(j.line)}</span></div>`).join('')}</div></div>` };

  W.goal = () => { const dg = Math.min(1, u.daily.xp / u.dash.goal);
    return `<div class="card row">${ring(dg,58)}<div class="grow"><b>هدف اليوم</b><div class="small mute">${ar(Math.min(u.daily.xp,u.dash.goal))} من ${ar(u.dash.goal)} نقطة${dg>=1?'  ·  أنجزته':''}</div></div><span class="chip">${ic('flame')} ${ar(u.streak.n||0)} ${u.streak.n===1?'يوم':'أيام'}</span></div>` };

  W.tiles = () => `<div class="tiles">
      <button class="tile" data-go="blitz" ${doneCount?'':'disabled'}>${ic('bolt')}تحدي الدقيقة<em>${u.blitz?'أفضل '+ar(u.blitz):doneCount?'٦٠ ثانية':'بعد أول وحدة'}</em></button>
      <button class="tile" data-go="review" ${u.review.length?'':'disabled'}>${ic('redo')}المراجعة<em>${u.review.length?ar(u.review.length)+' سؤال':'فارغة'}</em></button>
      <button class="tile" data-go="boss" ${bossOpen?'':'disabled'}>${ic('crown')}التحدي الكبير<em>${u.boss&&u.boss.won?'تغلبت عليه':bossOpen?'مفتوح':'بعد الأساس'}</em></button></div>`;

  W.path = () => `<div class="sec"><h3>مسارك</h3><span class="small mute">${ar(doneCount)} من ${ar(P.length)}</span></div>
    <div class="path">${P.map((m,i)=>{ const M = A.modules[m], d = u.done[m], open = unlocked(u,i), now = i===nextIdx;
      return `<button class="node ${d?'done':now?'now':open?'':'lock'}" data-m="${m}" ${open?'':'disabled'}>
        <span class="dot">${d?ic('check'):open?ic(M.icon):ic('lock')}</span>
        <span class="meta"><b>${esc(M.title)}${u.base[m]&&!d?' <em class="tag">تعرفها</em>':''}${u.extra.includes(m)?' <em class="tag">أضفتها</em>':''}</b><span>${d?'أنجزت · '+ar(pct(d.ok||0,d.tot||1))+'٪'+(u.field[m]?' · مهمة الميدان ✓':''):esc(M.sub)}</span></span></button>` }).join('')}
      <button class="node ${u.boss&&u.boss.won?'done':bossOpen?'':'lock'}" data-go="boss" ${bossOpen?'':'disabled'}><span class="dot">${ic('crown')}</span><span class="meta"><b>${esc(A.bosses[p.boss].title)}</b><span>التحدي الكبير لمسارك</span></span></button>
      <button class="node ${u.exam?'done':allDone?'now':'lock'}" data-go="exam" ${allDone?'':'disabled'}><span class="dot">${ic('seal')}</span><span class="meta"><b>اختبار الجاهزية</b><span>${u.exam?'جاهزيتك '+ar(u.exam.ready)+'٪':'١٢ سؤالا ثم تقريرك'}</span></span></button>
    </div>`;

  W.week = () => `<div class="sec"><h3>خطة أسبوعك الأول</h3><span class="small mute">${ar(Object.values(u.week).filter(Boolean).length)} من ${ar(p.week.length)}</span></div>
    <div class="opts">${p.week.map((w,i)=>`<button class="opt row wk ${u.week[i]?'ok':''}" data-w="${i}"><span class="box">${u.week[i]?'✓':ar(i+1)}</span><span class="grow">${esc(w)}</span></button>`).join('')}</div>`;

  W.pocket = () => `<button class="card row" data-go="pocket" style="width:100%;text-align:right;margin-top:12px">${ic('card')}<span class="grow"><b>بطاقة الجيب</b><br><span class="small mute">كل قواعد كُن في شاشة واحدة  اقرأها قبل أي مكالمة</span></span>${ic('out')}</button>`;

  W.tools = () => p.links&&p.links.length ? `<div class="sec"><h3>أدواتك في الميدان</h3></div><div class="opts">${p.links.map(l=>`<a class="opt row" style="text-decoration:none" href="${esc(l[1])}" target="_blank" rel="noopener"><span class="grow">${esc(l[0])}</span>${ic('out')}</a>`).join('')}</div>` : '';

  W.badges = () => `<div class="sec"><h3>شاراتك</h3><span class="small mute">${ar(u.badges.length)} من ${ar(A.badges.length)}</span></div>
    <div class="badges">${A.badges.map(b=>`<div class="badge ${u.badges.includes(b.id)?'on':''}" title="${esc(b.name+' · '+b.line)}">${ic(badgeIcon[b.id]||'star')}</div>`).join('')}</div>`;

  view(`
    <div class="top">
      ${gem(lv.L.id)}
      <div class="grow"><div class="row between"><b>${esc(u.name)}</b><span class="small mute">${esc(lv.L.name)}</span></div>
        <div class="xpbar"><i style="width:${Math.round(lv.pct*100)}%"></i></div>
        <div class="small mute" style="margin-top:4px">${ar(u.xp)} نقطة${lv.N?'  ·  '+ar(lv.N.xp-u.xp)+' إلى '+esc(lv.N.name):''}</div></div>
      <button class="iconbtn" data-go="custom" aria-label="خصص لوحتك">${ic('sliders')}</button>
    </div>
    ${u.dash.order.filter(w=>!u.dash.hidden.includes(w)&&W[w]).map(w=>'<div class="wgt">'+W[w]()+'</div>').join('')}
    <div class="gap2"></div>
    <div class="tiles two"><button class="tile" data-go="report">${ic('doc')}${u.exam?'تقرير جاهزيتي':'تقدمي الآن'}</button><button class="tile" data-go="profile">${ic('cloud')}ملفي في الدليل</button></div>
    <div class="gap"></div>
    <div class="row between"><button class="link" data-go="switch">${ic('user')} تبديل الشخص</button><button class="link" data-go="custom">${ic('sliders')} خصص لوحتك</button></div>
    <div class="foot">${esc(A.styles[u.style].name)} · ${esc(p.role)}${u.prof?' · محفوظ في ملفك':' · التقدم على هذا الجهاز'}</div>`);

  bind({ next: () => lesson(P[nextIdx]), blitz, review, boss: () => boss(p.boss), exam, report: () => report(), profile, pocket, custom, switch: switchPerson });
  $app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => lesson(b.dataset.m));
  $app.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const i = b.dataset.w; u.week[i] = !u.week[i]; if(u.week[i]){ addXP(15); fly('+١٥') } save(); home() });
}

/* ---------- customize dashboard ---------- */
function custom(){
  const u = me(), P = pathOf(u);
  const others = Object.keys(A.modules).filter(m => !person(u).path.includes(m));
  view(`<div class="top"><button class="iconbtn" data-go="back">${ic('back')}</button><span class="grow"></span></div>
    <p class="eyebrow">لوحتك كما تحب</p><h2>خصص لوحتك</h2>
    <div class="sec"><h3>الأقسام وترتيبها</h3></div>
    <div class="opts">${u.dash.order.map((w,i)=>`<div class="opt row cz"><button class="tog ${u.dash.hidden.includes(w)?'':'on'}" data-t="${w}" aria-label="إظهار أو إخفاء"><i></i></button><span class="grow">${esc(WIDGETS[w])}</span>
      <button class="iconbtn sm" data-u="${i}" ${i?'':'disabled'} aria-label="أعلى">${ic('up')}</button><button class="iconbtn sm" data-d="${i}" ${i<u.dash.order.length-1?'':'disabled'} aria-label="أسفل">${ic('dn')}</button></div>`).join('')}</div>
    <div class="sec"><h3>هدف النقاط اليومي</h3></div>
    <div class="seg">${[30,60,100].map(g=>`<button class="${u.dash.goal===g?'on':''}" data-g="${g}">${ar(g)}<span>${g===30?'خفيف':g===60?'متوازن':'مكثف'}</span></button>`).join('')}</div>
    <div class="sec"><h3>اللون</h3></div>
    <div class="seg">${Object.entries(THEMES).map(([k,n])=>`<button class="${u.dash.theme===k?'on':''}" data-th="${k}"><i class="sw sw-${k}"></i>${esc(n)}</button>`).join('')}</div>
    <div class="sec"><h3>أضف وحدات من مسارات زملائك</h3></div>
    <div class="opts">${others.map(m=>`<button class="opt row" data-x="${m}">${ic(A.modules[m].icon)}<span class="grow"><b>${esc(A.modules[m].title)}</b><br><span class="small mute">${esc(A.modules[m].sub)}</span></span>${ic(u.extra.includes(m)?'check':'plus')}</button>`).join('')}</div>
    <div class="sec"><h3>أخرى</h3></div>
    <div class="opts"><button class="opt row" data-go="snd">${ic(u.sound===false?'mute':'sound')}<span class="grow">الأصوات والاهتزاز</span><span class="small mute">${u.sound===false?'متوقفة':'تعمل'}</span></button>
      <button class="opt row" data-go="reset"><span class="grow">إعادة اللوحة كما كانت</span></button></div>
    <div class="gap2"></div><button class="btn primary" data-go="back">تم</button>`);
  const re = () => { save(); theme(); const y = window.scrollY; custom(); window.scrollTo(0,y) };
  bind({ back: home, snd: () => { u.sound = u.sound===false; re() }, reset: () => { u.dash.order = DEF_ORDER.slice(); u.dash.hidden = []; re() } });
  $app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const w = b.dataset.t, h = u.dash.hidden; h.includes(w) ? h.splice(h.indexOf(w),1) : h.push(w); re() });
  $app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const i = +b.dataset.u, o = u.dash.order; [o[i-1],o[i]] = [o[i],o[i-1]]; re() });
  $app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const i = +b.dataset.d, o = u.dash.order; [o[i+1],o[i]] = [o[i],o[i+1]]; re() });
  $app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { u.dash.goal = +b.dataset.g; re() });
  $app.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { u.dash.theme = b.dataset.th; re() });
  $app.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const m = b.dataset.x, x = u.extra; x.includes(m) ? x.splice(x.indexOf(m),1) : x.push(m); re() });
}

/* ---------- pocket card ---------- */
function pocket(){
  const u = me(), P = pathOf(u);
  view(`<div class="top noprint"><button class="iconbtn" data-go="back">${ic('back')}</button><span class="grow"></span><button class="iconbtn" data-go="pdf" aria-label="تحميل">${ic('down')}</button></div>
    <div class="report"><p class="eyebrow">بطاقة الجيب · ${esc(u.name)}</p><h2>قواعد كُن في شاشة واحدة</h2>
    <div class="opts">${P.map(m=>`<div class="opt pk ${u.done[m]?'':'dim2'}"><b>${esc(A.modules[m].title)}</b><span>${esc(A.modules[m].key)}</span></div>`).join('')}</div>
    <p class="small mute" style="margin-top:14px">اقرأها قبل أي مكالمة أو اجتماع</p></div>
    <div class="gap"></div><button class="btn primary noprint" data-go="pdf">${ic('down')} حفظ PDF</button>`);
  bind({ back: home, pdf: () => window.print() });
}

/* ================= LESSON ================= */
function lesson(mid){
  const u = me(), M = A.modules[mid], s = A.styles[u.style], fast = u.base[mid] && !u.done[mid];
  const cards = fast ? [{kind:'card', c:{ t:'مراجعة سريعة', b:M.key.replace(/ {2}/g,'\n')+'\n\n'+M.cards.map(c=>'· '+c.t).join('\n') }, fast:true}] : M.cards.map(c=>({kind:'card',c}));
  const qs = shuffle(M.qs.map((q,i)=>({kind:'q',q,ref:mid+':'+i}))).slice(0, fast ? 3 : 99);
  const steps = s.mode==='quiz-first' ? qs.concat(cards) : cards.concat(qs);
  step({ mid, steps, i:0, ok:0, total:qs.length, combo:0, best:0, xp:0, missed:0, timed:s.timed, fast });
}
function chrome(run){ return `<div class="lessonbar"><button class="iconbtn" data-go="x" aria-label="إغلاق">${ic('close')}</button><div class="prog"><i style="width:${(run.i/run.steps.length)*100}%"></i></div><span class="combo">${run.combo>=2?'×'+ar(run.combo):''}</span></div>` }
function step(run){
  if(run.i >= run.steps.length) return finish(run);
  const s = run.steps[run.i], M = A.modules[run.mid];
  if(s.kind === 'card'){
    const cs = run.steps.filter(x=>x.kind==='card'), n = cs.indexOf(s)+1;
    view(chrome(run)+`<div class="lcard"><p class="num">${esc(M.title)} · ${ar(n)}/${ar(cs.length)}${s.fast?' · تعرفها مسبقا':''}</p><h2>${esc(s.c.t)}</h2><div class="body">${esc(s.c.b)}</div></div>
      <div class="sheet"><div class="row"><button class="iconbtn" data-go="say" aria-label="استمع">${ic('sound')}</button><button class="btn primary grow" data-go="nx">التالي</button></div></div>`);
    bind({ x: home, say: () => speak(s.c.t+'. '+s.c.b), nx: () => { run.i++; step(run) } });
    swipe(() => { run.i++; step(run) }); return;
  }
  question(run, s);
}

function renderQ(q, host, onAnswer, opts){
  const quiet = opts && opts.quiet;
  let html = '<div class="q">'+esc(q.q)+'</div>';
  if(q.type==='mc') html += '<div class="opts">'+shuffle(q.o.map((t,k)=>[t,k])).map(([t,k])=>`<button class="opt" data-k="${k}">${esc(t)}</button>`).join('')+'</div>';
  if(q.type==='tf') html += '<div class="tf"><button class="opt" data-k="1">صح</button><button class="opt" data-k="0">خطأ</button></div>';
  if(q.type==='order') html += '<div class="slots" id="slots"></div><div class="pool" id="pool">'+shuffle(q.items.map((t,k)=>[t,k])).map(([t,k])=>`<button class="opt" data-k="${k}">${esc(t)}</button>`).join('')+'</div>';
  if(q.type==='spot') html += '<div class="msg">'+q.parts.map((t,k)=>`<button data-k="${k}">${esc(t)}</button>`).join('')+'</div><div class="gap"></div><button class="btn primary" id="spotgo" disabled>تحقق</button>';
  host.insertAdjacentHTML('beforeend', html);
  let done = false; const end = ok => { if(done) return; done = true; onAnswer(ok) };
  if(q.type==='mc') host.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const ok = +b.dataset.k === q.a; host.querySelectorAll('.opt').forEach(x=>{ x.disabled = true; if(quiet){ if(x===b) x.classList.add('sel') } else if(+x.dataset.k===q.a) x.classList.add('ok'); else if(x!==b) x.classList.add('dim') });
    if(!ok && !quiet) b.classList.add('no'); end(ok) });
  if(q.type==='tf') host.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const ok = (b.dataset.k==='1') === q.a; host.querySelectorAll('.opt').forEach(x=>{ x.disabled=true; if(quiet){ if(x===b) x.classList.add('sel') } else if((x.dataset.k==='1')===q.a) x.classList.add('ok') }); if(!ok && !quiet) b.classList.add('no'); end(ok) });
  if(q.type==='order'){ const picked = [], slots = host.querySelector('#slots');
    host.querySelectorAll('#pool .opt').forEach(b => b.onclick = () => {
      if(done) return; picked.push(+b.dataset.k); b.remove();
      const pos = picked.length-1, right = picked[pos] === pos;
      slots.insertAdjacentHTML('beforeend', `<div class="slot ${right||quiet?'':'no'}"><i>${ar(pos+1)}</i>${esc(q.items[picked[pos]])}</div>`);
      if(quiet){ if(picked.length === q.items.length) end(picked.every((k,i)=>k===i)); return }
      if(!right){ slots.insertAdjacentHTML('beforeend', '<div class="small mute">الترتيب الصحيح: '+q.items.map(esc).join('  ←  ')+'</div>'); host.querySelectorAll('#pool .opt').forEach(x=>x.disabled=true); end(false) }
      else if(picked.length === q.items.length) end(true) }) }
  if(q.type==='spot'){ const sel = new Set(), go = host.querySelector('#spotgo');
    host.querySelectorAll('.msg button').forEach(b => b.onclick = () => { if(done) return; const k = +b.dataset.k; sel.has(k)?sel.delete(k):sel.add(k); b.classList.toggle('sel'); go.disabled = !sel.size });
    go.onclick = () => { const ok = sel.size===q.bad.length && q.bad.every(k=>sel.has(k));
      host.querySelectorAll('.msg button').forEach(b=>{ b.disabled=true; if(quiet) return; const k=+b.dataset.k; if(q.bad.includes(k)&&!sel.has(k)) b.classList.add('miss'); if(!q.bad.includes(k)&&sel.has(k)){ b.classList.remove('sel'); b.classList.add('ok') } });
      go.remove(); end(ok) } }
}
const pick = a => a[Math.random()*a.length|0];

function question(run, s){
  const q = s.q;
  view(chrome(run)+(run.timed?'<div class="timer"><i style="animation-duration:20s"></i></div>':'')+'<div id="qh"></div><div class="spacer"></div><div id="sh"></div>');
  bind({ x: home });
  const t0 = Date.now();
  renderQ(q, $app.querySelector('#qh'), ok => {
    const fast = run.timed && (Date.now()-t0) < 20000, u = me(); let gain = 0;
    if(ok){ run.ok++; run.combo++; run.best = Math.max(run.best, run.combo); gain = 10 + Math.min(10, (run.combo-1)*2) + (fast?5:0);
      if(run.combo >= 5) award('combo5'); u.review = u.review.filter(r=>r!==s.ref); tone('ok'); fly('+'+ar(gain)) }
    else { run.combo = 0; run.missed++; if(!u.review.includes(s.ref)) u.review.push(s.ref); tone('no') }
    run.xp += gain; save();
    const sh = $app.querySelector('#sh'); const t = $app.querySelector('.timer i'); if(t) t.style.animationPlayState='paused';
    sh.innerHTML = `<div class="sheet"><div class="fb ${ok?'ok':'no'}"><b>${ok?pick(['ممتاز','بالضبط','إجابة كُن','أحسنت']):'ليست هذه'}</b>${esc(q.why)}${ok?'':'<div class="small mute" style="margin-top:6px">أضفناه إلى المراجعة لتعود إليه لاحقا</div>'}</div><button class="btn primary" data-go="nx">متابعة</button></div>`;
    sh.querySelector('[data-go=nx]').onclick = () => { run.i++; step(run) };
    sh.scrollIntoView({behavior:'smooth', block:'end'});
  });
}

function finish(run){
  const u = me(), M = A.modules[run.mid], first = !u.done[run.mid], perfect = run.ok === run.total;
  let bonus = first ? 30 : 10; if(perfect) bonus += 20;
  const prev = u.done[run.mid] || {};
  u.done[run.mid] = { ok: run.ok, tot: run.total, best: Math.max(prev.best||0, run.ok), perfect: prev.perfect || perfect, at: today(), fast: run.fast };
  award('first'); if(perfect) award('perfect');
  if(pathOf(u).every(m=>u.done[m])) award('path');
  const up = addXP(run.xp + bonus); tone('up');
  view(`
    <div class="spacer"></div>
    <p class="eyebrow" style="text-align:center">${esc(M.title)}</p>
    <h1 style="text-align:center">${perfect?'وحدة كاملة بلا خطأ':run.ok/run.total>=.7?'أداء قوي':'خطوة إلى الأمام'}</h1>
    <div class="tiles" style="margin:14px 0">
      <div class="tile"><b style="font-size:22px">${ar(run.xp+bonus)}</b><em>نقطة</em></div>
      <div class="tile"><b style="font-size:22px">${ar(pct(run.ok,run.total))}٪</b><em>دقة</em></div>
      <div class="tile"><b style="font-size:22px">${ar(run.best)}</b><em>أطول سلسلة</em></div></div>
    <div class="card"><p class="eyebrow" style="margin:0 0 4px">الخلاصة التي تبقى معك</p><b>${esc(M.key)}</b></div>
    <div class="card hero"><div class="row">${ic('flag')}<b>مهمة الميدان · ٥٠ نقطة</b></div><p style="margin:.6em 0 .8em">${esc(M.field)}</p>
      ${u.field[run.mid] ? '<p class="small" style="color:var(--ok);margin:0">أنجزتها ✓</p>' : `<textarea id="fn" placeholder="اكتب باختصار ماذا فعلت أو ماذا وجدت"></textarea><div class="gap"></div><button class="btn em" data-go="fd">أنجزتها</button><p class="small mute" style="margin:.6em 0 0">أو أكمل الرحلة وارجع إليها من مسارك</p>`}</div>
    <div class="spacer"></div><div class="gap"></div>
    <button class="btn primary" data-go="home">متابعة الرحلة</button>`);
  bind({ home, fd: () => { const n = ($app.querySelector('#fn').value||'').trim(); if(n.length < 4) return toast('اكتب سطرا عما فعلت');
    u.field[run.mid] = { note:n, at:today() }; award('field'); const up2 = addXP(50); fly('+٥٠'); save(); toast('سجلنا مهمتك الميدانية'); up2 ? levelUp(up2, home) : home() } });
  if(up) levelUp(up);
}

function levelUp(L, then){
  tone('up'); const el = document.createElement('div'); el.className='overlay';
  el.innerHTML = `<div class="box">${gem(L.id,120)}<p class="eyebrow">مستوى جديد</p><h1>${esc(L.name)}</h1><p class="mute">${esc(L.line)}</p><div class="gap"></div><button class="btn primary">رائع</button></div>`;
  document.body.appendChild(el); el.querySelector('button').onclick = () => { el.remove(); then && then() };
}

/* ---------- review ---------- */
function findQ(ref){ const [m,i] = ref.split(':'); const q = A.modules[m] && A.modules[m].qs[+i]; return q ? {kind:'q', q, ref} : null }
function review(){
  const u = me(); const items = u.review.map(findQ).filter(Boolean); if(!items.length) return home();
  const run = { steps: shuffle(items).slice(0,8), i:0, ok:0, xp:0 }; run.total = run.steps.length; reviewStep(run);
}
function reviewStep(run){
  if(run.i >= run.steps.length){ const up = addXP(run.xp); if(!me().review.length) award('review');
    view(`<div class="spacer"></div><h1 style="text-align:center">انتهت المراجعة</h1><p class="mute" style="text-align:center">صححت ${ar(run.ok)} من ${ar(run.total)}  ·  ${ar(run.xp)} نقطة<br>${me().review.length?'بقي '+ar(me().review.length)+' في القائمة':'القائمة فارغة الآن'}</p><div class="spacer"></div><button class="btn primary" data-go="home">عودة</button>`);
    bind({home}); if(up) levelUp(up); return }
  const s = run.steps[run.i];
  view(`<div class="lessonbar"><button class="iconbtn" data-go="x">${ic('close')}</button><div class="prog"><i style="width:${run.i/run.steps.length*100}%"></i></div><span class="combo">مراجعة</span></div><div id="qh"></div><div class="spacer"></div><div id="sh"></div>`);
  bind({ x: home });
  renderQ(s.q, $app.querySelector('#qh'), ok => { const u = me();
    if(ok){ run.ok++; run.xp += 8; u.review = u.review.filter(r=>r!==s.ref); tone('ok'); fly('+٨') } else tone('no'); save();
    const sh = $app.querySelector('#sh'); sh.innerHTML = `<div class="sheet"><div class="fb ${ok?'ok':'no'}"><b>${ok?'ثبتت الآن':'تبقى في المراجعة'}</b>${esc(s.q.why)}</div><button class="btn primary" data-go="nx">متابعة</button></div>`;
    sh.querySelector('button').onclick = () => { run.i++; reviewStep(run) } });
}

/* ---------- 60-second blitz ---------- */
function blitz(){
  const u = me(); const mods = Object.keys(u.done).filter(m=>A.modules[m]);
  const pool = shuffle([].concat(...mods.map(m=>A.modules[m].qs.filter(q=>q.type==='tf'||q.type==='mc')))); if(!pool.length) return home();
  let i = 0, score = 0, end = 0, timer;
  view(`<p class="eyebrow" style="text-align:center">تحدي الدقيقة</p><h1 style="text-align:center">٦٠ ثانية<br>أجب عن أكبر عدد ممكن</h1><p class="mute" style="text-align:center">كل إجابة صحيحة ٥ نقاط  ·  أفضل نتيجة لك ${ar(u.blitz||0)}</p><div class="spacer"></div><button class="btn primary" data-go="go">${ic('bolt')} انطلق</button><div class="gap"></div><button class="btn ghost" data-go="home">لاحقا</button>`);
  bind({ home, go: () => { end = Date.now()+60000; timer = setInterval(tick, 250); next() } });
  function tick(){ const left = Math.max(0, end-Date.now()); const el = $app.querySelector('#bt'); if(el) el.textContent = ar(Math.ceil(left/1000)); if(!left){ clearInterval(timer); over() } }
  function next(){ if(Date.now() >= end) return; const q = pool[i++ % pool.length];
    view(`<div class="lessonbar"><button class="iconbtn" data-go="x">${ic('close')}</button><div class="grow"></div><span class="chip">${ic('bolt')} ${ar(score)}</span><span class="chip" style="min-width:58px;justify-content:center"><b id="bt">${ar(Math.ceil((end-Date.now())/1000))}</b></span></div><div id="qh"></div>`);
    bind({ x: () => { clearInterval(timer); home() } });
    renderQ(q, $app.querySelector('#qh'), ok => { if(ok){ score++; tone('ok') } else tone('no'); setTimeout(next, ok?260:700) }) }
  function over(){ const xp = score*5, best = score > (u.blitz||0); if(best) u.blitz = score; if(score>=10) award('blitz'); const up = addXP(xp); save();
    view(`<div class="spacer"></div><p class="eyebrow" style="text-align:center">انتهى الوقت</p><h1 style="text-align:center">${ar(score)} إجابة صحيحة</h1><p class="mute" style="text-align:center">${ar(xp)} نقطة${best?'  ·  رقمك القياسي الجديد':''}</p><div class="spacer"></div><button class="btn primary" data-go="again">مرة أخرى</button><div class="gap"></div><button class="btn ghost" data-go="home">عودة</button>`);
    bind({ home, again: blitz }); if(up) levelUp(up) }
}

/* ---------- boss ---------- */
function boss(id){
  const B = A.bosses[id], u = me(); let r = 0, score = 0; const log = [];
  view(`<div class="top"><button class="iconbtn" data-go="x">${ic('close')}</button></div>
    <p class="eyebrow">التحدي الكبير</p><h1>${esc(B.title)}</h1>
    <div class="card"><b>${esc(B.who)}</b><p class="mute" style="margin:4px 0 0">${esc(B.intro)}</p></div>
    <p class="mute small" style="margin-top:14px">ثلاث جولات  اختر في كل جولة الرد الذي يمثل كُن  تحتاج ٥ نجوم من ٦ لتتغلب عليه</p>
    <div class="spacer"></div><button class="btn primary" data-go="go">ابدأ المحادثة</button>`);
  bind({ x: home, go: round });
  function round(){
    if(r >= B.rounds.length) return result();
    const R = B.rounds[r]; log.push(`<div class="bub them">${esc(R.say)}</div>`);
    view(`<div class="lessonbar"><button class="iconbtn" data-go="x">${ic('close')}</button><div class="prog"><i style="width:${r/B.rounds.length*100}%"></i></div><span class="combo">${'★'.repeat(score)}</span></div>
      <div class="chat">${log.join('')}</div><p class="small mute">ماذا ترد؟</p><div class="opts" id="o">${shuffle(R.o.map((o,k)=>[o,k])).map(([o,k])=>`<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>`);
    bind({ x: home });
    $app.querySelectorAll('#o .opt').forEach(b => b.onclick = () => { const o = R.o[+b.dataset.k]; score += o[1]; tone(o[1]===0?'no':'ok');
      log.push(`<div class="bub me">${esc(o[0])}</div>`, `<div class="bub note">${'★'.repeat(o[1])}${'☆'.repeat(2-o[1])}  ${esc(o[2])}</div>`); r++; round() });
    const c = $app.querySelector('.chat'); c.lastElementChild && c.lastElementChild.scrollIntoView({block:'center'});
  }
  function result(){
    const won = score >= 5, firstWin = won && !(u.boss && u.boss.won);
    u.boss = { won: (u.boss&&u.boss.won) || won, best: Math.max((u.boss&&u.boss.best)||0, score) };
    if(firstWin) award('boss');
    const up = addXP(firstWin ? 100 : score*5); save();
    const toExam = won && pathOf(u).every(m=>u.done[m]) && !u.exam;
    view(`<div class="chat">${log.join('')}</div>
      <div class="card hero" style="text-align:center"><p class="eyebrow">${won?'تغلبت على التحدي':'محاولة جيدة'}</p><h2>${ar(score)} من ٦ نجوم</h2>
      <p class="mute small">${won?(firstWin?'١٠٠ نقطة وشارة التحدي الكبير':'أعدت إثبات مستواك'):'راجع ملاحظات كل جولة ثم حاول مرة أخرى'}</p></div>
      <div class="gap"></div><button class="btn primary" data-go="${won?(toExam?'exam':'home'):'again'}">${won?(toExam?'إلى اختبار الجاهزية':'عودة إلى رحلتي'):'حاول مرة أخرى'}</button>
      ${won?'':'<div class="gap"></div><button class="btn ghost" data-go="home">لاحقا</button>'}`);
    bind({ home, exam, again: () => boss(id) }); if(up) levelUp(up);
  }
}

/* ================= READINESS EXAM → REPORT ================= */
function exam(){
  const u = me(), P = pathOf(u);
  if(!P.every(m=>u.done[m])) return toast('أكمل وحدات مسارك أولا');
  // 12 questions spread across the whole path, role units first
  const per = {}; P.forEach(m => per[m] = shuffle(A.modules[m].qs.map((q,i)=>({q, ref:m+':'+i, m}))));
  const qs = []; let rnd = 0;
  while(qs.length < 12 && rnd < 5){ P.slice().reverse().forEach(m => { if(qs.length < 12 && per[m][rnd]) qs.push(per[m][rnd]) }); rnd++ }
  const res = shuffle(qs).map(x=>({...x, ok:null}));
  let i = 0;
  view(`<p class="eyebrow">اختبار الجاهزية</p><h1>${ar(res.length)} سؤالا من كل رحلتك</h1>
    <p class="mute">بلا تلميحات أثناء الاختبار  ترى إجاباتك وتصحيحها في التقرير<br>خذ نفسا  أنت تعرف أكثر مما تظن</p>
    <div class="spacer"></div><button class="btn primary" data-go="go">ابدأ</button><div class="gap"></div><button class="btn ghost" data-go="home">لاحقا</button>`);
  bind({ home, go: q });
  function q(){
    if(i >= res.length) return conf();
    const x = res[i];
    view(`<div class="lessonbar"><button class="iconbtn" data-go="x">${ic('close')}</button><div class="prog"><i style="width:${i/res.length*100}%"></i></div><span class="combo">${ar(i+1)}/${ar(res.length)}</span></div><p class="eyebrow">${esc(A.modules[x.m].title)}</p><div id="qh"></div><div class="spacer"></div><div id="sh"></div>`);
    bind({ x: home });
    renderQ(x.q, $app.querySelector('#qh'), ok => { x.ok = ok; const sh = $app.querySelector('#sh');
      sh.innerHTML = `<div class="sheet"><button class="btn primary">${i+1<res.length?'التالي':'إنهاء'}</button></div>`; sh.querySelector('button').onclick = () => { i++; q() } }, { quiet:true });
  }
  function conf(){
    const c = A.confQuiz;
    view(`<p class="eyebrow">سؤال أخير</p><div class="q">${esc(c.q)}</div><div class="scale">${c.a.map((o,k)=>`<button class="opt" data-k="${k+1}"><b>${ar(k+1)}</b><span>${esc(o)}</span></button>`).join('')}</div>`);
    $app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { u.conf1 = +b.dataset.k; compute() });
  }
  function compute(){
    const by = {}; res.forEach(x => { by[x.m] = by[x.m] || [0,0]; by[x.m][1]++; if(x.ok) by[x.m][0]++ });
    const ok = res.filter(x=>x.ok).length, P2 = pathOf(u);
    const ex = ok/res.length, bs = u.boss ? u.boss.best/6 : 0, fd = Object.keys(u.field).filter(m=>P2.includes(m)).length / P2.length;
    const ready = Math.round((ex*.55 + bs*.15 + fd*.15 + .15) * 100);
    const label = ready >= 80 ? 'جاهز للميدان' : ready >= 60 ? 'جاهز للميدان مع متابعة قريبة' : 'يحتاج يوما إضافيا قبل الميدان';
    const hours = Math.max(1, Math.round((Date.now()-u.start)/36e5));
    u.exam = { ok, tot: res.length, ready, label, by, wrong: res.filter(x=>!x.ok).map(x=>x.ref), at: Date.now(), hours,
      baseline: pct(CORE.filter(m=>u.base[m]).length, CORE.length), score: pct(ok,res.length),
      parts: { exam: Math.round(ex*100), boss: Math.round(bs*100), field: Math.round(fd*100) } };
    res.filter(x=>!x.ok).forEach(x => { if(!u.review.includes(x.ref)) u.review.push(x.ref) });
    if(ready >= 80) award('ready'); if(hours <= 24) award('day1');
    const up = addXP(ok*10 + 50); save(); tone('up');
    report(true); if(u.prof) saveProfile(false); if(up) levelUp(up);
  }
}

/* Report data built from a person's state (same shape on the phone and in the saved profile) */
function buildReport(u){
  const p = person(u), P = pathOf(u), s = A.styles[u.style], lv = levelOf(u.xp);
  const topics = P.map(m => { const d = u.done[m], e = u.exam && u.exam.by[m];
    const a = d ? (d.ok||0)/(d.tot||1) : 0, b = e ? e[0]/e[1] : null;
    return { m, title:A.modules[m].title, key:A.modules[m].key, v: Math.round((b==null ? a : a*.4 + b*.6)*100), done: !!d } });
  const sorted = topics.filter(t=>t.done).slice().sort((a,b)=>b.v-a.v);
  return { name:u.name, role:p.role, pid:u.pid, style:s.name, coach:s.coach, level:lv.L.name, levelId:lv.L.id, xp:u.xp,
    exam:u.exam||null, conf0:u.conf0||null, conf1:u.conf1||null, boss:u.boss||null, bossTitle:A.bosses[p.boss].title,
    done: P.filter(m=>u.done[m]).length, total: P.length, topics, strengths: sorted.slice(0,3), focus: sorted.length>3 ? sorted.slice(-3).reverse().filter(t=>t.v<100) : [],
    field: Object.entries(u.field).map(([m,f])=>({t:A.modules[m]?A.modules[m].title:m, n:f.note})), week: p.week, weekDone: u.week||{},
    goal: (A.goalQuiz.a.find(a=>a[1]===u.goal)||[''])[0], badges: u.badges.length, streak: u.streak.n||0,
    date: new Date().toLocaleDateString('ar-SA-u-ca-gregory',{day:'numeric',month:'long',year:'numeric'}) };
}

function reportHTML(R){
  const e = R.exam;
  return `<div class="report">
    <div class="row between"><span class="wm">كُن <b>·</b> الأكاديمية</span><span class="small mute">${esc(R.date)}</span></div>
    <div class="gap"></div>
    <div class="row">${ring(e?e.ready/100:R.done/R.total, 96, e?ar(e.ready)+'٪':ar(R.done)+'/'+ar(R.total))}
      <div class="grow"><p class="eyebrow" style="margin:0">${e?'تقرير الجاهزية':'تقرير التقدم'}</p><h2 style="margin:.1em 0">${esc(R.name)}</h2><p class="mute small" style="margin:0">${esc(R.role)} · ${esc(R.level)} · ${ar(R.xp)} نقطة</p>
      ${e?`<p style="margin:.4em 0 0;color:var(--brass2);font-weight:600">${esc(e.label)}</p>`:''}</div></div>
    ${e?`<div class="tiles" style="margin-top:16px">
      <div class="tile"><b style="font-size:19px">${ar(e.baseline)}٪ ← ${ar(e.score)}٪</b><em>المعرفة قبل وبعد</em></div>
      <div class="tile"><b style="font-size:19px">${R.conf0?ar(R.conf0):'–'} ← ${R.conf1?ar(R.conf1):'–'}</b><em>الثقة من ٥</em></div>
      <div class="tile"><b style="font-size:19px">${ar(e.hours)}</b><em>ساعة للرحلة</em></div></div>
      ${e.parts?`<p class="small mute" style="margin:10px 0 0">الجاهزية = الاختبار ${ar(e.parts.exam)}٪ (٥٥٪ من الوزن) + التحدي الكبير ${ar(e.parts.boss)}٪ (١٥٪) + مهام الميدان ${ar(e.parts.field)}٪ (١٥٪) + إكمال المسار (١٥٪)</p>`:''}`:''}
    <h3 class="rh">الإتقان في كل موضوع</h3>
    <div class="bars">${R.topics.map(t=>`<div class="bar"><span>${esc(t.title)}</span><i><b style="width:${t.done?t.v:0}%"></b></i><em>${t.done?ar(t.v)+'٪':'لم تبدأ'}</em></div>`).join('')}</div>
    ${R.strengths.length?`<h3 class="rh">نقاط القوة</h3><div class="opts">${R.strengths.map(t=>`<div class="opt pk"><b>${esc(t.title)}</b><span>${esc(t.key)}</span></div>`).join('')}</div>`:''}
    ${R.focus.length?`<h3 class="rh">يركز عليها هذا الأسبوع</h3><div class="opts">${R.focus.map(t=>`<div class="opt pk"><b>${esc(t.title)} · ${ar(t.v)}٪</b><span>${esc(t.key)}</span></div>`).join('')}</div>`:''}
    <h3 class="rh">التحدي الكبير</h3><p>${esc(R.bossTitle)}: ${R.boss?ar(R.boss.best)+' من ٦ نجوم'+(R.boss.won?' · تغلب عليه':''):'لم يبدأ بعد'}</p>
    <h3 class="rh">طريقة التفكير وكيف يدربه قائده</h3><p><b>${esc(R.style)}</b> · ${esc(R.coach)}</p>
    ${R.goal?`<p class="mute small">هدفه من الأسبوع الأول: ${esc(R.goal)}</p>`:''}
    ${R.field.length?`<h3 class="rh">مهام الميدان</h3><div class="opts">${R.field.map(f=>`<div class="opt pk"><b>${esc(f.t)}</b><span>${esc(f.n)}</span></div>`).join('')}</div>`:''}
    <h3 class="rh">خطة الأسبوع الأول</h3><ol class="wkl">${R.week.map((w,i)=>`<li class="${R.weekDone[i]?'ok':''}">${esc(w)}</li>`).join('')}</ol>
    <p class="small mute" style="margin-top:18px">KON Unlimited · أكاديمية كُن</p>
  </div>`;
}

function report(fresh){
  const u = me(), R = buildReport(u);
  view(`<div class="top noprint"><button class="iconbtn" data-go="back">${ic('back')}</button><span class="grow"></span></div>
    ${fresh?`<p class="eyebrow noprint" style="text-align:center">انتهت رحلتك</p>`:''}
    ${reportHTML(R)}
    <div class="noprint">
      <div class="gap"></div>
      <button class="btn primary" data-go="save">${ic('cloud')} ${u.prof?'تحديث ملفي في الدليل':'حفظ في ملفي في الدليل'}</button>
      <div class="gap"></div>
      <div class="tiles two"><button class="tile" data-go="pdf">${ic('down')}تحميل PDF</button><button class="tile" data-go="wa">${ic('send')}إرسال لقائدي</button></div>
      ${u.exam?`<div class="gap"></div><button class="btn ghost" data-go="ans">مراجعة إجابات الاختبار</button>`:''}
      <div class="gap"></div><button class="btn ghost" data-go="home">إلى لوحتي</button>
    </div>`);
  bind({ back: home, home, pdf: () => window.print(), save: () => saveProfile(true), wa: () => shareWA(R), ans: answers });
}
function answers(){
  const u = me(), W = (u.exam.wrong||[]).map(findQ).filter(Boolean);
  const ansText = q => q.type==='mc' ? 'الإجابة: '+q.o[q.a] : q.type==='tf' ? 'الإجابة: '+(q.a?'صح':'خطأ') : q.type==='order' ? 'الترتيب: '+q.items.join(' ← ') : 'الخاطئ: '+q.bad.map(k=>q.parts[k]).join(' · ');
  view(`<div class="top"><button class="iconbtn" data-go="back">${ic('back')}</button></div><h2>إجاباتك</h2>
    <p class="mute">${ar(u.exam.ok)} من ${ar(u.exam.tot)} صحيحة${W.length?'  ·  هذه التي فاتتك مع التصحيح  وأضفناها إلى المراجعة':''}</p>
    <div class="opts">${W.map(x=>`<div class="opt pk"><b>${esc(x.q.q)}</b><span>${esc(ansText(x.q))}</span><span class="mute">${esc(x.q.why)}</span></div>`).join('')}</div>
    <div class="gap"></div><button class="btn primary" data-go="back">عودة للتقرير</button>`);
  bind({ back: () => report() });
}
function shareWA(R){
  const e = R.exam, u = me();
  const txt = ['تقرير أكاديمية كُن', R.name+'  ('+R.role+')', e?('الجاهزية: '+e.ready+'٪ · '+e.label):('التقدم: '+R.done+' من '+R.total), 'المستوى: '+R.level+' · '+R.xp+' نقطة',
    e?('المعرفة: '+e.baseline+'٪ ← '+e.score+'٪'):'', R.strengths.length?'القوة: '+R.strengths.map(t=>t.title).join('، '):'', R.focus.length?'يركز على: '+R.focus.map(t=>t.title).join('، '):'',
    'طريقة التفكير: '+R.style+' · '+R.coach, u.prof?'الملف الكامل: '+profileURL(u.prof.id):''].filter(Boolean).join('\n');
  window.open('https://wa.me/?text='+encodeURIComponent(txt), '_blank', 'noopener');
}

/* ================= PROFILE (shared, any device) ================= */
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n))).map(b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');
function profileURL(id){ return location.origin + location.pathname.replace(/[^/]*$/,'') + '?p=' + id }
async function api(method, q, body){
  const r = await fetch('api/profile' + (q||''), { method, headers: body?{'Content-Type':'application/json'}:{}, body: body?JSON.stringify(body):undefined });
  const j = await r.json().catch(()=>({})); if(!r.ok) throw new Error(j.error||'net'); return j }
let saving = false;
async function saveProfile(show){
  const u = me(); if(!u || saving) return; if(!u.prof) u.prof = { id: rid(8), k: rid(6) }; save(); saving = true;
  try{ const st = Object.assign({}, u, { prof: undefined });
    await api('POST','',{ id:u.prof.id, k:u.prof.k, report:buildReport(u), state:st }); u.prof.saved = Date.now(); save(); if(show){ toast('حفظنا تقريرك في ملفك'); profile() } }
  catch(e){ if(show) toast('لم يتم الحفظ  تحقق من الاتصال وحاول مرة أخرى') }
  saving = false;
}
function profile(){
  const u = me();
  view(`<div class="top"><button class="iconbtn" data-go="back">${ic('back')}</button></div>
    <p class="eyebrow">ملفي في دليل الفريق</p><h2>${u.prof?'ملفك محفوظ':'احفظ ملفك'}</h2>
    ${u.prof?`<div class="card"><b>رابط ملفك</b><p class="small mute" style="word-break:break-all;margin:.3em 0 .8em" dir="ltr">${esc(profileURL(u.prof.id))}</p>
      <div class="tiles two"><a class="tile" style="text-decoration:none" href="${esc(profileURL(u.prof.id))}" target="_blank" rel="noopener">${ic('out')}فتح الملف</a><button class="tile" data-go="cp">${ic('link')}نسخ الرابط</button></div></div>
      <div class="card"><b>رمز الاستعادة</b><p class="mute small" style="margin:.3em 0">لتكمل رحلتك من جوال آخر  احتفظ به ولا تشاركه</p><p class="code" dir="ltr">${esc(u.prof.id+'-'+u.prof.k)}</p></div>
      <p class="small mute">آخر حفظ: ${u.prof.saved?new Date(u.prof.saved).toLocaleString('ar-SA-u-ca-gregory'):'–'}  ·  يتحدث تلقائيا مع تقدمك</p>
      <button class="btn primary" data-go="save">${ic('cloud')} تحديث الملف الآن</button>`
    :`<p class="mute">يحفظ تقريرك وتقدمك في دليل الفريق  فيراه قائدك  وتستطيع إكمال رحلتك من أي جوال برمز استعادة</p><div class="gap"></div><button class="btn primary" data-go="save">${ic('cloud')} احفظ ملفي</button>`}
    <div class="gap"></div><a class="btn ghost" style="text-decoration:none" href="?team=1">${ic('team')} ملفات الفريق</a>`);
  bind({ back: home, save: () => saveProfile(true), cp: () => { navigator.clipboard && navigator.clipboard.writeText(profileURL(u.prof.id)).then(()=>toast('نسخ الرابط')) } });
}
function restore(){
  view(`<div class="top"><button class="iconbtn" data-go="back">${ic('back')}</button></div>
    <h2>استعادة رحلتي</h2><p class="mute">اكتب رمز الاستعادة الموجود في ملفك</p>
    <input class="field" id="rc" dir="ltr" placeholder="XXXXXXXX-XXXXXX" autocapitalize="characters"><div class="gap"></div><button class="btn primary" id="go">استعادة</button>`);
  bind({ back: splash });
  $app.querySelector('#go').onclick = async () => {
    const [id,k] = $app.querySelector('#rc').value.trim().toUpperCase().split('-');
    if(!id || !k) return toast('الرمز غير مكتمل');
    try{ const j = await api('GET','?id='+encodeURIComponent(id)+'&k='+encodeURIComponent(k)); const s = norm(j.state); s.prof = { id, k, saved: Date.now() };
      const key = s.pid + (person(s).ask ? ':' + s.name : ''); DB.p[key] = s; DB.cur = key; save(); toast('أهلا بعودتك '+s.name); home() }
    catch(e){ toast('لم نجد ملفا بهذا الرمز') }
  };
}
async function publicProfile(id){
  view(`<div class="spacer"></div><p class="mute" style="text-align:center">جاري فتح الملف…</p><div class="spacer"></div>`);
  try{ const j = await api('GET','?id='+encodeURIComponent(id));
    view(`<div class="top noprint"><a class="iconbtn" href="?team=1" aria-label="الفريق">${ic('team')}</a><span class="grow"></span><button class="iconbtn" data-go="pdf" aria-label="تحميل">${ic('down')}</button></div>
      ${reportHTML(j.report)}<div class="gap"></div><p class="small mute noprint" style="text-align:center">آخر تحديث ${new Date(j.savedAt).toLocaleString('ar-SA-u-ca-gregory')}</p>`);
    bind({ pdf: () => window.print() });
  }catch(e){ view(`<div class="spacer"></div><h2 style="text-align:center">لم نجد هذا الملف</h2><div class="spacer"></div><a class="btn primary" href="./">الأكاديمية</a>`) }
}
async function teamBoard(){
  view(`<div class="spacer"></div><p class="mute" style="text-align:center">جاري تحميل الفريق…</p><div class="spacer"></div>`);
  try{ const j = await api('GET','?list=1'); const L = Object.entries(j.list||{}).map(([id,v])=>({id,...v})).sort((a,b)=>((b.ready||0)-(a.ready||0))||(b.xp-a.xp));
    view(`<div class="top"><a class="iconbtn" href="./">${ic('back')}</a><span class="grow"></span></div>
      <p class="eyebrow">دليل الفريق</p><h2>ملفات الأكاديمية</h2><p class="mute small">${ar(L.length)} ملفات محفوظة · مرتبة بالجاهزية ثم النقاط</p>
      <div class="opts">${L.map(x=>`<a class="opt row" style="text-decoration:none" href="?p=${esc(x.id)}">${gem(x.levelId)}<span class="grow"><b>${esc(x.name)}</b><br><span class="small mute">${esc(x.role)} · ${esc(x.level)} · ${ar(x.xp)} نقطة · ${ar(x.done)}/${ar(x.total)}</span></span><span class="chip">${x.ready!=null?ar(x.ready)+'٪':'في الرحلة'}</span></a>`).join('') || '<p class="mute">لم يحفظ أحد ملفه بعد</p>'}</div>`);
  }catch(e){ view(`<div class="spacer"></div><h2 style="text-align:center">تعذر تحميل الفريق</h2><div class="spacer"></div><a class="btn primary" href="./">الأكاديمية</a>`) }
}

/* ---------- utils ---------- */
function bind(map){ $app.querySelectorAll('[data-go]').forEach(b => { const f = map[b.dataset.go]; if(f) b.onclick = e => { e.preventDefault(); f() } }) }
function swipe(fn){ let x0 = null; const el = $app.querySelector('.lcard'); if(!el) return;
  el.addEventListener('touchstart', e => x0 = e.touches[0].clientX, {passive:true});
  el.addEventListener('touchend', e => { if(x0===null) return; if(e.changedTouches[0].clientX - x0 > 60) fn(); x0 = null }, {passive:true}) }

// keep the shared profile fresh: autosave at most once a minute while the app is open
setInterval(() => { const u = me(); if(u && u.prof && (!u.prof.saved || Date.now()-u.prof.saved > 6e4) && document.visibilityState==='visible') saveProfile(false) }, 3e4);

const Q = new URLSearchParams(location.search), cur = DB.cur && DB.p[DB.cur];
if(Q.get('p') || Q.has('team')) splash();
else if(cur && cur.ready) home();
else if(cur && cur.style){ cur.ready = true; norm(cur); save(); home() } // v1 users keep their progress
else splash();
})();
