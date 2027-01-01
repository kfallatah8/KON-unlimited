/* حلول كُن v2 */
(function(){
var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function(s,r){return (r||document).querySelector(s)}, $$ = function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

/* silk ground: the same cloth the live KON site wears */
function silk(host){
  var c = document.createElement('canvas'); c.className='silk'; c.setAttribute('aria-hidden','true');
  var gl = c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
  if(!gl || !gl.getExtension('OES_standard_derivatives')) return;
  var VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS='#extension GL_OES_standard_derivatives : enable\nprecision highp float;uniform vec2 uRes;uniform float uT;uniform float uS;uniform vec3 uBg;uniform vec3 uA;uniform vec3 uHi;uniform vec3 uGold;uniform float uGain;'
  +'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'
  +'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}'
  +'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}'
  +'void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.)*1.35;p.y+=uS*.9;float t=uT;'
  +'vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,-t*.8)));vec2 r=vec2(fbm(p+2.6*q+vec2(1.7,9.2)+t*.5),fbm(p+2.6*q+vec2(8.3,2.8)-t*.4));'
  +'float h=fbm(p*.9+2.8*r);h+=.085*fbm(p*3.4+3.6*r+vec2(2.3,-1.1))*smoothstep(.25,.75,h);'
  +'vec3 n=normalize(vec3(-dFdx(h)*uRes.x*.085,-dFdy(h)*uRes.y*.085,1.));vec3 l=normalize(vec3(.55,.62,.56));float d=max(dot(n,l),0.);vec3 rf=reflect(-l,n);'
  +'float sp=pow(max(rf.z,0.),14.)*.55+pow(max(rf.z,0.),70.)*.9;vec2 px=gl_FragCoord.xy;float weave=.5+.5*sin((px.x+px.y)*1.9)*sin((px.x-px.y)*1.9);'
  +'float warm=smoothstep(.35,.95,uS)*.6+.12*r.x;vec3 sheen=mix(uHi,uGold,clamp(warm,0.,1.));float shade=d*d*.6+h*.1;'
  +'vec3 c=uBg+uA*shade*uGain+sheen*sp*(.17+.05*weave)*uGain;c*=1.-.035*(1.-weave)*d;float v=smoothstep(1.25,.25,length((uv-.5)*vec2(1.1,1.)));c=mix(uBg*.8,c,v);c+=(hash(px+uT)-.5)*.006;gl_FragColor=vec4(c,1.);}';
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return;
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var a=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  function u(n){return gl.getUniformLocation(pr,n)}
  gl.uniform3f(u('uBg'),3/255,25/255,28/255);gl.uniform3f(u('uA'),13/255,96/255,90/255);gl.uniform3f(u('uHi'),168/255,216/255,204/255);gl.uniform3f(u('uGold'),230/255,208/255,156/255);gl.uniform1f(u('uGain'),.62);gl.uniform1f(u('uS'),0);
  var uR=u('uRes'),uT=u('uT');
  function size(){var w=host.clientWidth,h=host.clientHeight,k=Math.min(w<820?.8:.75,Math.sqrt(6e5/(w*h)));c.width=Math.max(2,Math.round(w*k));c.height=Math.max(2,Math.round(h*k));gl.viewport(0,0,c.width,c.height);gl.uniform2f(uR,c.width,c.height)}
  host.prepend(c);size();
  var raf=0,last=0,t0=performance.now(),vis=true;
  function frame(t){raf=requestAnimationFrame(frame);if(!vis||t-last<33)return;last=t;gl.uniform1f(uT,RM?3:(t-t0)*35e-6+3);gl.drawArrays(gl.TRIANGLES,0,3);if(RM)cancelAnimationFrame(raf)}
  new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(host);
  addEventListener('resize',size);
  document.addEventListener('visibilitychange',function(){cancelAnimationFrame(raf);if(!document.hidden)raf=requestAnimationFrame(frame)});
  raf=requestAnimationFrame(frame);requestAnimationFrame(function(){c.classList.add('on')});
}
$$('[data-silk]').forEach(silk);

/* calm entrance */
var rv=$$('.rv');
if(RM||!('IntersectionObserver' in window)){rv.forEach(function(x){x.classList.add('in')})}
else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(x){io.observe(x)})}

/* hero stage: one system at a time */
var st=$('.stage');
if(st){
  var sl=$$('.slide',st), tk=$$('.ticks button',st), i=0, timer=0, seen=true;
  function load(n){$$('img[data-src]',sl[n]).forEach(function(im){im.src=im.getAttribute('data-src');im.removeAttribute('data-src')})}
  function go(n){i=(n+sl.length)%sl.length;load(i);sl.forEach(function(s,k){s.classList.toggle('on',k===i);s.setAttribute('aria-hidden',k===i?'false':'true');$$('a',s).forEach(function(a){a.tabIndex=k===i?0:-1})});tk.forEach(function(b,k){b.setAttribute('aria-current',k===i?'true':'false')});load((i+1)%sl.length)}
  function play(){clearInterval(timer);if(!RM)timer=setInterval(function(){if(seen&&!document.hidden)go(i+1)},5600)}
  tk.forEach(function(b,k){b.addEventListener('click',function(){go(k);play()})});
  new IntersectionObserver(function(e){seen=e[0].isIntersecting}).observe(st);
  st.addEventListener('pointerenter',function(){clearInterval(timer)});st.addEventListener('pointerleave',play);
  go(0);play();
}

/* finder */
var q=$('#q'), chips=$$('.chip'), field='';
function norm(s){return (s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\u064B-\u0652\u0640]/g,'').replace(/\s+/g,' ').trim()}
function filter(){
  var words=norm(q?q.value:'').split(' ').filter(Boolean), any=false;
  $$('.ch').forEach(function(ch){
    var show=0;
    $$('.sys',ch).forEach(function(s){
      var k=s._k||(s._k=norm(s.getAttribute('data-k')));
      var ok=(!field||ch.getAttribute('data-field')===field)&&words.every(function(w){return k.indexOf(w)>-1||(w.length>3&&k.indexOf(w.replace(/^ال/,''))>-1)});
      s.hidden=!ok; if(ok)show++;
    });
    ch.hidden=!show; if(show)any=true;
  });
  var em=$('#empty'); if(em)em.classList.toggle('on',!any);
  $$('.strip').forEach(arrows);
}
if(q){q.addEventListener('input',filter);q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();var f=$('.sys:not([hidden])');if(f)f.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}})}
chips.forEach(function(c){c.addEventListener('click',function(){field=c.getAttribute('data-f');chips.forEach(function(x){x.setAttribute('aria-pressed',x===c?'true':'false')});filter()})});

/* strip arrows on wide screens */
function arrows(strip){
  var box=strip.previousElementSibling&&$('.arr',strip.previousElementSibling); if(!box)return;
  var over=strip.scrollWidth-strip.clientWidth>8; box.style.display=over?'':'none'; if(!over)return;
  var x=Math.abs(strip.scrollLeft), b=$$('button',box);
  b[0].disabled=x<8; b[1].disabled=x>strip.scrollWidth-strip.clientWidth-8;
}
$$('.strip').forEach(function(strip){
  var head=strip.previousElementSibling, box=head&&$('.arr',head); if(!box)return;
  $$('button',box).forEach(function(b,k){b.addEventListener('click',function(){var step=Math.max(260,strip.clientWidth*.7);strip.scrollBy({left:(k?-1:1)*step,behavior:RM?'auto':'smooth'})})});
  strip.addEventListener('scroll',function(){arrows(strip)},{passive:true});
  arrows(strip);
});
addEventListener('resize',function(){$$('.strip').forEach(arrows)});
})();
