/* Leen figure engine: a parametric side-view figure, IK limbs, eased keyframes */
(function(){
const L={torso:50,neck:7,head:8.6,ua:24,fa:23,th:36,sh:35,ft:9};
const R=Math.PI/180;
const dir=a=>[Math.cos(a*R),Math.sin(a*R)];
const add=(p,a,l)=>{const d=dir(a);return [p[0]+d[0]*l,p[1]+d[1]*l]};
const ang=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])/R;
function ik(o,t,l1,l2,bend){
  let dx=t[0]-o[0],dy=t[1]-o[1],d=Math.hypot(dx,dy);
  d=Math.min(Math.max(d,Math.abs(l1-l2)+.01),l1+l2-.01);
  const th=Math.atan2(dy,dx)/R,a=Math.acos((l1*l1+d*d-l2*l2)/(2*l1*d))/R;
  const sols=[th+a,th-a].map(u=>{const j=add(o,u,l1);return {u,j,l:ang(j,t)}});
  const k={up:s=>s.j[1],down:s=>-s.j[1],left:s=>-s.j[0],right:s=>s.j[0]}[bend||'up'];
  return k(sols[0])>=k(sols[1])?sols[0]:sols[1];
}
/* resolve a pose spec into pure angles */
function resolve(p){
  const hip=[p.hx,p.hy],sh=add(hip,p.t,L.torso);
  const limb=(spec,o,l1,l2)=>{
    if(Array.isArray(spec))return spec.slice();
    const s=ik(o,spec.t,l1,l2,spec.b);return [s.u,s.l];
  };
  return {hx:p.hx,hy:p.hy,t:p.t,c:p.c||0,n:p.n,flip:p.flip?1:0,
    a1:limb(p.a1,sh,L.ua,L.fa),a2:limb(p.a2||p.a1,sh,L.ua,L.fa),
    l1:limb(p.l1,hip,L.th,L.sh),l2:limb(p.l2||p.l1,hip,L.th,L.sh),
    f1:p.f1,f2:(p.f2!==undefined?p.f2:(p.l2?undefined:p.f1)),glow:p.glow||0,br:p.br||0};
}
const lerpA=(a,b,k)=>{let d=((b-a+540)%360)-180;return a+d*k};
const lerp=(a,b,k)=>a+(b-a)*k;
function mix(A,B,k){
  const o={};for(const key of ['hx','hy','c','glow','br'])o[key]=lerp(A[key]||0,B[key]||0,k);
  for(const key of ['t','n'])o[key]=lerpA(A[key],B[key],k);
  for(const key of ['a1','a2','l1','l2'])o[key]=[lerpA(A[key][0],B[key][0],k),lerpA(A[key][1],B[key][1],k)];
  for(const key of ['f1','f2'])o[key]=(A[key]==null||B[key]==null)?(k<.5?A[key]:B[key]):lerpA(A[key],B[key],k);
  o.flip=k<.5?A.flip:B.flip;return o;
}
const X=x=>(x).toFixed(1),Y=y=>(-y).toFixed(1);
function geom(P){
  const hip=[P.hx,P.hy],sh=add(hip,P.t,L.torso),nk=add(sh,P.n,L.neck),hd=add(nk,P.n,L.head);
  const mid=[(hip[0]+sh[0])/2,(hip[1]+sh[1])/2],pp=dir(P.t+90),cp=[mid[0]+pp[0]*P.c,mid[1]+pp[1]*P.c];
  const arm=a=>{const e=add(sh,a[0],L.ua),h=add(e,a[1],L.fa);return [sh,e,h]};
  const leg=(l,f)=>{const k=add(hip,l[0],L.th),an=add(k,l[1],L.sh);const fa=f==null?l[1]+90:f;return [hip,k,an,add(an,fa,L.ft)]};
  const face=dir(P.n+(P.flip?90:-90));
  const bun=[hd[0]-face[0]*7.5-dir(P.n)[0]*2,hd[1]-face[1]*7.5-dir(P.n)[1]*2];
  return {hip,sh,hd,cp,bun,A1:arm(P.a1),A2:arm(P.a2),G1:leg(P.l1,P.f1),G2:leg(P.l2,P.f2)};
}
const path=pts=>'M'+pts.map(p=>X(p[0])+' '+Y(p[1])).join(' L');
function draw(svg,P){
  const g=geom(P),q=svg._parts;
  q.a2.setAttribute('d',path(g.A2));q.l2.setAttribute('d',path(g.G2));
  q.l1.setAttribute('d',path(g.G1));q.a1.setAttribute('d',path(g.A1));
  q.torso.setAttribute('d',`M${X(g.hip[0])} ${Y(g.hip[1])} Q${X(g.cp[0])} ${Y(g.cp[1])} ${X(g.sh[0])} ${Y(g.sh[1])}`);
  q.torso.setAttribute('stroke-width',(17+P.br*3).toFixed(2));
  q.head.setAttribute('cx',X(g.hd[0]));q.head.setAttribute('cy',Y(g.hd[1]));
  q.bun.setAttribute('cx',X(g.bun[0]));q.bun.setAttribute('cy',Y(g.bun[1]));
  q.glow.setAttribute('cx',X(g.hip[0]+dir(P.t)[0]*6));q.glow.setAttribute('cy',Y(g.hip[1]+dir(P.t)[1]*6));
  q.glow.setAttribute('r',(4+P.glow*9).toFixed(1));q.glow.setAttribute('opacity',(P.glow*.85).toFixed(2));
}
const NS='http://www.w3.org/2000/svg';
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e}
function mount(host,ex,opts={}){
  host.innerHTML='';
  const svg=el('svg',{viewBox:'-125 -152 250 164',class:'fig','aria-hidden':'true'},host);
  const sc=opts.scene||ex.scene||'mat';
  el('line',{x1:-118,y1:1.5,x2:118,y2:1.5,class:'fig-floor'},svg);
  if(sc!=='stand')el('rect',{x:-96,y:-1,width:192,height:4,rx:2,class:'fig-mat'},svg);
  if(ex.wall!=null)el('rect',{x:ex.wall-4,y:-150,width:4,height:150,class:'fig-wall'},svg);
  const lim=(c)=>el('path',{class:'fig-limb '+c,fill:'none'},svg);
  const p={};p.a2=lim('far');p.l2=lim('far');
  p.glow=el('circle',{class:'fig-glow',r:0},svg);
  p.torso=el('path',{class:'fig-torso',fill:'none'},svg);
  p.l1=lim('near');p.bun=el('circle',{r:4.6,class:'fig-bun'},svg);p.head=el('circle',{r:L.head,class:'fig-head'},svg);p.a1=lim('near');
  svg._parts=p;
  const keys=ex.k.map(resolve);
  const seg=(ex.tempo||2.2)*1000/(opts.speed||1);
  let start=null,raf=0,paused=!!opts.still;
  const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  function frame(ts){
    if(start==null)start=ts;
    const n=keys.length;
    if(n===1){draw(svg,keys[0]);return}
    const pos=((ts-start)/seg)%(n===2?2:n);
    let i,j,k;
    if(n===2){i=pos<1?0:1;j=1-i;k=ease(pos%1)}else{i=Math.floor(pos);j=(i+1)%n;k=ease(pos-i)}
    draw(svg,mix(keys[i],keys[j],k));
    if(!paused)raf=requestAnimationFrame(frame);
  }
  if(paused)draw(svg,keys[opts.frame||0]);else raf=requestAnimationFrame(frame);
  return {stop(){paused=true;cancelAnimationFrame(raf)},play(){if(!paused)return;paused=false;start=null;raf=requestAnimationFrame(frame)},svg};
}
window.LeenFig={mount,resolve,L};
})();
