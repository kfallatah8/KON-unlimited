import { Engine } from './engine.js';
import { STYLES, ADDONS, buildStyle, randomMix, mkLayer, PARTS } from './styles.js';
import { NOTE } from './theory.js';

const $ = id => document.getElementById(id);
const E = new Engine();
const state = { songs: [], song: null, style: STYLES[0], seed: 1, take: {}, mix: null, keepBeat: false, lockTempo: false, addons: new Set(), takes: [], colors: STYLES[0].color };
const q = new URLSearchParams(location.search);
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const newSeed = () => (Math.random() * 1e9) >>> 0;

function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }

// ---------- build UI ----------
function renderSongs() {
  $('songs').innerHTML = '';
  for (const s of state.songs) {
    const b = document.createElement('button'); b.dataset.slug = s.slug;
    const t = document.createElement('b'); t.textContent = s.title; b.appendChild(t);
    const m = document.createElement('span');
    if (s.ar) { m.className = 'ar'; m.textContent = s.ar; } else m.textContent = s.bpm ? `${s.bpm} BPM · ${s.key}` : '';
    b.appendChild(m);
    b.onclick = () => openSong(s.slug);
    $('songs').appendChild(b);
  }
}
function markSong() { for (const b of $('songs').children) { const on = b.dataset.slug === state.song?.slug; b.classList.toggle('on', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } }

function renderStyles() {
  const g = $('styles'); g.innerHTML = '';
  for (const s of STYLES) {
    const b = document.createElement('button'); b.className = 'tile'; b.dataset.id = s.id;
    b.style.setProperty('--c1', s.color[0]); b.style.setProperty('--c2', s.color[1]);
    b.innerHTML = `<i class="dot"></i><span class="n">${s.name}</span><span class="ar">${s.ar}</span><span class="take"></span>`;
    b.onclick = () => chooseStyle(s);
    g.appendChild(b);
  }
  const a = $('addons'); a.innerHTML = '';
  for (const x of ADDONS) {
    const b = document.createElement('button'); b.className = 'chip'; b.dataset.id = x.id;
    b.innerHTML = `${x.name} <span class="ar" style="opacity:.7">${x.ar}</span>`;
    b.onclick = () => toggleAddon(x, b);
    a.appendChild(b);
  }
}
function markStyles(armedId) {
  for (const t of $('styles').children) {
    const on = state.style.id === t.dataset.id && !state.isMix;
    t.classList.toggle('on', on);
    t.classList.toggle('armed', t.dataset.id === armedId);
    t.querySelector('.take').textContent = on && t.dataset.id !== 'original' ? `take ${state.take[t.dataset.id] || 1}` : '';
  }
}

function renderTimeline() {
  const tl = $('timeline'), s = state.song;
  [...tl.querySelectorAll('.seg')].forEach(n => n.remove());
  const dur = s.duration;
  const add = (a, z, name, lvl) => {
    const d = document.createElement('div'); d.className = 'seg';
    d.style.left = (a / dur * 100) + '%'; d.style.width = ((z - a) / dur * 100) + '%';
    d.style.background = `linear-gradient(180deg, rgba(255,255,255,${0.02 + 0.05 * lvl}), rgba(255,255,255,${0.04 + 0.07 * lvl}))`;
    d.textContent = name; tl.insertBefore(d, $('head'));
  };
  if (s.first_downbeat > 0.5) add(0, s.first_downbeat, '', 0);
  let prev = '';
  for (const sec of s.sections) {  // phrases of the same part share one label
    const a = E.barTimeOrig(sec.bars[0]), z = Math.min(dur, E.barTimeOrig(sec.bars[1]));
    add(a, z, sec.name === prev ? '' : sec.name, sec.name === 'hook' ? 3 : sec.level);
    prev = sec.name;
  }
  $('tDur').textContent = fmt(dur);
}

// ---------- actions ----------
async function openSong(slug) {
  const meta = state.songs.find(s => s.slug === slug) || state.songs[0];
  veil(`Loading ${meta.title}`, 0);
  const was = E.playing;
  await E.loadSong(`songs/${meta.slug}/`, p => veilBar(p * 0.9));
  state.song = E.song; state.meta = meta;
  $('songTitle').textContent = meta.title + (meta.ar ? '  ·  ' : '');
  if (meta.ar) { const s = document.createElement('span'); s.className = 'ar'; s.textContent = meta.ar; $('songTitle').appendChild(s); }
  $('bpm').textContent = Math.round(E.song.bpm);
  $('key').textContent = `${E.song.key.root}${E.song.key.mode === 'minor' ? 'm' : ''}`;
  renderTimeline(); markSong();
  await applyCurrent(true);
  veilOff();
  if (was) E.play();
}

async function applyCurrent(immediate) {
  const s = state.style;
  let built, name = s.name, ar = s.ar, colors = s.color;
  if (state.isMix) { built = randomMix(state.seed, E.song, state); name = 'Mix'; ar = built.ar; colors = built.color; $('recipe').textContent = built.name; }
  else { built = buildStyle(s, state.seed, E.song, state); $('recipe').textContent = ''; }
  const plan = built.plan;
  const variant = plan.r === 1 ? { r: 1, file: 'vocals' } : (E.song.variants || []).find(v => v.r === plan.r) || { r: 1, file: 'vocals' };
  const mix = s.id === 'original' && !state.isMix ? { inst: 1, drums: 0 } : { inst: 0, drums: state.keepBeat && variant.r === 1 ? 1 : 0 };
  const addonInsts = [...state.addons].flatMap(id => PARTS[ADDONS.find(a => a.id === id).part].insts);
  const loads = [E.loadInsts([...built.insts, ...addonInsts])];
  if (variant.r !== 1) loads.push(E.loadStem(variant.file));
  if (mix.drums) loads.push(E.loadStem('drums'));
  if (mix.inst) loads.push(E.loadStem('inst'));
  markStyles(state.isMix ? null : s.id);
  await Promise.all(loads);
  state.mult = plan.mult;
  const go = () => {
    // add-ons follow the new groove multiplier
    for (const id of state.addons) { const a = ADDONS.find(x => x.id === id); E.setAddon(id, mkLayer(a.part, state.seed + id.length, plan.mult, state.style.swing)); }
    return { layers: built.layers, mix, variant };
  };
  E.queue(go);
  state.pendingTitle = { name, ar, colors, plan };
  if (!E.playing || immediate) showTitle();
}
function showTitle() {
  const t = state.pendingTitle; if (!t) return;
  $('styleName').textContent = t.name;
  const sub = $('styleSub'); sub.innerHTML = '';
  const span = document.createElement('span'); span.className = 'ar'; span.textContent = t.ar; sub.appendChild(span);
  if (t.plan && t.plan.r !== 1) { const tm = document.createElement('span'); tm.textContent = `  ·  tempo ${t.plan.r > 1 ? '+' : ''}${Math.round((t.plan.r - 1) * 100)}%`; sub.appendChild(tm); }
  state.colors = t.colors;
  markStyles(null);
}

function chooseStyle(s) {
  if (!E.song) return;
  state.isMix = false;
  if (state.style.id === s.id && s.id !== 'original') { state.take[s.id] = (state.take[s.id] || 1) + 1; state.seed = newSeed(); }
  else { state.style = s; state.seed = state.seed || newSeed(); state.take[s.id] = state.take[s.id] || 1; state.seed = newSeed(); }
  remember(s.name + (s.id !== 'original' ? ` #${state.take[s.id]}` : ''));
  applyCurrent().then(ensurePlaying);
}
// a tap on any style, mix or add-on means "let me hear it": start playback if it is stopped
async function ensurePlaying() { if (E.song && !E.playing) { await E.play(); setIcon(); } }
function surprise() {
  state.isMix = true; state.seed = newSeed();
  applyCurrent().then(() => { remember($('recipe').textContent || 'Mix'); ensurePlaying(); });
}
async function toggleAddon(a, b) {
  if (!E.song) return;
  if (state.addons.has(a.id)) { state.addons.delete(a.id); E.setAddon(a.id, null); b.classList.remove('on'); return; }
  state.addons.add(a.id); b.classList.add('on');
  await E.loadInsts(PARTS[a.part].insts);
  E.setAddon(a.id, mkLayer(a.part, (Math.random() * 1e9) >>> 0, state.mult || 1, state.style.swing));
  ensurePlaying();
}
function remember(name) {
  const t = { name, style: state.isMix ? 'mix' : state.style.id, seed: state.seed, add: [...state.addons] };
  state.takes.unshift(t); state.takes = state.takes.slice(0, 12);
  const box = $('takes'); box.innerHTML = '';
  for (const k of state.takes) {
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = k.name;
    b.onclick = () => restore(k); box.appendChild(b);
  }
}
function restore(k) {
  state.seed = k.seed;
  if (k.style === 'mix') state.isMix = true; else { state.isMix = false; state.style = STYLES.find(s => s.id === k.style) || STYLES[0]; }
  applyCurrent();
}

// ---------- veil ----------
function veil(text, p) { $('veil').classList.remove('off'); $('veilT').textContent = text; veilBar(p); }
function veilBar(p) { $('veilBar').style.width = Math.round((p || 0) * 100) + '%'; }
function veilOff() { $('veil').classList.add('off'); }

// ---------- transport + live readout ----------
function setIcon() { $('playIcon').innerHTML = E.playing ? '<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>' : '<path d="M7 4.5v15l13-7.5z"/>'; }
$('play').onclick = async () => { if (E.playing) E.stop(); else await E.play(); setIcon(); };
E.on((ev, d) => {
  if (ev === 'changed') showTitle();
  if (ev === 'armed') markStyles(state.isMix ? null : state.style.id);
  if (ev === 'ended' || ev === 'stop' || ev === 'play') setIcon();
});
const tl = $('timeline');
const seekAt = x => { const r = tl.getBoundingClientRect(); const f = Math.max(0, Math.min(1, (x - r.left) / r.width)); E.seek(f * E.song.duration / E.r); };
tl.addEventListener('pointerdown', e => { if (!E.song) return; seekAt(e.clientX); tl.setPointerCapture(e.pointerId); tl._drag = true; });
tl.addEventListener('pointermove', e => { if (tl._drag) { const r = tl.getBoundingClientRect(); $('head').style.left = ((e.clientX - r.left) / r.width * 100) + '%'; } });
tl.addEventListener('pointerup', e => { if (tl._drag) { tl._drag = false; seekAt(e.clientX); } });

function readout() {
  if (E.song) {
    const T = E.now(), orig = E.origTime(T);
    $('head').style.left = (orig / E.song.duration * 100) + '%';
    $('tNow').textContent = fmt(orig);
    const ch = E.chordAtOrig(orig);
    const label = `${NOTE[ch.root]}${ch.minor ? 'm' : ''}`;
    if ($('chord').textContent !== label) $('chord').textContent = label;
    const sec = E.sectionAtBar(E.barAtOrig(orig));
    $('secName').textContent = sec.name;
    $('bpm').textContent = Math.round(E.song.bpm * E.r);
  }
  requestAnimationFrame(readout);
}

// ---------- mixer ----------
$('vocal').oninput = e => { E.mix.vocal = +e.target.value; E.applyMix(E.ctx.currentTime); };
$('band').oninput = e => E.setBand(+e.target.value);
$('keepBeat').onclick = e => { state.keepBeat = !state.keepBeat; e.currentTarget.classList.toggle('on', state.keepBeat); applyCurrent(); };
$('lockTempo').onclick = e => { state.lockTempo = !state.lockTempo; e.currentTarget.classList.toggle('on', state.lockTempo); applyCurrent(); };
$('dice').onclick = surprise;

// record the master output
let rec = null, chunks = [];
$('rec').onclick = () => {
  const b = $('rec');
  if (rec) { rec.stop(); return; }
  if (!window.MediaRecorder) { wavRecord(b); return; }
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
  rec = new MediaRecorder(E.recDest.stream, type ? { mimeType: type, audioBitsPerSecond: 256000 } : undefined); chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    const blob = new Blob(chunks, { type: rec.mimeType }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `Junior - ${state.meta.title} - ${$('styleName').textContent}.${rec.mimeType.includes('mp4') ? 'm4a' : 'webm'}`;
    document.body.appendChild(a); a.click(); a.remove();
    rec = null; b.classList.remove('on'); b.textContent = '● Record this take'; toast('Saved to your downloads');
  };
  rec.start(); b.classList.add('on'); b.textContent = '■ Stop and save';
  if (!E.playing) E.play().then(setIcon);
};
$('share').onclick = async () => {
  const u = new URL(location.href.split('?')[0]);
  u.searchParams.set('song', state.song.slug);
  u.searchParams.set('style', state.isMix ? 'mix' : state.style.id);
  u.searchParams.set('seed', state.seed);
  if (state.addons.size) u.searchParams.set('add', [...state.addons].join(','));
  try { await navigator.clipboard.writeText(u.toString()); toast('Link copied, it opens this exact take'); }
  catch (e) { prompt('Copy this link', u.toString()); }
};

// ---------- the sea: silky water ribbons that breathe with the music ----------
const cv = $('sea'), g2 = cv.getContext('2d');
let W = 0, H = 0, DPR = Math.min(2, window.devicePixelRatio || 1);
function resize() { W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR; }
addEventListener('resize', resize); resize();
const bands = new Float32Array(4); let fft = null;
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
let colA = [159, 216, 255], colB = [233, 228, 218];
function sea(ts) {
  const t = ts / 1000;
  if (E.analyser) {
    fft = fft || new Uint8Array(E.analyser.frequencyBinCount); E.analyser.getByteFrequencyData(fft);
    const edges = [2, 8, 30, 120, 400];
    for (let b = 0; b < 4; b++) { let s = 0; for (let i = edges[b]; i < edges[b + 1]; i++) s += fft[i]; const v = s / (edges[b + 1] - edges[b]) / 255; bands[b] += (v - bands[b]) * 0.18; }
  }
  const [a1, b1] = [hex(state.colors[0]), hex(state.colors[1])];
  for (let i = 0; i < 3; i++) { colA[i] += (a1[i] - colA[i]) * 0.02; colB[i] += (b1[i] - colB[i]) * 0.02; }
  // day to night: the sky deepens as the song travels
  const prog = E.song ? Math.min(1, E.origTime(E.now()) / E.song.duration) : 0;
  const sky = g2.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, `rgb(${Math.round(14 - 10 * prog)},${Math.round(22 - 15 * prog)},${Math.round(40 - 22 * prog)})`);
  sky.addColorStop(1, '#03040a');
  g2.globalCompositeOperation = 'source-over'; g2.fillStyle = sky; g2.fillRect(0, 0, W, H);
  // moon glow
  const mx = W * (0.25 + 0.5 * prog), my = H * (0.2 - 0.06 * Math.sin(prog * Math.PI));
  const mg = g2.createRadialGradient(mx, my, 0, mx, my, H * 0.5);
  mg.addColorStop(0, `rgba(${colB.map(Math.round)},${0.12 + 0.1 * bands[2]})`); mg.addColorStop(1, 'rgba(0,0,0,0)');
  g2.fillStyle = mg; g2.fillRect(0, 0, W, H);
  g2.globalCompositeOperation = 'lighter';
  const N = 6;
  for (let k = 0; k < N; k++) {
    const f = k / (N - 1);
    const base = H * (0.58 + f * 0.36);
    const amp = H * (0.025 + 0.02 * f) * (1 + bands[0] * 2.2 + bands[1] * 1.2);
    const sp = 0.25 + 0.12 * k, fr = (1.4 + k * 0.35) / W;
    const c = colA.map((v, i) => Math.round(v * (1 - f) + colB[i] * f));
    g2.beginPath();
    for (let x = 0; x <= W; x += W / 90) {
      const y = base + Math.sin(x * fr * 6.28 + t * sp + k) * amp + Math.sin(x * fr * 15 - t * sp * 1.7 + k * 2) * amp * 0.35 * (1 + bands[2] * 2) + Math.sin(x * fr * 3 + t * 0.13) * amp * 0.6;
      x === 0 ? g2.moveTo(x, y) : g2.lineTo(x, y);
    }
    g2.lineTo(W, H); g2.lineTo(0, H); g2.closePath();
    const gr = g2.createLinearGradient(0, base - amp, 0, H);
    gr.addColorStop(0, `rgba(${c},${0.10 + 0.08 * bands[1]})`); gr.addColorStop(0.25, `rgba(${c},0.03)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g2.fillStyle = gr; g2.fill();
    g2.lineWidth = DPR * (1 + 0.8 * bands[3]); g2.strokeStyle = `rgba(${c},${0.22 + 0.3 * bands[3]})`;
    g2.beginPath();
    for (let x = 0; x <= W; x += W / 90) {
      const y = base + Math.sin(x * fr * 6.28 + t * sp + k) * amp + Math.sin(x * fr * 15 - t * sp * 1.7 + k * 2) * amp * 0.35 * (1 + bands[2] * 2) + Math.sin(x * fr * 3 + t * 0.13) * amp * 0.6;
      x === 0 ? g2.moveTo(x, y) : g2.lineTo(x, y);
    }
    g2.stroke();
  }
  requestAnimationFrame(sea);
}
requestAnimationFrame(sea);

// ---------- boot ----------
(async function boot() {
  renderStyles();
  veil('Tap to start  ·  اضغط للبدء', 0);
  const songsP = fetch('songs/index.json').then(r => r.json());
  // listen at once: a tap that lands while the song list is still loading must not be lost
  $('veil').addEventListener('click', async function start() {
    $('veil').removeEventListener('click', start);
    try {
    unlockIOS();
    veil('Loading  ·  جاري التحميل', 0.02);
    await E.init();
    state.songs = await songsP; renderSongs();
    await E.loadManifest('s/');
    const qs = q.get('style'); const qseed = +q.get('seed');
    if (qs) { if (qs === 'mix') state.isMix = true; else state.style = STYLES.find(s => s.id === qs) || STYLES[0]; if (qseed) state.seed = qseed; }
    for (const id of (q.get('add') || '').split(',').filter(Boolean)) { state.addons.add(id); const b = $('addons').querySelector(`[data-id="${id}"]`); b && b.classList.add('on'); }
    await openSong(q.get('song') || state.songs[0].slug);
    readout();
    await E.play(); setIcon();  // the tap to start also starts the music
    } catch (err) {
      console.error(err);
      veil('Could not load. Tap to try again  ·  اضغط للمحاولة مرة ثانية', 0);
      $('veil').addEventListener('click', () => location.reload(), { once: true });
    }
  });
  songsP.then(list => { if (!state.songs.length) { state.songs = list; renderSongs(); } }).catch(() => {});
})();

// iPhone: Web Audio is muted by the silent switch unless a media element is playing.
// A looping silent <audio> started inside the tap moves the page to the "playback" category.
function unlockIOS() {
  try {
    if (navigator.audioSession) return;  // Safari 17+: handled by audioSession.type in the engine
    const a = document.createElement('audio');
    a.setAttribute('playsinline', ''); a.loop = true; a.volume = 0.01;
    a.src = 'data:audio/wav;base64,UklGRvQHAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YdAHAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
    a.play().catch(() => {});
  } catch (e) {}
}

// QA hook (harmless in production): record N seconds from the hook
window.__qaRec = async (sec, vocal = 1, band = 1) => {
  E.mix.vocal = vocal; E.genBus.gain.value = band;
  const hook = E.song.sections.find(s => s.name === 'hook') || E.song.sections[0];
  if (E.playing) E.stop();
  await E.play(E.barTimeOrig(hook.bars[0]) / E.r);
  const r = new MediaRecorder(E.recDest.stream); const ch = [];
  r.ondataavailable = e => ch.push(e.data);
  r.onstop = async () => { const b = new Blob(ch); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); window.__qaOut = btoa(s); E.stop(); };
  r.start(); setTimeout(() => r.stop(), sec * 1000);
};

window.__qaBand = (sec) => new Promise(async res => {
  const hook = E.song.sections.find(s => s.name === 'hook') || E.song.sections[0];
  if (E.playing) E.stop();
  E.genBus.gain.value = 1;
  await E.play(E.barTimeOrig(hook.bars[0]) / E.r);
  const sp = E.ctx.createScriptProcessor(4096, 2, 2); let ss = 0, n = 0, pk = 0; const t0 = E.ctx.currentTime;
  sp.onaudioprocess = ev => {
    if (E.ctx.currentTime - t0 < 0.6) return;
    for (let c = 0; c < 2; c++) { const d = ev.inputBuffer.getChannelData(c); for (let i = 0; i < d.length; i++) { ss += d[i] * d[i]; if (Math.abs(d[i]) > pk) pk = Math.abs(d[i]); } n += d.length; }
  };
  E.genBus.connect(sp); const z = E.ctx.createGain(); z.gain.value = 0; sp.connect(z); z.connect(E.ctx.destination);
  setTimeout(() => { E.genBus.disconnect(sp); sp.disconnect(); E.stop(); res({ db: 10 * Math.log10(ss / Math.max(1, n) + 1e-12), pk }); }, sec * 1000);
});
window.__qaLevels = (sec) => new Promise(res => {
  const taps = { master: E.master, voc: E.stemGain.vocals, band: E.genBus }, acc = {}, sps = [];
  const z = E.ctx.createGain(); z.gain.value = 0; z.connect(E.ctx.destination);
  for (const [name, node] of Object.entries(taps)) {
    const a = acc[name] = { ss: 0, n: 0, pk: 0 };
    const sp = E.ctx.createScriptProcessor(4096, 2, 2);
    sp.onaudioprocess = ev => { for (let c = 0; c < 2; c++) { const d = ev.inputBuffer.getChannelData(c); for (let i = 0; i < d.length; i++) { a.ss += d[i] * d[i]; const v = Math.abs(d[i]); if (v > a.pk) a.pk = v; } a.n += d.length; } };
    node.connect(sp); sp.connect(z); sps.push([node, sp]);
  }
  setTimeout(() => { for (const [n, sp] of sps) { n.disconnect(sp); sp.disconnect(); } const out = {}; for (const k in acc) out[k] = { db: +(10 * Math.log10(acc[k].ss / Math.max(1, acc[k].n) + 1e-12)).toFixed(1), pk: +acc[k].pk.toFixed(2) }; res(out); }, sec * 1000);
});
window.__E = E;

// fallback recorder for browsers without MediaRecorder: capture the master output as a WAV file
let wavRec = null;
function wavRecord(b) {
  if (wavRec) { wavRec.stop(); return; }
  const c = E.ctx, sp = c.createScriptProcessor(4096, 2, 2), L = [], R = [];
  const z = c.createGain(); z.gain.value = 0; z.connect(c.destination);
  sp.onaudioprocess = ev => { L.push(new Float32Array(ev.inputBuffer.getChannelData(0))); R.push(new Float32Array(ev.inputBuffer.getChannelData(1))); };
  E.master.connect(sp); sp.connect(z);
  wavRec = { stop() {
    E.master.disconnect(sp); sp.disconnect(); z.disconnect(); wavRec = null;
    const n = L.reduce((a, x) => a + x.length, 0), buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
    v.setUint32(24, c.sampleRate, true); v.setUint32(28, c.sampleRate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true);
    let o = 44; for (let k = 0; k < L.length; k++) for (let i = 0; i < L[k].length; i++) { for (const ch of [L[k], R[k]]) { const x = Math.max(-1, Math.min(1, ch[i])); v.setInt16(o, x * 32767, true); o += 2; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    a.download = `Junior - ${state.meta.title} - ${$('styleName').textContent}.wav`;
    document.body.appendChild(a); a.click(); a.remove();
    b.classList.remove('on'); b.textContent = '● Record this take'; toast('Saved to your downloads');
  } };
  b.classList.add('on'); b.textContent = '■ Stop and save';
  if (!E.playing) E.play().then(setIcon);
}
