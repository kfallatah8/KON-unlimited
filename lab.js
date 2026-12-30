(function(){
var K="konlab-v1",S;try{S=JSON.parse(localStorage.getItem(K))||{}}catch(e){S={}}
S.read=S.read||{};S.g=S.g||{};
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
var depth=+document.body.dataset.depth||0,pre="../".repeat(depth);
// menu
var m=document.querySelector(".menu"),n=document.getElementById("nav");
if(m&&n)m.addEventListener("click",function(){var o=n.classList.toggle("open");m.setAttribute("aria-expanded",o)});
// mark file read when 60% scrolled
var art=document.querySelector("[data-read]");
if(art){var id=art.dataset.read;var done=function(){if(window.scrollY+innerHeight>document.body.scrollHeight*.6){S.read[id]=1;save();removeEventListener("scroll",done)}};addEventListener("scroll",done,{passive:true});}
// guesses
function wire(box){var a=+box.dataset.a,id=box.dataset.id,bs=box.querySelectorAll(".opt"),rv=box.querySelector(".reveal");
 function show(i){bs.forEach(function(b,j){b.disabled=true;if(j===a)b.classList.add("right");else if(j===i)b.classList.add("wrong")});
  rv.querySelector(".rv-t").textContent=i===a?"تخمين صحيح":"الجواب";rv.hidden=false}
 if(S.g[id]!=null)show(S.g[id]);
 bs.forEach(function(b){b.addEventListener("click",function(){var i=+b.dataset.i;S.g[id]=i;save();show(i);prog()})})}
document.querySelectorAll(".guess").forEach(wire);
// daily question
var d=document.getElementById("daily");
if(d&&window.DAILY){var D=window.DAILY,day=Math.floor((Date.now()+3*3600e3)/864e5),q=D[day%D.length];
 var h='<section class="guess" data-a="'+q.a+'" data-id="'+q.s+'"><p class="gk"></p><p class="gq"></p><div class="opts"></div><div class="reveal" hidden><p class="rv-t"></p><p class="rv"></p><a class="go" href="files/'+q.s+'/">افتح الملف كاملا</a></div></section>';
 d.innerHTML=h;var g=d.querySelector(".guess");g.querySelector(".gk").textContent="من ملف "+q.t;g.querySelector(".gq").textContent=q.q;g.querySelector(".rv").textContent=q.r;
 var o=g.querySelector(".opts");q.o.forEach(function(t,i){var b=document.createElement("button");b.className="opt";b.dataset.i=i;b.textContent=t;o.appendChild(b)});wire(g)}
// progress + done marks
function prog(){var r=Object.keys(S.read).length,c=0,t=0;for(var k in S.g){t++}
 document.querySelectorAll(".progress").forEach(function(p){var T=p.dataset.total;p.textContent=r||t?("قرأت "+r+" من "+T+" ملفا · خمنت "+t):"ابدأ بسؤال واحد"})
 document.querySelectorAll(".row[data-slug]").forEach(function(x){if(S.read[x.dataset.slug])x.classList.add("done")})}
prog();
// filters
document.querySelectorAll(".filters button").forEach(function(b){b.addEventListener("click",function(){
 document.querySelectorAll(".filters button").forEach(function(x){x.classList.toggle("on",x===b)});var f=b.dataset.f;
 document.querySelectorAll(".list .row").forEach(function(r){r.hidden=!(f==="all"||r.dataset.kind===f)})})});
})();
(function(){var c=document.querySelector(".hx-clock");if(!c)return;var d=new Date(c.dataset.due+"T23:59:59+03:00"),n=Math.max(0,Math.ceil((d-Date.now())/864e5));c.querySelector("b").textContent=n.toLocaleString("en-US")})();
// talk: votes, viewpoints, daily poll, streak (shared via Supabase when available, local otherwise)
(function(){
var U=window.LAB_API||"",K=window.LAB_KEY||"";
var L;try{L=JSON.parse(localStorage.getItem("konlab-talk"))||{}}catch(e){L={}}
L.v=L.v||{};L.days=L.days||[];
if(!L.id){L.id=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now())}
function sv(){try{localStorage.setItem("konlab-talk",JSON.stringify(L))}catch(e){}}sv();
function api(path,opt){if(!U)return Promise.reject(0);opt=opt||{};opt.headers=Object.assign({apikey:K,Authorization:"Bearer "+K,"Content-Type":"application/json"},opt.headers||{});
 return fetch(U+path,opt).then(function(r){if(!r.ok)throw r;return r.status===204||r.status===201&&opt.method==="POST"&&!/rpc/.test(path)?null:r.json()})}
function fmt(n){return Number(n).toLocaleString("en-US")}
function ago(t){var m=Math.round((Date.now()-new Date(t))/6e4);if(m<60)return m<2?"الآن":"قبل "+fmt(m)+" دقيقة";var h=Math.round(m/60);if(h<24)return "قبل "+fmt(h)+" ساعة";return "قبل "+fmt(Math.round(h/24))+" يوم"}
function paint(box,counts,mine){var bs=box.querySelectorAll(".vo"),tot=0;counts.forEach(function(c){tot+=c});
 bs.forEach(function(b,i){var p=tot?Math.round(counts[i]*100/tot):0;b.classList.add("done");b.disabled=true;if(i===mine)b.classList.add("mine");
  b.querySelector(".vb i").style.width=p+"%";b.querySelector(".vp").textContent=fmt(p)+"%"});
 var n=box.querySelector(".vn");if(n){n.hidden=false;n.textContent=tot>1?"صوت "+fmt(tot)+" قارئا حتى الآن":"صوتك أول صوت هنا"}}
function tally(item,k,mine,box){api("rpc/lab_tally",{method:"POST",body:JSON.stringify({items:[item]})}).then(function(rows){
  var c=[];for(var i=0;i<k;i++)c.push(0);(rows||[]).forEach(function(r){if(r.choice<k)c[r.choice]=+r.n});
  if(mine!=null&&!c[mine])c[mine]=1;paint(box,c,mine)}).catch(function(){var c=[];for(var i=0;i<k;i++)c.push(i===mine?1:0);paint(box,c,mine)})}
function wireVote(box){var item=box.dataset.item,k=+box.dataset.opts||box.querySelectorAll(".vo").length;
 if(L.v[item]!=null)tally(item,k,L.v[item],box);
 box.querySelectorAll(".vo").forEach(function(b){b.addEventListener("click",function(){if(L.v[item]!=null)return;var i=+b.dataset.i;L.v[item]=i;sv();
  api("lab_votes",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({item:item,choice:i,voter:L.id})}).catch(function(){}).then(function(){tally(item,k,i,box)})})})}
function li(v,opts){var x=document.createElement("li"),h=document.createElement("p"),m=document.createElement("small");h.textContent=v.body;
 m.textContent=(v.name||"قارئ")+(v.stance!=null&&opts&&opts[v.stance]?" · "+opts[v.stance]:"")+" · "+ago(v.created_at);x.appendChild(h);x.appendChild(m);return x}
function wireViews(box){var item=box.dataset.item,ul=box.querySelector(".vl"),f=box.querySelector(".vf"),msg=box.querySelector(".vf-m");if(!ul)return;
 var opts=[].map.call(box.querySelectorAll(".vo .vt"),function(s){return s.textContent});
 api("lab_views?item=eq."+encodeURIComponent(item)+"&select=id,stance,name,body,created_at&order=created_at.desc&limit=40").then(function(rows){
  ul.innerHTML="";if(!rows||!rows.length){ul.innerHTML='<li class="empty">لم يكتب أحد بعد · كن أول من يضيف زاوية لم نرها</li>';return}
  rows.forEach(function(v){ul.appendChild(li(v,opts))})}).catch(function(){ul.innerHTML='<li class="empty">كن أول من يضيف زاوية لم نرها</li>'});
 f.addEventListener("submit",function(ev){ev.preventDefault();var body=f.body.value.trim(),name=f.name.value.trim()||null;if(body.length<3)return;
  var v={item:item,body:body,name:name,stance:L.v[item]!=null?L.v[item]:null,voter:L.id};f.querySelector("button").disabled=true;msg.textContent="";
  api("lab_views",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify(v)}).then(function(){
   var e=ul.querySelector(".empty");if(e)e.remove();v.created_at=new Date().toISOString();ul.insertBefore(li(v,opts),ul.firstChild);f.reset();msg.textContent="نشر رأيك شكرا لأنك أضفت زاوية جديدة"})
  .catch(function(){msg.textContent="لم ننشر رأيك الآن حاول بعد قليل"}).then(function(){f.querySelector("button").disabled=false})})}
document.querySelectorAll(".talk").forEach(function(b){wireVote(b);wireViews(b)});
// daily poll + streak on home
var dp=document.getElementById("dpoll");
if(dp&&window.DPOLLS){var day=Math.floor((Date.now()+3*3600e3)/864e5),P=window.DPOLLS[day%window.DPOLLS.length],item="d:"+P.id+":"+day;
 var h='<p class="tk">تصويت اليوم للجميع</p><h3 class="tq"></h3><div class="vote"></div><p class="vn" hidden></p>';dp.innerHTML=h;dp.dataset.item=item;dp.dataset.opts=P.o.length;
 dp.querySelector(".tq").textContent=P.q;var vv=dp.querySelector(".vote");P.o.forEach(function(o,i){var b=document.createElement("button");b.className="vo";b.dataset.i=i;
  b.innerHTML='<span class="vt"></span><span class="vb"><i></i></span><span class="vp"></span>';b.querySelector(".vt").textContent=o;vv.appendChild(b)});wireVote(dp);
 if(L.days.indexOf(day)<0){L.days.push(day);L.days=L.days.slice(-60);sv()}
 var s=0;for(var d=day;L.days.indexOf(d)>=0;d--)s++;var st=document.querySelector(".streak");
 if(st&&s>1){st.hidden=false;st.textContent="يومك "+fmt(s)+" على التوالي في المختبر · سؤال جديد كل يوم"}else if(st){st.hidden=false;st.textContent="سؤال جديد وتصويت جديد كل يوم · عد غدا لترى أين وقف الناس"}}
})();
