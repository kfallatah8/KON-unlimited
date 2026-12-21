// Tiny shared state between the gem slots in the page (React) and the WebGL renderer
// (src/components/Diamond.ts, loaded after first paint). No browser access at import time,
// so the hero can still be rendered to static HTML at build time.

export type GemMode = 'interactive' | 'full'

export interface GemSlot {
  el: HTMLElement
  mode: GemMode
}

type Fn = () => void

const slots = new Set<GemSlot>()
const slotFns = new Set<Fn>()
const revealFns = new Set<(done: boolean) => void>()

export const gem = {
  /** 0 = coal, 1 = diamond. Only ever grows in a visit. */
  reveal: 0,
  revealed: false,
  /** Pointer/finger movement the visitor gave the stone, in px. */
  nudge: 0,
  how: '' as '' | 'pointer' | 'touch' | 'scroll' | 'auto' | 'finale',
  /** Journey home: when set, the page decides how far the stone has turned (0..1), not the hand or a timer. */
  drive: null as null | (() => number),
}

export function addSlot(s: GemSlot) {
  slots.add(s)
  slotFns.forEach((f) => f())
  return () => {
    slots.delete(s)
    slotFns.forEach((f) => f())
  }
}

export const listSlots = () => [...slots]

export function onSlots(f: Fn) {
  slotFns.add(f)
  return () => { slotFns.delete(f) }
}

export function setRevealed() {
  if (gem.revealed) return
  gem.revealed = true
  revealFns.forEach((f) => f(true))
}

export function onRevealed(f: (done: boolean) => void) {
  revealFns.add(f)
  return () => { revealFns.delete(f) }
}
