/* أكاديمية كُن — app engine. Progress lives on the phone (localStorage), one record per person. */
(function(){
'use strict';
const A = window.ACAD, $app = document.getElementById('app');
const KEY = 'kon-academy-v1';
const DAILY_GOAL = 60, CORE = ['who','value','words','truth','mind','systems'];

/* ---------- storage ---------- */
let DB; try{ DB = JSON.parse(localStorage.getItem(KEY)) || {} }catch(e){ DB = {} }
DB.p = DB.p || {};
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(DB)) }catch(e){} };
const me = () => DB.p[DB.cur];
const today = () => { const d = new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate() };
const yesterday = () => { const d = new Date(Date.now()-864e5); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate() };
const person = u => A.people.find(p => p.id === u.pid);

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replace(/ {2}/g,'\u2003');
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.random()*(i+1)|0; [a[i],a[j]] = [a[j],a[i]] } return a };
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
function view(html){ $app.innerHTML = '<div class="screen">'+html+'</div>'; window.scrollTo(0,0) }
function toast(t){ const el = document.createElement('div'); el.className='toast'; el.textContent=t; document.body.appendChild(el); setTimeout(()=>el.remove(),2200) }
function fly(t){ const el = document.createElement('div'); el.className='xpfly'; el.textContent=t; document.body.appendChild(el); setTimeout(()=>el.remove(),1000) }

/* icons: hand-drawn line set, one stroke weight */
const P = {
  gem:'M6 3h12l4 6-10 12L2 9zM2 9h20M9 3l3 18M15 3l-3 18',
  scale:'M12 3v18M5 7h14M5 7l-3 7a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0zM8 21h8',
  quill:'M20 4C11 5 6 11 4 20M20 4c-2 6-6 9-11 10M9 14l-3-1',
  check:'M20 6 9 17l-5-5',
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  spark:'M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',
  shield:'M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z',
  flag:'M4 22V4M4 4h12l-2 4 2 4H4',
  key:'M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z',
  route:'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a4 4 0 0 1 4-4h6M18 9v6a4 4 0 0 1-4 4H8',
  seal:'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14 7 22l5-3 5 3-1.5-8',
  bag:'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
  chip:'M7 7h10v10H7zM10 2v5M14 2v5M10 17v5M14 17v5M2 10h5M2 14h5M17 10h5M17 14h5',
  heart:'M12 21s-8-5-8-11a5 5 0 0 1 8-3 5 5 0 0 1 8 3c0 6-8 11-8 11z',
  frame:'M3 3h18v18H3zM3 16l5-5 4 4 3-3 6 6',
  door:'M5 21V3h11v18M16 21h3M12 12h.01',
  link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  bolt:'M13 2 4 14h7l-1 8 9-12h-7z',
  redo:'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  crown:'M3 18h18M4 18 3 7l5 4 4-6 4 6 5-4-1 11',
  flame:'M12 22a7 7 0 0 0 7-7c0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8a7 7 0 0 0 7 7z',
  send:'M22 2 11 13M22 2l-7 20-4-9-9-4z',
  sound:'M11 5 6 9H2v6h4l5 4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  mute:'M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6',
  back:'M9 6l6 6-6 6',
  out:'M15 6l-6 6 6 6',
  close:'M6 6l12 12M18 6 6 18',
  play:'M7 4v16l13-8z',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  mic:'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3'
};
const ic = (n, c) => '<svg class="icon'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'"/></svg>';
const badgeIcon = {first:'spark',perfect:'star',combo5:'bolt',field:'flag',boss:'crown',blitz:'bolt',streak3:'flame',path:'route',review:'redo',diamond:'gem'};

/* faceted gem coloured by level: quiet, mineral, no cartoon */
const GEMC = { coal:['#1b1b1b','#3d3d3d','#5a5a5a'], graphite:['#2d353b','#55626b','#8d9aa3'], quartz:['#9c968b','#d8d1c3','#fbf8f0'],
  sapphire:['#122c63','#2550a3','#7aa2ea'], emerald:['#0a3f31','#16785d','#59cfa5'], diamond:['#7c9aa1','#d4ecef','#ffffff'] };
function gem(lv, cls){ const c = GEMC[lv]||GEMC.coal, id = 'g'+Math.random().toString(36).slice(2,7);
  return '<svg class="gem '+(cls||'')+'" viewBox="0 0 100 100"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c[2]+'"/><stop offset=".55" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[0]+'"/></linearGradient></defs>'+
  '<polygon points="25,14 75,14 94,38 50,92 6,38" fill="url(#'+id+')"/>'+
  '<polygon points="25,14 75,14 66,38 34,38" fill="'+c[2]+'" opacity=".55"/>'+
  '<polygon points="6,38 34,38 50,92" fill="'+c[0]+'" opacity=".35"/><polygon points="94,38 66,38 50,92" fill="'+c[2]+'" opacity=".22"/>'+
  '<polyline points="6,38 94,38" stroke="'+c[2]+'" stroke-opacity=".5" fill="none"/>'+
  '<polygon points="25,14 75,14 94,38 50,92 6,38" fill="none" stroke="#c4a468" stroke-opacity=".55" stroke-width="1.2"/></svg>' }

/* ---------- levels / xp ---------- */
function levelOf(xp){ let L = A.levels[0], i = 0; A.levels.forEach((l,k)=>{ if(xp>=l.xp){ L=l; i=k } }); const N = A.levels[i+1]; return { L, i, N, pct: N ? (xp-L.xp)/(N.xp-L.xp) : 1 } }
function addXP(n){
  const u = me(); const before = levelOf(u.xp).i; u.xp += n;
  if(u.daily.date !== today()) u.daily = { date: today(), xp: 0 };
  u.daily.xp += n;
  touchStreak(); save();
  const after = levelOf(u.xp);
  if(after.i > before){ if(after.L.id==='diamond') award('diamond'); return after.L }
  return null;
}
function touchStreak(){ const u = me(), t = today();
  if(u.streak.last === t) return;
  u.streak.n = (u.streak.last === yesterday()) ? u.streak.n + 1 : 1; u.streak.last = t;
  if(u.streak.n >= 3) award('streak3') }
function award(id){ const u = me(); if(u.badges.includes(id)) return false; u.badges.push(id); save();
  const b = A.badges.find(x=>x.id===id); if(b) setTimeout(()=>toast('شارة جديدة: '+b.name), 400); return true }

/* ---------- sound + haptics (subtle) ---------- */
let AC;
function tone(type){ const u = me(); if(u && u.sound === false) return;
  try{ AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const seq = type==='ok' ? [[660,.0],[880,.09]] : type==='up' ? [[523,0],[659,.1],[784,.2],[1046,.3]] : [[220,0]];
    seq.forEach(([f,t])=>{ const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, AC.currentTime+t); g.gain.exponentialRampToValueAtTime(.08, AC.currentTime+t+.02);
      g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime+t+.22); o.connect(g).connect(AC.destination); o.start(AC.currentTime+t); o.stop(AC.currentTime+t+.25) });
  }catch(e){}
  if(navigator.vibrate) navigator.vibrate(type==='ok'?12:type==='no'?[30,40,30]:20) }

/* speech: reads a card aloud in Arabic when the phone has a voice */
function speak(t){ try{ speechSynthesis.cancel(); const s = new SpeechSynthesisUtterance(t.replace(/\n/g,'  ')); s.lang='ar-SA'; s.rate=.95; speechSynthesis.speak(s) }catch(e){ toast('القراءة الصوتية غير متاحة في هذا الجهاز') } }

/* ================= SCREENS ================= */

function splash(){
  view(`
    <div class="row between"><span class="wm">كُن <b>·</b> الأكاديمية</span></div>
    <div class="spacer"></div>
    <div style="display:flex;justify-content:center;margin:10px 0 22px">${gem('diamond','') .replace('class="gem ','class="gem big ').replace('<svg','<svg style="width:120px;height:120px"')}</div>
    <p class="eyebrow" style="text-align:center">من الفحم إلى الألماس</p>
    <h1 style="text-align:center">تعلم كُن في دقائق كل يوم<br>بمسار صمم لك أنت</h1>
    <p class="mute" style="text-align:center">وحدات قصيرة  أسئلة سريعة  تحديات حقيقية من الميدان<br>وكل خطوة ترفع مستواك</p>
    <div class="spacer"></div>
    <button class="btn primary" data-go="who">ابدأ</button>
    ${Object.keys(DB.p).length ? '<div class="gap"></div><button class="btn ghost" data-go="switch">متابعة تقدمي</button>' : ''}
    <div class="foot">KON Unlimited · Any challenge...Any way...Anywhere…We'll be there</div>`);
  bind({ who: pickPerson, switch: switchPerson });
}

function pickPerson(){
  view(`
    <div class="top"><button class="iconbtn" data-go="back" aria-label="رجوع">${ic('back')}</button><span class="grow"></span></div>
    <p class="eyebrow">الخطوة الأولى</p><h2>من أنت في فريق كُن؟</h2>
    <p class="mute small">اختر بطاقتك ليتشكل مسارك حسب دورك وخبرتك</p>
    <div class="people">${A.people.map(p=>`
      <button class="person" data-p="${p.id}"><div class="monogram">${esc((p.name||p.role).trim()[0])}</div>
      <div><b>${esc(p.name||p.role)}</b><br><span>${esc(p.name?p.role:'أدخل اسمك')}</span></div></button>`).join('')}
    </div>`);
  bind({ back: splash });
  $app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const p = A.people.find(x=>x.id===b.dataset.p);
    if(p.ask) askName(p); else startProfile(p, p.name);
  });
}

function askName(p){
  view(`
    <div class="top"><button class="iconbtn" data-go="back">${ic('back')}</button></div>
    <p class="eyebrow">${esc(p.role)}</p><h2>ما اسمك؟</h2>
    <input class="field" id="nm" autocomplete="given-name" placeholder="اكتب اسمك الأول والأخير">
    <div class="gap"></div><button class="btn primary" id="go" disabled>متابعة</button>`);
  bind({ back: pickPerson });
  const i = $app.querySelector('#nm'), g = $app.querySelector('#go');
  i.oninput = () => g.disabled = i.value.trim().length < 2;
  g.onclick = () => startProfile(p, i.value.trim()); i.focus();
}

function startProfile(p, name){
  const key = p.id + (p.ask ? ':' + name : '');
  if(DB.p[key]){ DB.cur = key; save(); return home() }
  DB.p[key] = { pid:p.id, name, style:null, xp:0, done:{}, field:{}, boss:null, review:[], streak:{last:'',n:0}, daily:{date:today(),xp:0}, badges:[], blitz:0, sound:true, since:today() };
  DB.cur = key; save(); styleQuiz(0, {});
}

function styleQuiz(i, tally){
  const Q = A.styleQuiz;
  if(i >= Q.length){
    const best = Object.entries(tally).sort((a,b)=>b[1]-a[1])[0][0];
    me().style = best; save(); return revealPath();
  }
  const q = Q[i];
  view(`
    <div class="lessonbar"><div class="prog"><i style="width:${(i/Q.length)*100}%"></i></div><span class="combo">${ar(i+1)}/${ar(Q.length)}</span></div>
    <p class="eyebrow">نكتشف طريقة تفكيرك</p>
    <div class="q">${esc(q.q)}</div>
    <div class="opts">${q.a.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>
    <div class="foot">لا توجد إجابة خاطئة  نستخدمها لنرتب تعلمك بالطريقة التي تناسبك</div>`);
  $app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const s = q.a[+b.dataset.k][1]; tally[s] = (tally[s]||0) + 1; b.classList.add('sel'); setTimeout(()=>styleQuiz(i+1, tally), 220) });
}

function revealPath(){
  const u = me(), p = person(u), s = A.styles[u.style];
  view(`
    <p class="eyebrow">طريقة تفكيرك</p>
    <h1>${esc(s.name)}</h1>
    <p class="mute">${esc(s.line)}</p>
    <div class="card hero"><p class="small" style="margin:0 0 6px;color:var(--brass2)">مرحبا ${esc(u.name)}</p><p style="margin:0">${esc(p.hello)}</p></div>
    <div class="card"><div class="row">${ic('spark')}<div class="grow"><b>مفتاحك في التعلم</b><p class="mute small" style="margin:0">${esc(s.tip)}</p></div></div></div>
    <div class="card"><div class="row">${ic('route')}<div class="grow"><b>مسارك: ${ar(p.path.length)} وحدات + تحد</b><p class="mute small" style="margin:0">${ar(p.path.reduce((a,m)=>a+A.modules[m].mins,0))} دقيقة تقريبا  مقسمة على أيام  وكل وحدة تنتهي بمهمة من الميدان</p></div></div></div>
    <div class="spacer"></div><div class="gap"></div>
    <button class="btn primary" data-go="home">إلى مساري</button>`);
  bind({ home });
}

function switchPerson(){
  const keys = Object.keys(DB.p);
  view(`
    <div class="top"><button class="iconbtn" data-go="back">${ic('back')}</button></div>
    <h2>من يتعلم الآن؟</h2>
    <div class="opts">${keys.map(k=>{ const u = DB.p[k], lv = levelOf(u.xp); return `<button class="opt row" data-k="${esc(k)}">${gem(lv.L.id)}<span class="grow"><b>${esc(u.name)}</b><br><span class="mute small">${esc(person(u).role)} · ${esc(lv.L.name)} · ${ar(u.xp)} نقطة</span></span></button>` }).join('')}</div>
    <div class="gap"></div><button class="btn ghost" data-go="add">إضافة شخص آخر</button>`);
  bind({ back: () => DB.cur ? home() : splash(), add: pickPerson });
  $app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { DB.cur = b.dataset.k; save(); home() });
}

/* ---------- home ---------- */
function unlocked(u, idx){ const p = person(u); return idx === 0 || !!u.done[p.path[idx-1]] }
function home(){
  const u = me(); if(!u) return splash(); if(!u.style) return styleQuiz(0,{});
  if(u.daily.date !== today()){ u.daily = {date:today(), xp:0}; save() }
  const p = person(u), lv = levelOf(u.xp), s = A.styles[u.style];
  const nextIdx = p.path.findIndex(m => !u.done[m]);
  const coreDone = CORE.every(m => u.done[m]);
  const allDone = nextIdx === -1;
  const bossOpen = p.path.filter(m=>u.done[m]).length >= 6 || coreDone;
  const dg = Math.min(1, u.daily.xp / DAILY_GOAL), C = 2*Math.PI*24;
  const nxt = allDone ? null : A.modules[p.path[nextIdx]];
  const doneCount = p.path.filter(m=>u.done[m]).length;

  view(`
    <div class="top">
      ${gem(lv.L.id)}
      <div class="grow"><div class="row between"><b>${esc(u.name)}</b><span class="small mute">${esc(lv.L.name)}</span></div>
        <div class="xpbar"><i style="width:${Math.round(lv.pct*100)}%"></i></div>
        <div class="small mute" style="margin-top:4px">${ar(u.xp)} نقطة${lv.N?'  ·  '+ar(lv.N.xp-u.xp)+' إلى '+esc(lv.N.name):''}</div></div>
      <button class="iconbtn" data-go="snd" aria-label="الصوت">${ic(u.sound===false?'mute':'sound')}</button>
    </div>

    ${allDone ? `
      <div class="card hero"><p class="eyebrow">أنهيت مسارك</p><h2 style="margin:.1em 0 .4em">${u.boss&&u.boss.won?'أنت جاهز للميدان':'بقي التحدي الكبير'}</h2>
      <p class="mute small">${u.boss&&u.boss.won?'استمر في المراجعة وتحدي الدقيقة يوميا لتحافظ على السلسلة':'واجه موقفا حقيقيا من مجال عملك'}</p>
      <button class="btn primary" data-go="${u.boss&&u.boss.won?'blitz':'boss'}">${u.boss&&u.boss.won?'تحدي الدقيقة':'ابدأ التحدي'}</button></div>` : `
      <div class="card hero"><p class="eyebrow">مهمتك التالية · ${ar(nxt.mins)} دقائق</p>
      <h2 style="margin:.1em 0 .1em">${esc(nxt.title)}</h2><p class="mute small">${esc(nxt.sub)}</p>
      <button class="btn primary" data-go="next">${ic('play')} ابدأ الآن</button></div>`}

    <div class="card row">
      <svg class="ring" viewBox="0 0 58 58"><circle class="bg" cx="29" cy="29" r="24"/><circle class="fg" cx="29" cy="29" r="24" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-dg)}"/></svg>
      <div class="grow"><b>هدف اليوم</b><div class="small mute">${ar(Math.min(u.daily.xp,DAILY_GOAL))} من ${ar(DAILY_GOAL)} نقطة${dg>=1?'  ·  أنجزته':''}</div></div>
      <span class="chip">${ic('flame')} ${ar(u.streak.n||0)} ${u.streak.n===1?'يوم':'أيام'}</span>
    </div>

    <div class="tiles" style="margin-top:12px">
      <button class="tile" data-go="blitz" ${doneCount?'':'disabled'}>${ic('bolt')}تحدي الدقيقة<em>${u.blitz?'أفضل '+ar(u.blitz):doneCount?'٦٠ ثانية':'بعد أول وحدة'}</em></button>
      <button class="tile" data-go="review" ${u.review.length?'':'disabled'}>${ic('redo')}المراجعة<em>${u.review.length?ar(u.review.length)+' سؤال':'فارغة'}</em></button>
      <button class="tile" data-go="boss" ${bossOpen?'':'disabled'}>${ic('crown')}التحدي الكبير<em>${u.boss&&u.boss.won?'تغلبت عليه':bossOpen?'مفتوح':'بعد الأساس'}</em></button>
    </div>

    <div class="sec"><h3>مسارك</h3><span class="small mute">${ar(doneCount)} من ${ar(p.path.length)}</span></div>
    <div class="path">${p.path.map((m,i)=>{ const M = A.modules[m], d = u.done[m], open = unlocked(u,i), now = i===nextIdx;
      return `<button class="node ${d?'done':now?'now':open?'':'lock'}" data-m="${m}" ${open?'':'disabled'}>
        <span class="dot">${d?ic('check'):open?ic(M.icon):ic('lock')}</span>
        <span class="meta"><b>${esc(M.title)}</b><span>${d?'أنجزت'+(d.perfect?' بلا خطأ':'')+(u.field[m]?' · المهمة الميدانية ✓':''):esc(M.sub)}</span></span></button>` }).join('')}
      <button class="node ${u.boss&&u.boss.won?'done':bossOpen?'':'lock'}" data-go="boss" ${bossOpen?'':'disabled'}>
        <span class="dot">${ic('crown')}</span><span class="meta"><b>${esc(A.bosses[p.boss].title)}</b><span>التحدي الكبير لمسارك</span></span></button>
    </div>

    <div class="sec"><h3>شاراتك</h3><span class="small mute">${ar(u.badges.length)} من ${ar(A.badges.length)}</span></div>
    <div class="badges">${A.badges.map(b=>`<div class="badge ${u.badges.includes(b.id)?'on':''}" title="${esc(b.name+' · '+b.line)}">${ic(badgeIcon[b.id])}</div>`).join('')}</div>

    ${p.links&&p.links.length?`<div class="sec"><h3>أدواتك في الميدان</h3></div><div class="opts">${p.links.map(l=>`<a class="opt row" style="text-decoration:none" href="${esc(l[1])}" target="_blank" rel="noopener"><span class="grow">${esc(l[0])}</span>${ic('out')}</a>`).join('')}</div>`:''}
    <div class="gap2"></div>
    <button class="btn ghost" data-go="report">${ic('send')} أرسل تقريري لقائدي</button>
    <div class="gap"></div>
    <div class="row between"><button class="link" data-go="switch">${ic('user')} تبديل الشخص</button><span class="small mute">${esc(s.name)} · ${esc(p.role)}</span></div>
    <div class="foot">تقدمك محفوظ على هذا الجهاز</div>`);

  bind({ next: () => lesson(p.path[nextIdx]), blitz, review, boss: () => boss(p.boss), report, switch: switchPerson,
    snd: () => { u.sound = u.sound===false; save(); home() } });
  $app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => lesson(b.dataset.m));
}

/* ---------- lesson ---------- */
function lesson(mid){
  const u = me(), M = A.modules[mid], s = A.styles[u.style];
  const cards = M.cards.map(c=>({kind:'card',c}));
  const qs = shuffle(M.qs.map((q,i)=>({kind:'q',q,ref:mid+':'+i})));
  const steps = s.mode==='quiz-first' ? qs.concat(cards) : cards.concat(qs);
  const run = { mid, steps, i:0, ok:0, total:qs.length, combo:0, best:0, xp:0, missed:0, timed:s.timed };
  step(run);
}

function chrome(run, closeTo){
  return `<div class="lessonbar"><button class="iconbtn" data-go="x" aria-label="إغلاق">${ic('close')}</button>
    <div class="prog"><i style="width:${(run.i/run.steps.length)*100}%"></i></div>
    <span class="combo">${run.combo>=2?'×'+ar(run.combo):''}</span></div>`;
}

function step(run){
  if(run.i >= run.steps.length) return finish(run);
  const s = run.steps[run.i], M = A.modules[run.mid];
  if(s.kind === 'card'){
    const n = run.steps.filter(x=>x.kind==='card').indexOf(s)+1, N = M.cards.length;
    view(chrome(run)+`
      <div class="lcard"><p class="num">${esc(M.title)} · ${ar(n)}/${ar(N)}</p><h2>${esc(s.c.t)}</h2><div class="body">${esc(s.c.b)}</div></div>
      <div class="sheet"><div class="row"><button class="iconbtn" data-go="say" aria-label="استمع">${ic('sound')}</button>
      <button class="btn primary grow" data-go="nx">التالي</button></div></div>`);
    bind({ x: home, say: () => speak(s.c.t+'. '+s.c.b), nx: () => { run.i++; step(run) } });
    swipe(() => { run.i++; step(run) });
    return;
  }
  question(run, s);
}

/* renders any question type; cb(correct) when answered */
function renderQ(q, host, onAnswer){
  let html = '<div class="q">'+esc(q.q)+'</div>';
  if(q.type==='mc') html += '<div class="opts">'+shuffle(q.o.map((t,k)=>[t,k])).map(([t,k])=>`<button class="opt" data-k="${k}">${esc(t)}</button>`).join('')+'</div>';
  if(q.type==='tf') html += '<div class="tf"><button class="opt" data-k="1">صح</button><button class="opt" data-k="0">خطأ</button></div>';
  if(q.type==='order') html += '<div class="slots" id="slots"></div><div class="pool" id="pool">'+shuffle(q.items.map((t,k)=>[t,k])).map(([t,k])=>`<button class="opt" data-k="${k}">${esc(t)}</button>`).join('')+'</div>';
  if(q.type==='spot') html += '<div class="msg">'+q.parts.map((t,k)=>`<button data-k="${k}">${esc(t)}</button>`).join('')+'</div><div class="gap"></div><button class="btn primary" id="spotgo" disabled>تحقق</button>';
  host.insertAdjacentHTML('beforeend', html);
  let done = false; const end = ok => { if(done) return; done = true; onAnswer(ok) };

  if(q.type==='mc') host.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const ok = +b.dataset.k === q.a; host.querySelectorAll('.opt').forEach(x=>{ x.disabled = true; if(+x.dataset.k===q.a) x.classList.add('ok'); else if(x!==b) x.classList.add('dim') });
    if(!ok) b.classList.add('no'); end(ok) });
  if(q.type==='tf') host.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const ok = (b.dataset.k==='1') === q.a; host.querySelectorAll('.opt').forEach(x=>{ x.disabled=true; if((x.dataset.k==='1')===q.a) x.classList.add('ok') }); if(!ok) b.classList.add('no'); end(ok) });
  if(q.type==='order'){ const picked = [], slots = host.querySelector('#slots');
    host.querySelectorAll('#pool .opt').forEach(b => b.onclick = () => {
      if(done) return; picked.push(+b.dataset.k); b.remove();
      const pos = picked.length-1, right = picked[pos] === pos;
      slots.insertAdjacentHTML('beforeend', `<div class="slot ${right?'':'no'}"><i>${ar(pos+1)}</i>${esc(q.items[picked[pos]])}</div>`);
      if(!right){ slots.insertAdjacentHTML('beforeend', '<div class="small mute">الترتيب الصحيح: '+q.items.map(esc).join('  ←  ')+'</div>'); host.querySelectorAll('#pool .opt').forEach(x=>x.disabled=true); end(false) }
      else if(picked.length === q.items.length) end(true) }) }
  if(q.type==='spot'){ const sel = new Set(), go = host.querySelector('#spotgo');
    host.querySelectorAll('.msg button').forEach(b => b.onclick = () => { if(done) return; const k = +b.dataset.k; sel.has(k)?sel.delete(k):sel.add(k); b.classList.toggle('sel'); go.disabled = !sel.size });
    go.onclick = () => { const ok = sel.size===q.bad.length && q.bad.every(k=>sel.has(k));
      host.querySelectorAll('.msg button').forEach(b=>{ const k=+b.dataset.k; b.disabled=true; if(q.bad.includes(k)&&!sel.has(k)) b.classList.add('miss'); if(!q.bad.includes(k)&&sel.has(k)){ b.classList.remove('sel'); b.classList.add('ok') } });
      go.remove(); end(ok) } }
}

function question(run, s){
  const q = s.q;
  view(chrome(run)+(run.timed?'<div class="timer"><i style="animation-duration:20s"></i></div>':'')+'<div id="qh"></div><div class="spacer"></div><div id="sh"></div>');
  bind({ x: home });
  const t0 = Date.now();
  renderQ(q, $app.querySelector('#qh'), ok => {
    const fast = run.timed && (Date.now()-t0) < 20000;
    const u = me();
    let gain = 0;
    if(ok){ run.ok++; run.combo++; run.best = Math.max(run.best, run.combo); gain = 10 + Math.min(10, (run.combo-1)*2) + (fast?5:0);
      if(run.combo >= 5) award('combo5'); u.review = u.review.filter(r=>r!==s.ref); tone('ok'); fly('+'+ar(gain)) }
    else { run.combo = 0; run.missed++; if(!u.review.includes(s.ref)) u.review.push(s.ref); tone('no') }
    run.xp += gain; save();
    const sh = $app.querySelector('#sh'); const t = $app.querySelector('.timer i'); if(t) t.style.animationPlayState='paused';
    sh.innerHTML = `<div class="sheet"><div class="fb ${ok?'ok':'no'}"><b>${ok?pick(['ممتاز','بالضبط','إجابة كُن','أحسنت']):'ليست هذه'}</b>${esc(q.why)}${ok||run.missed>1?'':'<div class="small mute" style="margin-top:6px">أضفناه إلى المراجعة لتعود إليه لاحقا</div>'}</div><button class="btn primary" data-go="nx">متابعة</button></div>`;
    sh.querySelector('[data-go=nx]').onclick = () => { run.i++; step(run) };
    sh.scrollIntoView({behavior:'smooth', block:'end'});
  });
}
const pick = a => a[Math.random()*a.length|0];

function finish(run){
  const u = me(), M = A.modules[run.mid], first = !u.done[run.mid], perfect = run.ok === run.total;
  let bonus = first ? 30 : 10; if(perfect) bonus += 20;
  const prev = u.done[run.mid] || {};
  u.done[run.mid] = { best: Math.max(prev.best||0, run.ok), perfect: prev.perfect || perfect, at: today() };
  award('first'); if(perfect) award('perfect');
  const p = person(u); if(p.path.every(m=>u.done[m])) award('path');
  const up = addXP(run.xp + bonus);
  tone('up');
  view(`
    <div class="spacer"></div>
    <p class="eyebrow" style="text-align:center">${esc(M.title)}</p>
    <h1 style="text-align:center">${perfect?'وحدة كاملة بلا خطأ':run.ok/run.total>=.7?'أداء قوي':'خطوة إلى الأمام'}</h1>
    <div class="tiles" style="margin:14px 0">
      <div class="tile"><b style="font-size:22px">${ar(run.xp+bonus)}</b><em>نقطة</em></div>
      <div class="tile"><b style="font-size:22px">${ar(Math.round(run.ok/run.total*100))}٪</b><em>دقة</em></div>
      <div class="tile"><b style="font-size:22px">${ar(run.best)}</b><em>أطول سلسلة</em></div>
    </div>
    <div class="card hero"><div class="row">${ic('flag')}<b>مهمة الميدان · ٥٠ نقطة</b></div><p style="margin:.6em 0 .8em">${esc(M.field)}</p>
      ${u.field[run.mid] ? '<p class="small" style="color:var(--ok);margin:0">أنجزتها ✓</p>' : `<textarea id="fn" placeholder="اكتب باختصار ماذا فعلت أو ماذا وجدت"></textarea><div class="gap"></div><button class="btn em" data-go="fd">أنجزتها</button>`}
    </div>
    <div class="spacer"></div><div class="gap"></div>
    <button class="btn primary" data-go="home">متابعة المسار</button>`);
  bind({ home, fd: () => { const n = ($app.querySelector('#fn').value||'').trim(); if(n.length < 4) return toast('اكتب سطرا عما فعلت');
    u.field[run.mid] = { note:n, at:today() }; award('field'); const up2 = addXP(50); fly('+٥٠'); save(); up2 ? levelUp(up2, () => finish2()) : finish2(); } });
  function finish2(){ toast('سجلنا مهمتك الميدانية'); home() }
  if(up) levelUp(up);
}

function levelUp(L, then){
  tone('up');
  const el = document.createElement('div'); el.className='overlay';
  el.innerHTML = `<div class="box">${gem(L.id)}<p class="eyebrow">مستوى جديد</p><h1>${esc(L.name)}</h1><p class="mute">${esc(L.line)}</p><div class="gap"></div><button class="btn primary">رائع</button></div>`;
  document.body.appendChild(el); el.querySelector('button').onclick = () => { el.remove(); then && then() };
}

/* ---------- review ---------- */
function findQ(ref){ const [m,i] = ref.split(':'); const q = A.modules[m] && A.modules[m].qs[+i]; return q ? {kind:'q', q, ref} : null }
function review(){
  const u = me(); const items = u.review.map(findQ).filter(Boolean);
  if(!items.length) return home();
  const run = { mid:'_review', steps: shuffle(items).slice(0,8), i:0, ok:0, total:0, combo:0, best:0, xp:0, missed:0, timed:false, review:true };
  run.total = run.steps.length; reviewStep(run);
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

/* ---------- 60-second blitz: true/false + multiple choice from finished modules ---------- */
function blitz(){
  const u = me(); const mods = Object.keys(u.done).filter(m=>A.modules[m]);
  const pool = shuffle([].concat(...mods.map(m=>A.modules[m].qs.filter(q=>q.type==='tf'||q.type==='mc'))));
  if(!pool.length) return home();
  let i = 0, score = 0, end = Date.now()+60000, timer;
  view(`<p class="eyebrow" style="text-align:center">تحدي الدقيقة</p><h1 style="text-align:center">٦٠ ثانية<br>أجب عن أكبر عدد ممكن</h1><p class="mute" style="text-align:center">كل إجابة صحيحة ٥ نقاط  ·  أفضل نتيجة لك ${ar(u.blitz||0)}</p><div class="spacer"></div><button class="btn primary" data-go="go">${ic('bolt')} انطلق</button><div class="gap"></div><button class="btn ghost" data-go="home">لاحقا</button>`);
  bind({ home, go: () => { end = Date.now()+60000; timer = setInterval(tick, 250); next() } });
  function tick(){ const left = Math.max(0, end-Date.now()); const el = $app.querySelector('#bt'); if(el) el.textContent = ar(Math.ceil(left/1000)); if(!left){ clearInterval(timer); over() } }
  function next(){
    if(Date.now() >= end) return;
    const q = pool[i++ % pool.length];
    view(`<div class="lessonbar"><button class="iconbtn" data-go="x">${ic('close')}</button><div class="grow"></div><span class="chip">${ic('bolt')} <span id="bs">${ar(score)}</span></span><span class="chip" style="min-width:58px;justify-content:center"><b id="bt">${ar(Math.ceil((end-Date.now())/1000))}</b></span></div><div id="qh"></div>`);
    bind({ x: () => { clearInterval(timer); home() } });
    renderQ(q, $app.querySelector('#qh'), ok => { if(ok){ score++; tone('ok') } else tone('no'); setTimeout(next, ok?260:700) });
  }
  function over(){
    const xp = score*5; const best = score > (u.blitz||0); if(best) u.blitz = score; if(score>=10) award('blitz');
    const up = addXP(xp); save();
    view(`<div class="spacer"></div><p class="eyebrow" style="text-align:center">انتهى الوقت</p><h1 style="text-align:center">${ar(score)} إجابة صحيحة</h1><p class="mute" style="text-align:center">${ar(xp)} نقطة${best?'  ·  رقمك القياسي الجديد':''}</p><div class="spacer"></div><button class="btn primary" data-go="again">مرة أخرى</button><div class="gap"></div><button class="btn ghost" data-go="home">عودة</button>`);
    bind({ home, again: blitz }); if(up) levelUp(up);
  }
}

/* ---------- boss: a 3-round live conversation ---------- */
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
    const R = B.rounds[r];
    log.push(`<div class="bub them">${esc(R.say)}</div>`);
    view(`<div class="lessonbar"><button class="iconbtn" data-go="x">${ic('close')}</button><div class="prog"><i style="width:${r/B.rounds.length*100}%"></i></div><span class="combo">${'★'.repeat(score)}</span></div>
      <div class="chat">${log.join('')}</div><p class="small mute">ماذا ترد؟</p><div class="opts" id="o">${shuffle(R.o.map((o,k)=>[o,k])).map(([o,k])=>`<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>`);
    bind({ x: home });
    $app.querySelectorAll('#o .opt').forEach(b => b.onclick = () => {
      const o = R.o[+b.dataset.k]; score += o[1]; tone(o[1]===2?'ok':o[1]===0?'no':'ok');
      log.push(`<div class="bub me">${esc(o[0])}</div>`, `<div class="bub note">${'★'.repeat(o[1])}${'☆'.repeat(2-o[1])}  ${esc(o[2])}</div>`);
      r++; round() });
    const c = $app.querySelector('.chat'); c.lastElementChild && c.lastElementChild.scrollIntoView({block:'center'});
  }
  function result(){
    const won = score >= 5, firstWin = won && !(u.boss && u.boss.won);
    u.boss = { won: (u.boss&&u.boss.won) || won, best: Math.max((u.boss&&u.boss.best)||0, score) };
    let up = null; if(firstWin){ award('boss'); up = addXP(100) } else up = addXP(score*5); save();
    view(`<div class="chat">${log.join('')}</div>
      <div class="card hero" style="text-align:center"><p class="eyebrow">${won?'تغلبت على التحدي':'محاولة جيدة'}</p><h2>${ar(score)} من ٦ نجوم</h2>
      <p class="mute small">${won?(firstWin?'١٠٠ نقطة وشارة التحدي الكبير':'أعدت إثبات مستواك'):'راجع ملاحظات كل جولة ثم حاول مرة أخرى'}</p></div>
      <div class="gap"></div><button class="btn primary" data-go="${won?'home':'again'}">${won?'عودة إلى مساري':'حاول مرة أخرى'}</button>
      ${won?'':'<div class="gap"></div><button class="btn ghost" data-go="home">لاحقا</button>'}`);
    bind({ home, again: () => boss(id) }); if(up) levelUp(up);
  }
}

/* ---------- report to the team lead (WhatsApp, picks contact) ---------- */
function report(){
  const u = me(), p = person(u), lv = levelOf(u.xp);
  const done = p.path.filter(m=>u.done[m]).map(m=>A.modules[m].title);
  const left = p.path.filter(m=>!u.done[m]).map(m=>A.modules[m].title);
  const weak = {}; u.review.forEach(r=>{ const m = r.split(':')[0]; weak[m]=(weak[m]||0)+1 });
  const weakT = Object.entries(weak).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([m])=>A.modules[m]?A.modules[m].title:'').filter(Boolean);
  const fields = Object.entries(u.field).map(([m,f])=>'• '+A.modules[m].title+': '+f.note);
  const txt = ['تقرير أكاديمية كُن','الاسم: '+u.name+'  ('+p.role+')','المستوى: '+lv.L.name+'  ·  '+u.xp+' نقطة','طريقة التفكير: '+A.styles[u.style].name,
    'السلسلة: '+(u.streak.n||0)+' أيام','أنجز: '+done.length+' من '+p.path.length+(done.length?'  ('+done.join('، ')+')':''),
    left.length?'التالي: '+left[0]:'أنهى المسار', 'التحدي الكبير: '+(u.boss&&u.boss.won?'تغلب عليه':'لم يتغلب بعد'),
    weakT.length?'يحتاج مراجعة في: '+weakT.join('، '):'لا توجد نقاط مراجعة', fields.length?'\nمهام الميدان:\n'+fields.join('\n'):''].join('\n');
  view(`<div class="top"><button class="iconbtn" data-go="back">${ic('back')}</button></div>
    <h2>تقريرك</h2><p class="mute small">يرسل عبر واتساب إلى من تختاره  ولا يحفظ في أي خادم</p>
    <div class="card" style="white-space:pre-line;font-size:15px">${esc(txt)}</div><div class="gap"></div>
    <a class="btn primary" style="text-decoration:none" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${ic('send')} إرسال عبر واتساب</a>
    <div class="gap"></div><button class="btn ghost" data-go="copy">نسخ النص</button>`);
  bind({ back: home, copy: () => { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(()=>toast('نسخ التقرير'), ()=>toast('لم ينجح النسخ')) } });
}

/* ---------- utils ---------- */
function bind(map){ $app.querySelectorAll('[data-go]').forEach(b => { const f = map[b.dataset.go]; if(f) b.onclick = e => { e.preventDefault(); f() } }) }
function swipe(fn){ let x0 = null; const el = $app.querySelector('.lcard'); if(!el) return;
  el.addEventListener('touchstart', e => x0 = e.touches[0].clientX, {passive:true});
  el.addEventListener('touchend', e => { if(x0===null) return; const dx = e.changedTouches[0].clientX - x0; if(dx > 60) fn(); x0 = null }, {passive:true}) }

/* deep link ?me=key reopens a person directly */
DB.cur && DB.p[DB.cur] ? home() : splash();
})();
