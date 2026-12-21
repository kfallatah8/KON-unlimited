
/* ===================== v14 «صالة العرض»: gallery stage (plinth + light pool), slow-turning intro, tour controls ===================== */
(function(){
  if (!window.THREE || typeof applyLight !== 'function') return;
  const V = window.__v14 = {pl:null, shift:0, paused:false, pausedAt:0};
  const isClient = ()=>document.body.classList.contains('client');
  const staged = ()=>isClient() && S.mode !== 'walk' && S.mode !== 'ext' && !(typeof TWR !== 'undefined' && TWR.on) && !document.body.classList.contains('pj-list');

  /* ---- stage backdrop: one soft pool of light on a dark gallery wall ---- */
  function stageTex(){ if (texCache.v14bg) return texCache.v14bg; const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    const g = x.createRadialGradient(256,226,10,256,256,380); g.addColorStop(0,'#33343a'); g.addColorStop(.45,'#1c1d21'); g.addColorStop(1,'#0b0c0e'); x.fillStyle = g; x.fillRect(0,0,512,512);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; texCache.v14bg = t; return t; }
  function poolTex14(){ if (texCache.v14pool) return texCache.v14pool; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const g = x.createRadialGradient(128,128,0,128,128,128); g.addColorStop(0,'rgba(255,236,206,.20)'); g.addColorStop(.45,'rgba(255,230,196,.07)'); g.addColorStop(1,'rgba(255,230,196,0)'); x.fillStyle = g; x.fillRect(0,0,256,256);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; texCache.v14pool = t; return t; }

  /* ---- plinth: the unit sits on an ivory board with a brass edge, like an architect's model on a table ---- */
  function plinth(){
    if (V.pl){ scene.remove(V.pl); V.pl.traverse(o=>{ if (o.geometry) o.geometry.dispose(); }); V.pl = null; }
    if (!S.plan || !S.rooms || !S.rooms.length) return; const s = planSpan(); if (!s.w) return;
    const g = new THREE.Group(), w = s.w + 1.4, d = s.d + 1.4, y = -0.256;
    const board = new THREE.Mesh(new THREE.RoundedBoxGeometry(w, 0.16, d, 3, 0.05), new THREE.MeshStandardMaterial({color:'#c9c1b2', roughness:.95, metalness:0}));
    board.position.set(s.c[0], y - 0.08, s.c[1]); g.add(board);
    const edge = new THREE.Mesh(new THREE.RoundedBoxGeometry(w + 0.05, 0.035, d + 0.05, 2, 0.017), new THREE.MeshStandardMaterial({color:'#b08a52', roughness:.32, metalness:.9}));
    edge.position.set(s.c[0], y - 0.16 - 0.017, s.c[1]); g.add(edge);
    const base = new THREE.Mesh(new THREE.RoundedBoxGeometry(w - 0.5, 0.22, d - 0.5, 2, 0.04), new THREE.MeshStandardMaterial({color:'#15161a', roughness:.6, metalness:.2}));
    base.position.set(s.c[0], y - 0.195 - 0.11, s.c[1]); g.add(base);
    const R0 = Math.max(w, d);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(R0*3.2, R0*3.2), new THREE.MeshBasicMaterial({map:poolTex14(), transparent:true, depthWrite:false, toneMapped:false}));
    pool.rotation.x = -Math.PI/2; pool.position.set(s.c[0], y - 0.42, s.c[1]); g.add(pool);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w*1.35, d*1.35), new THREE.MeshBasicMaterial({map:shadowTex(), transparent:true, depthWrite:false, toneMapped:false}));
    sh.rotation.x = -Math.PI/2; sh.position.set(s.c[0], y - 0.415, s.c[1]); g.add(sh);
    g.traverse(o=>{ o.raycast = ()=>{}; }); V.pl = g; scene.add(g); g.visible = staged();
  }
  function shadowTex(){ if (texCache.v14sh) return texCache.v14sh; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const g = x.createRadialGradient(128,128,40,128,128,128); g.addColorStop(0,'rgba(0,0,0,.75)'); g.addColorStop(.6,'rgba(0,0,0,.45)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0,0,256,256);
    const t = new THREE.CanvasTexture(c); texCache.v14sh = t; return t; }

  const _applyLight = applyLight;
  applyLight = function(){ _applyLight(); if (!R || !isClient()) return; const on = staged();
    if (on){ scene.background = stageTex(); scene.fog.color.set('#0f1012'); scene.fog.near = 400; scene.fog.far = 900; }
    if (V.pl) V.pl.visible = on; V.last = on; };
  /* the building views switch on without a light update, so keep the stage and the sky in step */
  setInterval(()=>{ if (!R || !scene || !isClient()) return; const on = staged(); if (on === V.last) return; V.last = on; if (V.pl) V.pl.visible = on;
    if (on){ scene.background = stageTex(); scene.fog.color.set('#0f1012'); scene.fog.near = 400; scene.fog.far = 900; }
    else { const L = LIGHT[S.light] || LIGHT.day, sbg = S.light === 'day' && S.mode !== 'walk' ? STYLES[S.style].bg : null; scene.background = sbg ? backdrop(sbg) : bgCol.set(L.bg); scene.fog.color.set(sbg || L.bg); scene.fog.near = sbg ? 400 : 60; scene.fog.far = 200; } }, 200);
  const _build = build;
  build = function(){ const r = _build.apply(this, arguments); try { if (isClient()) plinth(); } catch(e){} return r; };

  /* ---- framing: fill a phone screen, never run under the bottom bar on wide screens, sit in the free area between the bars ---- */
  const _fitView = fitView;
  fitView = function(instant){ _fitView(instant); if (!isClient() || !S.plan || S.mode === 'walk' || S.mode === 'ext' || (typeof TWR !== 'undefined' && TWR.on)) return;
    const T = tw ? {p:tw.p1, t:tw.t1} : {p:cam.position, t:ctl.target}, k = cam.aspect < 1 ? (S.mode === 'top' ? 1.06 : 1.02) : 1.2;
    const d = T.p.clone().sub(T.t).multiplyScalar(k), sp = planSpan();
    if (cam.aspect < 1 && S.mode !== 'top' && sp.w && sp.w > sp.d*1.1){ d.applyAxisAngle(new THREE.Vector3(0,1,0), Math.PI/2).multiplyScalar(Math.max(0.84, (sp.d + 1.8)/sp.w)); }
    const h = new THREE.Vector3(d.x, 0, d.z); const hl = h.length();
    const sh = d.length()*Math.tan(cam.fov*Math.PI/360)*(cam.aspect < 1 ? 0.10 : 0.07); if (hl > 0.01) h.multiplyScalar(sh/hl/Math.max(0.35, d.y/d.length())); else h.set(0, 0, sh);
    T.t.add(h); T.p.copy(T.t).add(d); if (!tw) ctl.update(); };

  /* ---- intro: the model turns slowly behind the title ---- */
  const _clientMode = clientMode;
  clientMode = function(demo){ _clientMode(demo); requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('v14go'))); try { plinth(); applyLight();
      const cb = $('.cbtns'), lb = $('#lightBtn'); if (cb && lb && lb.parentNode !== cb){ lb.classList.add('ib'); cb.prepend(lb); }
      const tp = document.querySelector('.views button[data-v=top] span'); if (tp) tp.textContent = 'المخطط';
      if (!RM && !document.body.classList.contains('embed')){ ctl.autoRotate = true; ctl.autoRotateSpeed = 0.55; } } catch(e){} };
  const _closeSplash = closeSplash;
  closeSplash = function(){ _closeSplash(); if (ctl) ctl.autoRotate = false; };

  /* ---- tour controls: pause, previous room, next room, leave ---- */
  const ICON = {prev:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5.5h2.2v13H6zM19 5.8v12.4L9.6 12z"/></svg>', next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.8 5.5H18v13h-2.2zM5 5.8v12.4L14.4 12z"/></svg>',
    pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/></svg>', play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'};
  function ctlEl(){ let c = $('#tourCtl'); if (c) return c; const st = $('.stage');
    c = document.createElement('div'); c.id = 'tourCtl'; c.className = 'glass';
    c.innerHTML = '<button class="xx" data-a="x" aria-label="إنهاء الجولة" title="إنهاء الجولة">' + ICON.x + '</button><button data-a="prev" aria-label="الغرفة السابقة" title="الغرفة السابقة">' + ICON.prev + '</button><button class="pp" data-a="pp" aria-label="إيقاف مؤقت" title="إيقاف مؤقت">' + ICON.pause + '</button><button data-a="next" aria-label="الغرفة التالية" title="الغرفة التالية">' + ICON.next + '</button>';
    st.appendChild(c); const bar = document.createElement('div'); bar.id = 'tourBar'; bar.innerHTML = '<u></u>'; st.appendChild(bar);
    c.addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'x'){ stopTour(); fade(()=>setMode('orbit')); } else if (a === 'pp') pause(!V.paused); else jump(a === 'next' ? 1 : -1); });
    ['pointerdown','touchstart','mousedown'].forEach(t=>c.addEventListener(t, e=>e.stopPropagation()));
    return c; }
  function pause(on){ if (!tour.on) return; const now = performance.now(); if (on && !V.paused){ V.paused = true; V.pausedAt = now; } else if (!on && V.paused){ V.paused = false; V.shift += now - V.pausedAt; }
    const b = document.querySelector('#tourCtl .pp'); if (b){ b.innerHTML = V.paused ? ICON.play : ICON.pause; b.setAttribute('aria-label', V.paused ? 'متابعة' : 'إيقاف مؤقت'); } }
  function jump(dir){ if (!tour.on || !tour.seg) return; if (V.paused) pause(false); let g = tour.seg;
    if (g.kind === 'fly'){ if (dir > 0) g.t0 -= g.d; return; } if (g.kind === 'pan') g = tour.seg = g.g; if (g.kind !== 'glide') return;
    const Vs = tour.plan.visits, P = tour.plan.P; let cur = -1; for (let i = 0; i < Vs.length; i++) if (g.d >= Vs[i].dI - 1.3) cur = i;
    let to = dir > 0 ? cur + 1 : (cur >= 0 && g.d > Vs[cur].dI + 1.2 ? cur : cur - 1);
    if (to >= Vs.length){ g.d = P.len; return; } to = Math.max(0, to); const v = Vs[to];
    fade(()=>{ if (!tour.on || tour.seg !== g) return; for (let i = to; i < Vs.length; i++) Vs[i].panned = false; g.d = Math.max(0, v.dI - 1.1); g.v = 0; g.yv = 0; g.vi = -1;
      const p = pathAt(P, g.d), ah = pathAt(P, Math.min(P.len, g.d + 2.4)); if (Math.hypot(ah[0]-p[0], ah[1]-p[1]) > 0.15) walk.yaw = Math.atan2(-(ah[0]-p[0]), -(ah[1]-p[1])); cam.position.set(p[0], 1.58, p[1]); cam.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ'); }); }
  const _stepTour = stepTour;
  stepTour = function(now, dt){ if (tour.on && V.paused) return true; return _stepTour(now - V.shift, dt); };
  const _startTour = startTour;
  startTour = function(){ V.shift = 0; V.paused = false; _startTour(); if (tour.on && isClient()){ ctlEl(); pause(false); if (tour.seg && tour.seg.t0) tour.seg.t0 = performance.now(); } };
  const _tourCap = tourCap;
  tourCap = function(t, sub){ _tourCap(t, sub); const c = $('#tourCap'); if (!c || t === null || !isClient()) return; let em = c.querySelector('em'); if (!em){ em = document.createElement('em'); c.prepend(em); }
    const n = tour.plan ? tour.plan.visits.length : 0, i = tour.seg && tour.seg.vi >= 0 ? tour.seg.vi + 1 : 0; em.textContent = i && n ? String(i).padStart(2,'0') + ' / ' + String(n).padStart(2,'0') : ''; em.style.display = em.textContent ? '' : 'none'; };
  const _tourProg = tourProg;
  tourProg = function(f){ _tourProg(f); const u = document.querySelector('#tourBar u'); if (u) u.style.transform = 'scaleX(' + Math.max(0, Math.min(1, f)).toFixed(3) + ')'; };
  V.pause = pause; V.jump = jump; V.plinth = plinth;
})();
