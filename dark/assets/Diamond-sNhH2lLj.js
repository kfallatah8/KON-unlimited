import{o as ue,q as F,v as me,p as ve,w as $}from"./index-CnY6RQ_M.js";const pe=2.42;function we(){const e=[],i=s=>s*Math.PI/180,a=(s,f,t,r)=>{const B=Math.hypot(s,f,t);e.push(s/B,f/B,t/B,r/B)};a(0,1,0,.31);for(let s=0;s<8;s++){const f=i(s*45),t=i(s*45+22.5);let r=i(34.5);a(Math.sin(r)*Math.cos(f),Math.cos(r),Math.sin(r)*Math.sin(f),Math.sin(r)+Math.cos(r)*.025),r=i(40.75),a(Math.sin(r)*Math.cos(f),-Math.cos(r),Math.sin(r)*Math.sin(f),Math.sin(r)+Math.cos(r)*.025),r=i(21),a(Math.sin(r)*Math.cos(t),Math.cos(r),Math.sin(r)*Math.sin(t),Math.sin(r)*.6+Math.cos(r)*.31),r=i(44),a(Math.sin(r)*Math.cos(t),Math.cos(r),Math.sin(r)*Math.sin(t),Math.sin(r)+Math.cos(r)*.025),r=i(43),a(Math.sin(r)*Math.cos(t),-Math.cos(r),Math.sin(r)*Math.sin(t),Math.sin(r)+Math.cos(r)*.025)}for(let s=0;s<16;s++){const f=i(s*22.5);a(Math.cos(f),0,Math.sin(f),1)}return new Float32Array(e)}const q=[[0,.12,0],[.62,.08,.12],[-.28,.1,.6],[-.5,.06,-.38],[.22,.1,-.6],[.36,-.32,.3],[-.38,-.3,.06],[.08,-.34,-.36],[0,-.62,.02]],ot=q.length,Kt=ot-1;function Gt(e){const i=[],a=q[e];for(let m=0;m<ot;m++){if(m===e)continue;const c=q[m];let s=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];const f=Math.hypot(s[0],s[1],s[2]);s=s.map(r=>r/f);const t=[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2];i.push(s[0],s[1],s[2],s[0]*t[0]+s[1]*t[1]+s[2]*t[2])}return new Float32Array(i)}const ge="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",Me=(e,i)=>`
precision highp float;
#define NP ${e}
#define NB ${i}
#define NC ${Kt}
#define NS ${ot}
uniform vec2 uRes;
uniform float uTime, uReveal, uSpin, uK, uShard, uFlaw, uPour;
uniform mat3 uRot, uEnv, uSRT;
uniform vec3 uSO;
uniform vec4 uP[NP];
uniform vec4 uC[NC];
uniform vec3 uS[NS];
const float IOR = ${pe.toFixed(2)};
const float F0 = 0.172;

float hash(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a*noise(p); p *= 2.03; a *= 0.5; } return s; }

// A dark studio in KON's royal teal: white key soft box, teal fill and horizon, a ring of strip lights and two
// small hard sources for the sparkle. Black everywhere else, so the facets read as contrast.
vec3 env(vec3 d){
  float y = d.y;
  vec3 c = mix(vec3(0.002,0.011,0.013), vec3(0.018,0.09,0.085), smoothstep(-0.5,0.95,y));
  c += vec3(1.0,0.965,0.9)*3.6*smoothstep(0.86,0.93, dot(d, normalize(vec3(-0.35,0.8,0.48))));
  c += vec3(0.62,1.0,0.93)*2.1*smoothstep(0.90,0.95, dot(d, normalize(vec3(0.75,0.35,0.55))));
  c += vec3(0.35,0.95,0.85)*0.8*smoothstep(0.045,0.0, abs(y-0.12))*smoothstep(-0.3,0.4,d.z);
  float a = atan(d.z, d.x);
  c += vec3(1.0,0.985,0.96)*1.8*smoothstep(0.93,1.0, cos(a*6.0 + uSpin*0.4))*smoothstep(-0.1,0.5,y)*smoothstep(0.95,0.4,y);
  c += vec3(1.0)*15.0*smoothstep(0.995,0.999, dot(d, normalize(vec3(0.2,0.9,-0.3))));
  // A slow soft box that circles the stone: the facets catch it one after another, even at rest.
  vec3 sw = normalize(vec3(cos(uTime*0.32), 0.42, sin(uTime*0.32)));
  c += vec3(0.9,1.0,0.98)*2.4*smoothstep(0.955,0.992, dot(d, sw));
  c += vec3(0.75,1.0,0.95)*10.0*smoothstep(0.996,0.9993, dot(d, normalize(vec3(-0.6,0.3,0.7))));
  c += vec3(0.012,0.08,0.075)*smoothstep(-0.2,-0.9,y);
  c += vec3(0.95,0.95,0.97)*1.4*smoothstep(0.86,0.94, dot(d, normalize(vec3(0.15,-0.55,0.82))));
  c += vec3(1.0)*1.2*smoothstep(0.06,0.0, abs(d.x+0.82))*smoothstep(-0.7,0.2,d.y)*smoothstep(0.9,0.2,d.y);
  return c;
}

bool inShard(){ return uShard > 0.5; }

bool hitOuter(vec3 ro, vec3 rd, out float t, out vec3 n){
  float tn = -1e5; float tf = 1e5; n = vec3(0.0,1.0,0.0); t = 0.0;
  for (int i = 0; i < NP; i++) {
    vec4 p = uP[i];
    float dn = dot(rd, p.xyz);
    float dist = p.w - dot(ro, p.xyz);
    if (abs(dn) < 1e-6) { if (dist < 0.0) return false; continue; }
    float ti = dist/dn;
    if (dn < 0.0) { if (ti > tn) { tn = ti; n = p.xyz; } }
    else { tf = min(tf, ti); }
  }
  if (inShard()) {
    for (int i = 0; i < NC; i++) {
      vec4 p = uC[i];
      float dn = dot(rd, p.xyz);
      float dist = p.w - dot(ro, p.xyz);
      if (abs(dn) < 1e-6) { if (dist < 0.0) return false; continue; }
      float ti = dist/dn;
      if (dn < 0.0) { if (ti > tn) { tn = ti; n = p.xyz; } }
      else { tf = min(tf, ti); }
    }
  }
  t = tn;
  return tn < tf && tf > 0.0;
}

float exitT(vec3 ro, vec3 rd, out vec3 n){
  float tf = 1e5; n = vec3(0.0,1.0,0.0);
  for (int i = 0; i < NP; i++) {
    vec4 p = uP[i];
    float dn = dot(rd, p.xyz);
    if (dn > 1e-5) { float ti = (p.w - dot(ro, p.xyz))/dn; if (ti < tf) { tf = ti; n = p.xyz; } }
  }
  if (inShard()) {
    for (int i = 0; i < NC; i++) {
      vec4 p = uC[i];
      float dn = dot(rd, p.xyz);
      if (dn > 1e-5) { float ti = (p.w - dot(ro, p.xyz))/dn; if (ti < tf) { tf = ti; n = p.xyz; } }
    }
  }
  return tf;
}

// Which piece a point belongs to, and how far it is from the wall to the next piece.
float wall(vec3 p, out vec3 wn, out float cell){
  float d1 = 1e5, d2 = 1e5; vec3 s1 = vec3(0.0), s2 = vec3(0.0); cell = 0.0;
  for (int i = 0; i < NS; i++) {
    vec3 s = uS[i];
    float d = dot(p-s, p-s);
    if (d < d1) { d2 = d1; s2 = s1; d1 = d; s1 = s; cell = float(i); }
    else if (d < d2) { d2 = d; s2 = s; }
  }
  vec3 e = s2 - s1;
  float l = length(e);
  wn = e/l;
  return (d2 - d1)/(2.0*l);
}

// Fine scratches on the polished surface: short straight lines in three directions, patchy.
float scratches(vec3 p){
  float s = 0.0;
  vec3 dirs[3];
  dirs[0] = normalize(vec3(0.8,0.1,0.6)); dirs[1] = normalize(vec3(-0.3,0.2,0.93)); dirs[2] = normalize(vec3(0.6,-0.4,-0.7));
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float u = dot(p, dirs[k])*46.0 + noise(p*2.2 + fk*5.0)*3.0;
    float line = smoothstep(0.035, 0.0, abs(fract(u) - 0.5) - 0.46);
    float patch = smoothstep(0.62, 0.78, noise(p*3.1 + fk*11.0));
    float len = smoothstep(0.35, 0.65, noise(vec3(floor(u), fk, 0.0) + p*0.0));
    s += line*patch*len;
  }
  return clamp(s, 0.0, 1.0);
}

vec3 diamond(vec3 p, vec3 rd, vec3 n){
  float c = clamp(-dot(rd,n), 0.0, 1.0);
  float F = F0 + (1.0-F0)*pow(1.0-c, 5.0);
  vec3 col = env(uEnv*reflect(rd,n))*F;
  vec3 d = refract(rd, n, 1.0/IOR);
  vec3 thr = vec3(1.0-F);
  vec3 q = p;
  vec3 wn; float cellA, cellB;
  if (uFlaw > 0.0) wall(q, wn, cellA);
  for (int b = 0; b < NB; b++) {
    vec3 m;
    float t = exitT(q, d, m);
    vec3 q0 = q;
    q += d*t;
    // Healed fractures inside: where the light crosses from one piece into the next, the wall
    // throws back a faint sheet of light, like a feather in a natural stone.
    if (uFlaw > 0.0) {
      wall(q, wn, cellB);
      if (cellB != cellA) {
        col += thr*env(uEnv*reflect(d, wn))*0.075*uFlaw;
        thr *= 1.0 - 0.12*uFlaw;
      }
      cellA = cellB;
    }
    vec3 tr = refract(d, -m, IOR);
    if (dot(tr,tr) < 1e-5) { d = reflect(d, m); thr *= vec3(0.992,0.99,0.986); continue; }
    float ci = clamp(dot(d,m), 0.0, 1.0);
    float Fi = F0 + (1.0-F0)*pow(1.0-ci, 5.0);
    // Restrained fire: a little dispersion, enough to warm the edges, never a rainbow.
    vec3 tR = refract(d, -m, IOR-0.028);
    vec3 tB = refract(d, -m, IOR+0.036);
    vec3 e;
    e.g = env(uEnv*tr).g;
    e.r = dot(tR,tR) > 1e-5 ? env(uEnv*tR).r : e.g*0.6;
    e.b = dot(tB,tB) > 1e-5 ? env(uEnv*tB).b : e.g*0.6;
    col += thr*(1.0-Fi)*e;
    thr *= Fi;
    d = reflect(d, m);
  }
  col += thr*env(uEnv*d)*0.55;
  return col;
}

vec3 coal(vec3 p, vec3 rd, vec3 n, float seam){
  vec3 e = vec3(0.05,0.0,0.0);
  vec3 sp = p*5.0;
  vec3 g = vec3(fbm(sp+e.xyy*5.0)-fbm(sp-e.xyy*5.0), fbm(sp+e.yxy*5.0)-fbm(sp-e.yxy*5.0), fbm(sp+e.yyx*5.0)-fbm(sp-e.yyx*5.0));
  vec3 nb = normalize(n + g*1.6);
  vec3 L = normalize(uRot*vec3(-0.35,0.8,0.48));
  vec3 L2 = normalize(uRot*vec3(0.75,0.35,0.55));
  float dif = max(dot(nb,L), 0.0);
  vec3 col = vec3(0.03,0.036,0.038)*(0.3+0.9*dif) + vec3(0.01,0.05,0.045)*max(dot(nb,L2),0.0);
  vec3 h = normalize(L - rd);
  col += vec3(0.7,0.85,0.85)*(pow(max(dot(nb,h),0.0),40.0)*0.16 + pow(max(dot(n,h),0.0),260.0)*0.9);
  float fr = pow(1.0-max(dot(-rd,n),0.0), 3.0);
  col += vec3(0.06,0.3,0.27)*fr*0.55;
  col += vec3(0.22,1.0,0.86)*seam*(0.7 + 0.3*sin(uTime*1.6 + p.y*6.0));
  return col;
}

vec3 shade(vec3 p, vec3 rd, vec3 n){
  if (inShard() || uReveal >= 0.999) return diamond(p, rd, n)*1.3;
  float s = abs(fbm(p*2.6 + vec3(0.0, uTime*0.025, 0.0)) - 0.5);
  float seam = smoothstep(0.02, 0.0, s);
  float q = 0.62*fbm(p*1.7 + 7.0) + 0.38*clamp(s*5.0, 0.0, 1.0);
  float T = mix(-0.06, 1.02, uReveal);
  float m = smoothstep(T+0.035, T-0.035, q);
  vec3 col = vec3(0.0);
  if (m < 0.999) col += coal(p, rd, n, seam)*(1.0-m);
  if (m > 0.001) col += diamond(p, rd, n)*m*1.3;
  float edge = smoothstep(0.07, 0.0, abs(q-T))*step(0.001, uReveal)*(1.0-step(0.999, uReveal));
  col += vec3(0.5,1.0,0.92)*edge*edge*0.9;
  return col;
}

void main(){
  float s = 0.5*min(uRes.x, uRes.y);
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/s;
  vec3 ro = vec3(0.0, 0.0, 3.6);
  vec2 o[4];
  o[0] = vec2(-0.25,-0.25); o[1] = vec2(0.25,-0.25); o[2] = vec2(-0.25,0.25); o[3] = vec2(0.25,0.25);
  float cov = 0.0; float tBest = 0.0; vec3 nBest = vec3(0.0); vec3 rdBest = vec3(0.0); bool hit = false;
  vec3 roO = uSRT*(uRot*ro - uSO);
  for (int i = 0; i < 4; i++) {
    vec2 u = uv + o[i]/s;
    vec3 rd = uSRT*(uRot*normalize(vec3(u*uK, -1.0)));
    float t; vec3 n;
    if (hitOuter(roO, rd, t, n)) { cov += 0.25; if (!hit) { hit = true; tBest = t; nBest = n; rdBest = rd; } }
  }
  if (!hit) { gl_FragColor = vec4(0.0); return; }
  // The entrance: the stone fills from the bottom like poured water, with a soft lit surface.
  float lip = 0.0;
  if (uPour < 0.999) {
    float lvl = mix(-1.25, 1.25, uPour) + (sin(uv.x*6.0 + uTime*3.1)*0.035 + sin(uv.x*13.0 - uTime*4.3)*0.015)*(1.0-uPour);
    float d = lvl - uv.y;
    float soft = 3.0/s;
    cov *= smoothstep(-soft, soft, d);
    if (cov <= 0.0) { gl_FragColor = vec4(0.0); return; }
    lip = exp(-max(d, 0.0)*26.0)*(1.0-uPour);
  }
  vec3 p = roO + rdBest*tBest;
  vec3 col = shade(p, rdBest, nBest);
  col += vec3(0.45,1.0,0.9)*lip*1.4;
  if (uFlaw > 0.0 && !inShard()) {
    // Where the pieces met: a hairline crack on the surface, dark at its heart, lit at its lip.
    vec3 wn; float cell;
    float w = wall(p, wn, cell);
    float px = 3.6*uK/s;
    float crack = smoothstep(px*2.4, px*0.3, w);
    float lip = smoothstep(px*4.0, px*1.4, w) - crack;
    col = mix(col, col*0.28, crack*0.85*uFlaw) + vec3(1.0,0.97,0.92)*lip*0.34*uFlaw;
    float sc = scratches(p);
    col += env(uEnv*reflect(rdBest, nBest))*sc*0.05*uFlaw + vec3(0.9)*sc*0.035*uFlaw;
  }
  col = vec3(1.0) - exp(-col*1.12);
  // A breath of grain, like a photograph, so the gradients never band.
  col += (hash(vec3(gl_FragCoord.xy, uTime)) - 0.5)/255.0;
  gl_FragColor = vec4(col*cov, cov);
}
`,xe=e=>[Math.cos(e),0,-Math.sin(e),0,1,0,Math.sin(e),0,Math.cos(e)],ye=e=>[1,0,0,0,Math.cos(e),Math.sin(e),0,-Math.sin(e),Math.cos(e)];function be(e,i,a,m){const c=Math.cos(m),s=Math.sin(m),f=1-c;return[f*e*e+c,f*e*i+s*a,f*e*a-s*i,f*e*i-s*a,f*i*i+c,f*i*a+s*e,f*e*a+s*i,f*i*a-s*e,f*a*a+c]}function Wt(e,i){const a=new Array(9).fill(0);for(let m=0;m<3;m++)for(let c=0;c<3;c++)for(let s=0;s<3;s++)a[m*3+c]+=e[s*3+c]*i[m*3+s];return a}const mt=(e,i)=>[e[0]*i[0]+e[3]*i[1]+e[6]*i[2],e[1]*i[0]+e[4]*i[1]+e[7]*i[2],e[2]*i[0]+e[5]*i[1]+e[8]*i[2]],vt=e=>[e[0],e[3],e[6],e[1],e[4],e[7],e[2],e[5],e[8]],Re=[1,0,0,0,1,0,0,0,1],pt=e=>e*e*e*(e*(e*6-15)+10),et=(e,i,a)=>{const m=Math.min(1,Math.max(0,(a-e)/(i-e)));return m*m*(3-2*m)},K=(e,i,a)=>e+(i-e)*a,Se=q.map((e,i)=>{const a=r=>{const B=Math.sin((i+1)*12.9898+r*78.233)*43758.5453;return B-Math.floor(B)},m=Math.hypot(e[0],e[1],e[2])||1,c=i===0?[a(1)-.5,.6,a(2)-.5]:[e[0]/m+(a(1)-.5)*.5,e[1]/m*.8+(a(2)-.4)*.6,e[2]/m+(a(3)-.5)*.5],s=Math.hypot(c[0],c[1],c[2]);let f=[a(4)-.5,a(5)-.5,a(6)-.5];const t=Math.hypot(f[0],f[1],f[2])||1;return f=f.map(r=>r/t),{dir:c.map(r=>r/s),dist:1.1+a(7)*.9,ax:f,turn:(a(8)-.5)*3.4,bob:a(9)*6.28}});function Ee({reduced:e,touch:i,high:a,edition:m}){var Ht;const c=m==="b",s=document.createElement("canvas");s.className=c?"gem-fly":"gem-canvas",s.setAttribute("aria-hidden","true");const f=s.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!f)return()=>{};const t=f,r=t.getExtension("WEBGL_debug_renderer_info"),B=String(r?t.getParameter(r.UNMASKED_RENDERER_WEBGL):t.getParameter(t.RENDERER)),nt=new URLSearchParams(location.search);if(/swiftshader|llvmpipe|softpipe|software|basic render/i.test(B)&&nt.get("gl")!=="force")return(Ht=t.getExtension("WEBGL_lose_context"))==null||Ht.loseContext(),()=>{};const wt=we(),gt=wt.length/4;if(t.getParameter(t.MAX_FRAGMENT_UNIFORM_VECTORS)<gt+Kt+ot+24)return()=>{};const Mt=(o,n)=>{const u=t.createShader(o);return t.shaderSource(u,n),t.compileShader(u),t.getShaderParameter(u,t.COMPILE_STATUS)?u:(console.warn("[gem]",t.getShaderInfoLog(u)),null)},xt=Mt(t.VERTEX_SHADER,ge),yt=Mt(t.FRAGMENT_SHADER,Me(gt,i||!a?4:5));if(!xt||!yt)return()=>{};const O=t.createProgram();if(t.attachShader(O,xt),t.attachShader(O,yt),t.linkProgram(O),!t.getProgramParameter(O,t.LINK_STATUS))return()=>{};t.useProgram(O);const Xt=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,Xt),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const bt=t.getAttribLocation(O,"a");t.enableVertexAttribArray(bt),t.vertexAttribPointer(bt,2,t.FLOAT,!1,0,0);const S=o=>t.getUniformLocation(O,o),Vt=S("uRes"),jt=S("uTime"),Rt=S("uReveal"),Jt=S("uSpin"),Qt=S("uRot"),St=S("uEnv"),Zt=S("uPour"),te=S("uK"),Ft=S("uShard"),Et=S("uFlaw"),At=S("uSRT"),Nt=S("uSO"),Tt=S("uC");t.uniform4fv(S("uP"),wt),t.uniform3fv(S("uS"),new Float32Array(q.flat())),t.uniform4fv(Tt,Gt(0));const ee=q.map((o,n)=>Gt(n));t.clearColor(0,0,0,0),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);let M=null,b=0,D=!0,X=1,H=!1,P=0,G=0,V=0,st=0,it=0;const Lt=performance.now();let Bt=0,at=0,z=0,rt=0,ct=0,j=!1;const lt=new Map,J=o=>nt.has(o)?Number(nt.get(o)):NaN,Pt=J("gp"),Ct=J("gy"),_t=J("gr"),ft=J("gs"),kt=a?2:1.5,Q=()=>{if(c||!M)return;const o=M.el.getBoundingClientRect(),n=Math.min(window.devicePixelRatio||1,kt)*X,u=Math.max(1,Math.round(o.width*n)),d=Math.max(1,Math.round(o.height*n));(s.width!==u||s.height!==d)&&(s.width=u,s.height=d),t.viewport(0,0,u,d)},oe=()=>{if(c){!b&&D&&(b=requestAnimationFrame(C));return}let o=null,n=0;for(const u of $()){const d=lt.get(u.el)??0;d>n&&(n=d,o=u)}o&&o!==M&&(M==null||M.el.classList.remove("gl-on"),M=o,M&&(M.el.appendChild(s),dt.disconnect(),dt.observe(M.el),H=!1,s.classList.remove("is-live"),Q())),M&&!b&&D&&(b=requestAnimationFrame(C))},ht=new IntersectionObserver(o=>{for(const n of o)lt.set(n.target,n.isIntersecting?n.intersectionRatio+.001:0);oe()},{threshold:[0,.1,.3,.6,1]}),Ot=()=>{ht.disconnect();for(const o of $())ht.observe(o.el);U=null},ne=ue(Ot),dt=new ResizeObserver(()=>Q()),zt=()=>{Q(),U=null};window.addEventListener("resize",zt);let U=null,ut="",Z=null;c&&(s.style.cssText="position:fixed;left:0;top:0;pointer-events:none;z-index:0;transform-origin:0 0;opacity:0;transition:opacity 0.25s",(document.querySelector(".stage")??document.body).appendChild(s));const W=()=>{var o;return U||(U=[...document.querySelectorAll(".gem-slot.gem-interactive, .gem-way, .gem-slot.gem-full")].filter(n=>n.offsetParent!==null||getComputedStyle(n).position==="fixed"),Z=((o=document.querySelector(".gem-slot.gem-full"))==null?void 0:o.closest("section"))??null),U},se=window.setInterval(()=>{U=null},1500),ie=()=>{const o=W();if(!o.length)return null;const n=window.innerHeight,u=o.map(w=>w.getBoundingClientRect()),d=u.map(w=>w.top+w.height/2-n/2);o[0].classList.contains("gem-interactive")&&(d[0]=-window.scrollY);const l=o.length-1,p=w=>o[w].classList.contains("gem-full")?.56:.325;let v=-1;for(let w=0;w<=l;w++)d[w]<0&&(v=w);const Y=o[l].classList.contains("gem-full");if(v<0)return{...It(u[0]),k:p(0),scatter:0,leg:-1,f:0,whole:!1};if(v===l)return{...It(u[l]),k:p(l),scatter:0,leg:l,f:1,whole:Y};const N=Math.min(1,Math.max(0,-d[v]/(d[v+1]-d[v]))),_=pt(N),L=u[v],T=u[v+1],h=Y&&v+1===l,E=h?et(.02,.22,N)*(1-et(.55,.97,N)):0,A=h?et(0,.35,N):_;return{x:K(L.left,T.left,A),y:K(L.top,T.top,h?et(0,.3,N):_),w:K(L.width,T.width,A),h:K(L.height,T.height,A),k:K(p(v),p(v+1),A),scatter:E,leg:v,f:N,whole:h&&N>.97}},It=o=>({x:o.left,y:o.top,w:o.width,h:o.height});let tt=-1,qt=-1;const ae=()=>c?$().find(o=>o.mode==="interactive")??null:M,Dt=o=>{const n=ae();if(!n||n.mode!=="interactive")return;const d=(n.el.closest("section")??n.el).getBoundingClientRect();if(o.clientY<d.top||o.clientY>d.bottom){tt=-1;return}const l=n.el.getBoundingClientRect();if(st=Math.max(-1,Math.min(1,(o.clientX-(l.left+l.width/2))/(l.width/2)*.8)),it=Math.max(-1,Math.min(1,(o.clientY-(l.top+l.height/2))/(l.height/2)*.8)),tt>=0){const p=Math.hypot(o.clientX-tt,o.clientY-qt),v=Math.hypot(o.clientX-(l.left+l.width/2),o.clientY-(l.top+l.height/2))<l.width*.75?1.6:.7;F.nudge+=Math.min(p,80)*v,F.how||(F.how=o.pointerType==="touch"?"touch":"pointer"),Bt=performance.now(),(e||j)&&!b&&(b=requestAnimationFrame(C))}tt=o.clientX,qt=o.clientY};window.addEventListener("pointermove",Dt,{passive:!0});const Ut=()=>{(e||j||c)&&!b&&D&&(b=requestAnimationFrame(C))};window.addEventListener("scroll",Ut,{passive:!0});const Yt=()=>{!document.hidden&&!b&&D&&(b=requestAnimationFrame(C))};document.addEventListener("visibilitychange",Yt),Ot(),c&&(b=requestAnimationFrame(C));const re=o=>{const n=at,u=F.nudge/(i?1100:2600),d=Math.min(1,window.scrollY/(window.innerHeight*.75))*.7,l=e?1:pt(Math.min(1,Math.max(0,(n-1.4)/4.2))),p=Math.min(1,Math.max(u,d,l));return p>F.reveal&&(d>=p&&d>l&&!F.how&&(F.how="scroll"),F.reveal=p),F.reveal},ce=(o,n,u,d,l)=>{t.uniform2f(Vt,d,l),t.uniform1f(jt,o),t.uniform1f(Jt,o+G*2),t.uniform1f(te,u),t.uniformMatrix3fv(Qt,!1,new Float32Array(vt(n)))},le=(o,n)=>{t.disable(t.SCISSOR_TEST),t.disable(t.BLEND),t.uniform1f(Ft,0),t.uniform1f(Et,n),t.uniformMatrix3fv(At,!1,new Float32Array(Re)),t.uniform3f(Nt,0,0,0),t.uniformMatrix3fv(St,!1,new Float32Array(o)),t.clear(t.COLOR_BUFFER_BIT),t.drawArrays(t.TRIANGLES,0,3)},fe=(o,n,u,d,l,p)=>{t.disable(t.SCISSOR_TEST),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.enable(t.SCISSOR_TEST),t.uniform1f(Ft,1),t.uniform1f(Et,0),t.uniform1f(Rt,1);const v=l/p,Y=v>1?Math.min(v,2.2):1,N=v<1?Math.min(1/v,1.8):1,_=vt(o),L=.5*Math.min(l,p),T=Se.map((h,E)=>{const A=n*h.dist*1.55,w=Math.sin(u*.6+h.bob)*.05*n,k=[h.dir[0]*A*Y*1.25,h.dir[1]*A*N+w,h.dir[2]*A*.6],x=mt(_,k),y=be(h.ax[0],h.ax[1],h.ax[2],h.turn*n+n*u*.15*Math.sign(h.turn)),R=q[E],g=mt(y,R),I=[x[0]+R[0]-g[0],x[1]+R[1]-g[1],x[2]+R[2]-g[2]],de=mt(o,[I[0]+g[0],I[1]+g[1],I[2]+g[2]]);return{i:E,R:y,off:I,cw:de}}).sort((h,E)=>h.cw[2]-E.cw[2]);for(const h of T){const E=3.6-h.cw[2],A=h.cw[0]/(E*d)*L+l/2,w=h.cw[1]/(E*d)*L+p/2,k=.95/(E*d)*L+4,x=Math.max(0,Math.floor(A-k)),y=Math.max(0,Math.floor(w-k)),R=Math.min(l,Math.ceil(A+k)),g=Math.min(p,Math.ceil(w+k));R<=x||g<=y||(t.scissor(x,y,R-x,g-y),t.uniform4fv(Tt,ee[h.i]),t.uniformMatrix3fv(At,!1,new Float32Array(vt(h.R))),t.uniform3f(Nt,h.off[0],h.off[1],h.off[2]),t.uniformMatrix3fv(St,!1,new Float32Array(Wt(o,h.R))),t.drawArrays(t.TRIANGLES,0,3))}t.disable(t.SCISSOR_TEST),t.disable(t.BLEND)};function C(o){if(b=0,!D||document.hidden){z=0;return}let n=null;if(c){if(n=ie(),!n){b=requestAnimationFrame(C);return}if(!(n.y<window.innerHeight&&n.y+n.h>0&&n.w>2)){s.style.opacity="0",z=0;return}}else if(!M||!lt.get(M.el)){z=0;return}if(i&&o-z<30){b=requestAnimationFrame(C);return}const u=z?o-z:16,d=Math.min(.1,u/1e3);z=o,at+=Math.min(d,.034);const l=!c&&M.mode==="full";let p=l?1:re();n&&(n.leg>=1||n.leg===0&&n.f>.25)&&(p=1),P+=(p-P)*(e?1:Math.min(1,d*2.2)),l&&P>.98&&F.reveal<1&&(F.reveal=1,F.how||(F.how="finale")),P>.985&&!F.revealed&&(me(),ve.capture("home_gem_revealed",{how:F.how||(n&&n.leg>=0?"scroll":"auto"),seconds:Math.round((o-Lt)/1e3)})),G+=(st-G)*Math.min(1,d*3),V+=(it-V)*Math.min(1,d*3);const v=e?0:(o-Lt)/1e3,Y=Number.isNaN(Ct)?.35+v*.2+G*.55:Ct,N=Number.isNaN(Pt)?.2-V*.16:Pt;Number.isNaN(_t)||(P=_t);const _=Wt(ye(N),xe(Y)),L=performance.now();let T=s.width,h=s.height,E=.325;if(n){const x=Math.min(window.devicePixelRatio||1,kt)*X,y=48,R=Math.max(y,Math.ceil(n.w/y)*y),g=Math.max(y,Math.ceil(n.h/y)*y),I=`${R}x${g}x${x.toFixed(2)}`;I!==ut&&(ut=I,s.width=Math.round(R*x),s.height=Math.round(g*x),s.style.width=R+"px",s.style.height=g+"px"),T=s.width,h=s.height,s.style.transform=`translate3d(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px,0) scale(${(n.w/R).toFixed(4)},${(n.h/g).toFixed(4)})`,t.viewport(0,0,T,h),E=n.k}ce(v,_,E,T,h);const A=e?1:pt(Math.min(1,at/1.6));t.uniform1f(Zt,n&&n.leg>=1?1:A),t.uniform1f(Rt,l?1:P);const w=n?Number.isNaN(ft)?n.scatter:ft:0;if(n&&w>.004)fe(_,w,v,E,T,h);else{const x=W().length-1,y=c&&n!==null&&(n.leg===x&&n.whole||n.leg===x-1&&n.f>.5||!Number.isNaN(ft));le(_,y?1:0)}if(n){const x=window.innerWidth<900,y=n.leg>=0&&n.leg<W().length-2?Math.sin(Math.PI*Math.min(1,Math.max(0,n.f))):0;s.style.opacity=x?(1-.7*y).toFixed(3):"1",Z==null||Z.classList.toggle("is-whole",n.leg===W().length-1||n.f>.9&&n.leg===W().length-2);const R=$().find(g=>g.mode==="interactive");if(R==null||R.el.style.setProperty("--rv",P.toFixed(3)),!H){H=!0;for(const g of $())g.el.classList.add("gl-on")}}else M.el.style.setProperty("--rv",P.toFixed(3)),H||(H=!0,s.classList.add("is-live"),M.el.classList.add("gl-on"));ct++,(performance.now()-L>(i?28:18)||u>(i?70:45))&&rt++,ct>=40&&(rt>12&&(X>.55?(X*=.82,Q(),ut=""):j=!0),ct=0,rt=0);const k=Math.abs(p-P)>.002||Math.abs(st-G)>.002||Math.abs(it-V)>.002||o-Bt<600;(!e&&!j||k)&&(b=requestAnimationFrame(C))}const he=o=>{o.preventDefault(),$t()};s.addEventListener("webglcontextlost",he);function $t(){D=!1,cancelAnimationFrame(b),window.clearInterval(se),ht.disconnect(),dt.disconnect(),ne(),window.removeEventListener("resize",zt),window.removeEventListener("pointermove",Dt),window.removeEventListener("scroll",Ut),document.removeEventListener("visibilitychange",Yt);for(const o of $())o.el.classList.remove("gl-on");s.remove()}return()=>{var o;$t(),(o=t.getExtension("WEBGL_lose_context"))==null||o.loseContext()}}export{Ee as startDiamond};
