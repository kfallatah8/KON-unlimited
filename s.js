(function(){
  var q=new URLSearchParams(location.search);
  var c=(q.get("c")||"").trim().slice(0,80);
  var m=/^\d{9,15}$/.exec(q.get("wa")||"");var wa=m?m[0]:"966562399592";
  var k=document.querySelector(".kick[data-to]");if(k&&c)k.textContent=k.textContent+" · إلى فريق "+c;
  var AR="٠١٢٣٤٥٦٧٨٩";
  var fmt=function(n){return Math.round(n).toLocaleString("en-US")};
  var cf=document.querySelector(".calc");
  if(cf){var o=function(x){return cf.querySelector('[data-o="'+x+'"]')};
    var run=function(){var v=function(n){return Math.max(0,parseFloat(cf.elements[n].value)||0)};
      var e=v("e"),s=v("s"),d=v("d"),l=v("l"),r=v("r");
      var a=e*d*(s/22), b=l*s*12*(r/100), t=a+b;
      o("a").textContent=fmt(a);o("b").textContent=fmt(b);o("t").textContent=fmt(t);o("x").textContent=fmt(t*0.1)};
    cf.addEventListener("input",run);run();}
  var f=document.getElementById("brief"),send=document.getElementById("send");
  if(f&&send){if(c)f.n.value=c;
    var draft=function(){var mods=[].map.call(f.querySelectorAll("input[name=m]:checked"),function(i){return i.value});
      var L=["السلام عليكم","اطلعنا على برنامج سكينة من كُن"];
      if(f.n.value.trim())L.push("الجهة: "+f.n.value.trim());
      if(f.z.value.trim())L.push("عدد الموظفين: "+f.z.value.trim());
      L.push("نبدأ بـ: "+(mods.length?mods.join(" و "):"نحددها معكم"));
      L.push("نرغب بترتيب لقاء قصير");
      send.href="https://wa.me/"+wa+"?text="+encodeURIComponent(L.join("\n"))};
    f.addEventListener("input",draft);f.addEventListener("change",draft);draft();}
  if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    var els=document.querySelectorAll(".sec h2,.stats li,.mods,.wall,.rep,.journey,.two,.wins,.days,.faq,.truth blockquote");
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{rootMargin:"0px 0px -8% 0px"});
    els.forEach(function(el){if(el.getBoundingClientRect().top>innerHeight){el.classList.add("rv");io.observe(el)}});}
})();
