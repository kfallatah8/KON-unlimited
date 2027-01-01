(()=>{
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'}):null;
document.querySelectorAll('.rv').forEach(el=>io?io.observe(el):el.classList.add('in'));
// finder
const q=document.getElementById('q');
if(q){
 const chips=[...document.querySelectorAll('.chip')],tiles=[...document.querySelectorAll('.tile')],fields=[...document.querySelectorAll('.field')],empty=document.getElementById('empty');
 let f='';
 const norm=s=>s.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\u064B-\u0652]/g,'').toLowerCase();
 const run=()=>{const t=norm(q.value.trim());let n=0;
  fields.forEach(sec=>{let c=0;const okF=!f||sec.dataset.field===f;
   sec.querySelectorAll('.tile').forEach(el=>{const ok=okF&&(!t||norm(el.dataset.k).includes(t)||t.split(/\s+/).every(w=>norm(el.dataset.k).includes(w)));el.hidden=!ok;if(ok){c++;el.classList.add('in')}});
   sec.hidden=!c;n+=c});
  empty.classList.toggle('on',!n)};
 q.addEventListener('input',run);
 chips.forEach(c=>c.addEventListener('click',()=>{f=c.dataset.f;chips.forEach(x=>x.setAttribute('aria-pressed',x===c));run();document.getElementById('list').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}));
}
// findings
const fj=document.getElementById('fjson');
if(fj){const F=JSON.parse(fj.textContent),bq=document.getElementById('fq'),src=document.getElementById('fs'),dots=document.getElementById('fd');let i=0,tm;
 const show=k=>{i=k;bq.classList.add('out');setTimeout(()=>{bq.innerHTML='';F[i][0].split(' · ').forEach((p,j)=>{if(j)bq.append(document.createElement('br'));bq.append(p)});src.innerHTML='';const w=document.createElement('span');w.className='who';w.textContent=F[i][2];src.append(w,' · '+F[i][1]);bq.classList.remove('out')},380);[...dots.children].forEach((d,j)=>d.setAttribute('aria-current',j===i))};
 F.forEach((_,j)=>{const b=document.createElement('button');b.setAttribute('aria-label','ملاحظة '+(j+1));b.setAttribute('aria-current',j===0);b.onclick=()=>{show(j);clearInterval(tm)};dots.append(b)});
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)tm=setInterval(()=>show((i+1)%F.length),7000);
}
})();
