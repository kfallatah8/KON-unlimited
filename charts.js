/* Minimal SVG chart kit (RTL aware: x axis runs right-to-left to match Arabic reading) */
(function(){
const f=(v,d=0)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MW=()=>innerWidth<640;
function line(series,labels,{h=MW()?250:220,w=MW()?380:640,unit='',dec=1,min=null,max=null,area=true,rtl=true}={}){
  const all=series.flatMap(s=>s.data),lo=min??Math.min(...all)*.94,hi=max??Math.max(...all)*1.04;
  const pl=10,pr=44,pt=12,pb=26,iw=w-pl-pr,ih=h-pt-pb,n=labels.length;
  const X=i=>rtl?(w-pr)-iw*i/(n-1):pl+iw*i/(n-1),Y=v=>pt+ih-(v-lo)/(hi-lo)*ih;
  let g='';for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4,y=Y(v);g+=`<line x1="${pl}" x2="${w-pr}" y1="${y}" y2="${y}" stroke="#E8ECEA"/><text x="${w-pr+8}" y="${y+4}" font-size="12" fill="#7D8A86">${f(v,dec>1?1:0)}</text>`}
  let xl='';labels.forEach((l,i)=>{if(n<=12&&(i%2==0||n<=6))xl+=`<text x="${X(i)}" y="${h-6}" font-size="12" fill="#7D8A86" text-anchor="middle">${l}</text>`});
  let p='';series.forEach((s,si)=>{const pts=s.data.map((v,i)=>[X(i),Y(v)]);const d=pts.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' ');
    if(area&&si===0)p+=`<path d="${d} L${pts[n-1][0]} ${pt+ih} L${pts[0][0]} ${pt+ih}Z" fill="${s.c}" opacity=".08"/>`;
    p+=`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" ${s.dash?'stroke-dasharray="5 5"':''} class="draw"/>`;
    pts.forEach((q,i)=>p+=`<circle cx="${q[0]}" cy="${q[1]}" r="${i==n-1?4:9}" fill="${i==n-1?s.c:'transparent'}" ${i==n-1?'stroke="#fff" stroke-width="2"':''} data-tip="${esc(s.n+' · '+labels[i]+' · '+f(s.data[i],dec)+unit)}"/>`)});
  return `<svg viewBox="0 0 ${w} ${h}" role="img">${g}${xl}${p}</svg>`;
}
function bars(data,{h=MW()?240:220,w=MW()?380:640,c='#13241F',unit='',dec=0,rtl=true,hl=-1}={}){
  const hi=Math.max(...data.map(d=>d.v))*1.1,pl=8,pr=8,pt=18,pb=28,iw=w-pl-pr,ih=h-pt-pb,n=data.length,bw=iw/n*.62;
  let s='';data.forEach((d,i)=>{const x=rtl?(w-pr)-iw*(i+.5)/n-bw/2:pl+iw*(i+.5)/n-bw/2,bh=d.v/hi*ih,y=pt+ih-bh;
    s+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="5" fill="${d.c||c}" opacity="${hl<0||hl===i?1:.35}" data-tip="${esc(d.l+' · '+f(d.v,dec)+unit)}"/>`;
    s+=`<text x="${x+bw/2}" y="${h-8}" font-size="12" fill="#7D8A86" text-anchor="middle">${d.s||d.l}</text>`;
    if(n<=14)s+=`<text x="${x+bw/2}" y="${y-5}" font-size="10.5" fill="#4C5C57" text-anchor="middle">${f(d.v,dec)}</text>`});
  return `<svg viewBox="0 0 ${w} ${h}">${s}</svg>`;
}
function donut(parts,{size=180,th=26,center='',sub=''}={}){
  const t=parts.reduce((a,b)=>a+b.v,0),r=(size-th)/2,c=2*Math.PI*r;let o=0,s='';
  parts.forEach(p=>{const l=c*p.v/t;s+=`<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${p.c}" stroke-width="${th}" stroke-dasharray="${l-2} ${c-l+2}" stroke-dashoffset="${-o}" transform="rotate(-90 ${size/2} ${size/2})" data-tip="${esc(p.l+' · '+f(100*p.v/t,1)+'%')}"/>`;o+=l});
  return `<svg viewBox="0 0 ${size} ${size}" style="max-width:${size}px;margin:auto">${s}<text x="50%" y="48%" text-anchor="middle" font-size="24" font-weight="700" fill="#13241F">${center}</text><text x="50%" y="62%" text-anchor="middle" font-size="12" fill="#7D8A86">${sub}</text></svg>`;
}
function spark(data,c){const w=200,h=34,lo=Math.min(...data),hi=Math.max(...data),n=data.length;
  const pts=data.map((v,i)=>[w-w*i/(n-1),h-4-(v-lo)/((hi-lo)||1)*(h-10)]);const d=pts.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${d} L0 ${h} L${w} ${h}Z" fill="${c}" opacity=".08"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.6" opacity=".7"/></svg>`}
function ring(v,c,label,size=120){const r=48,cc=2*Math.PI*r;return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" fill="none" stroke="#E8ECEA" stroke-width="11"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${cc*v/100} ${cc}" transform="rotate(-90 60 60)"/></svg><b>${v}<small>${label||''}</small></b></div>`}
function hlist(rows,{c='#13241F',unit='',max=null,dec=0}={}){const hi=max??Math.max(...rows.map(r=>r.v));
  return `<div class="bl">${rows.map(r=>`<div class="r"><span>${r.l}</span><div class="tr"><i style="width:${(100*r.v/hi).toFixed(1)}%;background:${r.c||c}"></i></div><b class="num">${f(r.v,dec)}${unit}</b></div>`).join('')}</div>`}
/* money flow: stacked bars per stage, connector zooms into the focused segment (RTL) */
function flow(rows,{w=MW()?400:680}={}){
  const pad=6,bh=28,blk=MW()?128:104,h=rows.length*blk;let s='';let prevFocus=null;
  rows.forEach((row,k)=>{const y=k*blk+22,tot=row.items.reduce((a,b)=>a+b.v,0);let x=w-pad;const iw=w-2*pad;
    s+=`<text x="${w-pad}" y="${y-8}" font-size="12" font-weight="600" fill="#4C5C57" text-anchor="start">${esc(row.l)}</text>`;
    if(prevFocus){s+=`<path d="M${prevFocus[0]} ${prevFocus[2]} L${prevFocus[1]} ${prevFocus[2]} L${pad} ${y-2} L${w-pad} ${y-2}Z" fill="${prevFocus[3]}" opacity=".12"/>`}
    let focus=null,lg=[];
    row.items.forEach(it=>{const sw=Math.max(iw*it.v/tot,2);s+=`<rect x="${x-sw}" y="${y}" width="${sw-1.5}" height="${bh}" rx="4" fill="${it.c}" data-tip="${esc(it.l+' · '+f(it.v,0)+' مليون ريال · '+f(100*it.v/tot,1)+'%')}"/>`;
      if(sw>80)s+=`<text x="${x-8}" y="${y+18}" font-size="11.5" fill="#fff" text-anchor="start" class="num">${f(it.v,0)}</text>`;
      if(it.focus)focus=[x,x-sw,y+bh,it.c];lg.push(it);x-=sw});
    let lx=w-pad,ly=y+bh+17;lg.forEach(it=>{const t=it.l+' '+f(it.v,0),tw=t.length*6.1+30;if(lx-tw<0){lx=w-pad;ly+=20}s+=`<circle cx="${lx-5}" cy="${ly}" r="4.5" fill="${it.c}"/><text x="${lx-14}" y="${ly+4}" font-size="11.5" fill="#13241F" text-anchor="start">${esc(t)}</text>`;lx-=tw});
    prevFocus=focus});
  return `<svg viewBox="0 0 ${w} ${h}">${s}</svg>`;
}
/* small network graph: hub IBAN linked to couriers */
function net(hub,leaves,{w=360,h=230}={}){const cx=w/2,cy=h/2;let s='';
  leaves.forEach((l,i)=>{const a=2*Math.PI*i/leaves.length,r=88,x=cx+Math.cos(a)*r*1.35,y=cy+Math.sin(a)*r*.95;
    s+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#D9C39A" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="14" fill="#fff" stroke="${l.c||'#A2690F'}" stroke-width="2" data-tip="${esc(l.t)}"/><text x="${x}" y="${y+4}" font-size="10" text-anchor="middle" fill="#13241F">${l.s}</text>`});
  s+=`<circle cx="${cx}" cy="${cy}" r="30" fill="#A2690F"/><text x="${cx}" y="${cy-2}" font-size="10" text-anchor="middle" fill="#fff" font-weight="700">IBAN</text><text x="${cx}" y="${cy+12}" font-size="9" text-anchor="middle" fill="#F7EEDC">${hub}</text>`;
  return `<svg viewBox="0 0 ${w} ${h}">${s}</svg>`}
window.CH={line,bars,donut,spark,ring,hlist,flow,net,f};
// tooltips
const tip=document.createElement('div');tip.className='tip';document.addEventListener('DOMContentLoaded',()=>document.body.appendChild(tip));
document.addEventListener('pointerover',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t)return;tip.textContent=t.getAttribute('data-tip');tip.style.opacity=1});
document.addEventListener('pointermove',e=>{if(tip.style.opacity==1){tip.style.left=Math.min(e.clientX+12,innerWidth-250)+'px';tip.style.top=(e.clientY+14)+'px'}});
document.addEventListener('pointerout',e=>{if(e.target.closest&&e.target.closest('[data-tip]'))tip.style.opacity=0});
})();
