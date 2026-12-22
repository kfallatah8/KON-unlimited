// Style library. Each part is a small musician: it listens to the song grid, chord and section,
// and plays its instrument. Styles are bands of parts; random mixes borrow parts across styles.
import { voice, bassNote, near, scaleNotes, keyScale, SCALES, rng, hash, pick } from './theory.js';

// pattern string -> velocities. X accent, x normal, o soft, - ghost, . rest
const P = s => [...s].map(ch => ({ X: 1, x: 0.8, o: 0.55, '-': 0.32 }[ch] || 0));
const hv = (c, v) => v * (0.9 + 0.2 * c.r());                 // humanised velocity
const lvl = c => {
  const n = c.sec.name;
  if (n === 'intro' || n === 'outro') return 0;
  if (n === 'break') return 1;
  if (n === 'hook') return 3;
  return Math.max(1, Math.min(2, c.sec.level || 1));
};
const fillTime = c => c.lastBar && (c.mult <= 1 || (c.pbar % c.mult) === c.mult - 1);
const downbeat = c => c.secBar === 0 && c.pos === 0 && (c.mult <= 1 || c.pbar % c.mult === 0);
const vocalAt = (e, c) => (e.song.bar_vocal || [])[c.bar] ?? 1;
const hookNext = c => c.lastBar && c.nextSec && c.nextSec.name === 'hook';
const halfStep = c => c.pos === 0 || c.pos === 8;            // chord slot starts (pattern bar halves)
const slotDur = c => c.dur * 8;

// ---------------- parts ----------------
export const PARTS = {
  // ===== SALSA =====
  salsaClave: { role: 'perc', insts: ['clave'], make(seed) {
    const p = P(rng(seed)() < 0.6 ? 'x..x..x...x.x...' : '..x.x...x..x..x.');
    return (e, c) => { if (lvl(c) >= 1 && p[c.pos]) e.hit(c.L, 'clave', 0, c.t, hv(c, 0.5 * p[c.pos]), { pan: 0.25 }); };
  } },
  salsaCongas: { role: 'perc', insts: ['conga'], make() {
    // tumbao: heel-toe on the conga, slap on 2, open tones on 4 and 4-and, tumba on the second bar
    const seq = ['m', 'm', 's', 'm', 'm', 'm', 'O', 'O', 'm', 'm', 's', 'm', 'm', 'm', 'T', 'T'];
    return (e, c) => {
      if (lvl(c) < 1) return;
      const k = seq[c.pos];
      if (k === 'm') e.hit(c.L, 'conga', 0 + (c.pos % 4), c.t, hv(c, 0.28), { pan: -0.3 });
      if (k === 's') e.hit(c.L, 'conga', 10 + (c.pos % 2), c.t, hv(c, 0.6), { pan: -0.3 });
      if (k === 'O') e.hit(c.L, 'conga', 6 + (c.pos % 2), c.t, hv(c, 0.75), { pan: -0.3 });
      if (k === 'T') e.hit(c.L, 'conga', 28 + (c.pos % 2), c.t, hv(c, 0.8), { pan: -0.45 });
    };
  } },
  salsaBongo: { role: 'perc', insts: ['bongo', 'cowbell'], make() {
    return (e, c) => {
      const L = lvl(c);
      if (L === 3) { // campana on the hook
        const v = P('X.o.x.o.X.o.x.o.')[c.pos];
        if (v) e.hit(c.L, 'cowbell', c.pos % 4 === 0 ? 0 : 3, c.t, hv(c, 0.42 * v), { pan: 0.35 });
        return;
      }
      if (L < 1 || c.pos % 2) return;
      const open = c.pos % 8 === 6;
      e.hit(c.L, 'bongo', open ? 14 + (c.pos % 2) : (c.pos % 4 === 0 ? 0 : 6), c.t, hv(c, open ? 0.6 : 0.42), { pan: 0.35 });
    };
  } },
  salsaGuiro: { role: 'perc', insts: ['guiro', 'timbale'], make() {
    return (e, c) => {
      if (lvl(c) >= 2 && c.pos % 4 === 0) e.hit(c.L, 'guiro', 3, c.t, hv(c, 0.3), { pan: -0.15, cut: c.dur * 1.6 });
      if (lvl(c) >= 2 && c.pos % 4 === 2) e.hit(c.L, 'guiro', 1, c.t, hv(c, 0.25), { pan: -0.15 });
      if (fillTime(c) && c.pos >= 10) e.hit(c.L, 'timbale', c.pos % 6, c.t, hv(c, 0.5 + 0.06 * (c.pos - 10)), { pan: 0.1 });
    };
  } },
  salsaMontuno: { role: 'harm', insts: ['piano'], make(seed) {
    const shape = pick(rng(seed), [[0, 2, 3, 5, 6], [0, 1, 3, 4, 6], [0, 2, 3, 4, 6]]);
    return (e, c) => {
      if (lvl(c) < 1) return;
      const p8 = c.pos % 8; if (!shape.includes(p8) && p8 !== 7) return;
      if (p8 === 7 && c.nextChord.root === c.chord.root) return;
      const ch = p8 === 7 ? c.nextChord : c.chord;               // anticipation of the next chord
      const v = voice(ch, 'triad', p8 % 2 ? 71 : 66, c.key);
      const top = v[v.length - 1];
      e.chord(c.L, 'piano', [top - 12, ...v], c.t, c.dur * 1.1, hv(c, 0.38), { pan: 0.15, rev: 0.12 });
    };
  } },
  salsaBass: { role: 'bass', insts: ['contrabass', 'bass_electric'], make(seed) {
    const inst = rng(seed)() < 0.5 ? 'contrabass' : 'bass_electric';
    return (e, c) => {
      const p8 = c.pos % 8;
      if (p8 === 3) e.note(c.L, inst, bassNote(c.chord, 40) + 7 > 47 ? bassNote(c.chord, 40) - 5 : bassNote(c.chord, 40) + 7, c.t, c.dur * 3, hv(c, 0.85), { rel: 0.1 });
      if (p8 === 6) e.note(c.L, inst, bassNote(c.nextChord, 38), c.t, c.dur * 5, hv(c, 0.9), { rel: 0.1 });
    };
  } },
  salsaBrass: { role: 'lead', insts: ['trumpet', 'trombone'], make(seed) {
    const hits = P(pick(rng(seed + 3), ['x..x..x...x.x...', 'x.x..x.x..x..x..', '..x.x...x..x..x.']));
    return (e, c) => {
      if (lvl(c) < 3 || !hits[c.pos]) return;
      const ch = c.pos >= 14 ? c.nextChord : c.chord;
      const tp = voice(ch, 'triad', 74, c.key); const tb = voice(ch, 'triad', 57, c.key);
      e.chord(c.L, 'trumpet', tp, c.t, c.dur * 1.4, hv(c, 0.42), { pan: 0.3, rev: 0.2, rel: 0.12 });
      e.chord(c.L, 'trombone', tb, c.t, c.dur * 1.4, hv(c, 0.42), { pan: -0.3, rev: 0.2, rel: 0.12 });
    };
  } },

  // ===== DRUM KITS =====
  dembow: { role: 'drums', insts: ['808_bd', '808_sd', '808_hh', '808_rim', 'timbale'], make(seed) {
    const r = rng(seed), sn = P(pick(r, ['...x..x....x..x.', '...x..xx...x..x.', '...x..x....x..xx']));
    return (e, c) => {
      const L = lvl(c); if (L === 0) { if (c.pos % 4 === 0) e.hit(c.L, '808_rim', 0, c.t, 0.3); return; }
      if (c.pos % 4 === 0) e.hit(c.L, '808_bd', 0, c.t, hv(c, 0.95));
      if (sn[c.pos]) e.hit(c.L, L >= 2 ? '808_sd' : '808_rim', 0, c.t, hv(c, 0.62), { pan: 0.05 });
      if (c.pos % 2 === 0 || (L === 3 && c.r() < 0.4)) e.hit(c.L, '808_hh', 0, c.t, hv(c, c.pos % 4 === 2 ? 0.34 : 0.22), { pan: 0.2 });
      if (fillTime(c) && c.pos >= 12) e.hit(c.L, 'timbale', c.pos, c.t, hv(c, 0.55));
    };
  } },
  house4: { role: 'drums', insts: ['909_bd', '909_cp', '909_hh', '909_oh', '909_rd', '909_cr'], make(seed) {
    const r = rng(seed), gh = P(pick(r, ['-.-.-.-.-.-.-.-.', '--.---.---.---.-', '-.--.-.--.-.--.-']));
    return (e, c) => {
      const L = lvl(c);
      if (L >= 1 && c.pos % 4 === 0) e.hit(c.L, '909_bd', 0, c.t, hv(c, 1));
      if (L === 0 && c.pos === 0) e.hit(c.L, '909_bd', 0, c.t, 0.6);
      if (L >= 1 && (c.pos === 4 || c.pos === 12)) e.hit(c.L, '909_cp', 0, c.t, hv(c, 0.6), { rev: 0.1 });
      if (L >= 1 && c.pos % 4 === 2) e.hit(c.L, '909_oh', 0, c.t, hv(c, 0.32), { pan: 0.15, cut: c.dur * 1.6 });
      if (L >= 2 && gh[c.pos]) e.hit(c.L, '909_hh', 0, c.t, hv(c, 0.24), { pan: -0.2 });
      if (L === 3 && c.pos % 2 === 0) e.hit(c.L, '909_rd', 0, c.t, hv(c, 0.14), { pan: 0.3 });
      if (downbeat(c) && L >= 2) e.hit(c.L, '909_cr', 0, c.t, 0.38, { rev: 0.2 });
      if (fillTime(c) && c.pos >= 12 && L >= 1) e.hit(c.L, '909_cp', 0, c.t, hv(c, 0.35 + 0.08 * (c.pos - 12)));
    };
  } },
  edmDrums: { role: 'drums', insts: ['909_bd', '909_cp', '909_oh', '909_hh', '909_sd', '909_cr'], make() {
    return (e, c) => {
      const L = lvl(c);
      if (L === 3) {
        if (c.pos % 4 === 0) e.hit(c.L, '909_bd', 1, c.t, hv(c, 1));
        if (c.pos === 4 || c.pos === 12) { e.hit(c.L, '909_cp', 0, c.t, 0.7, { rev: 0.15 }); e.hit(c.L, '909_sd', 1, c.t, 0.4); }
        if (c.pos % 4 === 2) e.hit(c.L, '909_oh', 1, c.t, 0.36, { cut: c.dur * 1.5 });
        if (c.pos % 2 === 1) e.hit(c.L, '909_hh', 0, c.t, 0.18, { pan: 0.25 });
        if (downbeat(c)) { e.hit(c.L, '909_cr', 0, c.t, 0.5, { rev: 0.3 }); e.impact(c.L, c.t, 0.6); }
        if (c.pos % 4 === 0) e.pump(c.t, c.dur * 4, 0.6);
      } else if (L >= 1) {
        if (c.pos === 0 || c.pos === 8) e.hit(c.L, '909_bd', 1, c.t, hv(c, 0.55), { lp: 600 });
        if (c.pos % 4 === 2) e.hit(c.L, '909_hh', 0, c.t, 0.18);
      }
      if (hookNext(c)) { // build: snare roll speeding up across the bar before the drop
        const every = c.pos < 8 ? 2 : 1;
        if (c.pos % every === 0) e.hit(c.L, '909_sd', 0, c.t, 0.18 + 0.04 * c.pos, { hp: 200 + 60 * c.pos });
        if (c.pos === 0 && (c.mult <= 1 || c.pbar % c.mult === 0)) e.riser(c.L, c.t, c.barDur, 0.22);
      }
    };
  } },
  afroHouseDrums: { role: 'drums', insts: ['909_bd', '909_oh', 'shaker', '808_rim', 'agogo', '909_cp'], make(seed) {
    const r = rng(seed), sh = P(pick(r, ['x-o-x-o-x-o-x-o-', 'xoo-xoo-xo-oxoo-', 'x-ox-o-xx-ox-o-x'])), rim = P(pick(r, ['...x..x....x.x..', '..x..x...x..x...']));
    return (e, c) => {
      const L = lvl(c);
      if (L >= 1 && c.pos % 4 === 0) e.hit(c.L, '909_bd', 2, c.t, hv(c, 0.95));
      if (sh[c.pos]) e.hit(c.L, 'shaker', c.pos % 2 ? 2 : 0, c.t, hv(c, 0.3 * sh[c.pos]), { pan: 0.3 });
      if (L >= 1 && c.pos % 4 === 2) e.hit(c.L, '909_oh', 0, c.t, hv(c, 0.26), { cut: c.dur * 1.3, pan: -0.1 });
      if (L >= 2 && rim[c.pos]) e.hit(c.L, '808_rim', 0, c.t, hv(c, 0.32), { pan: -0.35, dly: 0.12 });
      if (L === 3 && (c.pos === 4 || c.pos === 12)) e.hit(c.L, '909_cp', 1, c.t, 0.32, { rev: 0.2 });
      if (L === 3 && c.pos % 8 === 7) e.hit(c.L, 'agogo', c.pos % 16 === 7 ? 0 : 3, c.t, 0.25, { pan: 0.4, dly: 0.1 });
      if (L >= 1 && c.pos % 4 === 0) e.pump(c.t, c.dur * 4, 0.35);
      if (hookNext(c) && c.pos === 0 && (c.mult <= 1 || c.pbar % c.mult === 0)) e.riser(c.L, c.t, c.barDur, 0.12);
    };
  } },
  afroCongas: { role: 'perc', insts: ['conga'], make(seed) {
    const p = pick(rng(seed), [
      { hi: P('...x..x.....x...'), lo: P('x.....x...x...x.') },
      { hi: P('..x..x....x.x...'), lo: P('x......x.x....x.') },
      { hi: P('...x.x.x...x..x.'), lo: P('x.......x.x.....') }]);
    return (e, c) => {
      if (lvl(c) < 1) return;
      if (p.hi[c.pos]) e.hit(c.L, 'conga', 14 + (c.pos % 3), c.t, hv(c, 0.5), { pan: 0.4 });
      if (p.lo[c.pos]) e.hit(c.L, 'conga', 26 + (c.pos % 4), c.t, hv(c, 0.6), { pan: -0.35 });
    };
  } },
  afrobeatsDrums: { role: 'drums', insts: ['mpc_bd', '808_rim', 'shaker', '909_cp', 'tamb'], make(seed) {
    const r = rng(seed);
    const kick = P(pick(r, ['x.....x.x.....x.', 'x......x..x.....', 'x.....x...x...x.']));
    const rim = P(pick(r, ['x..x..x...x..x..', '...x..x...x..x..', 'x..x...x..x..x..']));
    return (e, c) => {
      const L = lvl(c);
      if (L >= 1 && kick[c.pos]) e.hit(c.L, 'mpc_bd', 0, c.t, hv(c, 0.95));
      if (L >= 1 && rim[c.pos]) e.hit(c.L, '808_rim', 0, c.t, hv(c, 0.34), { pan: -0.25 });
      if (L >= 2 && (c.pos === 4 || c.pos === 12)) e.hit(c.L, '909_cp', 0, c.t, hv(c, 0.42), { rev: 0.12 });
      e.hit(c.L, 'shaker', c.pos % 2 ? 6 : 4, c.t, hv(c, c.pos % 4 === 0 ? 0.3 : 0.2), { pan: 0.35 });
      if (L === 3 && c.pos % 4 === 2) e.hit(c.L, 'tamb', 0, c.t, 0.18, { pan: 0.45 });
    };
  } },
  trapDrums: { role: 'drums', insts: ['808_bd', '808_cp', '808_sd', '808_hh', '808_oh'], make(seed) {
    const r = rng(seed), kick = P(pick(r, ['x.....x..x......', 'x......xx.....x.', 'x.x.......x.....', 'x.....x.......x.']));
    const rollBars = r() < 0.5 ? [1, 3] : [3];
    return (e, c) => {
      const L = lvl(c), half = e.bpm >= 110;
      if (L >= 1 && kick[c.pos]) e.hit(c.L, '808_bd', 0, c.t, hv(c, 0.9));
      if (L >= 1 && (half ? c.pos === 8 : c.pos === 4 || c.pos === 12)) { e.hit(c.L, '808_cp', 0, c.t, 0.6, { rev: 0.15 }); e.hit(c.L, '808_sd', 1, c.t, 0.35); }
      if (L >= 1) {
        const roll = rollBars.includes(c.pbar % 4) && c.pos >= 12 && L >= 2;
        if (roll) { const n = c.pos === 14 ? 3 : 2; for (let i = 0; i < n; i++) e.hit(c.L, '808_hh', 0, c.t + i * c.dur / n, 0.2 + 0.05 * i, { pan: 0.2 }); }
        else e.hit(c.L, '808_hh', 0, c.t, hv(c, c.pos % 2 ? 0.16 : 0.26), { pan: 0.2 });
        if (L === 3 && c.pos === 14) e.hit(c.L, '808_oh', 0, c.t, 0.22, { cut: c.dur * 2 });
      } else if (c.pos % 4 === 0) e.hit(c.L, '808_hh', 0, c.t, 0.14);
    };
  } },
  jazzDrums: { role: 'drums', insts: ['linn_rd', 'linn_hh', 'mpc_sd', 'linn_bd'], make() {
    const ride = P('x...x.x.x...x.x.');
    return (e, c) => {
      const L = lvl(c);
      if (ride[c.pos]) e.hit(c.L, 'linn_rd', 0, c.t, hv(c, c.pos % 4 === 0 ? 0.32 : 0.24), { pan: 0.35, rev: 0.12 });
      if (c.pos === 4 || c.pos === 12) e.hit(c.L, 'linn_hh', 0, c.t, 0.2, { pan: -0.2 });
      if (L >= 1 && c.pos % 4 === 0) e.hit(c.L, 'linn_bd', 0, c.t, 0.22, { lp: 400 });
      if (L >= 1 && c.r() < (L === 3 ? 0.22 : 0.12)) e.hit(c.L, 'mpc_sd', 1, c.t, hv(c, 0.16), { lp: 2500, pan: -0.1 });
      if (fillTime(c) && c.pos >= 12) e.hit(c.L, 'mpc_sd', 2, c.t, 0.3 + 0.05 * (c.pos - 12), { lp: 3000 });
    };
  } },
  boomBap: { role: 'drums', insts: ['mpc_bd', 'mpc_sd', 'mpc_hh', 'tamb'], make(seed) {
    const r = rng(seed), kick = P(pick(r, ['x......x.x......', 'x.......xx......', 'x.....x...x.....', 'x..x......x.....']));
    return (e, c) => {
      const L = lvl(c);
      if (L >= 1 && kick[c.pos]) e.hit(c.L, 'mpc_bd', 0, c.t, hv(c, 0.95));
      if (L >= 1 && (c.pos === 4 || c.pos === 12)) e.hit(c.L, 'mpc_sd', 0, c.t, hv(c, 0.72), { rev: 0.08 });
      if (c.pos % 2 === 0) e.hit(c.L, 'mpc_hh', 0, c.t, hv(c, c.pos % 4 === 0 ? 0.3 : 0.2), { pan: 0.2 });
      if (L === 3 && c.pos % 4 === 2) e.hit(c.L, 'tamb', 1, c.t, 0.2, { pan: 0.4 });
    };
  } },
  shuffleDrums: { role: 'drums', insts: ['linn_bd', 'linn_sd', 'linn_hh', 'linn_rd'], make() {
    return (e, c) => {
      const L = lvl(c);
      if (L >= 1 && (c.pos === 0 || c.pos === 8 || (L === 3 && c.pos === 10))) e.hit(c.L, 'linn_bd', 0, c.t, hv(c, 0.9));
      if (L >= 1 && (c.pos === 4 || c.pos === 12)) e.hit(c.L, 'linn_sd', 0, c.t, hv(c, 0.6), { rev: 0.1 });
      if (c.pos % 2 === 0) e.hit(c.L, L === 3 ? 'linn_rd' : 'linn_hh', 0, c.t, hv(c, c.pos % 4 === 0 ? 0.3 : 0.2), { pan: 0.25 });
      if (fillTime(c) && c.pos >= 13) e.hit(c.L, 'linn_sd', 1, c.t, 0.4);
    };
  } },
  technoDrums: { role: 'drums', insts: ['909_bd', '909_oh', '909_hh', '909_cp', '909_rd'], make(seed) {
    const r = rng(seed), hh = P(pick(r, ['-.--.--.-.--.--.', '----------------', '.-.-.-.-.-.-.-.-']));
    return (e, c) => {
      const L = lvl(c);
      if (c.pos % 4 === 0 && (L >= 1 || c.pos === 0)) e.hit(c.L, '909_bd', 0, c.t, hv(c, 1));
      if (L >= 1 && c.pos % 4 === 2) e.hit(c.L, '909_oh', 1, c.t, 0.3, { cut: c.dur * 0.9 });
      if (L >= 1 && hh[c.pos]) e.hit(c.L, '909_hh', 1, c.t, hv(c, 0.2), { pan: c.pos % 2 ? 0.3 : -0.3 });
      if (L >= 2 && c.pos === 12) e.hit(c.L, '909_cp', 0, c.t, 0.45, { rev: 0.25, dly: 0.15 });
      if (L === 3 && c.pos % 2 === 0) e.hit(c.L, '909_rd', 1, c.t, 0.12, { pan: 0.2 });
      if (c.pos % 4 === 0) e.pump(c.t, c.dur * 4, 0.45);
    };
  } },
  gospelDrums: { role: 'drums', insts: ['linn_bd', 'linn_sd', '808_cp', 'tamb', 'linn_hh'], make() {
    return (e, c) => {
      const L = lvl(c);
      if (L >= 1 && (c.pos === 0 || c.pos === 10 || (L === 3 && c.pos === 7))) e.hit(c.L, 'linn_bd', 0, c.t, hv(c, 0.9));
      if (L >= 1 && (c.pos === 4 || c.pos === 12)) { e.hit(c.L, 'linn_sd', 2, c.t, 0.6, { rev: 0.15 }); if (L >= 2) e.hit(c.L, '808_cp', 1, c.t + 0.006, 0.45, { pan: 0.2, rev: 0.2 }); }
      if (L === 3 && c.pos % 2 === 0) e.hit(c.L, 'tamb', 0, c.t, hv(c, 0.22), { pan: 0.4 });
      if (L <= 2 && c.pos % 2 === 0) e.hit(c.L, 'linn_hh', 0, c.t, hv(c, 0.2), { pan: 0.2 });
    };
  } },
  epicPerc: { role: 'drums', insts: ['timpani', 'tom', '909_cr', 'swell'], make(seed) {
    const toms = P(pick(rng(seed), ['x..x..x...x.x...', 'x.x...x.x.x...x.', 'x..x..x.x..x.x..']));
    return (e, c) => {
      const L = lvl(c);
      if (c.pos === 0 && L >= 1) e.hit(c.L, 'timpani', c.pbar % 2 ? 2 : 0, c.t, hv(c, 0.75), { rev: 0.35 });
      if (L === 3 && c.pos === 8) e.hit(c.L, 'timpani', 4, c.t, 0.6, { rev: 0.35 });
      if (L === 3 && toms[c.pos]) e.hit(c.L, 'tom', c.pos % 6, c.t, hv(c, 0.6), { rate: 0.62, rev: 0.4, lp: 3000 });
      if (downbeat(c) && L >= 2) e.hit(c.L, '909_cr', 1, c.t, 0.3, { rev: 0.6, lp: 6000 });
      if (c.lastBar && c.nextSec.name === 'hook' && c.pos === 0 && (c.mult <= 1 || c.pbar % c.mult === 0)) e.hit(c.L, 'swell', 3, c.t + c.barDur - 3.2, 0.45, { rev: 0.3 });
    };
  } },
  softPerc: { role: 'drums', insts: ['808_rim', 'fingercym', 'shaker', 'cajon'], make() {
    return (e, c) => {
      const L = lvl(c);
      if (L >= 1 && (c.pos === 0 || c.pos === 10)) e.sub(c.L, near(c.chord.root, 31), c.t, c.dur * 2, 0.4, { sat: false });
      if (L >= 1 && (c.pos === 4 || c.pos === 12)) e.hit(c.L, '808_rim', 0, c.t, 0.22, { rev: 0.4, dly: 0.2 });
      if (L === 3 && c.pos % 2 === 0) e.hit(c.L, 'shaker', c.pos % 4 ? 2 : 0, c.t, hv(c, 0.14), { pan: 0.4 });
      if (downbeat(c)) e.hit(c.L, 'fingercym', 0, c.t, 0.2, { rev: 0.6 });
    };
  } },
  cajon: { role: 'drums', insts: ['cajon'], make() {
    const bass = P('x......x..x.....'), slap = P('....x.......x..-');
    return (e, c) => {
      if (lvl(c) < 2) return;
      if (bass[c.pos]) e.hit(c.L, 'cajon', 0 + (c.pos % 2), c.t, hv(c, 0.7));
      if (slap[c.pos]) e.hit(c.L, 'cajon', 12 + (c.pos % 2), c.t, hv(c, 0.55 * slap[c.pos] / 0.8), { rev: 0.1 });
      if (c.pos % 2 === 0 && !bass[c.pos] && !slap[c.pos]) e.hit(c.L, 'cajon', 10, c.t, hv(c, 0.16));
    };
  } },

  // ===== BASS =====
  sub808: { role: 'bass', insts: [], make(seed) {
    const r = rng(seed), pat = P(pick(r, ['x.....x..x......', 'x......xx.....x.', 'x.x.......x.....', 'x.....x.......x.']));
    let last = null;
    return (e, c) => {
      if (lvl(c) < 1 || !pat[c.pos]) return;
      let n = near(c.chord.root, 34); if (c.r() < 0.18) n += 12;
      let len = 1; while (len < 8 && !pat[(c.pos + len) % 16]) len++;
      e.sub(c.L, n, c.t, c.dur * len * 0.95, hv(c, 0.6), last != null && last !== n && c.r() < 0.45 ? { from: last, glide: 0.09 } : {});
      last = n;
    };
  } },
  offbeatSub: { role: 'bass', insts: [], make(seed) {
    const pat = P(pick(rng(seed), ['..x...x...x...x.', '..x...x...xx..x.', '..xx..x...x..xx.']));
    return (e, c) => { if (lvl(c) >= 1 && pat[c.pos]) e.sub(c.L, near(c.chord.root, 36) + (c.pos === 11 ? 12 : 0), c.t, c.dur * 1.2, hv(c, 0.5), { sat: false }); };
  } },
  logDrum: { role: 'bass', insts: [], make(seed) {
    const pat = P(pick(rng(seed), ['x..x..x...x.x...', 'x..x...x..x..x..', 'x.....x.x..x....']));
    return (e, c) => {
      if (lvl(c) < 1 || !pat[c.pos]) return;
      const iv = [0, 0, 7, 12, 10][Math.floor(c.r() * 5)];
      e.logdrum(c.L, near(c.chord.root, 38) + iv, c.t, hv(c, 0.6));
    };
  } },
  walking: { role: 'bass', insts: ['contrabass'], make() {
    return (e, c) => {
      if (lvl(c) < 1 || c.pos % 4) return;
      const beat = c.pos / 4, ch = beat < 2 ? c.chord : c.nextChord;
      const root = bassNote(c.chord, 38);
      let n;
      if (halfStep(c)) n = bassNote(c.chord, 38);
      else if (beat % 2 === 1) { // approach the next chord root chromatically or by fifth
        const target = bassNote(beat === 1 ? c.nextChord : c.nextChord, 38);
        n = c.r() < 0.6 ? target + (c.r() < 0.5 ? 1 : -1) : target + 7 - 12;
      } else n = root + (c.chord.minor ? 3 : 4);
      e.note(c.L, 'contrabass', n, c.t, c.dur * 3.6, hv(c, 0.85), { rel: 0.08 });
    };
  } },
  electricBass: { role: 'bass', insts: ['bass_electric'], make(seed) {
    const pat = pick(rng(seed), [[0, 7, 10, 14], [0, 3, 8, 11], [0, 6, 10]]);
    return (e, c) => {
      if (lvl(c) < 1 || !pat.includes(c.pos)) return;
      const ch = c.pos >= 14 ? c.nextChord : c.chord;
      let n = bassNote(ch, 38); if (c.pos === 10 && c.r() < 0.4) n += 12; if (c.pos === 7 && c.r() < 0.5) n += 7;
      e.note(c.L, 'bass_electric', n, c.t, c.dur * 2.6, hv(c, 0.85), { rel: 0.08 });
    };
  } },
  boogieBass: { role: 'bass', insts: ['bass_electric'], make() {
    const up = [0, 4, 7, 9], down = [10, 9, 7, 4];
    return (e, c) => {
      if (lvl(c) < 1 || c.pos % 2) return;
      const i = (c.pos % 8) / 2, seq = c.pos < 8 ? up : down;
      const third = c.chord.minor && seq[i] === 4 ? 3 : seq[i];
      e.note(c.L, 'bass_electric', bassNote(c.chord, 36) + third, c.t, c.dur * 1.8, hv(c, 0.8), { rel: 0.06 });
    };
  } },
  houseBass: { role: 'bass', insts: ['organ'], make(seed) {
    const pat = P(pick(rng(seed), ['..x...x...x...x.', '..x..x.x..x..x.x', 'x.x...x.x.x...x.']));
    return (e, c) => {
      if (lvl(c) < 1 || !pat[c.pos]) return;
      e.sub(c.L, near(c.chord.root, 36) + (c.pos % 8 === 6 && c.r() < 0.35 ? 12 : 0), c.t, c.dur * 1.4, hv(c, 0.6), { sat: true });
    };
  } },
  rumble: { role: 'bass', insts: [], make() {
    return (e, c) => { if (lvl(c) >= 1 && c.pos % 4 !== 0) e.sub(c.L, near(c.chord.root, 33), c.t, c.dur * 0.8, c.pos % 4 === 2 ? 0.5 : 0.28, { sat: true }); };
  } },
  cello: { role: 'bass', insts: ['cello'], make() {
    return (e, c) => { if (halfStep(c) && lvl(c) >= 0) e.note(c.L, 'cello', bassNote(c.chord, 43), c.t, slotDur(c) * 0.98, hv(c, 0.5), { att: 0.08, rel: 0.4, rev: 0.25 }); };
  } },

  // ===== HARMONY =====
  housePiano: { role: 'harm', insts: ['piano'], make(seed) {
    const r = rng(seed), pat = P(pick(r, ['x..x..x...x..x..', 'x..x..x..x..x...', '..x..x....x..x..', 'x.x..x..x.x..x..'])), col = pick(r, ['seventh', 'add9', 'ninth']);
    return (e, c) => {
      if (lvl(c) < 1 || !pat[c.pos]) return;
      const ch = c.pos >= 14 ? c.nextChord : c.chord;
      e.chord(c.L, 'piano', voice(ch, col, 65, c.key), c.t, c.dur * 1.5, hv(c, 0.42), { rev: 0.18, spread: 0.3, top: true });
    };
  } },
  rhodesComp: { role: 'harm', insts: ['rhodes'], make(seed) {
    const rhythms = [P('x.....x.........'), P('...x......x.....'), P('x.....x...x.....'), P('x.......x.......')];
    const r0 = rng(seed);
    return (e, c) => {
      if (lvl(c) < 1) return;
      const pat = rhythms[(c.pbar + Math.floor(r0() * 4)) % 4];
      if (!pat[c.pos]) return;
      const ch = c.pos >= 8 ? c.nextChord : c.chord;
      const v = voice(ch, 'shell9', 60, c.key);
      e.chord(c.L, 'rhodes', [bassNote(ch, 48), ...v], c.t, c.dur * (c.r() < 0.5 ? 3 : 6), hv(c, 0.4), { strum: 0.012, rev: 0.15, pan: -0.1 });
    };
  } },
  rhodesPad: { role: 'harm', insts: ['rhodes'], make() {
    return (e, c) => {
      if (!halfStep(c) || lvl(c) < 1) return;
      e.chord(c.L, 'rhodes', voice(c.chord, 'ninth', 62, c.key), c.t, slotDur(c), hv(c, 0.34), { strum: 0.02, rev: 0.2, spread: 0.4, dly: 0.05 });
    };
  } },
  gospelOrgan: { role: 'harm', insts: ['organ'], make() {
    return (e, c) => {
      if (!halfStep(c)) return;
      e.chord(c.L, 'organ', voice(c.chord, 'seventh', 62, c.key), c.t, slotDur(c) * 0.98, hv(c, lvl(c) === 3 ? 0.34 : 0.24), { att: 0.05, rel: 0.3, rev: 0.2, spread: 0.5 });
    };
  } },
  gospelPiano: { role: 'harm', insts: ['piano'], make() {
    return (e, c) => {
      const L = lvl(c);
      if (L >= 1 && c.pos === 0) e.note(c.L, 'piano', bassNote(c.chord, 40), c.t, c.dur * 6, 0.5);
      if (L >= 1 && c.pos === 0) e.note(c.L, 'piano', bassNote(c.chord, 40) - 12, c.t, c.dur * 6, 0.35);
      if (L >= 1 && (c.pos === 6 || c.pos === 10 || c.pos === 14)) e.chord(c.L, 'piano', voice(c.pos === 14 ? c.nextChord : c.chord, 'add9', 67, c.key), c.t, c.dur * 1.6, hv(c, 0.38), { rev: 0.15 });
      if (fillTime(c) && c.pos >= 8) { // pentatonic run up into the next section
        const sc = scaleNotes(c.key.root_pc, c.key.mode === 'minor' ? SCALES.pentaMin : SCALES.pentaMaj, 66, 90);
        const i = Math.min(sc.length - 1, (c.pos - 8) * 2);
        e.note(c.L, 'piano', sc[i], c.t, c.dur, 0.36, { rev: 0.2 }); e.note(c.L, 'piano', sc[Math.min(sc.length - 1, i + 1)], c.t + c.dur / 2, c.dur, 0.32, { rev: 0.2 });
      }
    };
  } },
  choirPad: { role: 'pad', insts: ['choir'], make() {
    return (e, c) => {
      if (!halfStep(c)) return;
      const L = lvl(c); if (L < 2) return;
      e.chord(c.L, 'choir', voice(c.chord, 'open', 62, c.key), c.t, slotDur(c) * 1.02, L === 3 ? 0.36 : 0.22, { att: 0.25, rel: 0.6, rev: 0.45, spread: 0.6 });
    };
  } },
  oohsPad: { role: 'pad', insts: ['oohs', 'warmpad'], make() {
    return (e, c) => {
      if (!halfStep(c)) return;
      e.chord(c.L, 'oohs', voice(c.chord, 'triad', 70, c.key), c.t, slotDur(c) * 1.05, lvl(c) === 3 ? 0.32 : 0.22, { att: 0.5, rel: 1.2, rev: 0.6, spread: 0.7 });
      e.chord(c.L, 'warmpad', voice(c.chord, 'add9', 58, c.key), c.t, slotDur(c) * 1.05, 0.16, { att: 0.6, rel: 1.4, rev: 0.4, spread: 0.5 });
    };
  } },
  stringPad: { role: 'pad', insts: ['strings'], make() {
    return (e, c) => {
      if (!halfStep(c) || lvl(c) < 1) return;
      e.chord(c.L, 'strings', voice(c.chord, 'open', 58, c.key), c.t, slotDur(c) * 1.02, lvl(c) === 3 ? 0.3 : 0.2, { att: 0.35, rel: 0.7, rev: 0.4, spread: 0.6 });
    };
  } },
  warmPad: { role: 'pad', insts: ['warmpad'], make() {
    return (e, c) => {
      if (!halfStep(c)) return;
      e.chord(c.L, 'warmpad', voice(c.chord, 'add9', 60, c.key), c.t, slotDur(c) * 1.02, 0.22, { att: 0.4, rel: 0.9, rev: 0.35, spread: 0.6, lp: 2600 });
    };
  } },
  supersaw: { role: 'harm', insts: [], pump: true, make(seed) {
    const stab = rng(seed)() < 0.5;
    return (e, c) => {
      const L = lvl(c);
      if (L === 3) {
        if (stab ? c.pos % 4 === 2 : halfStep(c)) e.saw(c.L, voice(c.chord, 'triad', 64, c.key).concat([near(c.chord.root, 52)]), c.t, stab ? c.dur * 1.6 : slotDur(c), 0.26, { cut: 5200, rev: 0.2, dly: 0.08 });
      } else if (halfStep(c) && L >= 1) {
        e.saw(c.L, voice(c.chord, 'add9', 62, c.key), c.t, slotDur(c), 0.12, { cut: 1300, att: 0.4, rel: 0.6, rev: 0.4, voices: 3 });
      }
    };
  } },
  pluckArp: { role: 'lead', insts: [], make(seed) {
    const dir = pick(rng(seed), [[0, 1, 2, 3, 2, 1], [0, 2, 1, 3], [3, 2, 1, 0]]);
    return (e, c) => {
      const L = lvl(c); if (L < 1 || (L === 3 && c.pos % 2)) return;
      const v = voice(c.chord, 'add9', 72, c.key);
      const n = v[dir[c.ps % dir.length] % v.length];
      e.pluck(c.L, n, c.t, L === 3 ? 0.14 : 0.1, { pan: (c.pos % 2 ? 0.35 : -0.35), dly: 0.25, rev: 0.2, cut: L === 3 ? 5000 : 2600 });
    };
  } },
  nylonArp: { role: 'harm', insts: ['guitar_nylon'], make(seed) {
    const pat = pick(rng(seed), [[0, 2, 1, 3, 2, 1, 3, 2], [0, 1, 2, 3, 1, 2, 3, 2], [0, 3, 2, 1, 2, 3, 1, 2]]);
    return (e, c) => {
      if (lvl(c) < 1 || c.pos % 2) return;
      const v = [bassNote(c.chord, 47), ...voice(c.chord, 'triad', 64, c.key)];
      e.note(c.L, 'guitar_nylon', v[pat[(c.pos / 2) % 8] % v.length], c.t, c.dur * 4, hv(c, 0.45), { rev: 0.2, pan: -0.2 });
    };
  } },
  highlifeGuitar: { role: 'harm', insts: ['guitar_electric'], make(seed) {
    const pat = P(pick(rng(seed), ['..x.x..x..x.x..x', '.x.x..x..x.x..x.', '..xx..x...xx..x.']));
    return (e, c) => {
      if (lvl(c) < 1 || !pat[c.pos]) return;
      const v = voice(c.chord, 'triad', 74, c.key);
      e.note(c.L, 'guitar_electric', v[(c.ps * 2) % v.length], c.t, c.dur * 1.2, hv(c, 0.34), { pan: 0.35, dly: 0.18, rev: 0.1 });
    };
  } },
  bluesGuitar: { role: 'harm', insts: ['guitar_electric', 'organ'], make() {
    return (e, c) => {
      if (lvl(c) < 1) return;
      if (c.pos === 4 || c.pos === 12) e.chord(c.L, 'guitar_electric', voice(c.chord, 'seventh', 62, c.key), c.t, c.dur * 1.5, hv(c, 0.34), { strum: 0.015, pan: 0.3, rev: 0.15 });
      if (halfStep(c)) e.chord(c.L, 'organ', voice(c.chord, 'seventh', 60, c.key), c.t, slotDur(c), 0.16, { att: 0.08, rev: 0.2 });
    };
  } },
  afroRiff: { role: 'lead', insts: ['kalimba', 'balafon', 'marimba'], make(seed) {
    const r = rng(seed), inst = pick(r, ['kalimba', 'balafon', 'marimba']);
    const rhy = P(pick(r, ['x..x..x.x..x..x.', 'x.x..x.x..x.x...', 'x..x..x...x.x...'])), contour = Array.from({ length: 16 }, () => Math.floor(r() * 4));
    return (e, c) => {
      if (lvl(c) < 1 || !rhy[c.pos]) return;
      const sc = scaleNotes(c.key.root_pc, c.key.mode === 'minor' ? SCALES.pentaMin : SCALES.pentaMaj, 62, 84);
      const ct = voice(c.chord, 'triad', 70, c.key);
      const n = contour[c.pos] < 3 ? ct[contour[c.pos] % ct.length] : sc[(c.pos * 3) % sc.length];
      e.note(c.L, inst, n, c.t, c.dur * 2, hv(c, 0.42), { pan: 0.3, dly: 0.15, rev: 0.2 });
    };
  } },
  acidLine: { role: 'lead', insts: [], make(seed) {
    const r = rng(seed), seq = Array.from({ length: 16 }, () => ({ on: r() < 0.7, iv: pick(r, [0, 0, 12, 7, 3, 10, 5]), acc: r() < 0.3, slide: r() < 0.2 }));
    let prev = null;
    return (e, c) => {
      if (lvl(c) < 1) return;
      const s = seq[c.pos]; if (!s.on) return;
      const n = near(c.chord.root, 45) + s.iv;
      e.acid(c.L, n, c.t, c.dur * (s.slide ? 1.9 : 0.9), 0.22, { accent: s.acc, from: s.slide && prev != null ? prev : undefined, dly: 0.12, pan: 0.1 });
      prev = n;
    };
  } },
  darkStab: { role: 'harm', insts: [], make() {
    return (e, c) => { if (lvl(c) >= 2 && (c.pos === 3 || c.pos === 11)) e.saw(c.L, voice(c.chord, 'sus', 60, c.key), c.t, c.dur * 0.8, 0.12, { cut: 1800, voices: 3, dly: 0.3, rev: 0.25 }); };
  } },
  trapBells: { role: 'lead', insts: ['glock', 'bells'], make(seed) {
    const r = rng(seed), rhy = P(pick(r, ['x...x..x..x.x...', 'x.x...x...x...x.', 'x..x....x..x....'])), mel = Array.from({ length: 32 }, () => Math.floor(r() * 5));
    return (e, c) => {
      if (lvl(c) < 1 || !rhy[c.pos]) return;
      const sc = scaleNotes(c.key.root_pc, SCALES.pentaMin, 72, 91);
      e.bell(c.L, sc[mel[(c.pbar % 2) * 16 + c.pos] % sc.length], c.t, 0.18, { rev: 0.45, dly: 0.25, pan: 0.2, decay: 0.5 });
    };
  } },
  darkChoir: { role: 'pad', insts: ['choir'], make() {
    return (e, c) => {
      if (!halfStep(c)) return;
      e.chord(c.L, 'choir', voice(c.chord, 'triad', 55, c.key), c.t, slotDur(c) * 1.05, lvl(c) === 3 ? 0.3 : 0.18, { att: 0.3, rel: 0.8, rev: 0.6, lp: 2200 });
    };
  } },
  orchestra: { role: 'harm', insts: ['strings', 'cello', 'violin', 'brass', 'french_horn', 'bells'], make(seed) {
    const r = rng(seed), ost = pick(r, [[0, 2, 1, 2], [0, 1, 2, 1], [0, 2, 0, 1]]);
    return (e, c) => {
      const L = lvl(c);
      if (halfStep(c)) e.chord(c.L, 'strings', voice(c.chord, 'open', 55, c.key), c.t, slotDur(c) * 1.02, L === 3 ? 0.32 : 0.22, { att: 0.3, rel: 0.6, rev: 0.45, spread: 0.6 });
      if (L >= 1 && c.pos % 2 === 0) { // cello spiccato ostinato
        const v = [bassNote(c.chord, 43), bassNote(c.chord, 43) + 7, bassNote(c.chord, 43) + 12];
        e.note(c.L, 'cello', v[ost[(c.pos / 2) % 4]], c.t, c.dur * 0.9, hv(c, 0.5), { rel: 0.08, rev: 0.25, pan: -0.25 });
      }
      if (L === 3 && c.pos % 1 === 0) {
        const v = voice(c.chord, 'triad', 79, c.key);
        e.note(c.L, 'violin', v[c.ps % v.length], c.t, c.dur * 0.9, hv(c, 0.32), { rel: 0.06, rev: 0.3, pan: 0.3 });
      }
      if (L === 3 && halfStep(c)) {
        e.chord(c.L, 'brass', voice(c.chord, 'triad', 62, c.key), c.t, slotDur(c) * 0.9, 0.3, { att: 0.12, rev: 0.4 });
        e.note(c.L, 'french_horn', bassNote(c.chord, 50) + 7, c.t, slotDur(c), 0.3, { att: 0.15, rev: 0.4, pan: -0.3 });
      }
      if (downbeat(c) && L >= 2) e.note(c.L, 'bells', near(c.chord.root, 60), c.t, 3, 0.3, { rev: 0.6 });
    };
  } },
  harpArp: { role: 'harm', insts: ['harp'], make(seed) {
    const up = rng(seed)() < 0.5;
    return (e, c) => {
      if (c.pos % (lvl(c) === 3 ? 1 : 2)) return;
      const v = [...voice(c.chord, 'add9', 62, c.key), ...voice(c.chord, 'triad', 76, c.key)];
      const i = c.pos % v.length;
      e.note(c.L, 'harp', v[up ? i : v.length - 1 - i], c.t, c.dur * 6, hv(c, 0.3), { rev: 0.5, pan: (i / v.length - 0.5) });
    };
  } },
  sparkle: { role: 'lead', insts: ['glock', 'vibes'], make(seed) {
    const inst = rng(seed)() < 0.5 ? 'glock' : 'vibes';
    return (e, c) => {
      const gap = vocalAt(e, c) < 0.35;
      if (!(gap || lvl(c) === 3) || c.r() > (gap ? 0.32 : 0.14) || c.pos % 2) return;
      const sc = scaleNotes(c.key.root_pc, c.key.mode === 'minor' ? SCALES.pentaMin : SCALES.pentaMaj, inst === 'glock' ? 76 : 64, inst === 'glock' ? 93 : 84);
      e.note(c.L, inst, sc[Math.floor(c.r() * sc.length)], c.t, 2, 0.26, { rev: 0.55, dly: 0.3, pan: c.r() - 0.5 });
    };
  } },
  pianoBroken: { role: 'harm', insts: ['piano'], make(seed) {
    const pat = pick(rng(seed), [[0, 1, 2, 1, 3, 1, 2, 1], [0, 2, 3, 2, 1, 2, 3, 2], [0, 1, 2, 3, 2, 3, 1, 2]]);
    return (e, c) => {
      if (c.pos % 2) return;
      const v = [bassNote(c.chord, 45), ...voice(c.chord, 'add9', 64, c.key)];
      e.note(c.L, 'piano', v[pat[(c.pos / 2) % 8] % v.length], c.t, c.dur * 5, hv(c, c.pos % 8 === 0 ? 0.45 : 0.32), { rev: 0.3, pan: 0.05 });
    };
  } },
  violinLine: { role: 'lead', insts: ['violin'], make() {
    return (e, c) => {
      if (lvl(c) < 3 || !halfStep(c)) return;
      const v = voice(c.chord, 'triad', 76, c.key);
      e.note(c.L, 'violin', v[(c.pbar + c.pos / 8) % v.length], c.t, slotDur(c) * 0.95, 0.3, { att: 0.15, rel: 0.4, rev: 0.45, pan: 0.25 });
    };
  } },
  saxFills: { role: 'lead', insts: ['sax'], make(seed) {
    const r0 = rng(seed);
    return (e, c) => {
      if (lvl(c) < 1 || vocalAt(e, c) > 0.3 || c.pos % 2 || c.r() > 0.6) return;
      const sc = scaleNotes(c.key.root_pc, SCALES.blues, 58, 76);
      const i = Math.floor((Math.sin(c.ps * 0.7 + r0() * 6) * 0.5 + 0.5) * (sc.length - 1));
      e.note(c.L, 'sax', sc[i], c.t, c.dur * 2, hv(c, 0.38), { rev: 0.3, pan: 0.2, rel: 0.1 });
    };
  } },
  vibesComp: { role: 'lead', insts: ['vibes'], make() {
    return (e, c) => { if (lvl(c) === 3 && (c.pos === 6 || c.pos === 14)) e.chord(c.L, 'vibes', voice(c.chord, 'shell9', 72, c.key), c.t, c.dur * 4, 0.28, { rev: 0.3, pan: 0.3 }); };
  } },
  fxSweeps: { role: 'fx', insts: ['swell'], make() {
    return (e, c) => {
      if (c.lastBar && c.pos === 0 && (c.mult <= 1 || c.pbar % c.mult === 0) && c.r() < 0.7)
        e.hit(c.L, 'swell', Math.floor(c.r() * 20), c.t + Math.max(0, c.barDur - 3), 0.35, { rev: 0.4 });
    };
  } },
};

// ---------------- styles ----------------
export const STYLES = [
  { id: 'original', name: 'Original', ar: 'الأصل', parts: [], mix: { inst: 1 }, color: ['#e9e4da', '#8aa1b3'] },
  { id: 'salsa', db: -0.2, name: 'Salsa', ar: 'سالسا', range: [82, 112], parts: ['salsaClave', 'salsaCongas', 'salsaBongo', 'salsaGuiro', 'salsaMontuno', 'salsaBass', 'salsaBrass'], color: ['#ff7a45', '#ffd166'] },
  { id: 'latin', db: 0, name: 'Latin', ar: 'لاتيني', range: [86, 104], parts: ['dembow', 'sub808', 'nylonArp', 'salsaGuiro', 'fxSweeps'], color: ['#f25f5c', '#ffe066'] },
  { id: 'afrohouse', db: 0.1, name: 'Afro House', ar: 'أفرو هاوس', range: [116, 126], parts: ['afroHouseDrums', 'afroCongas', 'offbeatSub', 'warmPad', 'afroRiff'], color: ['#2ec4b6', '#cbf3f0'] },
  { id: 'house', db: 0.1, name: 'House', ar: 'هاوس', range: [118, 126], parts: ['house4', 'houseBass', 'housePiano', 'stringPad'], color: ['#7b61ff', '#c5b8ff'] },
  { id: 'edm', db: 1.5, name: 'EDM', ar: 'إي دي إم', range: [122, 130], parts: ['edmDrums', 'offbeatSub', 'supersaw', 'pluckArp'], color: ['#00d1ff', '#a0f0ff'] },
  { id: 'afrobeats', db: 1.7, name: 'Afrobeats', ar: 'أفروبيتس', range: [96, 112], swing: 0.56, parts: ['afrobeatsDrums', 'afroCongas', 'logDrum', 'highlifeGuitar', 'rhodesPad'], color: ['#ffb703', '#fb8500'] },
  { id: 'trap', db: 0, name: 'Dark Trap', ar: 'تراب داكن', range: [65, 100], parts: ['trapDrums', 'sub808', 'darkChoir', 'trapBells'], color: ['#6c757d', '#e63946'] },
  { id: 'jazz', db: 1.8, name: 'Jazz', ar: 'جاز', range: [70, 180], swing: 0.64, parts: ['jazzDrums', 'walking', 'rhodesComp', 'saxFills', 'vibesComp'], color: ['#e9c46a', '#264653'] },
  { id: 'soul', db: 2.8, name: 'Soul R&B', ar: 'سول', range: [64, 100], swing: 0.56, parts: ['boomBap', 'electricBass', 'rhodesPad', 'stringPad'], color: ['#d4a373', '#faedcd'] },
  { id: 'blues', db: 2.1, name: 'Blues', ar: 'بلوز', range: [70, 140], swing: 0.66, parts: ['shuffleDrums', 'boogieBass', 'bluesGuitar', 'saxFills'], color: ['#4361ee', '#4cc9f0'] },
  { id: 'techno', db: 1.5, name: 'Techno', ar: 'تكنو', range: [124, 134], parts: ['technoDrums', 'rumble', 'acidLine', 'darkStab'], color: ['#adb5bd', '#f72585'] },
  { id: 'gospel', db: 1.7, name: 'Gospel Choir', ar: 'كورال', range: [60, 130], swing: 0.58, parts: ['gospelDrums', 'electricBass', 'gospelOrgan', 'gospelPiano', 'choirPad'], color: ['#fff3b0', '#e09f3e'] },
  { id: 'symphonic', db: 2, name: 'Symphonic', ar: 'سيمفوني', range: [60, 160], parts: ['epicPerc', 'orchestra', 'choirPad'], color: ['#caf0f8', '#90e0ef'] },
  { id: 'angelic', db: 3.7, name: 'Angelic', ar: 'ملائكي', range: [50, 170], parts: ['softPerc', 'oohsPad', 'harpArp', 'sparkle'], color: ['#ffffff', '#bde0fe'] },
  { id: 'unplugged', db: 3.3, name: 'Piano & Strings', ar: 'بيانو وكمان', range: [50, 170], parts: ['cajon', 'cello', 'pianoBroken', 'violinLine'], color: ['#f1faee', '#a8dadc'] },
];

// Add-on layers that can sit on top of any style
export const ADDONS = [
  { id: 'congas', name: 'Congas', ar: 'كونغا', part: 'afroCongas' },
  { id: 'clave', name: 'Clave', ar: 'كلافي', part: 'salsaClave' },
  { id: 'shaker', name: 'Shaker', ar: 'شيكر', part: '_shaker' },
  { id: 'strings', name: 'Strings', ar: 'وتريات', part: 'stringPad' },
  { id: 'choir', name: 'Choir', ar: 'كورال', part: 'choirPad' },
  { id: 'brass', name: 'Brass', ar: 'نحاس', part: 'salsaBrass' },
  { id: 'piano', name: 'Piano', ar: 'بيانو', part: 'housePiano' },
  { id: 'guitar', name: 'Guitar', ar: 'جيتار', part: 'nylonArp' },
  { id: '808', name: '808', ar: '808', part: 'sub808' },
  { id: 'kalimba', name: 'Kalimba', ar: 'كاليمبا', part: 'afroRiff' },
  { id: 'harp', name: 'Harp', ar: 'هارب', part: 'harpArp' },
  { id: 'bells', name: 'Bells', ar: 'أجراس', part: 'sparkle' },
];
PARTS._shaker = { role: 'perc', insts: ['shaker'], make() { return (e, c) => { if (lvl(c) >= 1) e.hit(c.L, 'shaker', c.pos % 2 ? 2 : 0, c.t, hv(c, c.pos % 4 === 0 ? 0.3 : 0.18), { pan: 0.4 }); }; } };

// tempo plan: pattern multiplier and vocal stretch so the groove sits in the style's home range
export function tempoPlan(range, bpm, ratios, lock) {
  if (!range) return { mult: 1, r: 1 };
  let best = null;
  for (const r of lock ? [1] : [1, ...ratios]) for (const m of [0.5, 1, 2]) {
    const T = bpm * r * m;
    const out = T < range[0] ? range[0] / T - 1 : T > range[1] ? T / range[1] - 1 : 0;
    const cost = out * 4 + Math.abs(Math.log(r)) * 1.2 + (m === 1 ? 0 : 0.02);
    if (!best || cost < best.cost) best = { mult: m, r, cost };
  }
  return best;
}

// build a band (one layer per part so each can be balanced) for a style or a random mix
export function buildStyle(style, seed, song, opts = {}) {
  const ratios = (song.variants || []).map(v => v.r);
  const plan = tempoPlan(style.range, song.bpm, ratios, opts.lockTempo);
  const partIds = style.parts.filter(p => !(opts.keepBeat && PARTS[p].role === 'drums'));
  const layers = partIds.map((pid, i) => mkLayer(pid, hash(seed, i + 1), plan.mult, style.swing, style.db));
  return { layers, plan, insts: layers.flatMap(l => l.insts) };
}
export function mkLayer(pid, seed, mult = 1, swing = 0, db = 0) {
  const P = PARTS[pid];
  return { id: pid, seed, mult, swing: swing || 0, step: P.make(seed), insts: P.insts, pump: !!P.pump, role: P.role, gain: Math.pow(10, (db || 0) / 20) };
}

export function randomMix(seed, song, opts = {}) {
  const r = rng(seed);
  const styles = STYLES.filter(s => s.id !== 'original');
  const byRole = role => styles.flatMap(s => s.parts.filter(p => PARTS[p].role === role).map(p => ({ p, s })));
  const drums = pick(r, byRole('drums'));
  const bass = pick(r, byRole('bass'));
  const harm = pick(r, byRole('harm'));
  const extra = pick(r, [...byRole('pad'), ...byRole('lead'), ...byRole('perc')]);
  const chosen = [drums, bass, harm, extra];
  if (r() < 0.5) chosen.push(pick(r, byRole('perc')));
  const uniq = [...new Map(chosen.map(x => [x.p, x])).values()];
  const ratios = (song.variants || []).map(v => v.r);
  const plan = tempoPlan(drums.s.range, song.bpm, ratios, opts.lockTempo);
  const layers = uniq.filter(x => !(opts.keepBeat && PARTS[x.p].role === 'drums')).map((x, i) => mkLayer(x.p, hash(seed, i + 7), plan.mult, drums.s.swing, (x.s.db || 0) - 1.5));
  const names = [...new Set(uniq.map(x => x.s.name))];
  return { layers, plan, insts: layers.flatMap(l => l.insts), name: names.join(' × '), ar: [...new Set(uniq.map(x => x.s.ar))].join(' × '), color: [drums.s.color[0], harm.s.color[1]] };
}
