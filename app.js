/* FLOWING · Junior × Shadow — the sea engine + page logic */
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
    const gr=x.createLinearGradient(200,0,880,0);gr.addColorStop(0,jr);gr.addColorStop(1,sh);x.fillStyle=gr;x.font='300 170px "Cormorant Garamond"';x.letterSpacing='24px';x.fillText('FLOWING',W/2+12,420);
    x.letterSpacing='0px';x.fillStyle=gold;x.font='500 58px "El Messiri"';x.fillText('تحدّي بار',W/2,600);
    const ar=/[\u0600-\u06FF]/.test(text);x.direction=ar?'rtl':'ltr';x.fillStyle='#fff';x.font=(ar?'500 82px "El Messiri"':'italic 400 88px "Cormorant Garamond"');
    const words=text.split(/\s+/),lines=[];let l='';for(const w of words){const tst=l?l+' '+w:w;if(x.measureText(tst).width>880&&l){lines.push(l);l=w}else l=tst}lines.push(l);
    const lh=ar?130:112,y0=Hh/2+80-(lines.length-1)*lh/2;x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=30;lines.forEach((ln,i)=>x.fillText(ln,W/2,y0+i*lh));x.shadowBlur=0;
    if(name){x.direction='ltr';x.fillStyle=jr;x.font='500 50px Manrope';x.fillText('— '+name,W/2,y0+lines.length*lh+40)}
    x.direction='rtl';x.fillStyle=gold;x.font='500 48px "El Messiri"';x.fillText('#تحدي_بار  #FLOWING',W/2,Hh-200);
    x.direction='ltr';x.fillStyle='rgba(255,255,255,.6)';x.font='500 30px Manrope';x.letterSpacing='10px';x.fillText('KON TALENT',W/2,Hh-120);
    res(c.toDataURL('image/png'))};img.src='/media/foam.webp'})}

/* ---------- reveal ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv').forEach(el=>io.observe(el));
$$('.word span').forEach((s,i)=>s.style.setProperty('--i',i));

/* ---------- sound (off by default) ---------- */
const Sound=(()=>{let ctx,master,on=false,pad=[];const waves=$('#waves');
  const notes=[523.25,587.33,659.25,783.99,880];
  function init(){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(master);
    [130.81,196,246.94].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=i?'sine':'triangle';o.frequency.value=f;o.detune.value=(i-1)*6;g.gain.value=.05;o.connect(g).connect(lp);o.start();pad.push(o)})}
  function bell(f,pan){if(!on)return;const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():null;o.type='sine';o.frequency.value=f;
    g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(.07,ctx.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+2.4);
    if(p){p.pan.value=pan;o.connect(g).connect(p).connect(master)}else o.connect(g).connect(master);o.start();o.stop(ctx.currentTime+2.5)}
  return{toggle(){if(!ctx)init();on=!on;ctx.resume();master.gain.setTargetAtTime(on?1:0,ctx.currentTime,.6);
      if(on){waves.volume=.55;waves.play().catch(()=>{})}else waves.pause();return on},
    call(){bell(notes[Math.random()*5|0]*1,-.5)},answer(){bell(notes[Math.random()*5|0]/2*1.5,.5)},
    genre(s){if(ctx)pad.forEach((o,i)=>o.frequency.setTargetAtTime([130.81,196,246.94][i]*(s>1.1?1.122:s<.7?.891:1),ctx.currentTime,.8))}}})();
$('#snd').addEventListener('click',e=>{const on=Sound.toggle();e.currentTarget.setAttribute('aria-pressed',String(on))});

/* ---------- header ---------- */
addEventListener('scroll',()=>$('.top').classList.toggle('solid',scrollY>40),{passive:true});

/* ---------- the sea (WebGL) ---------- */
const cvs=$('#sea'),vids=[$('#v0'),$('#v1'),$('#v2')];
const posters=['/media/hero.webp','/media/clear.webp','/media/foam.webp'];
const gl=cvs.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,powerPreference:'high-performance'});
const rips=[];function ripple(x,y,s=1){rips.push([x,y,performance.now()/1000,s]);if(rips.length>6)rips.shift()}
window.__ripple=ripple;

/* section state */
const secs=$$('main>section');let actT=0,dayT=0,orbMode='wake';
function readSection(){const mid=innerHeight*.5;let best=secs[0],bd=1e9;
  for(const s of secs){const r=s.getBoundingClientRect();const d=r.top<=mid&&r.bottom>=mid?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid));if(d<bd){bd=d;best=s}}
  // day interpolates smoothly between this and next section
  const i=secs.indexOf(best),r=best.getBoundingClientRect(),f=Math.min(1,Math.max(0,(mid-r.top)/r.height));
  const d0=+best.dataset.day,d1=secs[i+1]?+secs[i+1].dataset.day:d0;dayT=d0+(d1-d0)*Math.max(0,f-.5)*2;
  actT=+best.dataset.act;orbMode=best.dataset.orbs}
addEventListener('scroll',readSection,{passive:true});readSection();

/* video loading: only near acts */
function ensure(i){const v=vids[i];if(!v||v.dataset.ok)return;if(v.dataset.src){v.src=v.dataset.src;v.preload='auto'}v.dataset.ok=1;if(!RM)v.play().catch(()=>{})}
ensure(0);
let started=false;function kick(){if(started)return;vids.forEach(v=>{if(v.dataset.ok&&!RM)v.play().then(()=>{started=true}).catch(()=>{})})}
addEventListener('pointerdown',kick,{once:false});addEventListener('touchstart',kick,{passive:true});

if(!gl){document.body.classList.add('nogl');const upd=()=>{vids.forEach((v,i)=>v.classList.toggle('on',i===Math.round(actT)));ensure(Math.round(actT))};addEventListener('scroll',upd,{passive:true});upd();$('#poster').classList.add('off');return}

const VS=`attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS=`precision highp float;varying vec2 uv;
uniform sampler2D tA,tB;uniform float mixAB,time,va,ca,chop,night,merge;
uniform vec3 deep,mid,light,tint,jr,sh;uniform float expo,sat,con,themeAmt;
uniform vec4 rip[6];uniform vec3 oJ,oS;uniform vec2 res;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 cover(vec2 u,float drift){float a=ca/va;vec2 s=a>1.?vec2(1.,1./a):vec2(a,1.);u=(u-.5)*s/drift*.93+.5;return u;}
void main(){
  vec2 p=uv;vec2 asp=vec2(res.x/res.y,1.);
  vec2 off=vec2(0.);
  // slow liquid warp (mood)
  off+=chop*.004*vec2(sin(p.y*9.+time*.7)+sin(p.x*5.-time*.5),cos(p.x*8.-time*.6)+sin(p.y*4.+time*.4));
  // ripples
  for(int i=0;i<6;i++){vec4 r=rip[i];if(r.w<=0.)continue;float age=time-r.z;if(age<0.||age>4.)continue;
    vec2 d=(p-r.xy)*asp;float l=length(d);float front=age*.32;
    float w=sin((l-front)*70.)*exp(-abs(l-front)*14.)*exp(-age*.9)*r.w;off+=normalize(d+1e-4)/asp*w*.012;}
  // orb lenses
  for(int k=0;k<2;k++){vec3 o=k==0?oJ:oS;vec2 d=(p-o.xy)*asp;float l=length(d);float rr=.06+o.z*.03;off-=d/asp*smoothstep(rr,0.,l)*.18;}
  float drift=1.04+.02*sin(time*.05);
  vec2 q=cover(p+off,drift);q.y=1.-q.y;
  vec3 a=texture2D(tA,q).rgb,b=texture2D(tB,q).rgb;vec3 c=mix(a,b,mixAB);
  // grade: theme gradient map
  float L=dot(c,vec3(.299,.587,.114));
  vec3 gm=L<.5?mix(deep,mid,L*2.):mix(mid,light,(L-.5)*2.);
  c=mix(c,gm*1.15,themeAmt);
  // time of day
  c=c/(1.+c*.35)*1.2;c=(c-.5)*con+.5; float l2=dot(c,vec3(.299,.587,.114));c=mix(vec3(l2),c,sat);c*=tint*expo;
  // moon glint + plankton at night
  vec2 gp=p*asp*90.;vec2 g=floor(gp);float sp=h(g+floor(time*.5));float dd=length(fract(gp)-.5-(vec2(h(g+3.),h(g+7.))-.5)*.5);float tw=smoothstep(.985,1.,sp)*(.5+.5*sin(time*3.+sp*40.))*smoothstep(.22,0.,dd);
  c+=night*tw*light*1.6*smoothstep(.2,.9,1.-L);
  c+=night*.08*light*smoothstep(.55,.9,L);
  // orbs (Junior aqua / Shadow rose)
  for(int k=0;k<2;k++){vec3 o=k==0?oJ:oS;vec3 col=k==0?jr:sh;vec2 d=(p-o.xy)*asp;float l=length(d);
    float glow=exp(-l*l*320.)*(.32+o.z*.9)+exp(-l*l*3200.)*1.1+exp(-l*20.)*.07*(1.+o.z);c+=col*glow*(1.-merge*.2);}
  // vignette + grain
  vec2 v=(uv-.5)*asp;c*=1.-dot(v,v)*.55;
  c+=(h(uv*res+fract(time))-.5)*.035;
  gl_FragColor=vec4(c,1.);}`;
function sh_(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o}
const pr=gl.createProgram();gl.attachShader(pr,sh_(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh_(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
const U={};['tA','tB','mixAB','time','va','ca','chop','night','merge','deep','mid','light','tint','jr','sh','expo','sat','con','themeAmt','rip','oJ','oS','res'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
const texs=[0,1,2].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([5,8,10,255]));return t});
const ready=[0,0,0];
posters.forEach((src,i)=>{const im=new Image();im.onload=()=>{if(ready[i]>=2)return;gl.bindTexture(gl.TEXTURE_2D,texs[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);ready[i]=1;if(i===0)$('#poster').classList.add('off')};im.src=src});

let scale=1;function size(){const dpr=Math.min(devicePixelRatio||1,2);scale=innerWidth>900?.55:.75;cvs.width=Math.round(innerWidth*dpr*scale);cvs.height=Math.round(innerHeight*dpr*scale);gl.viewport(0,0,cvs.width,cvs.height)}
addEventListener('resize',size);size();

/* day keyframes: [day, tint rgb, expo, sat, con, themeAmt, night] */
const DAY=[[0,[1.1,.93,.96],.9,.85,.92,.38,0],[.22,[1.02,1,1],1,1,1,.32,0],[.45,[.97,1.03,1.06],.98,1.08,1.04,.3,0],
  [.66,[1.1,.97,.86],.88,1.,1.06,.4,0],[.8,[.9,.78,1.08],.68,.85,1.1,.48,.25],[1,[.6,.75,1.05],.4,.62,1.15,.62,1]];
function dayAt(d){let i=0;while(i<DAY.length-2&&d>DAY[i+1][0])i++;const a=DAY[i],b=DAY[i+1],f=Math.min(1,Math.max(0,(d-a[0])/(b[0]-a[0])));
  const L=(x,y)=>x+(y-x)*f;return{tint:a[1].map((v,k)=>L(v,b[1][k])),expo:L(a[2],b[2]),sat:L(a[3],b[3]),con:L(a[4],b[4]),amt:L(a[5],b[5]),night:L(a[6],b[6])}}

/* orbs */
const orb={J:{x:.26,y:.15,p:0},S:{x:.74,y:.19,p:0}};let merge=0;
const MODES={wake:[[.26,.15],[.74,.19]],talk:[[.14,.11],[.86,.15]],float:[[.1,.08],[.9,.84]],far:[[.1,.09],[.9,.12]],merge:[[.485,.13],[.515,.13]]};
cvs.style.pointerEvents='none';
addEventListener('pointerdown',e=>{if(e.target.closest('button,a,input,textarea,label,dialog,.glass,.shelf'))return;
  const x=e.clientX/innerWidth,y=1-e.clientY/innerHeight;ripple(x,y,1.2);
  for(const k of['J','S']){const o=orb[k];if(Math.hypot((x-o.x)*innerWidth/innerHeight,y-o.y)<.12){o.p=1;k==='J'?Sound.call():Sound.answer()}}});
let lastCall=0,pending=null;
let actF=0,dayF=dayT,t0=performance.now();
function frame(now){requestAnimationFrame(frame);if(document.hidden)return;const t=(now-t0)/1000,dt=Math.min(.05,(now-(frame.l||now))/1000);frame.l=now;
  // ease state
  actF+=(actT-actF)*Math.min(1,dt*1.6);dayF+=(dayT-dayF)*Math.min(1,dt*2);
  for(const k in mood)if(k!=='tint')mood[k]+=(moodT[k]-mood[k])*Math.min(1,dt*1.5);mood.tint=mood.tint.map((v,i)=>v+(moodT.tint[i]-v)*Math.min(1,dt*1.5));
  const th=THEMES[theme];['deep','mid','light','jr','sh'].forEach(k=>cur[k]=cur[k].map((v,i)=>v+(th[k][i]-v)*Math.min(1,dt*3)));
  const A=Math.floor(actF+1e-4),B=Math.min(2,A+1),m=actF-A;
  ensure(A);if(m>.001||actT>A)ensure(B);
  vids.forEach((v,i)=>{const need=i===A||(i===B&&m>.001);if(!RM&&v.dataset.ok){if(need&&v.paused)v.play().catch(()=>{});else if(!need&&!v.paused)v.pause();
      const rate=Math.max(.4,Math.min(1.6,.72*mood.speed));if(Math.abs(v.playbackRate-rate)>.03)v.playbackRate=rate}});
  [A,B].forEach((i,u)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,texs[i]);const v=vids[i];
    if(v.dataset.ok&&v.readyState>=2&&!v.paused||(v.readyState>=2&&ready[i]<2)){try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);ready[i]=2;if(i===0)$('#poster').classList.add('off')}catch(_){}}});
  gl.uniform1i(U.tA,0);gl.uniform1i(U.tB,1);gl.uniform1f(U.mixAB,m*m*(3-2*m));
  // orbs
  const md=MODES[orbMode]||MODES.wake;merge+=((orbMode==='merge'?1:0)-merge)*Math.min(1,dt*1.2);
  ['J','S'].forEach((k,i)=>{const o=orb[k],tg=md[i],w=RM?0:1;const nx=tg[0]+.025*Math.sin(t*.31+i*2)*w,ny=tg[1]+.03*Math.sin(t*.23+i*3.1)*w;
    o.x+=(nx-o.x)*Math.min(1,dt*.9);o.y+=(ny-o.y)*Math.min(1,dt*.9);o.p*=Math.pow(.25,dt)});
  if(!RM&&t-lastCall>6.5){lastCall=t;orb.J.p=1;ripple(orb.J.x,orb.J.y,.7);Sound.call();pending=t+1.1}
  if(pending&&t>pending){pending=null;orb.S.p=1;ripple(orb.S.x,orb.S.y,.7);Sound.answer()}
  const d=dayAt(dayF);
  gl.uniform1f(U.time,t);gl.uniform1f(U.va,720/1280);gl.uniform1f(U.ca,cvs.width/cvs.height);gl.uniform1f(U.chop,RM?0:mood.chop*1.6);
  gl.uniform1f(U.night,d.night);gl.uniform1f(U.merge,merge);gl.uniform3fv(U.deep,cur.deep);gl.uniform3fv(U.mid,cur.mid);gl.uniform3fv(U.light,cur.light);
  gl.uniform3fv(U.tint,d.tint.map((v,i)=>v*mood.tint[i]));gl.uniform3fv(U.jr,cur.jr);gl.uniform3fv(U.sh,cur.sh);
  gl.uniform1f(U.expo,d.expo);gl.uniform1f(U.sat,d.sat);gl.uniform1f(U.con,d.con);gl.uniform1f(U.themeAmt,d.amt);
  const ra=new Float32Array(24);rips.forEach((r,i)=>{ra.set([r[0],r[1],r[2]-t0/1000,r[3]],i*4)});gl.uniform4fv(U.rip,ra);
  gl.uniform3f(U.oJ,orb.J.x,orb.J.y,orb.J.p);gl.uniform3f(U.oS,orb.S.x,orb.S.y,orb.S.p);gl.uniform2f(U.res,cvs.width,cvs.height);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
requestAnimationFrame(frame);
})();
