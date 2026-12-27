// Restyle engine: Web Audio core, sample manager, synths, stem player and bar-locked scheduler.
import { parseChord, hash, rng } from './theory.js';

const LOOK = 0.16;
// level trims per sample family, set from measured mixes (kicks normalised by RMS are otherwise far too heavy)
const TRIM = { '808_bd': 0.42, '909_bd': 0.62, 'mpc_bd': 0.7, 'linn_bd': 0.7, timpani: 0.7, tom: 0.8, '808_hh': 1.6, '909_hh': 1.6, 'mpc_hh': 1.5, 'linn_hh': 1.5, '909_oh': 1.3, '808_oh': 1.3, '909_rd': 1.3, linn_rd: 1.3, shaker: 1.4 };      // schedule this far ahead (s)
const TICK = 0.025;     // scheduler interval (s)

export class Engine {
  constructor() {
    this.ctx = null;
    this.manifest = null;
    this.inst = {};          // name -> {type, zones:[midi], bufs:Map|Array}
    this.loading = {};
    this.song = null;
    this.stems = {};         // name -> AudioBuffer (+ .lead)
    this.variant = { r: 1, file: 'vocals' };
    this.layers = [];        // active pattern layers
    this.addons = new Map(); // id -> layer
    this.playing = false;
    this.mix = { vocal: 1, inst: 1, drums: 0, bass: 0 };
    this.listeners = new Set();
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(ev, data) { for (const f of this.listeners) f(ev, data); }

  // ---------- audio graph ----------
  async init() {
    if (this.ctx) { if (this.ctx.state !== 'running') await this.ctx.resume(); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
    const AC = window.AudioContext || window.webkitAudioContext;
    try { this.ctx = new AC({ sampleRate: 44100, latencyHint: 'interactive' }); }
    catch (e) { this.ctx = new AC(); }
    const c = this.ctx;
    await c.resume();
    // master chain
    this.pre = c.createGain(); this.pre.gain.value = 0.62;
    const glue = c.createDynamicsCompressor();
    Object.assign(glue, {});
    glue.threshold.value = -16; glue.ratio.value = 2.2; glue.attack.value = 0.012; glue.release.value = 0.22; glue.knee.value = 8;
    const air = c.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 9000; air.gain.value = 1.5;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -2.5; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.08; lim.knee.value = 0;
    this.master = c.createGain(); this.master.gain.value = 1;
    this.analyser = c.createAnalyser(); this.analyser.fftSize = 2048; this.analyser.smoothingTimeConstant = 0.82;
    this.pre.connect(glue); glue.connect(air); air.connect(lim); lim.connect(this.master);
    this.master.connect(this.analyser); this.analyser.connect(c.destination);
    // DynamicsCompressor adds makeup gain, so finish with a soft clip ceiling just under 0 dBFS
    const clip = c.createWaveShaper(); clip.curve = this.clipCurve(); clip.oversample = '4x';
    lim.disconnect(); lim.connect(clip); clip.connect(this.master); this.master.gain.value = 0.92;
    this.recDest = c.createMediaStreamDestination(); this.master.connect(this.recDest);
    // reverb + delay sends
    this.verb = c.createConvolver(); this.verb.buffer = this.makeIR(2.8, 2.2);
    this.verbIn = c.createGain(); this.verbIn.gain.value = 1;
    const verbOut = c.createGain(); verbOut.gain.value = 0.55;
    const verbHP = c.createBiquadFilter(); verbHP.type = 'highpass'; verbHP.frequency.value = 260;
    this.verbIn.connect(verbHP); verbHP.connect(this.verb); this.verb.connect(verbOut); verbOut.connect(this.pre);
    this.delayIn = c.createGain();
    this.dl = c.createDelay(2); this.dr = c.createDelay(2);
    const fb = c.createGain(); fb.gain.value = 0.38;
    const dlf = c.createBiquadFilter(); dlf.type = 'bandpass'; dlf.frequency.value = 1800; dlf.Q.value = 0.5;
    const ml = c.createChannelMerger(2); const dOut = c.createGain(); dOut.gain.value = 0.35;
    this.delayIn.connect(dlf); dlf.connect(this.dl); this.dl.connect(this.dr); this.dr.connect(fb); fb.connect(this.dl);
    this.dl.connect(ml, 0, 0); this.dr.connect(ml, 0, 1); ml.connect(dOut); dOut.connect(this.pre);
    // stems
    this.vocalBus = c.createGain();
    const vcomp = c.createDynamicsCompressor(); vcomp.threshold.value = -20; vcomp.ratio.value = 2.5; vcomp.attack.value = 0.005; vcomp.release.value = 0.15;
    this.vocalSend = c.createGain(); this.vocalSend.gain.value = 0.08;
    this.vocalBus.connect(vcomp); vcomp.connect(this.pre); vcomp.connect(this.vocalSend); this.vocalSend.connect(this.verbIn);
    this.stemGain = {};
    for (const k of ['vocals', 'inst', 'drums', 'bass']) {
      const g = c.createGain(); g.gain.value = 0;
      g.connect(k === 'vocals' ? this.vocalBus : this.pre); this.stemGain[k] = g;
    }
    // generated music bus with sidechain pump
    this.genBus = c.createGain(); this.genBus.gain.value = 0.9;
    this.pumpBus = c.createGain(); this.pumpBus.connect(this.genBus);
    this.genBus.connect(this.pre);
    this.noise = this.makeNoise(2);
    this.shaper = c.createWaveShaper(); this.shaper.curve = this.satCurve(2.2); this.shaper.oversample = '2x';
    this.shaperOut = c.createGain(); this.shaperOut.gain.value = 0.42; this.shaper.connect(this.shaperOut); this.shaperOut.connect(this.genBus);
  }

  makeIR(sec, decay) {
    const c = this.ctx, n = Math.floor(sec * c.sampleRate), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let lp = 0;
      for (let i = 0; i < n; i++) {
        const x = Math.random() * 2 - 1; lp = lp * 0.55 + x * 0.45;
        const t = i / n; const pre = i < 0.012 * c.sampleRate ? 0 : 1;
        d[i] = lp * Math.pow(1 - t, decay) * pre * (t < 0.02 ? t / 0.02 : 1);
      }
    }
    return b;
  }
  makeNoise(sec) {
    const c = this.ctx, b = c.createBuffer(1, sec * c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  clipCurve() {
    const n = 4096, a = new Float32Array(n), knee = 0.8;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1, ax = Math.abs(x);
      const y = ax < knee ? ax : knee + (1 - knee) * Math.tanh((ax - knee) / (1 - knee));
      a[i] = Math.sign(x) * Math.min(y, 0.985);
    }
    return a;
  }
  satCurve(k) {
    const n = 2048, a = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; a[i] = Math.tanh(k * x) / Math.tanh(k); }
    return a;
  }

  // ---------- samples ----------
  async loadManifest(base = 's/') {
    this.base = base;
    this.manifest = await (await fetch(base + 'samples.json')).json();
  }
  trim(buf) {
    // codec priming makes a few ms of silence; cut to the attack so hits land on the grid
    const d = buf.getChannelData(0); let pk = 0;
    for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; }
    let on = 0; const th = pk * 0.02;
    while (on < d.length && Math.abs(d[on]) < th) on++;
    on = Math.max(0, on - 24);
    if (on < 8) return buf;
    const out = this.ctx.createBuffer(buf.numberOfChannels, buf.length - on, buf.sampleRate);
    for (let ch = 0; ch < buf.numberOfChannels; ch++) out.copyToChannel(buf.getChannelData(ch).subarray(on), ch);
    return out;
  }
  async decode(url) {
    const ab = await (await fetch(url)).arrayBuffer();
    return await new Promise((res, rej) => this.ctx.decodeAudioData(ab, res, rej));
  }
  async loadInst(name) {
    if (this.inst[name]) return this.inst[name];
    if (this.loading[name]) return this.loading[name];
    const m = this.manifest[name];
    if (!m) { console.warn('no inst', name); return null; }
    this.loading[name] = (async () => {
      if (m.type === 'pitched') {
        const bufs = new Map();
        await Promise.all(m.notes.map(async n => bufs.set(n, this.trim(await this.decode(`${this.base}${name}/${n}.m4a`)))));
        this.inst[name] = { type: 'pitched', zones: m.notes, bufs };
      } else {
        const bufs = await Promise.all(m.files.map(async i => this.trim(await this.decode(`${this.base}${name}/${i}.m4a`))));
        this.inst[name] = { type: 'hits', bufs };
      }
      return this.inst[name];
    })();
    return this.loading[name];
  }
  async loadInsts(names) { await Promise.all([...new Set(names)].map(n => this.loadInst(n))); }

  // ---------- song ----------
  async loadSong(base, onProgress) {
    this.stop();
    this.stems = {}; this.vocalVariants = {};
    const song = await (await fetch(base + 'song.json')).json();
    song.base = base;
    song.chordObjs = song.chords.map(c => ({ ...parseChord(c.c), t: c.t }));
    this.song = song;
    this.position = 0; this.variant = { r: 1, file: 'vocals' };
    // match the new band to the loudness of this song's own instrumental (styles are calibrated to -16 dBFS)
    // loud masters (inst near -7 dBFS) are trimmed so every song plays at one level and the master never slams
    this.songTrim = song.inst_db != null ? Math.min(1, Math.pow(10, (-15 - song.inst_db) / 20)) : 1;
    this.bandBase = (song.inst_db != null ? Math.min(2.5, Math.max(0.4, Math.pow(10, (song.inst_db + 16) / 20))) : 1) * this.songTrim;
    this.setBand(this.bandLevel ?? 1);
    await this.loadStem('vocals', onProgress);
    this.loadStem('inst');  // background
    return song;
  }
  async loadStem(name, onProgress) {
    if (this.stems[name]) return this.stems[name];
    if (this.stems['_p' + name]) return this.stems['_p' + name];
    const store = this.stems, base = this.song.base;  // a slow load from the previous song must not land in this one
    const p = (async () => {
      const url = base + name + '.m4a';
      const res = await fetch(url);
      const total = +res.headers.get('content-length') || 0;
      const reader = res.body.getReader(); const chunks = []; let got = 0;
      for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress && total && onProgress(got / total); }
      const ab = new Uint8Array(got); let o = 0; for (const ch of chunks) { ab.set(ch, o); o += ch.length; }
      const buf = await new Promise((r, j) => this.ctx.decodeAudioData(ab.buffer, r, j));
      // align: python stored the first audible sample time of the exact WAV it encoded
      const ref = (this.song.onsets || {})[name];
      if (ref != null) {
        const d = buf.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < 0.01) i++;
        buf.lead = Math.min(0.2, Math.max(0, i / buf.sampleRate - ref));
      } else buf.lead = 0;
      store[name] = buf;
      return buf;
    })();
    store['_p' + name] = p;
    return p;
  }

  setBand(v) { this.bandLevel = v; if (this.genBus) this.genBus.gain.setTargetAtTime((this.bandBase || 1) * v, this.ctx.currentTime, 0.03); }

  // timeline: T' (current variant seconds) <-> original song seconds
  get r() { return this.variant.r; }
  get bpm() { return this.song.bpm * this.r; }
  get d32() { return 60 / this.bpm / 8; }
  get fd() { return this.song.first_downbeat / this.r; }
  get duration() { return this.song.duration / this.r; }
  now() { return this.playing ? this.position + (this.ctx.currentTime - this.startCtx) : this.position; }
  origTime(Tp) { return Tp * this.r; }
  // bar grid in original seconds; anchors keep the grid on songs that jump mid-way (DAW edits)
  get anchors() { return this.song.anchors && this.song.anchors.length ? this.song.anchors : [[0, this.song.first_downbeat]]; }
  anchorFor(bar) { const A = this.anchors; let a = A[0]; for (const x of A) { if (x[0] <= bar) a = x; else break; } return a; }
  anchorForTime(t) { const A = this.anchors; let a = A[0]; for (const x of A) { if (x[1] <= t) a = x; else break; } return a; }
  barTimeOrig(b) { const a = this.anchorFor(b); return a[1] + (b - a[0]) * this.song.bar_len; }
  tickOrig(k) { const bar = Math.floor(k / 32); return this.barTimeOrig(bar) + (k - bar * 32) * (this.song.bar_len / 32); }
  tickTime(k) { return this.startCtx + this.tickOrig(k) / this.r - this.position; } // valid while playing
  kAtOrig(t, round) { const a = this.anchorForTime(t); const x = a[0] * 32 + (t - a[1]) / (this.song.bar_len / 32); return round ? Math.round(x) : Math.ceil(x - 1e-6); }
  barAtOrig(t) { return Math.floor(this.kAtOrig(t, false) / 32); }
  chordAtOrig(t) {
    const cs = this.song.chordObjs; if (!cs.length) return parseChord('C');
    const half = this.song.bar_len / 2;
    let i = Math.floor(this.kAtOrig(t, false) / 16);
    i = Math.max(0, Math.min(cs.length - 1, i));
    return cs[i];
  }
  chordAtSlot(i) { const cs = this.song.chordObjs; if (!cs.length) return parseChord('C'); return cs[Math.max(0, Math.min(cs.length - 1, i))]; }
  sectionAtBar(bar) {
    const ss = this.song.sections;
    for (let i = 0; i < ss.length; i++) if (bar >= ss[i].bars[0] && bar < ss[i].bars[1]) return { ...ss[i], index: i };
    return bar < 0 ? { ...ss[0], index: -1, name: 'intro', level: 0, bars: [bar, 0] } : { ...ss[ss.length - 1], index: ss.length };
  }

  // ---------- transport ----------
  async play(from) {
    await this.init();
    if (this.playing) return;
    if (from != null) this.position = from;
    const c = this.ctx;
    this.startCtx = c.currentTime + 0.12;
    this.startStems(this.startCtx, this.position);
    this.k = this.kAtOrig(this.origTime(this.position), false);
    this.nextT = this.tickTime(this.k);
    this.playing = true;
    this.resetLayerBuses();
    this.timer = setInterval(() => this.schedule(), TICK * 1000);
    this.schedule();
    this.emit('play');
  }
  stop() {
    if (!this.playing) return;
    this.position = this.now();
    this.playing = false;
    clearInterval(this.timer);
    this.stopStems(this.ctx.currentTime + 0.03);
    this.fadeLayers(this.ctx.currentTime, 0.05);
    this.emit('stop');
  }
  seek(Tp) {
    Tp = Math.max(0, Math.min(this.duration - 0.5, Tp));
    const was = this.playing;
    if (was) this.stop();
    this.position = Tp;
    if (was) this.play();
    this.emit('seek', Tp);
  }
  startStems(at, pos) {
    const c = this.ctx; this.srcs = [];
    const use = { vocals: this.variant.file, inst: 'inst', drums: 'drums', bass: 'bass' };
    for (const k of ['vocals', 'inst', 'drums', 'bass']) {
      const name = use[k];
      if (k !== 'vocals' && this.r !== 1) continue;
      const buf = this.stems[name]; if (!buf) continue;
      const s = c.createBufferSource(); s.buffer = buf;
      const g = c.createGain(); g.gain.value = 1;
      s.connect(g); g.connect(this.stemGain[k]);
      const off = pos + (buf.lead || 0);
      if (off < buf.duration) s.start(at, off);
      this.srcs.push({ s, g, k });
    }
    this.applyMix(at, 0.01);
  }
  stopStems(at) {
    for (const { s, g } of this.srcs || []) { g.gain.setTargetAtTime(0, at, 0.01); try { s.stop(at + 0.08); } catch (e) {} }
    this.srcs = [];
  }
  applyMix(at, tc = 0.04) {
    if (!this.ctx) return;
    const m = this.mix;
    const tr = this.songTrim || 1;
    const set = (k, v) => this.stemGain[k].gain.setTargetAtTime(v * tr, at, tc);
    set('vocals', m.vocal);
    set('inst', this.r === 1 ? m.inst : 0);
    set('drums', this.r === 1 ? m.drums : 0);
    set('bass', this.r === 1 ? m.bass : 0);
  }

  // ---------- layers ----------
  resetLayerBuses() { for (const L of this.allLayers()) this.newBus(L); }
  newBus(L) {
    const c = this.ctx;
    if (L.out) { const o = L.out; o.gain.setTargetAtTime(0, c.currentTime, 0.02); setTimeout(() => o.disconnect(), 400); }
    L.out = c.createGain(); L.out.gain.value = L.gain ?? 1;
    L.out.connect(L.pump ? this.pumpBus : this.genBus);
  }
  allLayers() { return [...this.layers, ...this.addons.values()]; }
  fadeLayers(at, tc) { for (const L of this.allLayers()) if (L.out) L.out.gain.setTargetAtTime(0, at, tc); }

  // queue a change at the next bar line; fn() returns {layers, mix, variant}
  queue(fn) {
    if (!this.playing) { this.applyChange(fn(), this.ctx ? this.ctx.currentTime : 0, true); return 0; }
    const minK = this.k + Math.ceil(0.25 / this.d32);
    let k = Math.ceil(minK / 32) * 32;
    this.pending = { k, fn };
    const at = this.tickTime(k);
    this.emit('armed', { at, inSec: at - this.ctx.currentTime });
    return at - this.ctx.currentTime;
  }
  applyChange(ch, at, stopped) {
    const c = this.ctx;
    if (ch.variant && ch.variant.r !== this.r) {
      // tempo change: restart stems at the equivalent musical position
      const orig = this.origTime(stopped ? this.position : this.position + (at - this.startCtx));
      if (!stopped) this.stopStems(at);
      this.variant = ch.variant;
      if (stopped) { this.position = orig / this.r; }
      else {
        this.position = orig / this.r; this.startCtx = at;
        this.startStems(at, this.position);
        this.k = this.kAtOrig(orig, true); this.nextT = at;
      }
    }
    if (ch.mix) { this.mix = { ...this.mix, ...ch.mix }; }
    if (ch.layers) {
      for (const L of this.layers) if (L.out) { L.out.gain.setTargetAtTime(0, at, 0.03); const o = L.out; setTimeout(() => o.disconnect(), (at - c.currentTime + 1) * 1000); }
      this.layers = ch.layers;
      for (const L of this.layers) { this.newBus(L); L.out.gain.setValueAtTime(0, c.currentTime); L.out.gain.setValueAtTime(L.gain ?? 1, at); L.startK = this.k; }
    }
    this.applyMix(at);
    this.setDelayTime();
    this.emit('changed', ch);
  }
  setAddon(id, layer) {
    if (layer) { this.addons.set(id, layer); if (this.ctx) this.newBus(layer); }
    else { const L = this.addons.get(id); if (L && L.out) L.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05); this.addons.delete(id); }
  }
  setDelayTime() {
    if (!this.ctx) return;
    const beat = 60 / this.bpm; const t = beat * 0.75;
    this.dl.delayTime.setTargetAtTime(t, this.ctx.currentTime, 0.05); this.dr.delayTime.setTargetAtTime(t, this.ctx.currentTime, 0.05);
  }

  // ---------- scheduler ----------
  schedule() {
    const c = this.ctx;
    if (this.now() >= this.duration - 0.05) { this.stop(); this.position = 0; this.emit('ended'); return; }
    while (this.nextT < c.currentTime + LOOK) {
      if (this.pending && this.k >= this.pending.k) {
        const p = this.pending; this.pending = null;
        this.applyChange(p.fn(), this.nextT, false);
      }
      this.tick(this.k, this.nextT);
      this.k++; this.nextT = this.tickTime(this.k);
    }
  }
  info(k, t) {
    const Tp = this.position + (t - this.startCtx);
    const orig = this.origTime(Tp);
    const bar = Math.floor(k / 32);
    const sec = this.sectionAtBar(bar);
    const nsec = this.sectionAtBar(bar + 1);
    return {
      t, k, bar, s32: ((k % 32) + 32) % 32, orig,
      chord: this.chordAtSlot(Math.floor(k / 16)),
      nextChord: this.chordAtSlot(Math.floor(k / 16) + 1),
      key: this.song.key, sec, secBar: bar - sec.bars[0], secLen: sec.bars[1] - sec.bars[0],
      lastBar: nsec.index !== sec.index, nextSec: nsec,
      barDur: this.d32 * 32, beat: this.d32 * 8,
    };
  }
  tick(k, t) {
    const layers = this.allLayers(); if (!layers.length) return;
    const I = this.info(k, t);
    for (const L of layers) {
      const m = L.mult || 1;          // pattern 16ths per song bar = 16*m
      const per = 2 / m;              // scheduler 32nds per pattern step
      if (((k % per) + per) % per !== 0) continue;
      const ps = Math.floor(k / per);
      const pos = ((ps % 16) + 16) % 16;
      const dur = this.d32 * per;
      let tt = t;
      if (L.swing && pos % 2 === 1) tt += (L.swing - 0.5) * 2 * dur;
      const pbar = Math.floor(ps / 16);
      const r = rng(hash(L.seed || 1, pbar, pos));
      const ctx = { ...I, t: tt, pos, ps, pbar, dur, r, L, mult: m };
      try { L.step(this, ctx); } catch (e) { console.error(L.id, e); }
    }
  }

  // ---------- voices ----------
  dest(L, o) { return (o && o.bus) || (L && L.out) || this.genBus; }
  out(node, t, end, L, o = {}) {
    const c = this.ctx;
    const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    if (p.pan) p.pan.value = o.pan || 0;
    node.connect(p);
    p.connect(o.sat ? this.shaper : this.dest(L, o));
    if (o.rev) { const g = c.createGain(); g.gain.value = o.rev; p.connect(g); g.connect(this.verbIn); }
    if (o.dly) { const g = c.createGain(); g.gain.value = o.dly; p.connect(g); g.connect(this.delayIn); }
    return p;
  }
  hit(L, name, idx, t, vel = 0.8, o = {}) {
    const I = this.inst[name]; if (!I) return;
    const bufs = I.bufs; if (!bufs.length) return;
    const b = bufs[(idx == null ? Math.floor(Math.random() * bufs.length) : idx) % bufs.length];
    const c = this.ctx, s = c.createBufferSource(); s.buffer = b;
    if (o.rate) s.playbackRate.value = o.rate;
    const trim = TRIM[name] || 1;
    const g = c.createGain(); g.gain.value = vel * trim * (o.gain || 1);
    let node = s;
    if (o.lp || o.hp) {
      const f = c.createBiquadFilter(); f.type = o.lp ? 'lowpass' : 'highpass'; f.frequency.value = o.lp || o.hp; s.connect(f); node = f;
    }
    node.connect(g);
    if (o.cut) { g.gain.setValueAtTime(vel * trim * (o.gain || 1), t + o.cut); g.gain.setTargetAtTime(0, t + o.cut, 0.02); }
    this.out(g, t, 0, L, o);
    s.start(t); s.stop(t + Math.min(b.duration / (o.rate || 1), (o.cut || 99) + 0.2));
  }
  note(L, inst, midi, t, dur, vel = 0.7, o = {}) {
    const I = this.inst[inst]; if (!I || I.type !== 'pitched') return;
    let z = I.zones[0], bd = 1e9;
    for (const n of I.zones) { const d = Math.abs(n - midi) + (n > midi ? 0.1 : 0); if (d < bd) { bd = d; z = n; } }
    const buf = I.bufs.get(z); if (!buf) return;
    const c = this.ctx, s = c.createBufferSource(); s.buffer = buf;
    s.playbackRate.value = Math.pow(2, (midi - z + (o.detune || 0) / 100) / 12);
    const g = c.createGain(); const att = o.att || 0.004, rel = o.rel ?? 0.25;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * (o.gain || 1), t + att);
    const end = Math.min(t + dur, t + buf.duration / s.playbackRate.value);
    g.gain.setValueAtTime(vel * (o.gain || 1), Math.max(t + att, end - 0.001));
    g.gain.setTargetAtTime(0, end, rel / 3);
    let node = s;
    if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = o.q || 0.7; s.connect(f); node = f; }
    node.connect(g);
    this.out(g, t, end, L, o);
    s.start(t); s.stop(end + rel * 1.5 + 0.05);
  }
  chord(L, inst, notes, t, dur, vel, o = {}) {
    notes.forEach((n, i) => this.note(L, inst, n, t + (o.strum || 0) * i, dur - (o.strum || 0) * i, vel * (o.top && i === notes.length - 1 ? 1.15 : 1), { ...o, pan: (o.pan || 0) + (o.spread || 0) * (i / Math.max(1, notes.length - 1) - 0.5) }));
  }
  // --- synths
  osc(type, f, t) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); return o; }
  hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  sub(L, midi, t, dur, vel = 0.8, o = {}) {
    // 808-style sub: sine with pitch drop + optional glide, saturated
    const c = this.ctx, f = this.hz(midi); vel *= 0.45;
    const s = this.osc('sine', f, t);
    if (o.from != null) { s.frequency.setValueAtTime(this.hz(o.from), t); s.frequency.exponentialRampToValueAtTime(f, t + (o.glide || 0.08)); }
    else { s.frequency.setValueAtTime(f * 2.2, t); s.frequency.exponentialRampToValueAtTime(f, t + 0.03); }
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.004);
    g.gain.setTargetAtTime(vel * 0.8, t + 0.05, 0.2);
    g.gain.setValueAtTime(vel * 0.7, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.04);
    s.connect(g); this.out(g, t, t + dur, L, { ...o, sat: o.sat ?? true });
    s.start(t); s.stop(t + dur + 0.3);
  }
  logdrum(L, midi, t, vel = 0.8, o = {}) {
    // amapiano / afro log drum: short pitched knock
    const c = this.ctx, f = this.hz(midi); vel *= 0.6;
    const s = this.osc('sine', f * 1.6, t); s.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    const s2 = this.osc('triangle', f * 2.01, t);
    const bp = c.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.setValueAtTime(2400, t); bp.frequency.exponentialRampToValueAtTime(300, t + 0.25);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.003); g.gain.setTargetAtTime(0, t + 0.02, 0.12);
    const g2 = c.createGain(); g2.gain.value = 0.25;
    s.connect(bp); s2.connect(g2); g2.connect(bp); bp.connect(g);
    this.out(g, t, t + 0.6, L, { ...o, sat: true });
    s.start(t); s2.start(t); s.stop(t + 0.7); s2.stop(t + 0.7);
  }
  saw(L, midis, t, dur, vel = 0.3, o = {}) {
    // supersaw chord / pad: detuned saws -> lowpass with envelope
    const c = this.ctx;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 0.8;
    const cut = o.cut || 3200, att = o.att ?? 0.01, rel = o.rel ?? 0.18;
    f.frequency.setValueAtTime(cut * (o.fenv ? 0.25 : 1), t);
    if (o.fenv) f.frequency.exponentialRampToValueAtTime(cut, t + o.fenv);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + att);
    g.gain.setValueAtTime(vel, t + Math.max(att, dur)); g.gain.setTargetAtTime(0, t + Math.max(att, dur), rel / 3);
    f.connect(g);
    const voices = o.voices || 5, det = o.detune ?? 14;
    const oscs = [];
    for (const m of midis) for (let v = 0; v < voices; v++) {
      const x = this.osc(o.wave || 'sawtooth', this.hz(m), t);
      x.detune.value = (v - (voices - 1) / 2) * (det / Math.max(1, (voices - 1) / 2)) + (Math.random() - 0.5) * 3;
      const vg = c.createGain(); vg.gain.value = 1 / (voices * Math.sqrt(midis.length));
      x.connect(vg); vg.connect(f); oscs.push(x);
    }
    this.out(g, t, t + dur, L, o);
    for (const x of oscs) { x.start(t); x.stop(t + dur + rel * 2 + 0.05); }
  }
  pluck(L, midi, t, vel = 0.4, o = {}) {
    const c = this.ctx;
    const a = this.osc(o.wave || 'sawtooth', this.hz(midi), t), b = this.osc('square', this.hz(midi) * 1.002, t);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(o.cut || 4200, t); f.frequency.exponentialRampToValueAtTime(300, t + (o.decay || 0.22));
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.002); g.gain.setTargetAtTime(0, t + 0.01, (o.decay || 0.22) / 2.5);
    const bg = c.createGain(); bg.gain.value = 0.4;
    a.connect(f); b.connect(bg); bg.connect(f); f.connect(g);
    this.out(g, t, t + 0.8, L, o);
    a.start(t); b.start(t); a.stop(t + 0.9); b.stop(t + 0.9);
  }
  acid(L, midi, t, dur, vel = 0.35, o = {}) {
    const c = this.ctx;
    const a = this.osc('sawtooth', this.hz(o.from ?? midi), t);
    if (o.from != null) a.frequency.exponentialRampToValueAtTime(this.hz(midi), t + dur * 0.6);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 14;
    const peak = o.accent ? 3800 : 1800;
    f.frequency.setValueAtTime(peak, t); f.frequency.exponentialRampToValueAtTime(o.floor || 240, t + dur * 0.9);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * (o.accent ? 1.3 : 1), t + 0.003);
    g.gain.setValueAtTime(vel, t + dur * 0.85); g.gain.linearRampToValueAtTime(0, t + dur);
    a.connect(f); f.connect(g); this.out(g, t, t + dur, L, { ...o, sat: true });
    a.start(t); a.stop(t + dur + 0.02);
  }
  bell(L, midi, t, vel = 0.25, o = {}) {
    const c = this.ctx, f = this.hz(midi);
    const car = this.osc('sine', f, t), mod = this.osc('sine', f * 3.5, t);
    const mg = c.createGain(); mg.gain.setValueAtTime(f * 2.4, t); mg.gain.setTargetAtTime(0, t, 0.35);
    mod.connect(mg); mg.connect(car.frequency);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.003); g.gain.setTargetAtTime(0, t + 0.01, o.decay || 0.6);
    car.connect(g); this.out(g, t, t + 3, L, o);
    car.start(t); mod.start(t); car.stop(t + 3.2); mod.stop(t + 3.2);
  }
  riser(L, t, dur, vel = 0.25, o = {}) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(7000, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + dur * 0.97); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f); f.connect(g); this.out(g, t, t + dur, L, { rev: 0.3, ...o });
    s.start(t); s.stop(t + dur + 0.05);
  }
  impact(L, t, vel = 0.7, o = {}) {
    const c = this.ctx, s = this.osc('sine', 90, t); s.frequency.exponentialRampToValueAtTime(32, t + 0.9);
    const g = c.createGain(); g.gain.setValueAtTime(vel, t); g.gain.setTargetAtTime(0, t + 0.05, 0.35);
    s.connect(g); this.out(g, t, t + 2, L, { rev: 0.4, ...o, sat: true }); s.start(t); s.stop(t + 2.2);
  }
  pump(t, beat, depth = 0.55) {
    // sidechain feel: duck the pump bus on every beat
    const g = this.pumpBus.gain;
    g.setValueAtTime(1 - depth, t); g.setTargetAtTime(1, t + 0.01, beat * 0.22);
  }
}
