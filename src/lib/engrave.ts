// The hidden engraving behind the «هدوء» hero: a guilloché rosette, the fine-line pattern on old
// banknotes and share certificates, with the English slogan set as microprint around it.
// Drawn once into a canvas (no per-frame work); the page shows it faintly everywhere and clearly
// only under the visitor's "lamp" (see QuietHero).

const TAU = Math.PI * 2

interface Band { r: number; amp: number; lobes: number; lines: number; turn?: number }

function wavyRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, b: Band, phase: number, steps: number) {
  ctx.beginPath()
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * TAU
    const r = b.r + b.amp * Math.sin(b.lobes * t + phase) + b.amp * 0.32 * Math.sin((b.lobes * 2 + 1) * t - phase * 1.5)
    const x = cx + Math.cos(t + (b.turn ?? 0)) * r
    const y = cy + Math.sin(t + (b.turn ?? 0)) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
}

function rosette(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, lines: number, steps: number) {
  // epitrochoid petals, rotated copies
  for (let j = 0; j < lines; j++) {
    const rot = (j / lines) * (TAU / 12)
    ctx.beginPath()
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * TAU
      const r = R * (0.62 + 0.38 * Math.cos(12 * t)) * (0.94 + 0.06 * Math.cos(36 * t))
      const x = cx + Math.cos(t + rot) * r
      const y = cy + Math.sin(t + rot) * r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

function ringText(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, text: string, size: number) {
  ctx.save()
  ctx.font = `italic 300 ${size}px 'Cormorant Garamond', Georgia, serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // repeat the phrase until it closes the circle
  const one = text
  const w = ctx.measureText(one).width + size * 0.4 * one.length * 0.15
  const reps = Math.max(1, Math.floor((TAU * r) / w))
  const line = one.repeat(reps)
  const total = line.length
  for (let i = 0; i < total; i++) {
    const a = (i / total) * TAU - Math.PI / 2
    ctx.save()
    ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    ctx.rotate(a + Math.PI / 2)
    ctx.fillText(line[i], 0, 0)
    ctx.restore()
  }
  ctx.restore()
}

export interface EngraveOpts {
  width: number
  height: number
  dpr: number
  color: string
  inscription: string
  /** centre of the ornament, as a share of the canvas */
  at?: [number, number]
}

/** Draws the engraving into `canvas` (CSS size width×height). Safe to call again on resize. */
export function drawEngraving(canvas: HTMLCanvasElement, o: EngraveOpts) {
  const { width: w, height: h, dpr } = o
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  const [ax, ay] = o.at ?? [0.5, 0.5]
  const cx = w * ax, cy = h * ay
  const R = Math.min(Math.max(w, h) * 0.5, Math.min(w, h) * 0.66 + Math.max(w, h) * 0.08)
  const steps = 1100
  ctx.strokeStyle = o.color
  ctx.fillStyle = o.color
  ctx.lineWidth = 0.55
  ctx.globalAlpha = 0.9

  // three guilloché bands, finest outside
  const bands: Band[] = [
    { r: R * 0.36, amp: R * 0.035, lobes: 18, lines: 14 },
    { r: R * 0.56, amp: R * 0.03, lobes: 30, lines: 16, turn: 0.04 },
    { r: R * 0.82, amp: R * 0.022, lobes: 54, lines: 12, turn: 0.02 },
  ]
  for (const b of bands) for (let j = 0; j < b.lines; j++) wavyRing(ctx, cx, cy, b, (j / b.lines) * TAU, steps)

  ctx.globalAlpha = 0.75
  rosette(ctx, cx, cy, R * 0.2, 10, 900)

  // hairline frame rings
  ctx.globalAlpha = 0.6
  ctx.lineWidth = 0.5
  for (const k of [0.27, 0.285, 0.665, 0.68, 0.95]) {
    ctx.beginPath()
    ctx.arc(cx, cy, R * k, 0, TAU)
    ctx.stroke()
  }
  // microprint: legible only under the lamp
  ctx.globalAlpha = 1
  ringText(ctx, cx, cy, R * 0.6725, o.inscription, Math.max(7.5, R * 0.0105))
}
