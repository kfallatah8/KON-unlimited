/* «مدار» shared motion: reveal, silk threads. Quiet by default, off for reduced motion. */
(function(){
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.MADAR_RM = RM;
  // reveal on scroll
  var rv = document.querySelectorAll(".rv");
  if (RM || !("IntersectionObserver" in window)) rv.forEach(function(e){ e.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function(es){ es.forEach(function(en){ if (en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }); }, {rootMargin:"0px 0px -8% 0px"});
    rv.forEach(function(e){ io.observe(e); });
  }
  // silk threads (from the approved partnership pages)
  document.querySelectorAll("canvas.silk").forEach(function(cv){
    var x = cv.getContext("2d"), W, H, t = Math.random() * 100, vis = true, raf;
    var N = cv.dataset.n ? +cv.dataset.n : 30;
    var size = function(){ var dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr,0,0,dpr,0,0); };
    var draw = function(){
      x.clearRect(0,0,W,H);
      var g = x.createLinearGradient(0,0,W,0);
      g.addColorStop(0,"rgba(198,167,105,0)"); g.addColorStop(.35,"rgba(230,208,156,1)"); g.addColorStop(.7,"rgba(198,167,105,.9)"); g.addColorStop(1,"rgba(198,167,105,0)");
      x.strokeStyle = g;
      for (var i = 0; i < N; i++){
        var f = i / N, base = H * (.18 + f * .7);
        x.globalAlpha = .05 + .18 * Math.pow(Math.sin(f * Math.PI), 2);
        x.lineWidth = i % 7 === 0 ? 1.2 : .7;
        x.beginPath();
        for (var px = -20; px <= W + 20; px += 14){
          var u = px / W;
          var y = base + Math.sin(u*3.1 + t*.32 + f*2.2) * H*.07 + Math.sin(u*7.3 - t*.21 + f*5.1) * H*.025 + Math.sin(u*1.4 + t*.12 + f*9) * H*.05*f;
          px === -20 ? x.moveTo(px,y) : x.lineTo(px,y);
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
})();
