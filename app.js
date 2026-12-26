(function(){
  function fit(){Array.prototype.forEach.call(document.querySelectorAll('.sc'),function(d){var f=d.firstElementChild;f.style.transform='scale('+(d.clientWidth/+d.dataset.w)+')';});}
  fit(); addEventListener('resize',fit);
  var m = /[?&]wa=(\d{9,15})\b/.exec(location.search);
  var wa = m ? m[1] : "966562399592";
  var f = document.getElementById("go");
  var send = document.getElementById("send");
  if (!f || !send) return;
  function msg(){
    var s = Array.prototype.slice.call(f.querySelectorAll('input[name=s]:checked')).map(function(i){return i.value});
    var r = f.r.value.trim();
    var lines = [
      "السلام عليكم",
      "قرينا عرض الشراكة بين صناع المحتوى وكُن وجاهزين نبدأ",
      "نبغى نشغل أول: " + (s.length ? s.join(" و ") : "نحددها سوا")
    ];
    if (r) lines.push("أول مطاعم في بالنا: " + r);
    return lines.join("\n");
  }
  function render(){ send.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg()); }
  f.addEventListener("submit", function(e){ e.preventDefault(); });
  f.addEventListener("input", render);
  f.addEventListener("change", render);
  render();
})();
