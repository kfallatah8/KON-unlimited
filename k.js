(function(){
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var q = new URLSearchParams(location.search);
  var c = (q.get("c") || "").trim().slice(0, 80);
  var m = /^\d{9,15}$/.exec(q.get("wa") || "");
  var wa = m ? m[0] : "966562399592";
  var keep = "";
  if (c) keep += "c=" + encodeURIComponent(c);
  if (m) keep += (keep ? "&" : "") + "wa=" + wa;
  if (keep) document.querySelectorAll("a[data-keep-q]").forEach(function(a){
    var h = a.getAttribute("href"); if (h && h.charAt(0) === "/") a.setAttribute("href", h + "?" + keep);
  });
  var k = document.querySelector(".kick[data-to]");
  if (k && c) k.textContent = k.textContent + " · إلى " + c;
  if (c) document.querySelectorAll("[data-name]").forEach(function(el){ el.textContent = c; });

  // bar
  var bar = document.querySelector(".bar");
  var onS = function(){ bar && bar.classList.toggle("s", scrollY > 30); };
  addEventListener("scroll", onS, {passive:true}); onS();

  // silk threads
  document.querySelectorAll("canvas.silk").forEach(function(cv){
    var x = cv.getContext("2d"), W, H, dpr, t = Math.random() * 100, vis = true, raf;
    var N = cv.dataset.n ? +cv.dataset.n : 34;
    var size = function(){ dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr,0,0,dpr,0,0); };
    var draw = function(){
      x.clearRect(0,0,W,H);
      var g = x.createLinearGradient(0,0,W,0);
      g.addColorStop(0,"rgba(198,167,105,0)"); g.addColorStop(.35,"rgba(230,208,156,1)"); g.addColorStop(.7,"rgba(198,167,105,.9)"); g.addColorStop(1,"rgba(198,167,105,0)");
      x.strokeStyle = g;
      for (var i = 0; i < N; i++){
        var f = i / N, base = H * (.18 + f * .7);
        x.globalAlpha = .06 + .2 * Math.pow(Math.sin(f * Math.PI), 2);
        x.lineWidth = i % 7 === 0 ? 1.2 : .7;
        x.beginPath();
        for (var px = -20; px <= W + 20; px += 14){
          var u = px / W;
          var y = base
            + Math.sin(u * 3.1 + t * .32 + f * 2.2) * H * .07
            + Math.sin(u * 7.3 - t * .21 + f * 5.1) * H * .025
            + Math.sin(u * 1.4 + t * .12 + f * 9) * H * .05 * f;
          px === -20 ? x.moveTo(px, y) : x.lineTo(px, y);
        }
        x.stroke();
      }
      x.globalAlpha = 1;
    };
    var loop = function(){ t += .012; draw(); raf = vis && !document.hidden ? requestAnimationFrame(loop) : 0; };
    size(); draw();
    addEventListener("resize", function(){ size(); draw(); });
    if (RM) return;
    if ("IntersectionObserver" in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; if (vis && !raf) loop(); }).observe(cv);
    document.addEventListener("visibilitychange", function(){ if (!document.hidden && vis && !raf) loop(); });
    loop();
  });

  // before / after scene
  var sc = document.querySelector(".scene");
  if (sc){
    var bs = sc.querySelectorAll(".seg button"), auto = !RM, tmr;
    var set = function(v){ sc.setAttribute("data-v", v); bs.forEach(function(b){ b.setAttribute("aria-selected", b.dataset.v === v ? "true" : "false"); }); };
    bs.forEach(function(b){ b.addEventListener("click", function(){ auto = false; clearInterval(tmr); sc.classList.remove("run"); set(b.dataset.v); }); });
    if (auto){ setTimeout(function(){ set("a"); sc.classList.add("run"); tmr = setInterval(function(){ if (auto) set(sc.getAttribute("data-v") === "a" ? "b" : "a"); }, 6000); }, 2200); }
  }

  // customer path progress
  var path = document.querySelector(".path");
  if (path){
    var lis = path.querySelectorAll("li");
    var pp = function(){
      var r = path.getBoundingClientRect(), mid = innerHeight * .62;
      var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      path.style.setProperty("--p", p.toFixed(3));
      lis.forEach(function(li){ li.classList.toggle("lit", li.getBoundingClientRect().top + 14 < mid); });
    };
    addEventListener("scroll", pp, {passive:true}); addEventListener("resize", pp); pp();
  }

  // truth words
  document.querySelectorAll(".truth blockquote").forEach(function(bq){
    var i = 0;
    var wrap = function(node){
      [].slice.call(node.childNodes).forEach(function(n){
        if (n.nodeType === 3){
          var f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(w){
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement("span"); s.className = "w"; s.textContent = w; s.style.transitionDelay = (i++ * .09) + "s"; f.appendChild(s);
          });
          n.parentNode.replaceChild(f, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(bq);
  });

  // constellation
  var orb = document.querySelector(".orbit");
  if (orb){
    var svg = orb.querySelector("svg"), NS = "http://www.w3.org/2000/svg";
    var items = document.querySelectorAll(".mods li"), n = items.length, R = 232, C = 300, ths = [], nds = [], hls = [];
    var mk = function(tag, at){ var e = document.createElementNS(NS, tag); for (var a in at) e.setAttribute(a, at[a]); return e; };
    var gth = svg.querySelector(".gth"), gnd = svg.querySelector(".gnd");
    for (var i = 0; i < n; i++){
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, nx = C + R * Math.cos(a), ny = C + R * Math.sin(a);
      var bend = (i % 2 ? 1 : -1) * 38, mx = (C + nx) / 2 + bend * Math.cos(a + Math.PI / 2), my = (C + ny) / 2 + bend * Math.sin(a + Math.PI / 2);
      var d = "M" + C + " " + C + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + nx.toFixed(1) + " " + ny.toFixed(1);
      var p = mk("path", {d:d, "class":"th", id:"th" + i}); p.style.setProperty("--len", 280); p.style.transitionDelay = (i * .14) + "s"; gth.appendChild(p); ths.push(p);
      if (!RM){ var dot = mk("circle", {r:3, "class":"pulse"}); var am = mk("animateMotion", {dur:(3.2 + i * .37).toFixed(2) + "s", repeatCount:"indefinite", begin:(i * .5) + "s"}); var mp = mk("mpath", {}); mp.setAttributeNS("http://www.w3.org/1999/xlink", "href", "#th" + i); mp.setAttribute("href", "#th" + i); am.appendChild(mp); dot.appendChild(am); gth.appendChild(dot); }
      var h = mk("circle", {cx:nx, cy:ny, r:30, "class":"halo"}); gnd.appendChild(h); hls.push(h);
      var nd = mk("circle", {cx:nx, cy:ny, r:17, "class":"nd"}); gnd.appendChild(nd); nds.push(nd);
      var tx = mk("text", {x:nx, y:ny + 1, "class":"nn"}); tx.textContent = "٠١٢٣٤٥٦٧٨٩".charAt(i + 1); gnd.appendChild(tx);
    }
    var cur = -1, autoO = !RM, ot;
    var on = function(j){ cur = j; for (var i = 0; i < n; i++){ var o = i === j; ths[i].classList.toggle("on", o); nds[i].classList.toggle("on", o); hls[i].classList.toggle("on", o); items[i].classList.toggle("on", o); } };
    items.forEach(function(li, j){ li.addEventListener("mouseenter", function(){ autoO = false; on(j); }); li.addEventListener("click", function(){ autoO = false; on(j); }); });
    var start = function(){ on(0); if (autoO) ot = setInterval(function(){ if (autoO) on((cur + 1) % n); }, 2600); };
    if ("IntersectionObserver" in window){ var io2 = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ orb.classList.add("in"); setTimeout(start, 1400); io2.disconnect(); } }, {threshold:.35}); io2.observe(orb); } else { orb.classList.add("in"); start(); }
  }

  // calculator
  var cf = document.querySelector(".calc");
  if (cf){
    var fn = new Function("a","b","c","d","return " + cf.getAttribute("data-f"));
    var out = cf.querySelector("output b"), bars = cf.querySelectorAll(".bars i"), yb = cf.querySelector(".yr b");
    var mult = +cf.getAttribute("data-years") || 12, shown = 0, anim;
    var fmt = function(v){ return Math.round(v).toLocaleString("en-US"); };
    var tween = function(to){
      cancelAnimationFrame(anim); var from = shown, t0 = performance.now(), D = RM ? 1 : 700;
      var st = function(now){ var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3); shown = from + (to - from) * e; out.textContent = fmt(shown); if (k < 1) anim = requestAnimationFrame(st); };
      anim = requestAnimationFrame(st);
    };
    var calc = function(){
      var v = ["a","b","c","d"].map(function(nm){ var i = cf.elements[nm]; return i ? Math.max(0, parseFloat(i.value) || 0) : 0; });
      var r = Math.max(0, fn.apply(null, v)); if (!isFinite(r)) r = 0;
      tween(r);
      bars.forEach(function(b, i){ b.style.height = (r > 0 ? ((i + 1) / bars.length * 100) : 2) + "%"; });
      if (yb) yb.textContent = fmt(r * mult);
    };
    cf.addEventListener("input", calc);
    if ("IntersectionObserver" in window){ var io3 = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ calc(); io3.disconnect(); } }, {threshold:.3}); io3.observe(cf); } else calc();
  }

  // brief → WhatsApp draft
  var f = document.getElementById("go"), send = document.getElementById("send");
  if (f && send){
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

  // reveal
  if ("IntersectionObserver" in window && !RM){
    var els = document.querySelectorAll("[data-rv],.sec h2,.path li,.doors li,.wins,.res,.cin,.gate,.cols>div,.value>div,.limit,.grp,.startin,.mods,.days");
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); }, {rootMargin:"0px 0px -10% 0px"});
    els.forEach(function(el, i){
      if (el.classList.contains("days")) { io.observe(el); return; }
      var r = el.getBoundingClientRect(); if (r.top > innerHeight * .9){ el.classList.add("rv"); if (el.parentNode && (el.parentNode.classList.contains("doors") || el.parentNode.classList.contains("six"))) el.style.transitionDelay = ([].indexOf.call(el.parentNode.children, el) * .14) + "s"; io.observe(el); }
    });
    var tr = document.querySelectorAll(".truth"); tr.forEach(function(t){ io.observe(t); });
  } else document.querySelectorAll(".truth,.days").forEach(function(t){ t.classList.add("in"); });
})();
