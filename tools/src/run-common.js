import { buildLayer, enter, envLights, THREE } from './scene.js';
import { showShot } from './shot.js';

/** preload layers (models, video metadata) before the camera opens */
export async function prepareLayers(X, filter = () => true) {
  const layers = (X.layers || []).filter(filter).map(L => buildLayer(L));
  const settled = await Promise.allSettled(layers.map(l => l.ready));
  const ok = layers.filter((l, i) => settled[i].status === 'fulfilled');
  const videos = ok.filter(l => l.video);
  const wantsSound = ok.some(l => l.video && l.L.sound);
  return {
    layers: ok, videos, wantsSound, unlocked: false,
    /** call synchronously inside the user's tap */
    unlock() {
      for (const l of videos) {
        const v = l.video; v.muted = !l.L.sound;
        const p = v.play(); if (p?.then) p.then(() => { v.pause(); v.currentTime = 0; }).catch(() => { v.muted = true; });
      }
      this.unlocked = true;
    }
  };
}

export function attachRuntime({ X, renderer, scene, camera, group, ready, T, ui, container, stick = true }) {
  envLights(renderer, scene);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  for (const l of ready.layers) { l.root.visible = false; group.add(l.root); }
  let soundOn = ready.wantsSound && ready.unlocked;
  ui.setSound(soundOn);
  let visible = false, shown = false;
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = clock.getDelta(), t = clock.elapsedTime;
    if (visible) ready.layers.forEach(l => l.update(dt, t));
    renderer.render(scene, camera);
  });

  // docked video when target is lost
  let dock = null;
  const mainVideo = ready.videos[0]?.video;
  function dockOn() {
    if (!stick || !mainVideo || mainVideo.paused || dock) return;
    dock = document.createElement('div'); dock.id = 'dock'; dock.className = 'off';
    dock.innerHTML = '<button aria-label="إغلاق"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    dock.prepend(mainVideo); mainVideo.style.cssText = 'display:block;width:100%';
    document.body.append(dock); requestAnimationFrame(() => dock.classList.remove('off'));
    mainVideo.play().catch(() => {});
    dock.querySelector('button').onclick = () => { mainVideo.pause(); dockOff(); T.act('dock_close'); };
    T.act('dock');
  }
  function dockOff() {
    if (!dock) return; const d = dock; dock = null; d.classList.add('off');
    setTimeout(() => { mainVideo.remove(); d.remove(); if (visible) mainVideo.play().catch(() => {}); }, 300);
  }

  function onFound() {
    visible = true; T.found++; T.mark('found'); T.foundAt = Date.now();
    ui.found(true); dockOff();
    for (const l of ready.layers) l.root.visible = true;
    if (!shown) { shown = true; ready.layers.forEach((l, i) => enter(l, l.L.delay || i * 0.12)); T.send(); }
    for (const l of ready.videos) { l.video.muted = !(soundOn && l.L.sound); l.video.play().catch(() => { l.video.muted = true; l.video.play().catch(() => {}); }); }
    navigator.vibrate?.(12);
  }
  function onLost() {
    visible = false; if (T.foundAt) { T.active += Date.now() - T.foundAt; T.foundAt = 0; }
    for (const l of ready.layers) l.root.visible = false;
    ui.found(false);
    if (stick && mainVideo && !mainVideo.paused) dockOn();
    else for (const l of ready.videos) l.video.pause();
  }

  ui.onSound = () => {
    soundOn = !soundOn; ui.setSound(soundOn); T.act(soundOn ? 'sound_on' : 'sound_off');
    for (const l of ready.videos) { l.video.muted = !soundOn; if (soundOn && (visible || dock)) l.video.play().catch(() => {}); }
  };
  ui.onCapture = () => {
    T.act('capture');
    const dpr = Math.min(2, devicePixelRatio || 1);
    const box = container.getBoundingClientRect();
    const c = document.createElement('canvas'); c.width = Math.round(box.width * dpr); c.height = Math.round(box.height * dpr);
    const g = c.getContext('2d');
    const cam = container.querySelector('video');
    const draw = (el, flip) => {
      const r = el.getBoundingClientRect();
      g.save();
      if (flip) { g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(el, (box.right - r.right) * dpr, (r.top - box.top) * dpr, r.width * dpr, r.height * dpr); }
      else g.drawImage(el, (r.left - box.left) * dpr, (r.top - box.top) * dpr, r.width * dpr, r.height * dpr);
      g.restore();
    };
    const camFlipped = cam && /scaleX\(-1\)/.test(cam.style.transform || '');
    if (cam) draw(cam, camFlipped);
    renderer.render(scene, camera);
    draw(renderer.domElement, false);
    // signature
    g.font = `500 ${Math.round(13 * dpr)}px "Readex Pro", sans-serif`; g.fillStyle = 'rgba(255,255,255,.85)'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8;
    g.fillText(X.brand.name || X.title, c.width / 2, c.height - 22 * dpr);
    showShot(c, { name: X.slug || 'ayan', title: X.title, onShare: () => T.act('share') });
  };
  return { onFound, onLost };
}

/** iPhone safety net: if the camera video did not start (Low Power Mode, autoplay rules), ask for one tap */
export function ensureCameraPlaying(video, T) {
  if (!video) return;
  const tryPlay = () => video.play().catch(e => T?.fail?.('cam_play', e));
  tryPlay();
  setTimeout(() => {
    if (!video.paused && video.readyState >= 2) { T?.mark?.('cam_live'); return; }
    T?.mark?.('cam_tap');
    const b = document.createElement('button');
    b.textContent = 'اضغط هنا لتشغيل الكاميرا';
    b.style.cssText = 'position:fixed;inset:0;z-index:60;background:rgba(1,13,15,.72);color:#F3EEE4;font:500 18px "Readex Pro",sans-serif;border:0';
    b.onclick = () => { video.muted = true; video.play().then(() => { b.remove(); T?.mark?.('cam_live'); }).catch(e => { T?.fail?.('cam_tap', e); b.textContent = 'تعذر تشغيل الكاميرا أغلق وضع توفير الطاقة ثم حدّث الصفحة'; }); };
    document.body.append(b);
  }, 1800);
}
