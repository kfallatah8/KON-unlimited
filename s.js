(function(){
  var q=new URLSearchParams(location.search);
  var c=(q.get("c")||"").trim().slice(0,80);
  var m=/^\d{9,15}$/.exec(q.get("wa")||"");var wa=m?m[0]:"966562399592";
  var k=document.querySelector(".kick[data-to]");if(k&&c)k.textContent="سكينة من كُن · إلى فريق "+c;

  var top=document.querySelector(".top");
  var onS=function(){top.classList.toggle("s",scrollY>40)};addEventListener("scroll",onS,{passive:true});onS();

  // glass wall
  var g=document.querySelector(".glass");
  document.querySelectorAll(".seg button").forEach(function(b){
    b.addEventListener("click",function(){
      document.querySelectorAll(".seg button").forEach(function(x){x.setAttribute("aria-selected",x===b?"true":"false")});
      g.setAttribute("data-view",b.dataset.v)})});

  // calculator
  var fmt=function(n){return Math.round(n).toLocaleString("en-US")};
  var cf=document.querySelector(".calc");
  if(cf){var o=function(x){return cf.querySelector('[data-o="'+x+'"]')};
    var run=function(){var v=function(n){return Math.max(0,parseFloat(cf.elements[n].value)||0)};
      var e=v("e"),s=v("s"),d=v("d"),l=v("l"),r=v("r");
      var a=e*d*(s/22),b=l*s*12*(r/100),t=a+b;
      o("a").textContent=fmt(a);o("b").textContent=fmt(b);o("t").textContent=fmt(t);o("x").textContent=fmt(t*0.1)};
    cf.addEventListener("input",run);run();}

  // brief → WhatsApp draft
  var f=document.getElementById("bf"),send=document.getElementById("send");
  if(f&&send){if(c)f.n.value=c;
    var draft=function(){var mods=[].map.call(f.querySelectorAll("input[name=m]:checked"),function(i){return i.value});
      var L=["السلام عليكم","اطلعنا على برنامج سكينة من كُن"];
      if(f.n.value.trim())L.push("الجهة: "+f.n.value.trim());
      if(f.z.value.trim())L.push("عدد الموظفين: "+f.z.value.trim());
      L.push("نبدأ بـ: "+(mods.length?mods.join(" و "):"نحددها معكم"));
      L.push("نرغب بترتيب لقاء قصير");
      send.href="https://wa.me/"+wa+"?text="+encodeURIComponent(L.join("\n"))};
    f.addEventListener("input",draft);f.addEventListener("change",draft);draft();}

  // reveal
  if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    var els=document.querySelectorAll(".sec h2,.ledger li,.mx,.layers li,.glass,.rep,.calc,.vl article,.tags,.talent,.days,.promise,.faq details,#bf,.aside,.note-l");
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{rootMargin:"0px 0px -6% 0px"});
    els.forEach(function(el,i){if(el.getBoundingClientRect().top>innerHeight*0.9){el.classList.add("rv");el.style.transitionDelay=(el.matches("li,article,details")?((i%3)*90):0)+"ms";io.observe(el)}else{el.classList.add("in")}});}
  else document.querySelectorAll(".rep").forEach(function(r){r.classList.add("in")});
})();

/* sk-solve */
document.querySelectorAll('.sv-t button').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('.sv-t button').forEach(x=>x.setAttribute('aria-selected',x===b));
 document.querySelectorAll('.pr').forEach(p=>p.classList.toggle('on',p.id==='p-'+b.dataset.p));
 if(innerWidth<860)document.getElementById('p-'+b.dataset.p).scrollIntoView({block:'nearest',behavior:'smooth'})}));
