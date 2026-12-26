/* Leen engine: safety filter, session builder, cycle, programs, adaptation */
(function(){
const EX=window.LeenEx,POSES=window.LeenPoses;
const byId=Object.fromEntries(EX.map(e=>[e.id,e]));
const DAY=864e5;
const today=()=>iso(new Date());
function iso(d){const z=new Date(d);z.setMinutes(z.getMinutes()-z.getTimezoneOffset());return z.toISOString().slice(0,10)}
const daysBetween=(a,b)=>Math.round((new Date(b)-new Date(a))/DAY);
function rng(seed){let s=0;for(const c of String(seed))s=(s*31+c.charCodeAt(0))>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

/* weeks since birth, adjusted stage */
function postStage(p){
  if(p.stage!=='post'||!p.birth)return null;
  const w=Math.max(0,daysBetween(p.birth,today())/7);
  const adj=w-(p.birthType==='c'?2:0);
  return {weeks:Math.floor(w),stage:adj<6?0:adj<12?1:2};
}
/* returns {ok:fn(ex), reasons} */
function safety(p){
  const ban=new Set(),allow=null;let only=null;const why=[];
  const n=new Set(p.notes||[]);
  if(p.stage==='preg'){ban.add('flex');ban.add('prone');why.push('preg');
    if((p.tri||1)>=2){ban.add('supine');ban.add('plank')}}
  const ps=postStage(p);
  if(ps){if(ps.stage===0)only=new Set(['breath','seatedBreath','pelvicFloor','pelvicTilt','heelSlide','chinTuck','catCow','childPose','mermaid','spineStretch']);
    if(ps.stage<=1){ban.add('flex');ban.add('plank')}}
  if(n.has('diastasis')){ban.add('flex');ban.add('plank')}
  if(n.has('knee'))ban.add('knee');
  if(n.has('wrist'))ban.add('wrist');
  if(n.has('neck'))ban.add('neck');
  if(n.has('osteo')){ban.add('flex')}
  if(n.has('back')){ban.add('flex')}
  const eq=new Set(['towel',...(p.equip||[])]);
  const ok=e=>{
    if(only&&!only.has(e.id))return false;
    if(e.tags.some(t=>ban.has(t)))return false;
    if(n.has('osteo')&&e.id==='saw')return false;
    if(p.stage==='preg'&&(p.tri||1)>=2&&e.id==='saw')return false;
    if(e.eq.includes('wall')&&!eq.has('wall'))return false;
    return true;
  };
  return {ok,ban,only,post:ps};
}
/* cycle */
function cycle(p,on){
  const c=p.cycle;if(!c||!c.on||!c.last)return null;
  const len=c.len||28,per=c.per||5;
  const d=((daysBetween(c.last,on||today())%len)+len)%len+1;
  let ph;
  if(d<=per)ph='men';else if(d<len-15)ph='fol';else if(d<=len-12)ph='ovu';else if(d>len-6)ph='lateLut';else ph='lut';
  return {day:d,len,phase:ph,next:iso(new Date(new Date(c.last).getTime()+Math.ceil(daysBetween(c.last,today())/len+ (d===1?0:0))*len*DAY))};
}
function nextPeriod(p){const c=p.cycle;if(!c||!c.last)return null;const len=c.len||28;let t=new Date(c.last).getTime();const now=new Date(today()).getTime();while(t<=now)t+=len*DAY;return iso(t)}
/* intensity for the day: -1 gentle, 0 steady, 1 strong */
function dayTone(p,ck,cy){
  let tone=0;const why=[];
  if(ck){if(ck.en<=2){tone--;why.push('lowEnergy')}if(ck.pain>=6){tone--;why.push('pain')}if(ck.sleep<=2){tone--;why.push('sleep')}if(ck.en>=4&&ck.pain<=2&&ck.sleep>=3){tone++;why.push('goodDay')}}
  if(cy){if(cy.phase==='men'&&cy.day<=3){tone--;why.push('men')}else if(cy.phase==='lateLut'){why.push('lateLut')}else if((cy.phase==='fol'||cy.phase==='ovu')&&tone>=0){why.push(cy.phase)}}
  if(p.ramadan){why.push('ramadan');if(tone>0)tone=0}
  const ps=postStage(p);if(ps&&ps.stage===0)tone=-1;
  return {tone:Math.max(-1,Math.min(1,tone)),why};
}
function levelOf(p,tone){return Math.max(1,Math.min(3,Math.round((p.lvl||1)+(tone<0?-1:tone>0?.4:0))))}
const POS_ORDER={stand:0,seat:1,quad:2,kneel:3,sup:4,side:5,pro:6};
const WORK={hold:[0,30,40,50],reps:[0,35,45,50]};
function reps(e,secs){const t=(POSES[e.id]||{}).tempo||2;return Math.max(4,Math.round(secs/(t*2)))}
/* build a session */
function build(p,o){
  const {ok}=safety(p);
  const tone=o.tone||0,L=levelOf(p,tone),minutes=o.minutes||p.minutes||15;
  const rand=rng(o.seed||today());
  const focus=o.focus&&o.focus.length?o.focus:(p.goals&&p.goals.length?p.goals:['core','posture']);
  const recent=o.recent||{};
  const pool=EX.filter(e=>ok(e)&&e.lvl<=L);
  const budget=minutes*60;const TR=7;
  const item=(e,side)=>{const w=WORK[e.mode][L]*(e.sided?.75:1)*(tone<0?.85:1);const secs=Math.round(w/5)*5;return {id:e.id,secs,side,reps:e.mode==='reps'?reps(e,secs):0}};
  const expand=e=>e.sided?[item(e,1),item(e,2)]:[item(e,0)];
  const cost=e=>expand(e).reduce((s,i)=>s+i.secs+TR,0);
  const score=e=>{let s=e.focus.slice(0,2).filter(f=>focus.includes(f)).length*4+e.focus.filter(f=>focus.includes(f)).length;if(e.lvl===L)s+=1;s-= (recent[e.id]||0)*1.2;if(tone<0&&e.focus.includes('relax'))s+=1.5;if(tone<0&&e.lvl>1)s-=1;return s+rand()*2.2};
  const used=new Set();let spent=0;const warm=[],main=[],cool=[];
  const pick=(cands,arr)=>{const c=cands.filter(e=>!used.has(e.id)&&pool.includes(e));if(!c.length)return null;c.sort((a,b)=>score(b)-score(a));const e=c[0];used.add(e.id);arr.push(e);spent+=cost(e);return e};
  const sup=pool.some(e=>e.id==='breath');
  pick([byId[sup?'breath':'seatedBreath']].filter(Boolean),warm);
  if(minutes>=8)pick(['catCow','pelvicTilt','spineStretch','mermaid','rollDown','chinTuck'].map(i=>byId[i]),warm);
  const COOL=['childPose','figure4','supineTwist','hamstring','mermaid','seatedBreath','breath'];
  const BREATH=new Set(['breath','seatedBreath']);
  const relaxDay=tone<0||focus.includes('relax')||focus.includes('mobility');
  const coolC=COOL.map(i=>byId[i]).filter(e=>pool.includes(e));
  const coolBudget=minutes>=10?2:1;
  const coolCost=coolC.length?cost(coolC[0])*coolBudget:0;
  let guard=0,round=0;
  const mainOk=e=>!BREATH.has(e.id)&&(relaxDay||!COOL.includes(e.id));
  while(spent<budget-coolCost-20&&guard++<60){
    let c=pool.filter(e=>!used.has(e.id)&&mainOk(e));
    const hit=c.filter(e=>e.focus.some(f=>focus.includes(f)));if(hit.length)c=hit;
    if(!c.length){if(round++>0||spent>budget*.85)break;main.forEach(e=>used.delete(e.id));continue}
    c.sort((a,b)=>score(b)-score(a));
    const e=c.find(x=>spent+cost(x)<=budget-coolCost+25);if(!e)break;used.add(e.id);main.push(e);spent+=cost(e);
  }
  main.sort((a,b)=>POS_ORDER[a.pos]-POS_ORDER[b.pos]);
  for(let i=0;i<coolBudget;i++)pick(coolC,cool);
  if(round)main.sort((a,b)=>POS_ORDER[a.pos]-POS_ORDER[b.pos]);
  const steps=[...warm,...main,...cool].flatMap(expand);
  const total=steps.reduce((s,i)=>s+i.secs+TR,0);
  return {steps,total,level:L,tone,focus,minutes};
}
/* swap a move for a safer one with similar focus */
function swap(p,id,avoid){
  const {ok}=safety(p);const e=byId[id];
  const c=EX.filter(x=>x.id!==id&&ok(x)&&!avoid.includes(x.id)&&x.lvl<=Math.max(1,e.lvl-1)&&x.pos===e.pos);
  const c2=c.length?c:EX.filter(x=>x.id!==id&&ok(x)&&!avoid.includes(x.id)&&x.lvl===1);
  c2.sort((a,b)=>b.focus.filter(f=>e.focus.includes(f)).length-a.focus.filter(f=>e.focus.includes(f)).length);
  return c2[0];
}
/* programs */
const PROGRAMS=[
 {id:'found',days:21,fit:p=>p.stage!=='preg'&&!(postStage(p)&&postStage(p).stage<2),plan:['core,posture','back,mobility','glutes,legs','core,breath','posture,arms','mobility,relax','core,glutes'],lvlCap:3},
 {id:'back',days:14,fit:p=>true,plan:['back,mobility','back,glutes','mobility,relax','back,core','posture,back','glutes,mobility','relax,back'],lvlCap:2},
 {id:'core',days:28,fit:p=>p.stage!=='preg',plan:['core,pelvic','core,glutes','core,posture','core,breath','core,balance','core,mobility','core,legs'],lvlCap:3},
 {id:'post',days:42,fit:p=>p.stage==='post',plan:['pelvic,breath','core,pelvic','glutes,pelvic','posture,breath','core,glutes','pelvic,mobility','relax,breath'],lvlCap:2},
 {id:'preg',days:28,fit:p=>p.stage==='preg',plan:['pelvic,breath','glutes,legs','posture,mobility','back,relax','balance,legs','pelvic,mobility','relax,breath'],lvlCap:2},
 {id:'meno',days:28,fit:p=>p.stage!=='preg',plan:['legs,balance','back,posture','glutes,legs','arms,posture','balance,core','mobility,relax','legs,glutes'],lvlCap:3},
 {id:'posture',days:14,fit:p=>true,plan:['posture,back','posture,arms','mobility,posture','posture,core','back,relax','posture,balance','mobility,relax'],lvlCap:2},
 {id:'wall',days:14,fit:p=>(p.equip||[]).includes('wall')||true,plan:['legs,glutes','core,arms','mobility,back','glutes,legs','arms,posture','legs,balance','mobility,relax'],lvlCap:3,wall:1},
 {id:'sleep',days:7,fit:p=>true,plan:['relax,breath','relax,mobility','breath,back','relax,mobility','relax,breath','mobility,back','relax,breath'],lvlCap:1,mins:10},
 {id:'mini',days:14,fit:p=>true,plan:['core,posture','glutes,legs','back,mobility','arms,core','pelvic,core','mobility,relax','legs,balance'],lvlCap:2,mins:8}
];
const progById=Object.fromEntries(PROGRAMS.map(x=>[x.id,x]));
function progDay(pr,i){return pr.plan[i%pr.plan.length].split(',')}
function recommendProgram(p){
  const g=new Set(p.goals||[]);const ps=postStage(p);
  if(p.stage==='preg')return 'preg';
  if(ps)return 'post';
  if(g.has('back')||(p.notes||[]).includes('back'))return 'back';
  if(p.stage==='meno')return 'meno';
  if(g.has('posture'))return 'posture';
  if(g.has('relax'))return 'sleep';
  if((p.minutes||15)<=8)return 'mini';
  if(g.has('core'))return (p.lvl||1)>=2?'core':'found';
  return 'found';
}
/* adapt level after a session rating */
function adapt(p,rate){p.lvl=Math.max(1,Math.min(3,(p.lvl||1)+(rate>0?-.25:rate<0?.25:.05)));return p.lvl}
window.LeenEngine={EX,byId,build,swap,safety,cycle,nextPeriod,dayTone,postStage,PROGRAMS,progById,progDay,recommendProgram,adapt,today,iso,daysBetween,levelOf};
})();
