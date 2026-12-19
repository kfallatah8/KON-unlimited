import{r as y,j as e}from"./index-BYPmGaQl.js";const R=40,Re=.56,ye=.62,G=N=>e.jsx("text",{x:"500",y:"236",textAnchor:"middle",className:"kg-glyphs",...N,children:"KON"});function qe(){const N=y.useRef(null),X=y.useRef(null),$=y.useRef([]),ee=y.useRef([]),K=y.useRef([]),[te,oe]=y.useState(!1),p=y.useRef(0),t=y.useRef(!1);y.useEffect(()=>{var D;const d=N.current;if(!d||!X.current)return;let g=[],W=0,E=!1,P=0,V=0,B=0,ne=0,ie=0;const ce=matchMedia("(pointer: coarse)").matches,de=matchMedia("(prefers-reduced-motion: reduce)").matches,Y=()=>{try{const o=X.current;if(!o||!o.isConnected)return;const n=[0,1,2].map(a=>{const l=o.getExtentOfChar(a);return{x0:l.x-2,x1:l.x+l.width+2,y0:52,y1:240,h:new Float32Array(R),v:new Float32Array(R)}});n.every(a=>a.x1-a.x0>20)&&(g=n)}catch{}};Y(),(D=document.fonts)==null||D.ready.then(()=>{Y(),Q(0)});const H=(o,n,a,l,x,v)=>{const b=(o.x0+o.x1)/2,L=o.y1-(o.y1-o.y0)*Re,c=Math.tan(V),j=a*.001,M=1+Math.min(2.2,Math.abs(B)*2.4),A=(Math.sin(x*.034-j*1.35+n*1.7)*3.2+Math.sin(x*.071+j*.9+n)*1.5)*M;return v?L+c*(x-b)*.86-o.h[R-1-l]*.7-6+Math.sin(x*.05+j*1.1+n*2.3)*2.6*M:L+c*(x-b)+o.h[l]+A},O=o=>{let n=`M${o[0][0].toFixed(1)} ${o[0][1].toFixed(1)}`;for(let l=1;l<o.length-1;l++){const x=(o[l][0]+o[l+1][0])/2,v=(o[l][1]+o[l+1][1])/2;n+=`Q${o[l][0].toFixed(1)} ${o[l][1].toFixed(1)} ${x.toFixed(1)} ${v.toFixed(1)}`}const a=o[o.length-1];return n+`L${a[0].toFixed(1)} ${a[1].toFixed(1)}`},Q=o=>{g.forEach((n,a)=>{var L,c,j;const l=[],x=[];for(let M=0;M<R;M++){const A=n.x0+(n.x1-n.x0)*M/(R-1);l.push([A,H(n,a,o,M,A,!1)]),x.push([A,H(n,a,o,M,A,!0)])}const v=`L${n.x1} ${n.y1+30}L${n.x0} ${n.y1+30}Z`,b=O(l);(L=$.current[a])==null||L.setAttribute("d",b+v),(c=ee.current[a])==null||c.setAttribute("d",O(x)+v),(j=K.current[a])==null||j.setAttribute("d",b)})},re=o=>{if(W=0,!E)return;const n=Math.min(.033,P?(o-P)/1e3:.016);P=o,ne=t.current?0:Math.sin(o*55e-5)*.045;const l=(Math.max(-ye,Math.min(ye,p.current+ne))-V)*26-B*6.4;B+=l*n,V+=B*n;for(const x of g){const{h:v,v:b}=x,L=B*(x.x1-x.x0)*.5;for(let c=0;c<R;c++){const j=v[c?c-1:0],M=v[c<R-1?c+1:R-1],A=(c/(R-1)-.5)*2,J=(j+M-2*v[c])*520-v[c]*18-b[c]*3.4+L*A*15;b[c]+=J*n}for(let c=0;c<R;c++)v[c]=Math.max(-38,Math.min(38,v[c]+b[c]*n))}(!ce||o-ie>32)&&(Q(o),ie=o),W=requestAnimationFrame(re)},Z=()=>{E&&!W&&!de&&(P=0,W=requestAnimationFrame(re))},U=new IntersectionObserver(([o])=>{E=o.isIntersecting,Z()},{rootMargin:"80px"});U.observe(d);const q=o=>{var l;if(o.gamma==null)return;t.current=!0;const n=((l=screen.orientation)==null?void 0:l.angle)??0,a=n===90?o.beta??0:n===270||n===-90?-(o.beta??0):o.gamma;p.current=Math.max(-45,Math.min(45,a))*Math.PI/180,Z()},C=o=>{if(o.pointerType==="touch")return;const n=d.getBoundingClientRect(),a=(o.clientX-(n.left+n.width/2))/(window.innerWidth/2);t.current=!0,p.current=Math.max(-1,Math.min(1,a))*.42},z=()=>{t.current=!1,p.current=0};let S=window.scrollY;const I=()=>{const o=window.scrollY-S;if(S=window.scrollY,E)for(const n of g)for(let a=0;a<R;a++)n.v[a]+=Math.max(-60,Math.min(60,o))*.5*Math.sin(a*.7)},w=window.DeviceOrientationEvent,m=()=>window.addEventListener("deviceorientation",q);return w&&typeof w.requestPermission=="function"&&matchMedia("(pointer: coarse)").matches?(oe(!0),m()):w&&m(),d.__grant=()=>{var o;(o=w==null?void 0:w.requestPermission)==null||o.call(w).then(n=>{n==="granted"&&m()}).catch(()=>{}).finally(()=>oe(!1))},window.addEventListener("pointermove",C,{passive:!0}),document.documentElement.addEventListener("pointerleave",z),window.addEventListener("scroll",I,{passive:!0}),Q(0),()=>{U.disconnect(),cancelAnimationFrame(W),window.removeEventListener("deviceorientation",q),window.removeEventListener("pointermove",C),document.documentElement.removeEventListener("pointerleave",z),window.removeEventListener("scroll",I)}},[]);const se=typeof document<"u"?document.documentElement.lang:"ar";return e.jsxs("div",{className:"kon-foot kon-glass",dir:"ltr",children:[e.jsxs("svg",{ref:N,viewBox:"0 20 1000 270",role:"img","aria-label":"KON Unlimited",children:[e.jsxs("defs",{children:[e.jsxs("linearGradient",{id:"kl-liquid",gradientUnits:"userSpaceOnUse",x1:"0",y1:"110",x2:"0",y2:"250",children:[e.jsx("stop",{offset:"0",stopColor:"#1fb8a6"}),e.jsx("stop",{offset:"0.1",stopColor:"#0a7f74"}),e.jsx("stop",{offset:"0.5",stopColor:"#054d48"}),e.jsx("stop",{offset:"1",stopColor:"#022b29"})]}),e.jsxs("linearGradient",{id:"kl-back",gradientUnits:"userSpaceOnUse",x1:"0",y1:"110",x2:"0",y2:"250",children:[e.jsx("stop",{offset:"0",stopColor:"#0a5f57"}),e.jsx("stop",{offset:"1",stopColor:"#02211f"})]}),e.jsxs("linearGradient",{id:"kl-glass",x1:"0",y1:"0",x2:"0",y2:"1",children:[e.jsx("stop",{offset:"0",stopColor:"#e8fffb",stopOpacity:"0.13"}),e.jsx("stop",{offset:"1",stopColor:"#7eeedd",stopOpacity:"0.05"})]}),e.jsxs("linearGradient",{id:"kl-gloss",gradientUnits:"userSpaceOnUse",x1:"0",y1:"58",x2:"0",y2:"128",children:[e.jsx("stop",{offset:"0",stopColor:"#fff",stopOpacity:"0.4"}),e.jsx("stop",{offset:"1",stopColor:"#fff",stopOpacity:"0"})]}),e.jsxs("filter",{id:"kl-lit",x:"-6%",y:"-12%",width:"112%",height:"130%",colorInterpolationFilters:"sRGB",children:[e.jsx("feGaussianBlur",{in:"SourceAlpha",stdDeviation:"6",result:"h"}),e.jsx("feSpecularLighting",{in:"h",surfaceScale:"10",specularConstant:"1.3",specularExponent:"36",lightingColor:"#ffffff",result:"s1",children:e.jsx("fePointLight",{x:"180",y:"-160",z:"260"})}),e.jsx("feComposite",{in:"s1",in2:"SourceAlpha",operator:"in",result:"spec"}),e.jsx("feSpecularLighting",{in:"h",surfaceScale:"8",specularConstant:"0.8",specularExponent:"16",lightingColor:"#58e6d2",result:"s2",children:e.jsx("fePointLight",{x:"860",y:"520",z:"160"})}),e.jsx("feComposite",{in:"s2",in2:"SourceAlpha",operator:"in",result:"backl"}),e.jsx("feMorphology",{in:"SourceAlpha",operator:"erode",radius:"6",result:"er"}),e.jsx("feComposite",{in:"SourceAlpha",in2:"er",operator:"out",result:"band"}),e.jsx("feGaussianBlur",{in:"band",stdDeviation:"3",result:"bandB"}),e.jsx("feComposite",{in:"bandB",in2:"SourceAlpha",operator:"in",result:"bandIn"}),e.jsx("feFlood",{floodColor:"#d6fff8",floodOpacity:"0.42"}),e.jsx("feComposite",{in2:"bandIn",operator:"in",result:"rim"}),e.jsxs("feMerge",{children:[e.jsx("feMergeNode",{in:"rim"}),e.jsx("feMergeNode",{in:"backl"}),e.jsx("feMergeNode",{in:"spec"})]})]}),e.jsxs("filter",{id:"kl-thick",x:"-4%",y:"-8%",width:"108%",height:"116%",colorInterpolationFilters:"sRGB",children:[e.jsx("feMorphology",{in:"SourceAlpha",operator:"erode",radius:"9",result:"core"}),e.jsx("feGaussianBlur",{in:"core",stdDeviation:"5",result:"coreB"}),e.jsx("feComposite",{in:"SourceAlpha",in2:"coreB",operator:"out",result:"wall"}),e.jsx("feFlood",{floodColor:"#001c1b",floodOpacity:"0.55"}),e.jsx("feComposite",{in2:"wall",operator:"in",result:"wallDark"}),e.jsx("feMorphology",{in:"SourceAlpha",operator:"erode",radius:"1.6",result:"in1"}),e.jsx("feComposite",{in:"SourceAlpha",in2:"in1",operator:"out",result:"hair"}),e.jsx("feFlood",{floodColor:"#eafffb",floodOpacity:"0.7"}),e.jsx("feComposite",{in2:"hair",operator:"in",result:"hairL"}),e.jsxs("feMerge",{children:[e.jsx("feMergeNode",{in:"wallDark"}),e.jsx("feMergeNode",{in:"hairL"})]})]}),e.jsx("filter",{id:"kl-shadow",x:"-30%",y:"-30%",width:"160%",height:"160%",children:e.jsx("feGaussianBlur",{stdDeviation:"9"})}),e.jsx("filter",{id:"kl-line",x:"-10%",y:"-200%",width:"120%",height:"500%",children:e.jsx("feGaussianBlur",{stdDeviation:"2.2"})}),e.jsx("clipPath",{id:"kl-clip",children:e.jsx(G,{})})]}),e.jsx(G,{ref:X,fill:"none","aria-hidden":"true"}),e.jsx("ellipse",{cx:"500",cy:"262",rx:"330",ry:"7",fill:"#000",opacity:"0.55",filter:"url(#kl-shadow)"}),e.jsxs("g",{id:"kl-vessel",children:[e.jsx(G,{fill:"#021a19",opacity:"0.55"}),e.jsx(G,{fill:"url(#kl-glass)"}),e.jsxs("g",{clipPath:"url(#kl-clip)",children:[[0,1,2].map(d=>e.jsx("path",{ref:g=>{ee.current[d]=g},fill:"url(#kl-back)",opacity:"0.85"},`b${d}`)),[0,1,2].map(d=>e.jsx("path",{ref:g=>{$.current[d]=g},fill:"url(#kl-liquid)"},`f${d}`)),[0,1,2].map(d=>e.jsx("path",{ref:g=>{K.current[d]=g},fill:"none",stroke:"#b9fff4",strokeWidth:"2.5",strokeLinecap:"round",opacity:"0.55"},`g${d}`)),e.jsx("rect",{x:"0",y:"56",width:"1000",height:"74",fill:"url(#kl-gloss)",transform:"skewY(-3)",opacity:"0.45"})]})]})]}),e.jsxs("svg",{className:"kl-glass-top",viewBox:"0 20 1000 270","aria-hidden":"true",children:[e.jsx("g",{filter:"url(#kl-thick)",children:e.jsx(G,{fill:"#fff"})}),e.jsx("g",{filter:"url(#kl-lit)",children:e.jsx(G,{fill:"#fff"})})]}),e.jsx("p",{className:"kf-sub",children:e.jsx("span",{children:"Unlimited"})}),te&&e.jsx("button",{type:"button",className:"kl-ask",onClick:()=>{var d,g;return(g=(d=N.current)==null?void 0:d.__grant)==null?void 0:g.call(d)},children:se==="ar"?"حرك جوالك والسائل يتحرك معك":"Tilt your phone and the liquid follows"})]})}const ue=1.5,Le=2.45,h=64,Te=[[-1.32,-.38,.07],[-.5,.5,.15],[.57,1.48,.15]],Ne="attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }",We=`
precision highp float;
uniform vec2 res;
uniform float t, slope, px, agit;
uniform vec2 ptr;
uniform sampler2D hf;
const float R = 0.06;
const float W = 0.065;
const float W2 = 0.024;
const float VW = ${ue.toFixed(3)};

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdSeg(vec2 p, vec2 a, vec2 b, float w){ vec2 ba = b - a; float L = length(ba); vec2 dd = ba / L; vec2 q = p - (a + b) * 0.5;
  q = vec2(dot(q, dd), dot(q, vec2(-dd.y, dd.x))); return sdBox(q, vec2(L * 0.5, w)); }
float sdK(vec2 p){
  float d = sdBox(p - vec2(-1.08, 0.0), vec2(0.145 - R, 0.5 - R));
  d = smin(d, sdSeg(p, vec2(-0.95, -0.06), vec2(-0.40, 0.62), 0.13 - R), 0.035);
  d = smin(d, sdSeg(p, vec2(-0.92, 0.08), vec2(-0.40, -0.66), 0.135 - R), 0.035);
  return max(d, abs(p.y) - (0.5 - R)) - R; }
float sdO(vec2 p){ return abs(length(p) - 0.37) - 0.13; }
float sdN(vec2 p){
  float d = sdBox(p - vec2(0.63, 0.0), vec2(0.135 - R, 0.5 - R));
  d = smin(d, sdBox(p - vec2(1.26, 0.0), vec2(0.135 - R, 0.5 - R)), 0.03);
  d = smin(d, sdSeg(p, vec2(0.60, 0.66), vec2(1.29, -0.66), 0.14 - R), 0.03);
  return max(d, abs(p.y) - (0.5 - R)) - R; }
float sdAll(vec2 p){ return min(sdK(p + vec2(0.08, 0.0)), min(sdO(p), sdN(p - vec2(0.08, 0.0)))); }

// liquid surface height of letter k (0 K, 1 O, 2 N) at x
float level(float k, float x){
  float x0 = k < 0.5 ? -1.32 : (k < 1.5 ? -0.5 : 0.57);
  float x1 = k < 0.5 ? -0.38 : (k < 1.5 ? 0.5 : 1.48);
  float lv = k < 0.5 ? 0.07 : 0.15;
  float u = clamp((x - x0) / (x1 - x0), 0.0, 1.0);
  float sim = (texture2D(hf, vec2(u * ${((h-1)/h).toFixed(5)} + ${(.5/h).toFixed(5)}, (k + 0.5) / 4.0)).r - 0.5) * 0.16;
  // heavy ocean swell: exponential-sine waves (sharp crests, broad troughs), slow because the liquid is thick
  float idle = 0.024 * (exp(sin(x * 2.4 - t * 0.42 + k * 1.7)) - 1.2) / 1.7
             + 0.011 * (exp(sin(x * 4.9 + t * 0.6 + k * 0.6)) - 1.2) / 1.7
             + 0.004 * sin(x * 9.5 - t * 0.85 + k * 2.3);
  idle *= agit;
  return lv + slope * (x - (x0 + x1) * 0.5) + sim + idle;
}

void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = (uv * 2.0 - 1.0) * vec2(VW, VW * res.y / res.x) + vec2(0.08, 0.0);
  float dK = sdK(p + vec2(0.08, 0.0)), dO = sdO(p), dN = sdN(p - vec2(0.08, 0.0));
  float d = min(dK, min(dO, dN));
  if (d > 3.0 * px) {
    float g = exp(-d / 0.07) * 0.05 * smoothstep(0.25, -0.5, p.y);
    gl_FragColor = vec4(vec3(0.03, 0.42, 0.39) * g, g);
    return;
  }
  float k = dK <= min(dO, dN) ? 0.0 : (dO <= dN ? 1.0 : 2.0);
  float cov = smoothstep(px, -px, d);

  float h = 0.0015;
  vec2 n2 = normalize(vec2(sdAll(p + vec2(h, 0.0)) - sdAll(p - vec2(h, 0.0)), sdAll(p + vec2(0.0, h)) - sdAll(p - vec2(0.0, h))) + 1e-6);
  float e = -d;

  // ---------- what sits inside the glass ----------
  // seen through the thick wall, the inside is bent inward (refraction)
  float inWall = 1.0 - smoothstep(W + W2 - px, W + W2 + px, e);
  float cav0 = smoothstep(W - px, W + px, e);
  vec2 q = p - n2 * (W + W2 - e) * 0.55 * inWall;
  float wd0 = max(e - W, 0.0);
  float ys = level(k, q.x) + 0.006 * exp(-wd0 / 0.022) * smoothstep(0.0, W, e);
  float ysR = level(k, q.x + 0.01);
  float sl = (ysR - ys) / 0.01;                                     // local surface slope
  float crest = clamp((ys - level(k, q.x - 0.12) * 0.5 - level(k, q.x + 0.12) * 0.5) * 18.0, -1.0, 1.0);
  float below = smoothstep(px, -px, q.y - ys);
  float dz = max(ys - q.y, 0.0);
  float depth = clamp(dz / 0.62, 0.0, 1.0);
  // KON royal deep teal: #3FD0BD, #14AB9A, #087A72, #04524D, #012F2E
  // KON royal deep teal: #14AB9A -> #087A72 -> #04524D -> #012F2E -> abyss
  vec3 c0 = vec3(0.078, 0.62, 0.56), c1 = vec3(0.022, 0.43, 0.40), c2 = vec3(0.010, 0.28, 0.265), c3 = vec3(0.002, 0.15, 0.148), c4 = vec3(0.0, 0.05, 0.055);
  vec3 liq = mix(c0, c1, smoothstep(0.0, 0.07, depth));
  liq = mix(liq, c2, smoothstep(0.05, 0.3, depth));
  liq = mix(liq, c3, smoothstep(0.25, 0.6, depth));
  liq = mix(liq, c4, smoothstep(0.55, 1.0, depth));
  float wd = max(e - W, 0.0);
  // light passing through the thin crests (subsurface glow)
  liq += vec3(0.05, 0.42, 0.38) * max(crest, 0.0) * exp(-dz / 0.05) * 0.55;
  // soft light shafts falling from the surface, drifting with the swell
  float shaft = noise(vec2(q.x * 7.0 + dz * 2.2 - t * 0.12, t * 0.05)) * noise(vec2(q.x * 13.0 - dz * 1.4 + t * 0.09, 3.0));
  liq += vec3(0.03, 0.26, 0.24) * pow(shaft, 1.6) * exp(-dz / 0.32) * 0.75;
  // caustic web dancing on the back wall
  float c1n = 1.0 - abs(noise(q * vec2(11.0, 15.0) + vec2(t * 0.16, -t * 0.08)) * 2.0 - 1.0);
  float c2n = 1.0 - abs(noise(q * vec2(17.0, 9.0) - vec2(t * 0.11, t * 0.13) + 4.0) * 2.0 - 1.0);
  liq += vec3(0.08, 0.5, 0.46) * pow(c1n * c2n, 7.0) * exp(-dz / 0.28) * 0.7;
  // the walls catch light (scattering)
  liq += vec3(0.02, 0.2, 0.19) * exp(-wd / 0.018) * (1.0 - 0.55 * depth);
  // slow currents and tiny suspended bubbles rising
  liq *= 0.94 + 0.12 * noise(q * vec2(3.0, 6.0) + vec2(t * 0.03, -t * 0.025));
  vec2 bc = vec2(q.x * 46.0, q.y * 46.0 - t * 0.9);
  vec2 bi = floor(bc), bf = fract(bc) - 0.5;
  float bh = hash(bi + k * 13.0);
  vec2 bo = vec2(hash(bi + 1.7) - 0.5, hash(bi + 3.1) - 0.5) * 0.6 + vec2(0.06 * sin(t + bh * 6.3), 0.0);
  float bub = step(0.965, bh) * smoothstep(0.11, 0.0, length(bf - bo)) * (1.0 - depth * 0.7);
  liq += vec3(0.5, 0.95, 0.9) * bub * 0.22;

  // the top of the liquid, seen slightly from above: a heavy, glossy plane
  float band = 0.03 + 0.02 * clamp(abs(sl), 0.0, 1.0);
  float ysb = ys + band;
  float onTop = smoothstep(ys - px, ys + px, q.y) * smoothstep(ysb + px, ysb - px, q.y);
  float sv = clamp((q.y - ys) / band, 0.0, 1.0);               // 0 front lip -> 1 far edge
  // the plane reflects the overhead softbox more as it recedes (fresnel), bent by the swell
  float refl = smoothstep(0.15, 1.0, sv) * (0.55 + 0.45 * smoothstep(-0.6, 0.6, -sl));
  float streak = smoothstep(0.55, 1.0, noise(vec2(q.x * 5.0 - sl * 3.0 - t * 0.12, sv * 2.0 + k)));
  vec3 surf = mix(c1 * 1.05, c0 * 1.15, sv) + vec3(0.62, 0.95, 0.9) * refl * 0.32 + vec3(0.9, 1.0, 0.98) * streak * refl * 0.35;
  // a soft glow lives just under the surface where light enters the thick liquid
  liq += vec3(0.04, 0.36, 0.33) * exp(-dz / 0.035) * 0.55;
  // and a darker meniscus shadow a hair below the lip gives it weight
  liq *= 1.0 - 0.35 * exp(-abs(dz - 0.006) / 0.004);
  vec3 empty = vec3(0.003, 0.012, 0.014) + vec3(0.01, 0.035, 0.035) * exp(-wd / 0.035);
  vec3 inside = mix(empty, liq, below);
  inside = mix(inside, surf, onTop);
  inside += vec3(0.7, 1.0, 0.95) * exp(-abs(q.y - ys) / (px * 1.0 + 0.0008)) * (0.5 + 0.25 * max(crest, 0.0));   // bright front lip
  inside += vec3(0.75, 1.0, 0.96) * exp(-abs(q.y - ysb) / (px * 1.2 + 0.0012)) * 0.45 * (1.0 - below);         // far edge catching light

  float cav = smoothstep(W - px, W + px, e);
  vec3 col = mix(inside * 0.97 + vec3(0.004, 0.009, 0.01) * (1.0 - below), inside, cav);
  float lw = px * 1.1 + 0.0007;
  // crisp edge lines with a whisper of dispersion (red, green, blue split by a hair)
  vec3 edge = vec3(exp(-abs(e - 0.0009) / lw), exp(-abs(e) / lw), exp(-abs(e + 0.0009) / lw)) * 0.6
            + vec3(exp(-abs(e - W - W2 - 0.0008) / lw), exp(-abs(e - W - W2) / lw), exp(-abs(e - W - W2 + 0.0008) / lw)) * 0.26;
  col += edge * vec3(0.8, 0.95, 1.0);

  // ---------- the glass ----------
  vec3 N = vec3(0.0, 0.0, 1.0);
  if (e < W) { float u = clamp(e / W, 0.0, 1.0); float s = (1.0 - u) / sqrt(max(1.0 - (1.0 - u) * (1.0 - u), 0.015)); N = normalize(vec3(n2 * s, 1.0)); }
  else if (e < W + W2) { float u = (e - W) / W2; N = normalize(vec3(-n2 * (1.0 - u) * 1.6, 1.0)); }
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L1 = normalize(vec3(-0.35 + ptr.x * 0.25, 0.75 - ptr.y * 0.1, 0.55));
  vec3 L2 = normalize(vec3(0.75, 0.2, 0.6));
  float nh1 = max(dot(N, normalize(L1 + V)), 0.0), nh2 = max(dot(N, normalize(L2 + V)), 0.0);
  float spec = pow(nh1, 70.0) * 0.75 + pow(nh1, 700.0) * 2.4 + pow(nh2, 60.0) * 0.35 + pow(nh2, 600.0) * 1.2;
  vec3 r = reflect(-V, N);
  float fres = 0.04 + 0.96 * pow(1.0 - N.z, 5.0);
  float env = smoothstep(0.45, 0.95, r.y) * 0.8 + smoothstep(0.7, 0.97, -r.x) * 0.3 + smoothstep(0.75, 0.97, r.x) * 0.2;
  float rim = pow(1.0 - N.z, 2.6) * (0.5 + 0.35 * dot(n2, normalize(vec2(-0.35, 1.0))));
  col += vec3(0.78, 0.9, 1.0) * (env * fres * 2.2 + rim * 0.42) + vec3(1.0, 0.99, 0.97) * spec;
  // the thick wall itself: pale, silvery glass that brightens toward its curved edges
  float wall = (1.0 - smoothstep(W + W2 - px, W + W2 + px, e));
  col += vec3(0.42, 0.55, 0.66) * wall * (0.06 + 0.32 * pow(1.0 - N.z, 1.4)) * (0.75 + 0.25 * n2.y) * (1.0 - 0.55 * below);
  // a broad, faint sheen across the front face
  col += vec3(0.6, 0.85, 0.9) * 0.035 * (1.0 - below) * smoothstep(0.35, 0.0, abs(p.y * 0.8 - p.x * 0.25 - 0.18 - ptr.x * 0.15));

  // back edges of each letter, seen through the glass
  vec2 par = vec2(0.016, -0.02) + ptr * vec2(0.012, 0.008);
  float dB = sdAll(p - par);
  float back = exp(-abs(dB + W * 0.5) / 0.0025) * 0.1 * step(dB, 0.002) * cav;
  col += vec3(0.6, 0.85, 1.0) * back * (1.0 - below * 0.55);

  // glints: a few stars twinkling on the wave crests
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float x0 = k < 0.5 ? -1.32 : (k < 1.5 ? -0.5 : 0.57);
    float x1 = k < 0.5 ? -0.38 : (k < 1.5 ? 0.5 : 1.48);
    float gx = mix(x0, x1, 0.2 + 0.3 * fi + 0.06 * sin(t * 0.3 + fi + k * 2.0));
    vec2 g = vec2(gx, level(k, gx) + 0.005);
    vec2 q = p - g;
    float tw = pow(0.5 + 0.5 * sin(t * (1.3 + 0.4 * fi) + fi * 2.1 + k * 1.3), 8.0);
    float star = exp(-length(q) / 0.0035) + (exp(-abs(q.x) / 0.0011) * exp(-abs(q.y) / 0.02) + exp(-abs(q.y) / 0.0011) * exp(-abs(q.x) / 0.02)) * 0.7;
    col += vec3(0.9, 1.0, 1.0) * star * tw * 0.9 * step(sdAll(g), -W);
  }

  col = col / (1.0 + col * 0.18);
  gl_FragColor = vec4(col * cov, cov);
}`;function Se(){const N=y.useRef(null),[X,$]=y.useState(!1),[ee,K]=y.useState(!1),te=y.useRef(()=>{});if(y.useEffect(()=>{const p=N.current;if(!p)return;const t=p.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!t){$(!0);return}const se=(s,i)=>{const r=t.createShader(s);return t.shaderSource(r,i),t.compileShader(r),r},d=t.createProgram();if(t.attachShader(d,se(t.VERTEX_SHADER,Ne)),t.attachShader(d,se(t.FRAGMENT_SHADER,We)),t.linkProgram(d),!t.getProgramParameter(d,t.LINK_STATUS)){$(!0);return}t.useProgram(d);const g=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,g),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const W=t.getAttribLocation(d,"a");t.enableVertexAttribArray(W),t.vertexAttribPointer(W,2,t.FLOAT,!1,0,0);const E=s=>t.getUniformLocation(d,s),P=E("res"),V=E("t"),B=E("slope"),ne=E("px"),ie=E("agit"),ce=E("ptr");t.uniform1i(E("hf"),0);const de=t.createTexture();t.bindTexture(t.TEXTURE_2D,de),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.pixelStorei(t.UNPACK_ALIGNMENT,1);const Y=new Uint8Array(h*4).fill(128),H=()=>t.texImage2D(t.TEXTURE_2D,0,t.LUMINANCE,h,4,0,t.LUMINANCE,t.UNSIGNED_BYTE,Y);H();const O=matchMedia("(pointer: coarse)").matches,Q=matchMedia("(prefers-reduced-motion: reduce)").matches,re=O?1400:2560;let Z=0;const U=()=>{const s=p.getBoundingClientRect(),i=Math.min(window.devicePixelRatio||1,O?2.5:2),r=Math.max(320,Math.min(re,Math.round(s.width*i))),f=Math.round(r/Le);(p.width!==r||p.height!==f)&&(p.width=r,p.height=f,t.viewport(0,0,r,f)),t.uniform2f(P,r,f),Z=2*ue/r,t.uniform1f(ne,Z*1.1)};U();const q=new Float32Array(3*h),C=new Float32Array(3*h);let z=0,S=0,I=0,w=0;const m={x:0,y:0,tx:0,ty:0},D=s=>{const i=p.getBoundingClientRect();return((s-i.left)/i.width*2-1)*ue+.08},o=(s,i)=>{Te.forEach(([r,f],_)=>{if(s<r||s>f)return;const xe=Math.round((s-r)/(f-r)*(h-1));for(let T=-3;T<=3;T++){const k=xe+T;k>=0&&k<h&&(C[_*h+k]+=i*Math.exp(-(T*T)/4))}})};let n=0,a=0,l=!1,x=0;const v=performance.now(),b=s=>{t.uniform1f(V,(s-v)/1e3),t.uniform1f(B,Math.tan(z)*.6),t.uniform1f(ie,1+Math.min(2.5,w)),t.uniform2f(ce,m.x,m.y);for(let i=0;i<3*h;i++)Y[i]=Math.max(0,Math.min(255,Math.round((q[i]/.16+.5)*255)));H(),t.drawArrays(t.TRIANGLES,0,3)},L=s=>{if(n=0,!l)return;const i=Math.min(1/30,a?(s-a)/1e3:1/60);a=s;const r=2,f=i/r;for(let _=0;_<r;_++){const xe=(I-z)*15-S*4.2;S+=xe*f,z+=S*f;for(let T=0;T<3;T++){const k=T*h;for(let u=0;u<h;u++){const ke=q[k+(u?u-1:0)],Ee=q[k+(u<h-1?u+1:h-1)],je=(u/(h-1)-.5)*2,Ae=(ke+Ee-2*q[k+u])*760-q[k+u]*4-C[k+u]*2.9-S*je*.11;C[k+u]+=Ae*f}for(let u=0;u<h;u++)q[k+u]=Math.max(-.075,Math.min(.075,q[k+u]+C[k+u]*f))}}w=w*Math.pow(.35,i)+Math.abs(S)*i*3,m.x+=(m.tx-m.x)*Math.min(1,i*4),m.y+=(m.ty-m.y)*Math.min(1,i*4),(!O||s-x>32)&&(b(s),x=s),n=requestAnimationFrame(L)},c=()=>{l&&!n&&!Q&&(a=0,n=requestAnimationFrame(L))},j=new IntersectionObserver(([s])=>{l=s.isIntersecting,l&&(U(),b(performance.now())),c()},{rootMargin:"120px"});j.observe(p);const M=s=>{var f;if(s.gamma==null)return;const i=((f=screen.orientation)==null?void 0:f.angle)??0,r=i===90?s.beta??0:i===270||i===-90?-(s.beta??0):s.gamma;I=-(Math.max(-40,Math.min(40,r))*Math.PI)/180,m.tx=Math.max(-1,Math.min(1,r/30)),c()};let A=0,J=0;const me=s=>{if(s.pointerType==="touch"){fe&&Me(s);return}m.tx=Math.max(-1,Math.min(1,s.clientX/window.innerWidth*2-1)),m.ty=Math.max(-1,Math.min(1,s.clientY/window.innerHeight*2-1)),I=-m.tx*.32;const i=p.getBoundingClientRect();if(s.clientY>i.top&&s.clientY<i.bottom&&s.clientX>i.left&&s.clientX<i.right){const r=performance.now(),f=D(s.clientX),_=J?Math.max(-3,Math.min(3,(f-A)/Math.max(.008,(r-J)/1e3))):0;o(f,-Math.abs(_)*.035),o(f+Math.sign(_)*.05,Math.abs(_)*.02),A=f,J=r}};let fe=!1,ae=0;const Me=s=>{const i=D(s.clientX),r=i-ae;ae=i,o(i,-Math.abs(r)*1.2),o(i+Math.sign(r)*.06,Math.abs(r)*.7),w+=Math.abs(r)*2,c()},ve=s=>{var i;fe=!0,ae=D(s.clientX),o(ae,-.5),w+=.7,c(),s.pointerType==="touch"&&((i=navigator.vibrate)==null||i.call(navigator,6))},le=()=>{fe=!1};window.addEventListener("pointerup",le,{passive:!0}),window.addEventListener("pointercancel",le,{passive:!0});let ge=window.scrollY;const we=()=>{const s=window.scrollY-ge;if(ge=window.scrollY,!l)return;const i=Math.max(-80,Math.min(80,s))*.0016;for(let r=0;r<3*h;r++)C[r]+=i*Math.sin(r%h*.45+r/h*1.3);w+=Math.abs(i)*2},F=window.DeviceOrientationEvent,he=()=>window.addEventListener("deviceorientation",M);F&&typeof F.requestPermission=="function"&&O?(K(!0),he()):F&&he(),te.current=()=>{var s;(s=F==null?void 0:F.requestPermission)==null||s.call(F).then(i=>{i==="granted"&&he()}).catch(()=>{}).finally(()=>K(!1))};let pe=0;const be=()=>{clearTimeout(pe),pe=window.setTimeout(()=>{U(),b(performance.now())},120)};return window.addEventListener("pointermove",me,{passive:!0}),p.addEventListener("pointerdown",ve),window.addEventListener("scroll",we,{passive:!0}),window.addEventListener("resize",be),b(v),()=>{var s;j.disconnect(),cancelAnimationFrame(n),clearTimeout(pe),window.removeEventListener("deviceorientation",M),window.removeEventListener("pointermove",me),p.removeEventListener("pointerdown",ve),window.removeEventListener("pointerup",le),window.removeEventListener("pointercancel",le),window.removeEventListener("scroll",we),window.removeEventListener("resize",be),(s=t.getExtension("WEBGL_lose_context"))==null||s.loseContext()}},[]),X)return e.jsx(qe,{});const oe=typeof document<"u"?document.documentElement.lang:"ar";return e.jsxs("div",{className:"kon-foot kon-glass3d",dir:"ltr",children:[e.jsx("canvas",{ref:N,role:"img","aria-label":"KON Unlimited"}),e.jsx("p",{className:"kf-sub",children:e.jsx("span",{children:"Unlimited"})}),ee&&e.jsx("button",{type:"button",className:"kl-ask",onClick:()=>te.current(),children:oe==="ar"?"حرك جوالك والسائل يتحرك معك":"Tilt your phone and the liquid follows"})]})}export{Se as KonGlass};
