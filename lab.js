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
