(function(){
 var q=new URLSearchParams(location.search);
 var m=/^\d{9,15}$/.exec(q.get("wa")||"");var wa=m?m[0]:"966562399592";
 var sid=(q.get("a")||"").replace(/[^a-f0-9]/g,"").slice(0,7);
 var name="";
 function setWa(){var t="السلام عليكم"+(name?" معكم "+name:"")+"\nاطلعت على صفحة ظهير كُن وأحب نبدأ بقراءة وكالتنا";
  document.querySelectorAll("a.wa").forEach(function(a){a.href="https://wa.me/"+wa+"?text="+encodeURIComponent(t);a.target="_blank";a.rel="noopener"});}
 setWa();
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 function tags(title,arr){var d=el("div");d.style.marginTop="26px";var h=el("h3",null,title);h.style.cssText="font-size:15px;color:var(--aq);font-weight:400";d.appendChild(h);var w=el("div","tags");arr.forEach(function(s){w.appendChild(el("span",null,s))});d.appendChild(w);return d}
 if(sid){fetch("/a/"+sid+".json").then(function(r){return r.json()}).then(function(o){if(!o)return;name=o.n;setWa();
  document.getElementById("kick").textContent="ظهير كُن · إلى "+o.n;
  document.getElementById("rh").textContent="ما يراه عميلكم قبل أن يتصل بـ "+o.n;
  var mt=document.getElementById("rmeta");[o.c,o.cat,o.rt?("تقييم "+o.rt+" من "+o.rv):""].filter(Boolean).forEach(function(s){mt.appendChild(el("span",null,s))});
  var ol=document.getElementById("rins");o.ins.forEach(function(x){var li=el("li");li.appendChild(el("b",null,x[1]));if(x[2])li.appendChild(el("span",null,x[2]));ol.appendChild(li)});
  var rc=document.getElementById("rcl");if(o.cl&&o.cl.length)rc.appendChild(tags("عملاء ظاهرون في موقعكم",o.cl));
  var cs=Object.keys(o.cs||{});if(cs.length)rc.appendChild(tags("قطاعات عملائكم",cs));
  var a=document.getElementById("rvt");o.vt.forEach(function(s){a.appendChild(el("li",null,s))});
  var b=document.getElementById("rvc");o.vc.forEach(function(s){b.appendChild(el("li",null,s))});
  document.getElementById("rsol").appendChild(tags("الأقرب لكم من طبقات ظهير",o.sol));
  var sec=document.getElementById("reading");sec.hidden=false;
  var t=document.getElementById("toread");t.textContent="قراءتكم الخاصة";t.href="#reading";
 }).catch(function(){})}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});
 document.querySelectorAll(".rv").forEach(function(e){if(location.hash==="#all")e.classList.add("in");else io.observe(e)});
})();
