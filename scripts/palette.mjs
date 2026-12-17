// «هدوء / Quiet» palette: the site was drawn in one teal world, with ~400 colour literals spread
// across a dozen stylesheets. Instead of hand-editing every one, this build step moves each teal
// colour to its old-money counterpart, keeping its lightness and alpha:
//   teal-black backgrounds  → deep hunter-green ink
//   teal / aqua accents     → aged brass and champagne
//   teal-white text         → warm ivory
// Gold, reds, pure black and white are left alone. To go back to teal, set QUIET = false.
export const QUIET = true

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [h * 60, s, l]
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360
  if (s === 0) return [l, l, l].map((v) => Math.round(v * 255))
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const t = (x) => {
    if (x < 0) x += 1
    if (x > 1) x -= 1
    if (x < 1 / 6) return p + (q - p) * 6 * x
    if (x < 1 / 2) return q
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
    return p
  }
  return [t(h + 1 / 3), t(h), t(h - 1 / 3)].map((v) => Math.round(v * 255))
}

/** Maps one colour. Returns null when the colour is not part of the teal family. */
export function quietColor(r, g, b) {
  const [h, s, l] = rgbToHsl(r, g, b)
  if (h < 157 || h > 200 || s < 0.06) return null // below 157°: the emerald and hunter greens stay as written
  let H, S, L
  if (l < 0.17) {
    // backgrounds: near-black ink with a whisper of olive
    H = 148; S = clamp(s * 0.4, 0.12, 0.3); L = l * 1.12
  } else if (l > 0.84) {
    // reading text: warm ivory
    H = 42; S = clamp(s * 0.6, 0.26, 0.38); L = l
  } else if (l < 0.3) {
    // deep teal panels and hairlines: dark olive bronze
    H = 140; S = clamp(s * 0.35, 0.12, 0.28); L = l * 0.9
  } else {
    // accents: aged brass (bright accents lean champagne)
    H = 40; S = clamp(s * 0.5, 0.18, 0.42); L = l + (0.6 - l) * 0.25
  }
  return hslToRgb(H, S, L)
}

const hex2 = (n) => n.toString(16).padStart(2, '0')

export function quietText(src) {
  if (!QUIET) return src
  return src
    .replace(/#([0-9a-fA-F]{6})\b/g, (m, x) => {
      const n = parseInt(x, 16)
      const out = quietColor((n >> 16) & 255, (n >> 8) & 255, n & 255)
      return out ? '#' + out.map(hex2).join('') : m
    })
    .replace(/#([0-9a-fA-F]{3})\b(?![0-9a-fA-F])/g, (m, x) => {
      const [r, g, b] = x.split('').map((c) => parseInt(c + c, 16))
      const out = quietColor(r, g, b)
      return out ? '#' + out.map(hex2).join('') : m
    })
    .replace(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/g, (m, r, g, b) => {
      const out = quietColor(+r, +g, +b)
      return out ? m.replace(/\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}/, `(${out.join(', ')}`) : m
    })
    // URL-encoded hex inside inline SVG data URIs (%23rrggbb)
    .replace(/%23([0-9a-fA-F]{6})\b/g, (m, x) => {
      const n = parseInt(x, 16)
      const out = quietColor((n >> 16) & 255, (n >> 8) & 255, n & 255)
      return out ? '%23' + out.map(hex2).join('') : m
    })
}

/** Vite plugin: applies the palette to our own stylesheets, components and index.html. */
export function quietPalette() {
  return {
    name: 'kon-quiet-palette',
    enforce: 'pre',
    transform(code, id) {
      if (!QUIET || id.includes('node_modules') || !/\/src\/.*\.(css|tsx?)(\?.*)?$/.test(id)) return null
      // shaders keep their own colour maths; only literal colours are touched
      const next = quietText(code)
      return next === code ? null : { code: next, map: null }
    },
    transformIndexHtml(html) {
      return quietText(html)
    },
  }
}
