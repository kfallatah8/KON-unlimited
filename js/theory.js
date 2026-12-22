// Music theory helpers: chords, scales, voicings. Pitch classes 0..11, MIDI note numbers.
export const NOTE = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };

export function parseChord(label) {
  const m = /^([A-G](?:#|b)?)(m?)/.exec(label || 'C');
  return { root: PC[m[1]], minor: m[2] === 'm', label };
}

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  pentaMaj: [0, 2, 4, 7, 9],
  pentaMin: [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
  harmMinor: [0, 2, 3, 5, 7, 8, 11],
};

// nearest MIDI note with pitch class pc to a target note
export function near(pc, target) {
  let n = target - ((((target - pc) % 12) + 12) % 12);
  if (target - n > 6) n += 12;
  return n;
}

// chord tones as intervals from root, by colour
export function chordIntervals(ch, color = 'triad', key) {
  const m = ch.minor;
  switch (color) {
    case 'triad': return m ? [0, 3, 7] : [0, 4, 7];
    case 'seventh': {
      // dominant 7 on the V of the key, maj7 on other major chords, m7 on minor
      const isV = key && ((ch.root - key.root_pc + 12) % 12) === 7 && !m;
      return m ? [0, 3, 7, 10] : isV ? [0, 4, 7, 10] : [0, 4, 7, 11];
    }
    case 'ninth': return m ? [0, 3, 7, 10, 14] : [0, 4, 7, 11, 14];
    case 'sus': return [0, 5, 7, 10];
    case 'power': return [0, 7, 12];
    case 'shell': return m ? [3, 10] : [4, 11];
    case 'shell9': return m ? [3, 10, 14] : [4, 11, 14];
    case 'add9': return m ? [0, 3, 7, 14] : [0, 4, 7, 14];
    case 'open': return m ? [0, 7, 15, 19] : [0, 7, 16, 19];
    default: return m ? [0, 3, 7] : [0, 4, 7];
  }
}

// voice a chord close to a centre note, voice-leading friendly (each tone placed nearest centre)
export function voice(ch, color, centre = 60, key, spread = 0) {
  const iv = chordIntervals(ch, color, key);
  const notes = iv.map((i, k) => {
    const pc = (ch.root + i) % 12;
    const base = near(pc, centre + (spread ? (k - iv.length / 2) * spread : 0));
    return i >= 12 ? base : base;
  });
  return [...new Set(notes)].sort((a, b) => a - b);
}

export function bassNote(ch, centre = 40) { return near(ch.root, centre); }

// scale notes for key in a MIDI range
export function scaleNotes(keyPc, scale, lo, hi) {
  const out = [];
  for (let n = lo; n <= hi; n++) if (scale.includes(((n - keyPc) % 12 + 12) % 12)) out.push(n);
  return out;
}

export function keyScale(key, flavour) {
  if (flavour) return SCALES[flavour];
  return key.mode === 'minor' ? SCALES.minor : SCALES.major;
}

// seeded RNG
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(...xs) {
  let h = 2166136261;
  for (const x of xs) { h ^= (x * 2654435761) >>> 0; h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];
