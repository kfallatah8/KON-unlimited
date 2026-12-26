(function(){
  var q = new URLSearchParams(location.search);
  var c = (q.get("c") || "").trim().slice(0, 80);
  var m = /^\d{9,15}$/.exec(q.get("wa") || "");
  var wa = m ? m[0] : "966562399592";
  var keep = "";
  if (c) keep += "c=" + encodeURIComponent(c);
  if (m) keep += (keep ? "&" : "") + "wa=" + wa;

  // carry the personal link across pages
  if (keep) document.querySelectorAll("a[data-keep-q]").forEach(function(a){
    var h = a.getAttribute("href"); if (h && h.charAt(0) === "/") a.setAttribute("href", h + "?" + keep);
  });

  // personal line in the hero
  var k = document.querySelector(".kick[data-to]");
  if (k && c) k.textContent = k.textContent + " · إلى " + c;

  // calculator
  var cf = document.querySelector(".calc");
  if (cf) {
    var fn = new Function("a","b","c","d","return " + cf.getAttribute("data-f"));
    var out = cf.querySelector("output b");
    var calc = function(){
      var v = ["a","b","c","d"].map(function(n){ var i = cf.elements[n]; return i ? (parseFloat(i.value) || 0) : 0; });
      var r = Math.max(0, Math.round(fn.apply(null, v)));
      out.textContent = r.toLocaleString("en-US");
    };
    cf.addEventListener("input", calc); calc();
  }

  // brief → WhatsApp draft
  var f = document.getElementById("go"), send = document.getElementById("send");
  if (f && send) {
    var sector = document.querySelector("main").getAttribute("data-sector") || "";
    if (c && f.n) f.n.value = c;
    var draft = function(){
      var mods = Array.prototype.map.call(f.querySelectorAll("input[name=m]:checked"), function(i){ return i.value; });
      var d = f.querySelector("input[name=d]:checked");
      var L = ["السلام عليكم", "اطلعنا على عرض شراكة كُن لقطاع " + sector];
      if (f.n.value.trim()) L.push("الجهة: " + f.n.value.trim());
      if (f.city.value.trim()) L.push("المدينة: " + f.city.value.trim());
      L.push("نبدأ بـ: " + (mods.length ? mods.join(" و ") : "نحددها معكم في اللقاء"));
      if (d) L.push("نوع الشراكة: " + d.value);
      L.push("نرغب بترتيب أول لقاء");
      send.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(L.join("\n"));
    };
    f.addEventListener("input", draft); f.addEventListener("change", draft); draft();
  }

  // quiet reveal
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var els = document.querySelectorAll(".sec h2,.gaps li,.mods,.doors li,.truth blockquote,.days li,.gate,.calc,.grp,.wins,.go");
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); }, {rootMargin: "0px 0px -8% 0px"});
    els.forEach(function(el){ var r = el.getBoundingClientRect(); if (r.top > innerHeight) { el.classList.add("rv"); io.observe(el); } });
  }
})();
