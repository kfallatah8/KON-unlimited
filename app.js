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
    genre(s){if(ctx)pad.forEach((o,i)=>o.frequency.setTargetAtTime([130.81,196,246.94][i]*(s>1.1?1.122:s<.7?.891:1),ctx.currentTime,.8))}}})();
$('#snd').addEventListener('click',e=>{const on=Sound.toggle();e.currentTarget.setAttribute('aria-pressed',String(on))});

/* ---------- header ---------- */
addEventListener('scroll',()=>$('.top').classList.toggle('solid',scrollY>40),{passive:true});

/* ---------- the sea (WebGL, fully generated) ---------- */
const cvs=$('#sea');
const gl=cvs.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
const rips=[];function ripple(x,y,s=1){rips.push([x,y,performance.now()/1000,s]);if(rips.length>6)rips.shift()}
window.__ripple=ripple;window.__seaShot=()=>{try{return cvs.toDataURL('image/jpeg',.9)}catch(_){return null}};

const secs=$$('main>section');let depthT=.08,dayT=0,orbMode='wake';
function readSection(){const mid=innerHeight*.5;let best=secs[0],bd=1e9;
  for(const s of secs){const r=s.getBoundingClientRect();const d=r.top<=mid&&r.bottom>=mid?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid));if(d<bd){bd=d;best=s}}
  const i=secs.indexOf(best),r=best.getBoundingClientRect(),f=Math.min(1,Math.max(0,(mid-r.top)/r.height)),nx=secs[i+1]||best,k=Math.max(0,f-.5)*2;
  dayT=+best.dataset.day+(+nx.dataset.day-+best.dataset.day)*k;depthT=+best.dataset.depth+(+nx.dataset.depth-+best.dataset.depth)*k;orbMode=best.dataset.orbs}
addEventListener('scroll',readSection,{passive:true});readSection();
if(!gl){return}

const VS=`attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS=`precision highp float;varying vec2 uv;
uniform float time,depth,chop,speed,night,merge,expo,sat,con,themeAmt;
uniform vec3 deep,mid,light,tint,jr,sh;uniform vec4 rip[6];uniform vec3 oJ,oS;uniform vec2 res;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;vec2 id=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(i+g);vec2 r=g+o-f;float d=dot(r,r);
    if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}
  return vec3(sqrt(d1),sqrt(d2),h1(id));}
// pebbles: soft pillows following each stone's shape, gaps in shadow
vec3 pebbles(vec2 p){vec2 w=p+.6*vec2(fbm(p*.7),fbm(p*.7+5.));
  vec3 v=vor(w);vec3 vx=vor(w+vec2(.015,0.)),vy=vor(w+vec2(0.,.015));
  float hgt=sqrt(smoothstep(0.,.5,v.y-v.x)),hx=sqrt(smoothstep(0.,.5,vx.y-vx.x)),hy=sqrt(smoothstep(0.,.5,vy.y-vy.x));
  vec3 nn=normalize(vec3(hgt-hx,hgt-hy,.035));float dif=clamp(dot(nn,normalize(vec3(-.4,.6,.7))),0.,1.);
  float t=v.z;vec3 base=t<.4?vec3(.1,.11,.12):t<.62?vec3(.26,.29,.17):t<.8?vec3(.45,.43,.36):vec3(.17,.21,.2);
  base*=.7+.55*fbm(w*6.+v.z*9.);
  vec3 c=base*(.3+.95*dif)*(.25+.75*smoothstep(0.,.12,v.y-v.x));
  return c;}
float caust(vec2 p,float t){vec2 q=p+.9*vec2(fbm(p*.9+t*.15),fbm(p*.9-t*.12+3.))-.45;
  vec3 a=vor(q+vec2(t*.21,t*.13)),b=vor(q*1.6+vec2(-t*.17,t*.19)+4.);
  float ca=1.-smoothstep(0.,.09,a.y-a.x),cb=1.-smoothstep(0.,.08,b.y-b.x);return pow(ca,2.4)*.75+pow(cb,2.8)*.45;}
void main(){
  vec2 asp=vec2(res.x/res.y,1.);vec2 p=uv*asp;float t=time*speed;
  // water surface normal: soft swell + caustic-driven micro relief + ripples
  vec2 q=p*2.2;vec2 n=vec2(fbm(q+vec2(t*.22,t*.1))-fbm(q+vec2(.04,0.)+vec2(t*.22,t*.1)),fbm(q+vec2(-t*.16,t*.18))-fbm(q+vec2(0.,.04)+vec2(-t*.16,t*.18)))*(2.+chop*3.);
  for(int i=0;i<6;i++){vec4 r=rip[i];if(r.w<=0.)continue;float age=time-r.z;if(age<0.||age>4.)continue;
    vec2 d=(uv-r.xy)*asp;float l=length(d);float fr=age*.3;n+=normalize(d+1e-4)*sin((l-fr)*60.)*exp(-abs(l-fr)*12.)*exp(-age*.9)*r.w*.6;}
  for(int k=0;k<2;k++){vec3 o=k==0?oJ:oS;vec2 d=(uv-o.xy)*asp;float l=length(d);n-=d*smoothstep(.08,0.,l)*3.;}
  float wd=clamp(depth*1.05+(uv.y-.5)*.25,0.,1.); // deeper toward the top, and with the story
  vec2 bp=p*8.5+n*(.05+.08*wd)+vec2(0.,depth*4.);
  vec3 bed=pebbles(bp);
  float ca=caust(bp*.55,t*.9);float cl=exp(-wd*2.2);
  bed=bed*(1.+ca*2.2*cl)+ca*cl*.18*mix(vec3(1.),light,.5);
  vec3 shallowC=mix(light,vec3(.52,.86,.8),.45);vec3 midW=mix(mid*2.4,light*.5,.3);
  vec3 water=mix(shallowC*.85,mix(midW,deep*1.6+mid*.5,smoothstep(.5,1.,wd)),smoothstep(0.,.85,wd));
  vec3 c=mix(water,bed*mix(vec3(1.),shallowC*1.25,.35),clamp(cl*1.05,0.,.94));
  // surface light: soft sky sheen + sun glints
  c+=(.05+.12*(1.-uv.y))*mix(vec3(.8,.88,.95),light,.4)*(1.-night*.85);
  float glint=pow(max(0.,dot(normalize(vec3(n*1.4,1.)),normalize(vec3(.35,.55,1.)))),220.);c+=glint*vec3(1.,.97,.9)*1.8*(1.-night*.7);
  // foam: a wave washes in and draws back, leaving white lace between the stones
  float wash=.5+.5*sin(t*.45);float line=mix(.05,.42,wash)-depth*1.3+.16*(fbm(vec2(p.x*2.2,t*.25))-.5);
  float under=smoothstep(.06,-.04,uv.y-line);
  vec3 fv=vor(p*7.+n*.5+vec2(0.,t*.15)+1.1*vec2(fbm(p*1.6+t*.1),fbm(p*1.6-t*.1+7.)));
  float lace=(1.-smoothstep(.015,.06+.07*fbm(p*9.),fv.y-fv.x))*smoothstep(.3,.62,fbm(p*3.+vec2(t*.08,0.)));float sheet=smoothstep(.62,.78,fbm(p*4.+vec2(0.,-t*.25)));
  float edgeF=smoothstep(.045,0.,abs(uv.y-line))*smoothstep(.35,.7,fbm(p*9.+t*.4))*.8;
  float trail=smoothstep(.35,0.,uv.y-line)*smoothstep(-.3,0.,uv.y-line);
  float foam=clamp(edgeF+(lace*.85+sheet*.6)*(under*.9+trail*.35*(1.-wash)),0.,1.);
  c=mix(c,vec3(.95,.97,.98),foam*.9);
  // grade: theme gradient map + time of day
  float L=dot(c,vec3(.299,.587,.114));vec3 gm=L<.5?mix(deep,mid,L*2.):mix(mid,light,(L-.5)*2.);c=mix(c,gm*1.1,themeAmt);
  c=c/(1.+c*.3)*1.15;c=(c-.5)*con+.5;float l2=dot(c,vec3(.299,.587,.114));c=mix(vec3(l2),c,sat);c*=tint*expo;
  // night: moon path + plankton
  c+=night*.25*light*pow(max(0.,1.-abs(uv.x-.62)*3.),3.)*smoothstep(.4,1.,uv.y)*(.5+.5*sin(p.y*90.+n.x*40.+time));
  vec2 gp=p*80.;vec2 g=floor(gp);float sp=h1(g+floor(time*.4));float dd=length(fract(gp)-.5-(h2(g)-.5)*.5);
  c+=night*smoothstep(.985,1.,sp)*(.5+.5*sin(time*3.+sp*40.))*smoothstep(.2,0.,dd)*light*1.8;
  // two voices
  for(int k=0;k<2;k++){vec3 o=k==0?oJ:oS;vec3 col=k==0?jr:sh;vec2 d=(uv-o.xy)*asp;float l=length(d);
    c+=col*(exp(-l*l*320.)*(.3+o.z*.9)+exp(-l*l*3200.)*1.1+exp(-l*20.)*.06*(1.+o.z))*(1.-merge*.2);}
  vec2 v=(uv-.5)*asp;c*=1.-dot(v,v)*.5;c+=(h1(uv*res+fract(time))-.5)*.03;
  gl_FragColor=vec4(c,1.);}`;
function sh_(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o}
const pr=gl.createProgram();gl.attachShader(pr,sh_(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh_(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
const U={};['time','depth','chop','speed','night','merge','deep','mid','light','tint','jr','sh','expo','sat','con','themeAmt','rip','oJ','oS','res'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
let scale=.6;function size(){const dpr=Math.min(devicePixelRatio||1,2);scale=innerWidth>900?.5:.6;cvs.width=Math.round(innerWidth*dpr*scale);cvs.height=Math.round(innerHeight*dpr*scale);gl.viewport(0,0,cvs.width,cvs.height)}
addEventListener('resize',size);size();

const DAY=[[0,[1.08,.96,.97],1,.95,.98,.14,0],[.22,[1.02,1,1],1.05,1.02,1,.1,0],[.45,[.98,1.02,1.04],1.1,1.08,1.02,.08,0],
  [.66,[1.12,.98,.86],.98,1.,1.04,.16,0],[.8,[.9,.8,1.06],.72,.9,1.06,.3,.25],[1,[.6,.75,1.05],.45,.7,1.1,.5,1]];
function dayAt(d){let i=0;while(i<DAY.length-2&&d>DAY[i+1][0])i++;const a=DAY[i],b=DAY[i+1],f=Math.min(1,Math.max(0,(d-a[0])/(b[0]-a[0])));
  const L=(x,y)=>x+(y-x)*f;return{tint:a[1].map((v,k)=>L(v,b[1][k])),expo:L(a[2],b[2]),sat:L(a[3],b[3]),con:L(a[4],b[4]),amt:L(a[5],b[5]),night:L(a[6],b[6])}}

const orb={J:{x:.26,y:.15,p:0},S:{x:.74,y:.19,p:0}};let merge=0;
const MODES={wake:[[.26,.62],[.74,.66]],talk:[[.14,.11],[.86,.15]],float:[[.1,.08],[.9,.84]],far:[[.1,.09],[.9,.12]],merge:[[.485,.13],[.515,.13]]};
addEventListener('pointerdown',e=>{if(e.target.closest('button,a,input,textarea,label,dialog,.glass,.shelf'))return;
  const x=e.clientX/innerWidth,y=1-e.clientY/innerHeight;ripple(x,y,1.2);
  for(const k of['J','S']){const o=orb[k];if(Math.hypot((x-o.x)*innerWidth/innerHeight,y-o.y)<.12){o.p=1;k==='J'?Sound.call():Sound.answer()}}});
let lastCall=0,pending=null,depthF=depthT,dayF=dayT;const t0=performance.now();let shown=false;
function frame(now){requestAnimationFrame(frame);if(document.hidden)return;const t=(now-t0)/1000,dt=Math.min(.05,(now-(frame.l||now))/1000);frame.l=now;
  if(window.__dbg){depthT=__dbg[0];dayT=__dbg[1];}depthF+=(depthT-depthF)*Math.min(1,dt*1.4);dayF+=(dayT-dayF)*Math.min(1,dt*2);
  for(const k in mood)if(k!=='tint')mood[k]+=(moodT[k]-mood[k])*Math.min(1,dt*1.5);mood.tint=mood.tint.map((v,i)=>v+(moodT.tint[i]-v)*Math.min(1,dt*1.5));
  const th=THEMES[theme];['deep','mid','light','jr','sh'].forEach(k=>cur[k]=cur[k].map((v,i)=>v+(th[k][i]-v)*Math.min(1,dt*3)));
  const md=MODES[orbMode]||MODES.wake;merge+=((orbMode==='merge'?1:0)-merge)*Math.min(1,dt*1.2);
  ['J','S'].forEach((k,i)=>{const o=orb[k],tg=md[i],w=RM?0:1;const nx=tg[0]+.025*Math.sin(t*.31+i*2)*w,ny=tg[1]+.03*Math.sin(t*.23+i*3.1)*w;
    o.x+=(nx-o.x)*Math.min(1,dt*.9);o.y+=(ny-o.y)*Math.min(1,dt*.9);o.p*=Math.pow(.25,dt)});
  if(!RM&&t-lastCall>6.5){lastCall=t;orb.J.p=1;ripple(orb.J.x,orb.J.y,.7);Sound.call();pending=t+1.1}
  if(pending&&t>pending){pending=null;orb.S.p=1;ripple(orb.S.x,orb.S.y,.7);Sound.answer()}
  const d=dayAt(dayF);
  gl.uniform1f(U.time,RM?12:t);gl.uniform1f(U.depth,depthF);gl.uniform1f(U.chop,mood.chop);gl.uniform1f(U.speed,RM?0:.8*mood.speed);
  gl.uniform1f(U.night,d.night);gl.uniform1f(U.merge,merge);gl.uniform3fv(U.deep,cur.deep);gl.uniform3fv(U.mid,cur.mid);gl.uniform3fv(U.light,cur.light);
  gl.uniform3fv(U.tint,d.tint.map((v,i)=>v*mood.tint[i]));gl.uniform3fv(U.jr,cur.jr);gl.uniform3fv(U.sh,cur.sh);
  gl.uniform1f(U.expo,d.expo);gl.uniform1f(U.sat,d.sat);gl.uniform1f(U.con,d.con);gl.uniform1f(U.themeAmt,d.amt);
  const ra=new Float32Array(24);rips.forEach((r,i)=>{ra.set([r[0],r[1],r[2]-t0/1000,r[3]],i*4)});gl.uniform4fv(U.rip,ra);
  gl.uniform3f(U.oJ,orb.J.x,orb.J.y,orb.J.p);gl.uniform3f(U.oS,orb.S.x,orb.S.y,orb.S.p);gl.uniform2f(U.res,cvs.width,cvs.height);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!shown){shown=true;$('#poster').classList.add('off')}}
requestAnimationFrame(frame);
})();
