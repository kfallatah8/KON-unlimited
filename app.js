(function(){
var d=document,W=window,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function fit(){[].forEach.call(d.querySelectorAll('.sc'),function(e){var f=e.firstElementChild;f.style.transform='scale('+(e.clientWidth/+e.dataset.w)+')';});}
fit();addEventListener('resize',fit);
/* silk, the same cloth as kon-unlimited.com */
(function(){var c=d.createElement('canvas');c.className='silk';c.setAttribute('aria-hidden','true');var g=c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!g||!g.getExtension('OES_standard_derivatives'))return;
function sh(t,s){var x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x}
var p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,`
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes; uniform float uT; uniform float uS;
uniform vec3 uBg; uniform vec3 uA; uniform vec3 uHi; uniform vec3 uGold; uniform float uGain;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.)*1.35;
  p.y+=uS*.9; float t=uT;
  vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,-t*.8)));
  vec2 r=vec2(fbm(p+2.6*q+vec2(1.7,9.2)+t*.5),fbm(p+2.6*q+vec2(8.3,2.8)-t*.4));
  // long folds, then the small ripples that ride on them where the cloth gathers
  float h=fbm(p*.9+2.8*r);
  h+=.085*fbm(p*3.4+3.6*r+vec2(2.3,-1.1))*smoothstep(.25,.75,h);
  vec3 n=normalize(vec3(-dFdx(h)*uRes.x*.085,-dFdy(h)*uRes.y*.085,1.));
  vec3 l=normalize(vec3(.55,.62,.56));
  float d=max(dot(n,l),0.);
  vec3 rf=reflect(-l,n);
  // silk has two lights: a broad soft glow and a narrow bright line along each fold
  float sp=pow(max(rf.z,0.),14.)*.55+pow(max(rf.z,0.),70.)*.9;
  // the weave: threads catch the light across the fold, seen only inside the highlight
  vec2 px=gl_FragCoord.xy;
  float weave=.5+.5*sin((px.x+px.y)*1.9)*sin((px.x-px.y)*1.9);
  float warm=smoothstep(.35,.95,uS)*.6+.12*r.x;
  vec3 sheen=mix(uHi,uGold,clamp(warm,0.,1.));
  float shade=d*d*.6+h*.1;
  vec3 c=uBg+uA*shade*uGain+sheen*sp*(.17+.05*weave)*uGain;
  c*=1.-.035*(1.-weave)*d;
  float v=smoothstep(1.25,.25,length((uv-.5)*vec2(1.1,1.)));
  c=mix(uBg*.8,c,v);
  c+=(hash(px+uT)-.5)*.006;
  gl_FragColor=vec4(c,1.);
}`));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return;g.useProgram(p);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);var a=g.getAttribLocation(p,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
function u(n){return g.getUniformLocation(p,n)}
g.uniform3fv(u('uBg'),[4/255,38/255,42/255]);g.uniform3fv(u('uA'),[30/255,170/255,154/255]);g.uniform3fv(u('uHi'),[182/255,246/255,236/255]);g.uniform3fv(u('uGold'),[241/255,227/255,187/255]);g.uniform1f(u('uGain'),.62);
var R=u('uRes'),T=u('uT'),S=u('uS');
function size(){var k=Math.min(innerWidth<820?.8:.75,Math.sqrt(6e5/(innerWidth*innerHeight)));c.width=Math.max(2,Math.round(innerWidth*k));c.height=Math.max(2,Math.round(innerHeight*k));g.viewport(0,0,c.width,c.height);g.uniform2f(R,c.width,c.height)}
d.body.prepend(c);size();addEventListener('resize',size);
var h=0,last=0,k=0,t0=performance.now();
function fr(y){h=requestAnimationFrame(fr);if(y-last<33)return;last=y;var A=d.documentElement.scrollHeight-innerHeight,K=A>0?scrollY/A:0;k+=(K-k)*.06;g.uniform1f(T,RM?3:(y-t0)*35e-6+3);g.uniform1f(S,k);g.drawArrays(g.TRIANGLES,0,3);if(RM)cancelAnimationFrame(h)}
d.addEventListener('visibilitychange',function(){cancelAnimationFrame(h);if(!d.hidden)h=requestAnimationFrame(fr)});
h=requestAnimationFrame(fr);requestAnimationFrame(function(){c.classList.add('is-on')});})();
/* reveal */
var sel='.read header,.read li,.flow li,.dept .dh,.dept .db,.dmap,.head,.lead,.panel,.truth,.values li,.wheel li,.earn>div,.map li,.mod .txt,.mod .shot,.mod .photos,.who div,.tiers>div,.shot.full,.grid li,.depts li,.win div,.roles>div,.days li,.now,.gift,.go,.glance li';
var els=d.querySelectorAll(sel);
if(!RM&&'IntersectionObserver' in W){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
[].forEach.call(els,function(e){var sib=e.parentElement?[].indexOf.call(e.parentElement.children,e):0;e.classList.add('rv');e.style.transitionDelay=Math.min(sib,5)*70+'ms';io.observe(e)});}
/* hero tilt flattens as you scroll */
var fr=d.querySelector('.frame'),ph=d.querySelector('.hero .phone');
if(fr&&!RM){var tick=false;function tl(){tick=false;if(innerWidth<900){fr.style.removeProperty('--rx');return}var r=fr.getBoundingClientRect(),v=Math.min(1,Math.max(0,1-(r.top-innerHeight*.15)/(innerHeight*.75)));fr.style.setProperty('--rx',(14*(1-v)).toFixed(2)+'deg');fr.style.setProperty('--sc',(.96+.04*v).toFixed(3));if(ph)ph.style.setProperty('--py',(-30*v).toFixed(1)+'px')}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(tl)}},{passive:true});tl();}
/* nav state */
var links=d.querySelectorAll('.menu a');if('IntersectionObserver' in W&&links.length){var map={};[].forEach.call(links,function(a){map[a.getAttribute('href').slice(1)]=a});var no=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&map[e.target.id]){[].forEach.call(links,function(a){a.classList.remove('on')});map[e.target.id].classList.add('on')}})},{rootMargin:'-45% 0px -50% 0px'});Object.keys(map).forEach(function(id){var s=d.getElementById(id);if(s)no.observe(s)})}
/* whatsapp */
var m=/[?&]wa=(\d{9,15})\b/.exec(location.search),wa=m?m[1]:"966562399592",f=d.getElementById("go"),send=d.getElementById("send");
if(!f||!send)return;
function msg(){var s=[].slice.call(f.querySelectorAll('input[name=s]:checked')).map(function(i){return i.value}),r=f.r.value.trim(),l=["السلام عليكم","قرينا عرض الشراكة بين صناع المحتوى وكُن وجاهزين نبدأ","نبغى نشغل أول: "+(s.length?s.join(" و "):"نحددها سوا")];if(r)l.push("أول مطاعم في بالنا: "+r);return l.join("\n")}
function render(){send.href="https://wa.me/"+wa+"?text="+encodeURIComponent(msg())}
f.addEventListener("submit",function(e){e.preventDefault()});f.addEventListener("input",render);f.addEventListener("change",render);render();
})();
(function(){var el=document.querySelector('.aura');if(!el)return;var tk=0;function u(){tk=0;var m=document.documentElement.scrollHeight-innerHeight;el.style.setProperty('--p',m>0?(scrollY/m).toFixed(4):0)}addEventListener('scroll',function(){if(!tk){tk=1;requestAnimationFrame(u)}},{passive:true});u()})();
