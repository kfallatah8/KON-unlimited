/* FLOW · Junior × Shadow — the sea engine + page logic */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const H=document.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const Q=new URLSearchParams(location.search);
const lang=()=>H.lang;
const T=(en,ar)=>`<span class="ar">${ar}</span><span class="en">${en}</span>`;

/* ---------- themes ---------- */
const THEMES={
  dark:{bg:'#05080A',deep:[.02,.03,.04],mid:[.055,.165,.2],light:[.25,.78,.84],jr:[.5,.9,.94],sh:[.95,.65,.78],acc:[.25,.78,.84]},
  teal:{bg:'#04262A',deep:[.016,.15,.165],mid:[.043,.29,.31],light:[.37,.89,.82],jr:[.66,.96,.92],sh:[.96,.7,.81],acc:[.37,.89,.82]},
  emerald:{bg:'#03241B',deep:[.012,.14,.105],mid:[.04,.29,.21],light:[.18,.75,.54],jr:[.62,.91,.78],sh:[.9,.72,.94],acc:[.18,.75,.54]}
};
let theme=Q.get('theme')||localStorage.getItem('fl-theme')||'dark'; if(!THEMES[theme])theme='dark';
const cur={deep:[...THEMES[theme].deep],mid:[...THEMES[theme].mid],light:[...THEMES[theme].light],jr:[...THEMES[theme].jr],sh:[...THEMES[theme].sh]};
function setTheme(t,save){theme=t;H.dataset.theme=t;$('meta[name=theme-color]').content=THEMES[t].bg;
  $$('.drop').forEach(d=>d.setAttribute('aria-checked',String(d.dataset.t===t)));if(save)localStorage.setItem('fl-theme',t);
  if(save){const u=new URL(location);u.searchParams.set('theme',t);history.replaceState(null,'',u)}}
setTheme(theme,false);
$$('.drop').forEach(d=>d.addEventListener('click',()=>setTheme(d.dataset.t,true)));

/* ---------- language ---------- */
const PH={ar:{bar:'مثال: الحلم مو بعيد  هو بس ورا الدار',barname:'اسمك أو حسابك (اختياري)',name:'الاسم',contact:'واتساب أو إيميل',city:'مدينتك'},
          en:{bar:'e.g. The dream was never far  it was right behind the door of my dar',barname:'Your name or handle (optional)',name:'Name',contact:'WhatsApp or email',city:'Your city'}};
function setLang(l,save){H.lang=l;H.dir=l==='ar'?'rtl':'ltr';const p=PH[l];
  $('#bar').placeholder=p.bar;$('#barname').placeholder=p.barname;
  const f=$('#join');f.name.placeholder=p.name;f.contact.placeholder=p.contact;f.city.placeholder=p.city;
  if(save){localStorage.setItem('fl-lang',l);const u=new URL(location);u.searchParams.set('lang',l);history.replaceState(null,'',u)}}
setLang(Q.get('lang')||localStorage.getItem('fl-lang')||'ar',false);
$('#lang').addEventListener('click',()=>setLang(lang()==='ar'?'en':'ar',true));

/* ---------- content ---------- */
const CH=[
 ['06:00','The calm before','الهدوء اللي قبل','Still water and a plan nobody believes in yet. Where the story starts.','موية ساكنة وخطة محد مصدّقها لسه. من هنا تبدأ القصة',0,'Dreamy · piano','حالم · بيانو'],
 ['09:00','Money','فلوس','A dopamine rush on a fast tempo that slides with no cut into slow cold old-money jazz. Fast money against real worth.','دوبامين على إيقاع سريع ينزلق بدون قطع لجاز بطيء وبارد. الفلوس السريعة قدّام القيمة الحقيقية',1,'Afro · techno → jazz','أفرو · تكنو ← جاز'],
 ['12:00','The chase','المطاردة','Two voices running after the same thing and finishing each other’s lines on the way.','صوتين يجروا ورا نفس الشي ويكمّلوا سطور بعض وهم ماشيين',0,'Latin · hip-hop','لاتيني · هيب هوب'],
 ['15:00','Bars','بار','A rhyme challenge on one sound: bar dar nar jar aar. Built so anyone can join in.','تحدّي قافية على صوت واحد: بار دار نار جار عار. معمولة عشان أي أحد يدخل',1,'Hip-hop · trap','هيب هوب · تراب'],
 ['18:00','The turn','الانعطافة','The weight shows up. The melody does not leave.','التقل يبان والنغمة ما تمشي',0,'Blues · guitar','بلوز · جيتار'],
 ['21:00','Under the surface','تحت السطح','The dark part told softly. Where the negative becomes fuel.','الجزء المظلم بهدوء. وين السلبي يصير وقود',0,'Dark · strings','مظلم · وتريات'],
 ['00:00','Choir','الكورال','The angelic part. Many voices and one answer.','الجزء الملائكي. أصوات كتير وجواب واحد',0,'Choir · symphonic','كورال · سيمفوني'],
 ['03:00','Know your worth','اعرف قيمتك','The lesson lands. You were never as small as they said.','الدرس يوصل. عمرك ما كنت صغير زي ما قالوا',0,'Soul · qanun','سول · قانون']];
const toAr=s=>s.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
$('#tide').innerHTML=CH.map((c,i)=>`<li class="rv" style="--d:${(i%4)*.08}s"><button type="button" class="glass" data-i="${i}"><time>${T(c[0],toAr(c[0]))}</time><strong>${T(c[1],c[2])}</strong><small class="${c[5]?'idea':''}">${c[5]?T('Idea from the studio','فكرة من الاستوديو'):T('Title to come','الاسم جاي')}</small></button></li>`).join('');
const dlg=$('#chdlg');
$$('#tide button').forEach(b=>b.addEventListener('click',()=>{const c=CH[b.dataset.i];
  $('#cht').innerHTML=T(c[0],toAr(c[0]));$('#chh').innerHTML=T(c[1],c[2]);$('#chp').innerHTML=T(c[3],c[4]);$('#chw').innerHTML=T('Weather · '+c[6],'الطقس · '+c[7]);
  dlg.showModal?dlg.showModal():dlg.setAttribute('open','')}));
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

/* genres: id, en, ar, speed, chop, tint, note(en), note(ar) */
const G=[
 ['afro','Afro','أفرو',1,.55,[1.06,1,.94],'Home base. Warm and rolling and made for moving.','الأساس. دافي ومتدحرج ومعمول للحركة'],
 ['hiphop','Hip-hop','هيب هوب',.95,.5,[1,1,1],'The spine. Words first and the rhythm under them.','العمود. الكلام أول والإيقاع تحته'],
 ['latin','Latin','لاتيني',1.15,.75,[1.12,.98,.9],'Heat and swing. The waves start to dance.','حرارة وتمايل. والموج يبدأ يرقص'],
 ['jazz','Jazz','جاز',.6,.25,[.9,.92,1.1],'Slow and cool. Old money on a quiet night.','بطيء وبارد. فلوس قديمة في ليلة هادية'],
 ['blues','Blues','بلوز',.55,.35,[.8,.9,1.18],'Deep blue. The weight you carry.','أزرق غامق. التقل اللي تشيله'],
 ['trap','Trap','تراب',1.25,.9,[.85,.85,1],'Fast hats and sharp edges. The rush.','هايهات سريعة وحواف حادة. الاندفاع'],
 ['dreamy','Dreamy','حالم',.5,.2,[1.05,.95,1.12],'Half asleep and half awake. A lucid dream.','نص نايم ونص صاحي. حلم واعي'],
 ['choir','Choir','كورال',.45,.15,[1.12,1.1,1.05],'Many voices and one answer.','أصوات كتير وجواب واحد'],
 ['techno','Techno','تكنو',1.45,1,[.82,1,1.12],'The pulse of the city at 3 a.m.','نبض المدينة الساعة تلاتة الفجر'],
 ['soul','Soul','سول',.75,.35,[1.1,1,.92],'Honest. Nothing to hide.','صادق. ما عنده شي يخبيه'],
 ['qanun','Qanun','قانون',.7,.3,[1.06,1.04,.95],'Our own strings shining.','أوتارنا إحنا تلمع'],
 ['simsim','Simsimiyya','سمسمية',.85,.45,[.95,1.06,1.04],'Red Sea strings and salt in the air.','أوتار البحر الأحمر والملح في الهوا']];
const mood={speed:1,chop:.5,tint:[1,1,1]},moodT={speed:1,chop:.5,tint:[1,1,1]};
$('#chips').innerHTML=G.map((g,i)=>`<button type="button" class="chip rv" style="--d:${i*.04}s" data-g="${i}" aria-pressed="false">${T(g[1],g[2])}</button>`).join('');
$$('.chip').forEach(b=>b.addEventListener('click',()=>{const g=G[b.dataset.g];
  $$('.chip').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  moodT.speed=g[3];moodT.chop=g[4];moodT.tint=g[5];$('#now').innerHTML=T(g[6],g[7]);
  ripple(.5,.5,1.4);Sound.genre(g[3]);}));

/* cities */
const CITIES=[['Jeddah','جدة'],['Riyadh','الرياض'],['Al Khobar','الخبر'],['Madinah','المدينة'],['Abha','أبها'],['Dubai','دبي'],['Doha','الدوحة'],['Cairo','القاهرة']];
$('#coast').innerHTML=CITIES.map((c,i)=>`<button type="button" class="city" aria-pressed="false" data-c="${i}"><i></i>${T(c[0],c[1])}</button>`).join('');
let city=null;
$$('.city').forEach(b=>b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';
  $$('.city').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',String(on));
  city=on?CITIES[b.dataset.c]:null;
  $('#citymsg').innerHTML=city?T(`${city[0]} is lit. Join the circle below to count your vote.`,`نوّرت ${city[1]}. انضم للدائرة تحت عشان ينحسب صوتك`):'';
  if(city){const f=$('#join');f.city.value=lang()==='ar'?city[1]:city[0];f.querySelector('[value=show]').checked=true}}));
$$('[data-want]').forEach(a=>a.addEventListener('click',()=>{const v=a.dataset.want;const c=$('#join').querySelector(`[value=${v}]`);if(c)c.checked=true}));

/* join (preview: stored on this device only) */
$('#join').addEventListener('submit',e=>{e.preventDefault();const f=e.target;
  if(!f.name.value.trim()||!f.contact.value.trim()){$('#joinmsg').innerHTML=T('Add your name and a way to reach you.','اكتب اسمك وطريقة نوصل لك فيها');return}
  const rec={name:f.name.value.trim(),contact:f.contact.value.trim(),city:f.city.value.trim(),want:$$('#join [name=w]:checked').map(x=>x.value),t:Date.now(),lang:lang(),theme};
  try{const a=JSON.parse(localStorage.getItem('fl-circle')||'[]');a.push(rec);localStorage.setItem('fl-circle',JSON.stringify(a))}catch(_){}
  $('#joinmsg').innerHTML=T(`Welcome to the circle ${rec.name.split(' ')[0]}. You will hear it first.`,`حيّاك في الدائرة يا ${rec.name.split(' ')[0]}. أول ما يطلع تسمعه قبل الكل`);
  ripple(.5,.6,1.8);Sound.answer();f.reset();});

/* ---------- Bars challenge card ---------- */
const strip=s=>s.replace(/[\u064B-\u065F\u0670]/g,'').replace(/[^\p{L}\s]/gu,' ').trim();
function rhymes(s){const w=strip(s).split(/\s+/).pop()||'';return /ار$|ارر$|اره$/.test(w)||/ar(e|r)?$/i.test(w)}
$('#barform').addEventListener('submit',async e=>{e.preventDefault();const t=$('#bar').value.trim();
  if(!t){$('#barmsg').innerHTML=T('Write your bar first.','اكتب سطرك أول');return}
  if(!rhymes(t)){$('#barmsg').innerHTML=T('Almost. End it on the “-ar” sound.','قربت. خلّ آخر كلمة تنتهي على «ار»');return}
  $('#barmsg').innerHTML='';await document.fonts.ready;const url=await makeCard(t,$('#barname').value.trim());
  $('#cardimg').src=url;$('#cardsave').href=url;$('#cardout').hidden=false;$('#cardimg').alt=t;ripple(.5,.5,1.6);Sound.answer();
  $('#cardout').scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})});
function makeCard(text,name){return new Promise(res=>{const W=1080,Hh=1920,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');
  const img=new Image();img.onload=()=>{const s=Math.max(W/img.width,Hh/img.height);x.drawImage(img,(W-img.width*s)/2,(Hh-img.height*s)/2,img.width*s,img.height*s);
    const th=THEMES[theme],g=x.createLinearGradient(0,0,0,Hh);g.addColorStop(0,th.bg+'cc');g.addColorStop(.5,th.bg+'88');g.addColorStop(1,th.bg+'ee');x.fillStyle=g;x.fillRect(0,0,W,Hh);
    const cs=getComputedStyle(H),jr=cs.getPropertyValue('--jr').trim(),sh=cs.getPropertyValue('--sh').trim(),gold=cs.getPropertyValue('--gold').trim();
    x.textAlign='center';x.fillStyle='#fff';x.font='300 64px "Cormorant Garamond"';x.letterSpacing='18px';x.fillText('JUNIOR × SHADOW',W/2,230);
    const gr=x.createLinearGradient(200,0,880,0);gr.addColorStop(0,jr);gr.addColorStop(1,sh);x.fillStyle=gr;x.font='300 170px "Cormorant Garamond"';x.letterSpacing='24px';x.fillText('FLOW',W/2+12,420);
    x.letterSpacing='0px';x.fillStyle=gold;x.font='500 58px "El Messiri"';x.fillText('تحدّي بار',W/2,600);
    const ar=/[\u0600-\u06FF]/.test(text);x.direction=ar?'rtl':'ltr';x.fillStyle='#fff';x.font=(ar?'500 82px "El Messiri"':'italic 400 88px "Cormorant Garamond"');
    const words=text.split(/\s+/),lines=[];let l='';for(const w of words){const tst=l?l+' '+w:w;if(x.measureText(tst).width>880&&l){lines.push(l);l=w}else l=tst}lines.push(l);
    const lh=ar?130:112,y0=Hh/2+80-(lines.length-1)*lh/2;x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=30;lines.forEach((ln,i)=>x.fillText(ln,W/2,y0+i*lh));x.shadowBlur=0;
    if(name){x.direction='ltr';x.fillStyle=jr;x.font='500 50px Manrope';x.fillText('— '+name,W/2,y0+lines.length*lh+40)}
    x.direction='rtl';x.fillStyle=gold;x.font='500 48px "El Messiri"';x.fillText('#تحدي_بار  #FLOW',W/2,Hh-200);
    x.direction='ltr';x.fillStyle='rgba(255,255,255,.6)';x.font='500 30px Manrope';x.letterSpacing='10px';x.fillText('KON TALENT',W/2,Hh-120);
    res(c.toDataURL('image/png'))};img.src=(window.__seaShot&&window.__seaShot())||'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%229%22 height=%2216%22%3E%3Crect width=%229%22 height=%2216%22 fill=%22%230B2A33%22/%3E%3C/svg%3E'})}

/* ---------- reveal ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv').forEach(el=>io.observe(el));
$$('.word span').forEach((s,i)=>s.style.setProperty('--i',i));

/* ---------- sound (off by default, all generated) ---------- */
const Sound=(()=>{let ctx,master,on=false,pad=[],surf;
  const notes=[523.25,587.33,659.25,783.99,880];
  function init(){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
    // surf: pink-ish noise through a slow breathing low-pass
    const n=ctx.sampleRate*4,buf=ctx.createBuffer(2,n,ctx.sampleRate);
    for(let c=0;c<2;c++){const d=buf.getChannelData(c);let b0=0,b1=0,b2=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;b0=.997*b0+w*.029;b1=.985*b1+w*.032;b2=.95*b2+w*.048;d[i]=(b0+b1+b2)*.5}}
    surf=ctx.createBufferSource();surf.buffer=buf;surf.loop=true;const sf=ctx.createBiquadFilter();sf.type='lowpass';sf.frequency.value=700;sf.Q.value=.4;
    const sg=ctx.createGain();sg.gain.value=.0;surf.connect(sf).connect(sg).connect(master);surf.start();
    const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.11;lg.gain.value=.22;lfo.connect(lg).connect(sg.gain);sg.gain.value=.26;lfo.start();
    const lf2=ctx.createOscillator(),l2g=ctx.createGain();lf2.frequency.value=.11;l2g.gain.value=500;lf2.connect(l2g).connect(sf.frequency);lf2.start();
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(master);
    [130.81,196,246.94].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=i?'sine':'triangle';o.frequency.value=f;o.detune.value=(i-1)*6;g.gain.value=.04;o.connect(g).connect(lp);o.start();pad.push(o)})}
  function bell(f,pan){if(!on)return;const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():null;o.type='sine';o.frequency.value=f;
    g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(.06,ctx.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+2.4);
    if(p){p.pan.value=pan;o.connect(g).connect(p).connect(master)}else o.connect(g).connect(master);o.start();o.stop(ctx.currentTime+2.5)}
  return{toggle(){if(!ctx)init();on=!on;ctx.resume();master.gain.setTargetAtTime(on?.9:0,ctx.currentTime,.6);return on},
    call(){bell(notes[Math.random()*5|0],-.5)},answer(){bell(notes[Math.random()*5|0]*.75,.5)},
    storm(v){if(!ctx)return;if(!this._r){const n=ctx.sampleRate*3,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=.995*l+(Math.random()*2-1)*.05;d[i]=l*3}
      const s=ctx.createBufferSource();s.buffer=b;s.loop=true;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=160;const g=ctx.createGain();g.gain.value=0;s.connect(f).connect(g).connect(master);s.start();this._r=g}
      this._r.gain.setTargetAtTime(v*v*1.4,ctx.currentTime,.4)},
    genre(s){if(ctx)pad.forEach((o,i)=>o.frequency.setTargetAtTime([130.81,196,246.94][i]*(s>1.1?1.122:s<.7?.891:1),ctx.currentTime,.8))}}})();
$('#snd').addEventListener('click',e=>{const on=Sound.toggle();e.currentTarget.setAttribute('aria-pressed',String(on))});

/* ---------- header ---------- */
addEventListener('scroll',()=>$('.top').classList.toggle('solid',scrollY>40),{passive:true});

/* ---------- the sea (WebGL ocean + the tsunami) ---------- */
$('#toCalm')?.addEventListener('click',()=>scrollTo({top:0,behavior:RM?'auto':'smooth'}));
const cvs=$('#sea');
const gl=cvs.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
const rips=[];function ripple(x,y,s=1){rips.push([x,y,performance.now()/1000,s]);if(rips.length>6)rips.shift()}
window.__ripple=ripple;window.__seaShot=()=>{try{return cvs.toDataURL('image/jpeg',.9)}catch(_){return null}};

const secs=$$('main>section');let dayT=0,orbMode='wake',stormT=0;
function readSection(){const mid=innerHeight*.5;let best=secs[0],bd=1e9;
  for(const s of secs){const r=s.getBoundingClientRect();const d=r.top<=mid&&r.bottom>=mid?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid));if(d<bd){bd=d;best=s}}
  const i=secs.indexOf(best),r=best.getBoundingClientRect(),f=Math.min(1,Math.max(0,(mid-r.top)/r.height)),nx=secs[i+1]||best,k=Math.max(0,f-.5)*2;
  dayT=+best.dataset.day+(+nx.dataset.day-+best.dataset.day)*k;orbMode=best.dataset.orbs;
  // the tsunami: starts with the lesson, towers over the footer
  const L=$('#lesson').getBoundingClientRect().top+scrollY-innerHeight*.6,E=document.documentElement.scrollHeight-innerHeight;
  stormT=Math.min(1,Math.max(0,(scrollY-L)/Math.max(1,E-L)));}
addEventListener('scroll',readSection,{passive:true});addEventListener('resize',readSection);readSection();
if(!gl){return}

const VS=`attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS=`precision highp float;varying vec2 uv;
uniform float time,day,storm,chop,speed,merge,flash;uniform vec3 deep,mid,light,tint,jr,sh;uniform vec4 rip[6];uniform vec3 oJ,oS;uniform vec2 res;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return -1.+2.*mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*(vn(p)*.5+.5);p=p*2.02+vec2(1.7,9.2);a*=.5;}return s;}
const mat2 om=mat2(1.6,1.2,-1.2,1.6);
float T,camZ,D,HT;
float oct(vec2 p,float c){p+=vn(p);vec2 w=1.-abs(sin(p));vec2 s=abs(cos(p));w=mix(w,s,w);return pow(1.-pow(w.x*w.y,.65),c);}
float sea(vec2 q,int it){float f=.16,a=.55*(.75+chop*.5),c=4.,h=0.;vec2 p=q;p.x*=.75;
  for(int i=0;i<5;i++){if(i>=it)break;float d=oct((p+T*.8)*f,c)+oct((p-T*.8)*f,c);h+=d*a;p*=om;f*=1.9;a*=.22;c=mix(c,1.,.2);}return h;}
float zfront(float x){return camZ-D+5.*sin(x*.021+1.3)+3.*sin(x*.047);}
float tsu(vec2 p){if(HT<.05)return 0.;float s=p.y-zfront(p.x);
  float face=mix(7.,13.,1.-storm),back=70.;float pr=s>0.?exp(-s*s/(face*face)):exp(-s*s/(back*back));
  float lat=.86+.3*fbm(vec2(p.x*.018+T*.03,3.1));return HT*lat*pr;}
float hgt(vec2 p,int it){return sea(p,it)+tsu(p);}
vec3 sunDir(){float a=mix(.06,.5,smoothstep(0.,.45,day))-smoothstep(.55,.92,day)*.46;return normalize(vec3(.3,max(a,.015),-1.));}
vec3 skyCol(vec3 rd){float d=day;vec3 sd=sunDir();
  vec3 tD=vec3(.46,.52,.74),hD=vec3(1.,.8,.74),tN=vec3(.26,.5,.78),hN=vec3(.78,.9,.95),tG=vec3(.3,.34,.58),hG=vec3(1.,.72,.48),tK=vec3(.04,.05,.13),hK=vec3(.36,.26,.42);
  vec3 top=d<.3?mix(tD,tN,d/.3):d<.62?mix(tN,tG,(d-.3)/.32):mix(tG,tK,clamp((d-.62)/.32,0.,1.));
  vec3 hor=d<.3?mix(hD,hN,d/.3):d<.62?mix(hN,hG,(d-.3)/.32):mix(hG,hK,clamp((d-.62)/.32,0.,1.));
  top=mix(top,light*.55,.18);hor=mix(hor,light,.12);
  float y=max(rd.y,0.);vec3 c=mix(hor,top,pow(y,.45));
  float sdot=max(dot(rd,sd),0.);c+=vec3(1.,.86,.66)*(pow(sdot,900.)*4.+pow(sdot,40.)*.14+pow(sdot,6.)*.08)*(1.-storm);
  vec2 cp=rd.xz/(rd.y+.06);float cl=smoothstep(.55,.9,fbm(cp*.35+vec2(T*.006,0.)));c=mix(c,mix(hor,vec3(1.),.5),cl*.35*smoothstep(.02,.2,rd.y)*(1.-storm));
  vec2 sp2=rd.xz/(rd.y+.25);float sc=fbm(sp2*1.3+vec2(T*.05,T*.012)+.4*vec2(fbm(sp2*2.+T*.03),0.));vec3 st=mix(vec3(.008,.012,.02),vec3(.16,.19,.23),smoothstep(.3,.85,sc))*(1.+flash*7.*sc);
  st=mix(st,vec3(.05,.065,.075)*(1.+flash*3.),exp(-y*9.));return mix(c,st,smoothstep(.05,.55,storm));}
void main(){
  vec2 asp=vec2(res.x/res.y,1.);vec2 q=uv;
  for(int i=0;i<6;i++){vec4 r=rip[i];if(r.w<=0.)continue;float age=time-r.z;if(age<0.||age>4.)continue;
    vec2 d=(uv-r.xy)*asp;float l=length(d);float fr=age*.3;q+=normalize(d+1e-4)/asp*sin((l-fr)*60.)*exp(-abs(l-fr)*12.)*exp(-age*.9)*r.w*.006;}
  T=time*speed;camZ=-T*1.6;D=mix(420.,46.,pow(storm,.7));HT=smoothstep(0.,.15,storm)*mix(10.,33.,smoothstep(.05,1.,storm));
  float bob=.18*sin(T*.55)+.07*sin(T*1.27);float roll=.018*sin(T*.41)+.006*sin(T*1.1);
  vec3 ro=vec3(0.,3.2+bob,camZ);
  vec2 sc=(q-.5)*asp;sc=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*sc;
  vec3 rd=normalize(vec3(sc,-1.7));float pitch=-.075+.52*smoothstep(.45,1.,storm)+.012*sin(T*.37);
  rd.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*rd.yz;
  float t=.5,tp=.5;bool hit=false;float k=mix(.6,.18,smoothstep(0.,.3,storm));
  for(int i=0;i<150;i++){vec3 p=ro+rd*t;float h=p.y-hgt(p.xz,3);
    if(h<0.){float a=tp,b=t;for(int j=0;j<7;j++){float m=.5*(a+b);vec3 pm=ro+rd*m;if(pm.y-hgt(pm.xz,3)<0.)b=m;else a=m;}t=b;hit=true;break;}
    if(h<.0015*t){hit=true;break;}float sF0=p.z-zfront(p.x);tp=t;t+=max(h*(sF0>-6.&&sF0<30.?k:.6),.004*t+.02);if(t>1400.)break;}
  if(!hit&&rd.y<0.){hit=true;t=min(1400.,(ro.y-.8)/-rd.y);}
  vec3 sd=sunDir();vec3 c;
  if(!hit){c=skyCol(rd);}else{
    vec3 p=ro+rd*t;float e=.01+t*.0015;float h0=hgt(p.xz,5);
    vec3 n=normalize(vec3(h0-hgt(p.xz+vec2(e,0.),5),e,h0-hgt(p.xz+vec2(0.,e),5)));
    float th=tsu(p.xz);float up=clamp(th/max(HT,.01),0.,1.);float sF=p.z-zfront(p.x);
    vec3 base=mix(vec3(0.,.08,.15),deep*1.3+vec3(0.,.03,.04),.55);vec3 wc=mix(vec3(.44,.56,.4),mid*.9+light*.35,.45);
    float fr=clamp(1.-dot(n,-rd),0.,1.);fr=pow(fr,3.)*.55;
    vec3 rf=reflect(rd,n);rf.y=abs(rf.y);vec3 refl=skyCol(rf);
    float dif=pow(dot(n,sd)*.4+.6,80.);vec3 refr=base+dif*wc*.12;
    c=mix(refr,refl,fr);
    float at=max(1.-t*t*.00002,0.);c+=wc*clamp(p.y-th-.6,0.,2.)*.16*at*(1.-storm*.7);
    float sp=pow(max(dot(rf,sd),0.),60.)*(1.-storm);c+=vec3(1.,.95,.85)*sp*(.9+.6*sin(time*9.+p.x*3.)*sin(time*7.+p.z*4.));
    c+=vec3(1.,.97,.9)*pow(max(dot(rf,sd),0.),900.)*3.*(1.-storm);
    // the giant wave: black glass face, green light through the lip, foam tearing down
    float isF=smoothstep(.05,.4,up)*step(0.,sF+2.);
    vec3 faceC=mix(vec3(.003,.014,.018),vec3(.02,.12,.11)+light*.05,pow(up,6.))*(1.+flash*3.);
    c=mix(c,faceC+refl*fr*.6,isF*smoothstep(.1,.6,storm));
    float streak=smoothstep(.5,.85,fbm(vec2(p.x*.22,p.y*.04+T*.9)))*smoothstep(.25,.85,up);
    float lip=smoothstep(.8,.97,up)*smoothstep(.15,.55,fbm(vec2(p.x*.35+T*.4,p.y*.6)));
    vec3 foam=vec3(.74,.8,.82)*(.55+flash*2.5)+.12;
    c=mix(c,foam,clamp(streak*.55+lip,0.,1.)*smoothstep(.1,.5,storm));
    float fogA=1.-exp(-t*mix(.0022,.004,storm));vec3 fogC=skyCol(normalize(vec3(rd.x,.015,rd.z)));c=mix(c,fogC,fogA*(1.-isF*.85));}
  // spray in the air as it towers over you
  float spr=smoothstep(.65,1.,storm)*fbm(vec2(uv.x*4.,uv.y*2.-time*.6));c=mix(c,vec3(.55,.6,.62)*(.5+flash*2.),spr*.22);
  c=pow(max(c,0.),vec3(.78))*tint;
  for(int k=0;k<2;k++){vec3 o=k==0?oJ:oS;vec3 col=k==0?jr:sh;vec2 d=(uv-o.xy)*asp;float l=length(d);
    c+=col*(exp(-l*l*500.)*(.18+o.z*.6)+exp(-l*l*5000.)*.6+exp(-l*22.)*.04*(1.+o.z))*(1.-merge*.2)*(1.-storm*.75);}
  vec2 v=(uv-.5)*asp;c*=1.-dot(v,v)*(.4+storm*.6);c+=(h1(uv*res+fract(time))-.5)*.02;
  gl_FragColor=vec4(c,1.);}`;
function sh_(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o}
const pr=gl.createProgram();gl.attachShader(pr,sh_(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh_(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
const U={};['time','day','storm','chop','speed','merge','flash','deep','mid','light','tint','jr','sh','rip','oJ','oS','res'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
let scale=.5;function size(){const dpr=Math.min(devicePixelRatio||1,2);scale=innerWidth>900?.45:.5;cvs.width=Math.round(innerWidth*dpr*scale);cvs.height=Math.round(innerHeight*dpr*scale);gl.viewport(0,0,cvs.width,cvs.height)}
addEventListener('resize',size);size();

const orb={J:{x:.2,y:.2,p:0},S:{x:.8,y:.25,p:0}};let merge=0;
const MODES={wake:[[.2,.2],[.8,.25]],talk:[[.14,.11],[.86,.15]],float:[[.1,.08],[.9,.84]],far:[[.1,.09],[.9,.12]],merge:[[.485,.13],[.515,.13]]};
addEventListener('pointerdown',e=>{if(e.target.closest('button,a,input,textarea,label,dialog,.glass,.shelf'))return;
  const x=e.clientX/innerWidth,y=1-e.clientY/innerHeight;ripple(x,y,1.2);
  for(const k of['J','S']){const o=orb[k];if(Math.hypot((x-o.x)*innerWidth/innerHeight,y-o.y)<.12){o.p=1;k==='J'?Sound.call():Sound.answer()}}});
let lastCall=0,pending=null,dayF=dayT,stormF=stormT,flash=0,nextFlash=0;const t0=performance.now();let shown=false;
function frame(now){requestAnimationFrame(frame);if(document.hidden)return;const t=(now-t0)/1000,dt=Math.min(.05,(now-(frame.l||now))/1000);frame.l=now;
  if(window.__dbg){dayT=__dbg[0];stormT=__dbg[1];}
  dayF+=(dayT-dayF)*Math.min(1,dt*2);stormF+=(stormT-stormF)*Math.min(1,dt*1.6);
  for(const k in mood)if(k!=='tint')mood[k]+=(moodT[k]-mood[k])*Math.min(1,dt*1.5);mood.tint=mood.tint.map((v,i)=>v+(moodT.tint[i]-v)*Math.min(1,dt*1.5));
  const th=THEMES[theme];['deep','mid','light','jr','sh'].forEach(k=>cur[k]=cur[k].map((v,i)=>v+(th[k][i]-v)*Math.min(1,dt*3)));
  const md=MODES[orbMode]||MODES.wake;merge+=((orbMode==='merge'?1:0)-merge)*Math.min(1,dt*1.2);
  ['J','S'].forEach((k,i)=>{const o=orb[k],tg=md[i],w=RM?0:1;const nx=tg[0]+.025*Math.sin(t*.31+i*2)*w,ny=tg[1]+.03*Math.sin(t*.23+i*3.1)*w;
    o.x+=(nx-o.x)*Math.min(1,dt*.9);o.y+=(ny-o.y)*Math.min(1,dt*.9);o.p*=Math.pow(.25,dt)});
  if(!RM&&stormF<.3&&t-lastCall>6.5){lastCall=t;orb.J.p=1;ripple(orb.J.x,orb.J.y,.7);Sound.call();pending=t+1.1}
  if(pending&&t>pending){pending=null;orb.S.p=1;ripple(orb.S.x,orb.S.y,.7);Sound.answer()}
  // lightning when the wave is close
  if(!RM&&stormF>.55&&t>nextFlash){flash=1;nextFlash=t+2.5+Math.random()*4}flash*=Math.pow(.02,dt);
  Sound.storm(stormF);document.body.classList.toggle('storm',stormF>.45);
  gl.uniform1f(U.time,RM?12:t);gl.uniform1f(U.day,dayF);gl.uniform1f(U.storm,stormF);gl.uniform1f(U.chop,mood.chop+stormF*.8);gl.uniform1f(U.speed,RM?0:.75*mood.speed*(1+stormF*.6));
  gl.uniform1f(U.merge,merge);gl.uniform1f(U.flash,flash*(.6+.4*Math.random()));gl.uniform3fv(U.deep,cur.deep);gl.uniform3fv(U.mid,cur.mid);gl.uniform3fv(U.light,cur.light);
  gl.uniform3fv(U.tint,mood.tint);gl.uniform3fv(U.jr,cur.jr);gl.uniform3fv(U.sh,cur.sh);
  const ra=new Float32Array(24);rips.forEach((r,i)=>{ra.set([r[0],r[1],r[2]-t0/1000,r[3]],i*4)});gl.uniform4fv(U.rip,ra);
  gl.uniform3f(U.oJ,orb.J.x,orb.J.y,orb.J.p);gl.uniform3f(U.oS,orb.S.x,orb.S.y,orb.S.p);gl.uniform2f(U.res,cvs.width,cvs.height);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!shown){shown=true;$('#poster').classList.add('off')}}
requestAnimationFrame(frame);
})();
