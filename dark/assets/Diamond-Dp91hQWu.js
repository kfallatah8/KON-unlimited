import{o as We,q as y,v as Ge,p as $e,w as Q}from"./index-DFOdo4gn.js";const He=2.42;function Ke(){const n=[],a=s=>s*Math.PI/180,r=(s,u,t,f)=>{const z=Math.hypot(s,u,t);n.push(s/z,u/z,t/z,f/z)};r(0,1,0,.31);for(let s=0;s<8;s++){const u=a(s*45),t=a(s*45+22.5);let f=a(34.5);r(Math.sin(f)*Math.cos(u),Math.cos(f),Math.sin(f)*Math.sin(u),Math.sin(f)+Math.cos(f)*.025),f=a(40.75),r(Math.sin(f)*Math.cos(u),-Math.cos(f),Math.sin(f)*Math.sin(u),Math.sin(f)+Math.cos(f)*.025),f=a(21),r(Math.sin(f)*Math.cos(t),Math.cos(f),Math.sin(f)*Math.sin(t),Math.sin(f)*.6+Math.cos(f)*.31),f=a(44),r(Math.sin(f)*Math.cos(t),Math.cos(f),Math.sin(f)*Math.sin(t),Math.sin(f)+Math.cos(f)*.025),f=a(43),r(Math.sin(f)*Math.cos(t),-Math.cos(f),Math.sin(f)*Math.sin(t),Math.sin(f)+Math.cos(f)*.025)}for(let s=0;s<16;s++){const u=a(s*22.5);r(Math.cos(u),0,Math.sin(u),1)}return new Float32Array(n)}const W=[[0,.12,0],[.62,.08,.12],[-.28,.1,.6],[-.5,.06,-.38],[.22,.1,-.6],[.36,-.32,.3],[-.38,-.3,.06],[.08,-.34,-.36],[0,-.62,.02]],Mt=W.length,xe=Mt-1;function we(n){const a=[],r=W[n];for(let g=0;g<Mt;g++){if(g===n)continue;const d=W[g];let s=[d[0]-r[0],d[1]-r[1],d[2]-r[2]];const u=Math.hypot(s[0],s[1],s[2]);s=s.map(f=>f/u);const t=[(r[0]+d[0])/2,(r[1]+d[1])/2,(r[2]+d[2])/2];a.push(s[0],s[1],s[2],s[0]*t[0]+s[1]*t[1]+s[2]*t[2])}return new Float32Array(a)}const Ve="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",je=(n,a)=>`
precision highp float;
#define NP ${n}
#define NB ${a}
#define NC ${xe}
#define NS ${Mt}
uniform vec2 uRes;
uniform float uTime, uReveal, uSpin, uK, uShard, uFlaw, uPour, uFlash;
uniform sampler2D uMap;
uniform mat3 uRot, uEnv, uSRT;
uniform vec3 uSO;
uniform vec4 uP[NP];
uniform vec4 uC[NC];
uniform vec3 uS[NS];
const float IOR = ${He.toFixed(2)};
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

// Polished anthracite cut like the diamond: near-black glass-like lustre on every facet (it mirrors
// the studio, dimly), a fine bump, rare mineral glints, and seams of teal light inside. As the burn
// front comes near, the seams warm to gold and the coal glows from within.
vec3 coal(vec3 p, vec3 rd, vec3 n, float seam, float heat){
  vec3 e = vec3(0.05,0.0,0.0);
  vec3 sp = p*5.0;
  vec3 g = vec3(fbm(sp+e.xyy*5.0)-fbm(sp-e.xyy*5.0), fbm(sp+e.yxy*5.0)-fbm(sp-e.yxy*5.0), fbm(sp+e.yyx*5.0)-fbm(sp-e.yyx*5.0));
  vec3 nb = normalize(n + g*1.6);
  vec3 L = normalize(uRot*vec3(-0.35,0.8,0.48));
  vec3 L2 = normalize(uRot*vec3(0.75,0.35,0.55));
  float dif = max(dot(nb,L), 0.0);
  vec3 col = vec3(0.022,0.027,0.03)*(0.3+0.9*dif) + vec3(0.008,0.045,0.04)*max(dot(nb,L2),0.0);
  float c = max(dot(-rd,n),0.0);
  float fr = 0.045 + 0.955*pow(1.0-c, 5.0);
  col += env(uEnv*reflect(rd, normalize(n + g*0.22)))*fr*0.55;
  vec3 h = normalize(L - rd);
  col += vec3(0.7,0.85,0.85)*(pow(max(dot(nb,h),0.0),40.0)*0.12 + pow(max(dot(n,h),0.0),260.0)*0.7);
  float hs = hash(floor(p*34.0) + 3.1);
  col += vec3(0.85,0.97,0.95)*step(0.94, hs)*pow(max(dot(nb,h),0.0), 70.0)*(0.55 + 0.45*sin(uTime*1.7 + hs*40.0))*0.9;
  col += vec3(0.06,0.3,0.27)*pow(1.0-c, 3.0)*0.4;
  vec3 sc = mix(vec3(0.22,1.0,0.86), vec3(1.0,0.84,0.55), heat);
  col += sc*seam*(0.62 + 0.38*sin(uTime*1.1 + p.y*5.0))*(1.0 + heat*1.4);
  col += vec3(1.0,0.66,0.32)*heat*heat*(0.18 + 0.5*fbm(p*6.0 + vec3(0.0, uTime*0.5, 0.0)))*0.55;
  return col;
}

// Where the coal has gone: the visitor's strokes are painted on the stone itself (a small map
// wrapped around it), so the diamond stays where it was uncovered while the stone turns.
vec3 shade(vec3 p, vec3 rd, vec3 n){
  if (inShard() || uReveal >= 0.999) return diamond(p, rd, n)*1.3;
  float s = abs(fbm(p*2.6 + vec3(0.0, uTime*0.025, 0.0)) - 0.5);
  float seam = smoothstep(0.02, 0.0, s);
  float q = 0.62*fbm(p*1.7 + 7.0) + 0.38*clamp(s*5.0, 0.0, 1.0);
  vec3 dp = normalize(p);
  vec2 mu = vec2(atan(dp.z, dp.x)*0.1591549 + 0.5, asin(clamp(dp.y,-1.0,1.0))*0.3183099 + 0.5);
  float paint = texture2D(uMap, mu).r;
  float T = mix(-0.08, 1.04, max(uReveal, paint));
  float d = q - T;
  float on = clamp((T + 0.05)*12.0, 0.0, 1.0);
  float m = smoothstep(0.03, -0.03, d);
  float heat = smoothstep(0.24, 0.0, d)*on;
  vec3 col = vec3(0.0);
  if (m < 0.999) col += coal(p, rd, n, seam, heat)*(1.0-m);
  if (m > 0.001) col += diamond(p, rd, n)*m*1.3;
  // the front: a white-gold hairline, and a teal afterglow on the freshly cut side
  float edge = smoothstep(0.045, 0.0, abs(d))*on;
  col += vec3(1.0,0.93,0.8)*edge*edge*1.5;
  col += vec3(0.4,1.0,0.9)*exp(-max(-d, 0.0)*16.0)*m*on*0.22;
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
  // The finishing moment: one slow line of light crosses the stone and a star opens on the crown.
  float star = 0.0;
  if (uFlash > 0.0 && uFlash < 1.0) {
    vec2 sd = uv - vec2(0.2, 0.34);
    float k = sin(3.14159*clamp((uFlash - 0.3)/0.55, 0.0, 1.0));
    star = (exp(-dot(sd,sd)*1400.0)*1.1 + exp(-abs(sd.x)*240.0 - abs(sd.y)*9.0)*0.5 + exp(-abs(sd.y)*240.0 - abs(sd.x)*9.0)*0.5)*k;
  }
  if (!hit) { star = min(star, 1.0); gl_FragColor = vec4(vec3(1.0,0.98,0.94)*star, star); return; }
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
  if (uFlash > 0.0 && uFlash < 1.0) {
    float x = dot(uv, vec2(0.876, 0.482));
    float b = exp(-pow((x - mix(-1.3, 1.3, uFlash))*3.4, 2.0))*sin(3.14159*uFlash);
    col += col*b*1.5 + vec3(0.9,1.0,0.98)*b*0.1;
  }
  col = vec3(1.0) - exp(-col*1.12);
  col = min(col + vec3(1.0,0.98,0.94)*star/max(cov, 0.25), vec3(1.0));
  // A breath of grain, like a photograph, so the gradients never band.
  col += (hash(vec3(gl_FragCoord.xy, uTime)) - 0.5)/255.0;
  gl_FragColor = vec4(col*cov, cov);
}
`,ge=n=>[Math.cos(n),0,-Math.sin(n),0,1,0,Math.sin(n),0,Math.cos(n)],Me=n=>[1,0,0,0,Math.cos(n),Math.sin(n),0,-Math.sin(n),Math.cos(n)];function Je(n,a,r,g){const d=Math.cos(g),s=Math.sin(g),u=1-d;return[u*n*n+d,u*n*a+s*r,u*n*r-s*a,u*n*a-s*r,u*a*a+d,u*a*r+s*n,u*n*r+s*a,u*a*r-s*n,u*r*r+d]}function Bt(n,a){const r=new Array(9).fill(0);for(let g=0;g<3;g++)for(let d=0;d<3;d++)for(let s=0;s<3;s++)r[g*3+d]+=n[s*3+d]*a[g*3+s];return r}const pt=(n,a)=>[n[0]*a[0]+n[3]*a[1]+n[6]*a[2],n[1]*a[0]+n[4]*a[1]+n[7]*a[2],n[2]*a[0]+n[5]*a[1]+n[8]*a[2]],wt=n=>[n[0],n[3],n[6],n[1],n[4],n[7],n[2],n[5],n[8]],Qe=[1,0,0,0,1,0,0,0,1],It=n=>n*n*n*(n*(n*6-15)+10),gt=(n,a,r)=>{const g=Math.min(1,Math.max(0,(r-n)/(a-n)));return g*g*(3-2*g)},it=(n,a,r)=>n+(a-n)*r,Ze=W.map((n,a)=>{const r=f=>{const z=Math.sin((a+1)*12.9898+f*78.233)*43758.5453;return z-Math.floor(z)},g=Math.hypot(n[0],n[1],n[2])||1,d=a===0?[r(1)-.5,.6,r(2)-.5]:[n[0]/g+(r(1)-.5)*.5,n[1]/g*.8+(r(2)-.4)*.6,n[2]/g+(r(3)-.5)*.5],s=Math.hypot(d[0],d[1],d[2]);let u=[r(4)-.5,r(5)-.5,r(6)-.5];const t=Math.hypot(u[0],u[1],u[2])||1;return u=u.map(f=>f/t),{dir:d.map(f=>f/s),dist:1.1+r(7)*.9,ax:u,turn:(r(8)-.5)*3.4,bob:r(9)*6.28}});function eo({reduced:n,touch:a,high:r,edition:g}){var ve;const d=g==="b",s=document.createElement("canvas");s.className=d?"gem-fly":"gem-canvas",s.setAttribute("aria-hidden","true");const u=s.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!u)return()=>{};const t=u,f=t.getExtension("WEBGL_debug_renderer_info"),z=String(f?t.getParameter(f.UNMASKED_RENDERER_WEBGL):t.getParameter(t.RENDERER)),xt=new URLSearchParams(location.search);if(/swiftshader|llvmpipe|softpipe|software|basic render/i.test(z)&&xt.get("gl")!=="force")return(ve=t.getExtension("WEBGL_lose_context"))==null||ve.loseContext(),()=>{};const kt=Ke(),zt=kt.length/4;if(t.getParameter(t.MAX_FRAGMENT_UNIFORM_VECTORS)<zt+xe+Mt+24)return()=>{};const Ot=(o,e)=>{const c=t.createShader(o);return t.shaderSource(c,e),t.compileShader(c),t.getShaderParameter(c,t.COMPILE_STATUS)?c:(console.warn("[gem]",t.getShaderInfoLog(c)),null)},Ut=Ot(t.VERTEX_SHADER,Ve),Dt=Ot(t.FRAGMENT_SHADER,je(zt,a||!r?4:5));if(!Ut||!Dt)return()=>{};const D=t.createProgram();if(t.attachShader(D,Ut),t.attachShader(D,Dt),t.linkProgram(D),!t.getProgramParameter(D,t.LINK_STATUS))return()=>{};t.useProgram(D);const ye=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,ye),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const Xt=t.getAttribLocation(D,"a");t.enableVertexAttribArray(Xt),t.vertexAttribPointer(Xt,2,t.FLOAT,!1,0,0);const A=o=>t.getUniformLocation(D,o),be=A("uRes"),Ee=A("uTime"),qt=A("uReveal"),Re=A("uSpin"),Te=A("uRot"),Yt=A("uEnv"),Fe=A("uPour"),Se=A("uK"),Wt=A("uShard"),Gt=A("uFlaw"),$t=A("uSRT"),Ht=A("uSO"),Kt=A("uC"),Ae=A("uFlash"),_=64,X=32,G=_*X,B=new Float32Array(G),yt=new Float32Array(G),bt=new Uint8Array(G),$=new Float32Array(G*3),Vt=new Float32Array(G);let jt=0;for(let o=0;o<X;o++)for(let e=0;e<_;e++){const c=((e+.5)/_-.5)*Math.PI*2,i=((o+.5)/X-.5)*Math.PI,l=(o*_+e)*3;$[l]=Math.cos(i)*Math.cos(c),$[l+1]=Math.sin(i),$[l+2]=Math.cos(i)*Math.sin(c),Vt[o*_+e]=Math.cos(i),jt+=Math.cos(i)}const Jt=t.createTexture();t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,Jt),t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texImage2D(t.TEXTURE_2D,0,t.LUMINANCE,_,X,0,t.LUMINANCE,t.UNSIGNED_BYTE,bt),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.REPEAT),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.uniform1i(A("uMap"),0);let at=!1,Et=0,Qt=Bt(Me(.2),ge(.35)),rt=.325;const ct=(o,e,c)=>{if(d||!M||M.mode!=="interactive"||y.revealed)return;const i=M.el.getBoundingClientRect(),l=.5*Math.min(i.width,i.height);if(l<2)return;let m=(o-(i.left+i.width/2))/l,v=-(e-(i.top+i.height/2))/l;const w=.98/(3.6*rt),b=Math.hypot(m,v);if(b>w*1.35)return;b>w*.97&&(m*=w*.97/b,v*=w*.97/b);let T=m*rt,C=v*rt,P=-1;const h=Math.hypot(T,C,P);T/=h,C/=h,P/=h;const F=.95,S=3.6,x=S*P,I=S*S-F*F,k=Math.max(0,x*x-I),E=-x-Math.sqrt(k),R=[T*E,C*E,S+P*E],p=pt(wt(Qt),R),L=Math.hypot(p[0],p[1],p[2])||1,J=p[0]/L,Xe=p[1]/L,qe=p[2]/L;for(let Y=0;Y<G;Y++){const pe=$[Y*3]*J+$[Y*3+1]*Xe+$[Y*3+2]*qe;if(pe<.75)continue;const Ye=Math.exp((pe-1)/.075);B[Y]=Math.min(1,B[Y]+c*Ye)}at=!0},Ne=o=>{if(!at)return;let e=!1,c=0;const i=Math.min(1,o*3.2),l=o*.1;for(let m=0;m<X;m++)for(let v=0;v<_;v++){const w=m*_+v,b=Math.max(B[m*_+(v+1)%_],B[m*_+(v+_-1)%_],m>0?B[w-_]:0,m<X-1?B[w+_]:0);b>.35&&B[w]<b*.92&&(B[w]=Math.min(b*.92,B[w]+l));const T=yt[w]+(B[w]-yt[w])*i;Math.abs(B[w]-T)>.002&&(e=!0),yt[w]=T,bt[w]=Math.round(T*255),c+=T*Vt[w]}Et=c/jt,t.bindTexture(t.TEXTURE_2D,Jt),t.texSubImage2D(t.TEXTURE_2D,0,0,0,_,X,t.LUMINANCE,t.UNSIGNED_BYTE,bt),e||(at=!y.revealed&&B.some(m=>m>.35&&m<.999))};let Z=-1;t.uniform4fv(A("uP"),kt),t.uniform3fv(A("uS"),new Float32Array(W.flat())),t.uniform4fv(Kt,we(0));const Le=W.map((o,e)=>we(e));t.clearColor(0,0,0,0),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);let M=null,N=0,q=!0,lt=1,tt=!1,O=0,et=0,ft=0,Rt=0,Tt=0;const Zt=performance.now();let H=0,ot=0,te=0,ee=0,Ft=0,K=0,St=0,At=0,nt=!1;const Nt=new Map,ht=o=>xt.has(o)?Number(xt.get(o)):NaN,oe=ht("gp"),ne=ht("gy"),se=ht("gr"),Lt=ht("gs"),ie=r?2:1.5,dt=()=>{if(d||!M)return;const o=M.el.getBoundingClientRect(),e=Math.min(window.devicePixelRatio||1,ie)*lt,c=Math.max(1,Math.round(o.width*e)),i=Math.max(1,Math.round(o.height*e));(s.width!==c||s.height!==i)&&(s.width=c,s.height=i),t.viewport(0,0,c,i)},_e=()=>{if(d){!N&&q&&(N=requestAnimationFrame(U));return}let o=null,e=0;for(const c of Q()){const i=Nt.get(c.el)??0;i>e&&(e=i,o=c)}o&&o!==M&&(M==null||M.el.classList.remove("gl-on"),M=o,M&&(M.el.appendChild(s),Pt.disconnect(),Pt.observe(M.el),tt=!1,s.classList.remove("is-live"),dt())),M&&!N&&q&&(N=requestAnimationFrame(U))},_t=new IntersectionObserver(o=>{for(const e of o)Nt.set(e.target,e.isIntersecting?e.intersectionRatio+.001:0);_e()},{threshold:[0,.1,.3,.6,1]}),ae=()=>{_t.disconnect();for(const o of Q())_t.observe(o.el);V=null},Pe=We(ae),Pt=new ResizeObserver(()=>dt()),re=()=>{dt(),V=null};window.addEventListener("resize",re);let V=null,Ct="",ut=null;d&&(s.style.cssText="position:fixed;left:0;top:0;pointer-events:none;z-index:0;transform-origin:0 0;opacity:0;transition:opacity 0.25s",(document.querySelector(".stage")??document.body).appendChild(s));const st=()=>{var o;return V||(V=[...document.querySelectorAll(".gem-slot.gem-interactive, .gem-way, .gem-slot.gem-full")].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==="fixed"),ut=((o=document.querySelector(".gem-slot.gem-full"))==null?void 0:o.closest("section"))??null),V},Ce=window.setInterval(()=>{V=null},1500),Be=()=>{const o=st();if(!o.length)return null;const e=window.innerHeight,c=o.map(x=>x.getBoundingClientRect()),i=c.map(x=>x.top+x.height/2-e/2);o[0].classList.contains("gem-interactive")&&(i[0]=-window.scrollY);const l=o.length-1,m=x=>o[x].classList.contains("gem-full")?.56:.325;let v=-1;for(let x=0;x<=l;x++)i[x]<0&&(v=x);const w=o[l].classList.contains("gem-full");if(v<0)return{...ce(c[0]),k:m(0),scatter:0,leg:-1,f:0,whole:!1};if(v===l)return{...ce(c[l]),k:m(l),scatter:0,leg:l,f:1,whole:w};const b=Math.min(1,Math.max(0,-i[v]/(i[v+1]-i[v]))),T=It(b),C=c[v],P=c[v+1],h=w&&v+1===l,F=h?gt(.02,.22,b)*(1-gt(.55,.97,b)):0,S=h?gt(0,.35,b):T;return{x:it(C.left,P.left,S),y:it(C.top,P.top,h?gt(0,.3,b):T),w:it(C.width,P.width,S),h:it(C.height,P.height,S),k:it(m(v),m(v+1),S),scatter:F,leg:v,f:b,whole:h&&b>.97}},ce=o=>({x:o.left,y:o.top,w:o.width,h:o.height});let mt=-1,le=-1;const Ie=()=>d?Q().find(o=>o.mode==="interactive")??null:M,fe=o=>{const e=Ie();if(!e||e.mode!=="interactive")return;const i=(e.el.closest("section")??e.el).getBoundingClientRect();if(o.clientY<i.top||o.clientY>i.bottom){mt=-1;return}const l=e.el.getBoundingClientRect();if(Rt=Math.max(-1,Math.min(1,(o.clientX-(l.left+l.width/2))/(l.width/2)*.8)),Tt=Math.max(-1,Math.min(1,(o.clientY-(l.top+l.height/2))/(l.height/2)*.8)),mt>=0){const m=Math.hypot(o.clientX-mt,o.clientY-le),v=Math.hypot(o.clientX-(l.left+l.width/2),o.clientY-(l.top+l.height/2))<l.width*.75?1.6:.7;y.nudge+=Math.min(m,80)*v,ct(o.clientX,o.clientY,Math.min(m,60)/(o.pointerType==="touch"?70:120)),y.how||(y.how=o.pointerType==="touch"?"touch":"pointer"),H=performance.now(),(n||nt)&&!N&&(N=requestAnimationFrame(U))}mt=o.clientX,le=o.clientY};window.addEventListener("pointermove",fe,{passive:!0});let j=null;const vt=o=>{const e=o.touches[0];if(!e||d||!M||M.mode!=="interactive")return;const c=M.el.getBoundingClientRect();if(e.clientX<c.left||e.clientX>c.right||e.clientY<c.top||e.clientY>c.bottom){j=null;return}if(o.type==="touchstart"){j={x:e.clientX,y:e.clientY},ct(e.clientX,e.clientY,.35),H=performance.now(),y.how||(y.how="touch");return}if(j){const i=Math.hypot(e.clientX-j.x,e.clientY-j.y);ct(e.clientX,e.clientY,Math.min(i,60)/70),y.nudge+=Math.min(i,80)*1.6,H=performance.now()}j={x:e.clientX,y:e.clientY},(n||nt)&&!N&&q&&(N=requestAnimationFrame(U))};window.addEventListener("touchstart",vt,{passive:!0}),window.addEventListener("touchmove",vt,{passive:!0});const he=o=>{o.pointerType==="mouse"&&(ct(o.clientX,o.clientY,.35),H=performance.now())};window.addEventListener("pointerdown",he,{passive:!0});const de=()=>{(n||nt||d)&&!N&&q&&(N=requestAnimationFrame(U))};window.addEventListener("scroll",de,{passive:!0});const ue=()=>{!document.hidden&&!N&&q&&(N=requestAnimationFrame(U))};document.addEventListener("visibilitychange",ue),ae(),d&&(N=requestAnimationFrame(U));const ke=o=>{const e=Et>.24?1:Math.min(.12,y.nudge/(a?9e3:2e4)),c=Math.min(1,window.scrollY/(window.innerHeight*.75))*.7,i=n?1:It(Math.min(1,Math.max(0,(te-3.4)/6.5))),l=Math.min(1,Math.max(e,c,i));return l>y.reveal&&(c>=l&&c>i&&!y.how&&(y.how="scroll"),y.reveal=l),y.reveal},ze=(o,e,c,i,l)=>{t.uniform2f(be,i,l),t.uniform1f(Ee,o),t.uniform1f(Re,o+et*2),t.uniform1f(Se,c),t.uniformMatrix3fv(Te,!1,new Float32Array(wt(e)))},Oe=(o,e)=>{t.disable(t.SCISSOR_TEST),t.disable(t.BLEND),t.uniform1f(Wt,0),t.uniform1f(Gt,e),t.uniformMatrix3fv($t,!1,new Float32Array(Qe)),t.uniform3f(Ht,0,0,0),t.uniformMatrix3fv(Yt,!1,new Float32Array(o)),t.clear(t.COLOR_BUFFER_BIT),t.drawArrays(t.TRIANGLES,0,3)},Ue=(o,e,c,i,l,m)=>{t.disable(t.SCISSOR_TEST),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.enable(t.SCISSOR_TEST),t.uniform1f(Wt,1),t.uniform1f(Gt,0),t.uniform1f(qt,1);const v=l/m,w=v>1?Math.min(v,2.2):1,b=v<1?Math.min(1/v,1.8):1,T=wt(o),C=.5*Math.min(l,m),P=Ze.map((h,F)=>{const S=e*h.dist*1.55,x=Math.sin(c*.6+h.bob)*.05*e,I=[h.dir[0]*S*w*1.25,h.dir[1]*S*b+x,h.dir[2]*S*.6],k=pt(T,I),E=Je(h.ax[0],h.ax[1],h.ax[2],h.turn*e+e*c*.15*Math.sign(h.turn)),R=W[F],p=pt(E,R),L=[k[0]+R[0]-p[0],k[1]+R[1]-p[1],k[2]+R[2]-p[2]],J=pt(o,[L[0]+p[0],L[1]+p[1],L[2]+p[2]]);return{i:F,R:E,off:L,cw:J}}).sort((h,F)=>h.cw[2]-F.cw[2]);for(const h of P){const F=3.6-h.cw[2],S=h.cw[0]/(F*i)*C+l/2,x=h.cw[1]/(F*i)*C+m/2,I=.95/(F*i)*C+4,k=Math.max(0,Math.floor(S-I)),E=Math.max(0,Math.floor(x-I)),R=Math.min(l,Math.ceil(S+I)),p=Math.min(m,Math.ceil(x+I));R<=k||p<=E||(t.scissor(k,E,R-k,p-E),t.uniform4fv(Kt,Le[h.i]),t.uniformMatrix3fv($t,!1,new Float32Array(wt(h.R))),t.uniform3f(Ht,h.off[0],h.off[1],h.off[2]),t.uniformMatrix3fv(Yt,!1,new Float32Array(Bt(o,h.R))),t.drawArrays(t.TRIANGLES,0,3))}t.disable(t.SCISSOR_TEST),t.disable(t.BLEND)};function U(o){if(N=0,!q||document.hidden){K=0;return}let e=null;if(d){if(e=Be(),!e){N=requestAnimationFrame(U);return}if(!(e.y<window.innerHeight&&e.y+e.h>0&&e.w>2)){s.style.opacity="0",K=0;return}}else if(!M||!Nt.get(M.el)){K=0;return}const c=K?o-K:16,i=Math.min(.1,c/1e3);K=o,ot+=Math.min(i,.034),(o-H>2200||y.nudge===0)&&(te+=Math.min(i,.034)),Ne(i);const l=!d&&M.mode==="full";let m=l?1:ke();e&&(e.leg>=1||e.leg===0&&e.f>.25)&&(m=1),O+=(m-O)*(n?1:Math.min(1,i*(m>=1&&Et>.24?.9:1.4))),l&&O>.98&&y.reveal<1&&(y.reveal=1,y.how||(y.how="finale")),O>.985&&!y.revealed&&(Ge(),Z=ot,$e.capture("home_gem_revealed",{how:y.how||(e&&e.leg>=0?"scroll":"auto"),seconds:Math.round((o-Zt)/1e3)})),et+=(Rt-et)*Math.min(1,i*3),ft+=(Tt-ft)*Math.min(1,i*3);const v=n?0:(o-Zt)/1e3;Ft+=(.2-Ft)*Math.min(1,i*.8),ee+=Ft*(n?0:i);const w=Number.isNaN(ne)?.35+ee+et*.55:ne,b=Number.isNaN(oe)?.2-ft*.16:oe;Number.isNaN(se)||(O=se);const T=Bt(Me(b),ge(w));Qt=T;const C=performance.now();let P=s.width,h=s.height,F=.325;if(e){const E=Math.min(window.devicePixelRatio||1,ie)*lt,R=48,p=Math.max(R,Math.ceil(e.w/R)*R),L=Math.max(R,Math.ceil(e.h/R)*R),J=`${p}x${L}x${E.toFixed(2)}`;J!==Ct&&(Ct=J,s.width=Math.round(p*E),s.height=Math.round(L*E),s.style.width=p+"px",s.style.height=L+"px"),P=s.width,h=s.height,s.style.transform=`translate3d(${e.x.toFixed(1)}px,${e.y.toFixed(1)}px,0) scale(${(e.w/p).toFixed(4)},${(e.h/L).toFixed(4)})`,t.viewport(0,0,P,h),F=e.k}ze(v,T,F,P,h),rt=F;const S=Z<0||n?0:Math.min(1,(ot-Z)/2.4);t.uniform1f(Ae,S);const x=n?1:It(Math.min(1,ot/1.6));t.uniform1f(Fe,e&&e.leg>=1?1:x),t.uniform1f(qt,l?1:O);const I=e?Number.isNaN(Lt)?e.scatter:Lt:0;if(e&&I>.004)Ue(T,I,v,F,P,h);else{const E=st().length-1,R=d&&e!==null&&(e.leg===E&&e.whole||e.leg===E-1&&e.f>.5||!Number.isNaN(Lt));Oe(T,R?1:0)}if(e){const E=window.innerWidth<900,R=e.leg>=0&&e.leg<st().length-2?Math.sin(Math.PI*Math.min(1,Math.max(0,e.f))):0;s.style.opacity=E?(1-.7*R).toFixed(3):"1",ut==null||ut.classList.toggle("is-whole",e.leg===st().length-1||e.f>.9&&e.leg===st().length-2);const p=Q().find(L=>L.mode==="interactive");if(p==null||p.el.style.setProperty("--rv",O.toFixed(3)),!tt){tt=!0;for(const L of Q())L.el.classList.add("gl-on")}}else M.el.style.setProperty("--rv",O.toFixed(3)),tt||(tt=!0,s.classList.add("is-live"),M.el.classList.add("gl-on"));At++,(performance.now()-C>(a?28:18)||c>(a?70:45))&&St++,At>=40&&(St>12&&(lt>.55?(lt*=.82,dt(),Ct=""):nt=!0),At=0,St=0);const k=at||Z>=0&&ot-Z<2.5||Math.abs(m-O)>.002||Math.abs(Rt-et)>.002||Math.abs(Tt-ft)>.002||o-H<600;(!n&&!nt||k)&&(N=requestAnimationFrame(U))}const De=o=>{o.preventDefault(),me()};s.addEventListener("webglcontextlost",De);function me(){q=!1,cancelAnimationFrame(N),window.clearInterval(Ce),_t.disconnect(),Pt.disconnect(),Pe(),window.removeEventListener("resize",re),window.removeEventListener("pointermove",fe),window.removeEventListener("touchstart",vt),window.removeEventListener("touchmove",vt),window.removeEventListener("pointerdown",he),window.removeEventListener("scroll",de),document.removeEventListener("visibilitychange",ue);for(const o of Q())o.el.classList.remove("gl-on");s.remove()}return()=>{var o;me(),(o=t.getExtension("WEBGL_lose_context"))==null||o.loseContext()}}export{eo as startDiamond};
