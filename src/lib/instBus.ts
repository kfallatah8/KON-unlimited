// Tiny registry shared by the page and the lazily loaded instrument renderer.
// A slot is any element the brass instrument may be drawn into, with the pose it should take there.
// The page registers slots at once; the renderer (a separate chunk, loaded after first paint) picks
// them up whenever it arrives. Kept tiny so it can live in the main bundle.

export type PoseId = 'armillary' | 'result' | 'journey' | 'lens' | 'sealed' | 'lenses' | 'steps' | 'rise' | 'balance' | 'close'

export interface InstSlot {
  el: HTMLElement
  pose: PoseId
  /** Where the instrument sits in the slot: centre x, y in -1..1 of the slot (x right, y up), and
   *  its diameter as a share of the slot's shorter side. Read on every frame (cheap). */
  frame?: () => [number, number, number]
  /** Hero: the pointer may tilt it. */
  interactive?: boolean
}

const slots = new Set<InstSlot>()
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

export const inst = {
  /** Journey chapter: which stage the visitor picked (the stone moves to that ring). */
  focus: 2,
  setFocus(k: number) {
    inst.focus = k
    emit()
  },
}

export function addSlot(s: InstSlot): () => void {
  slots.add(s)
  emit()
  return () => {
    slots.delete(s)
    emit()
  }
}

export const listSlots = () => [...slots]

export function onInst(f: () => void): () => void {
  subs.add(f)
  return () => subs.delete(f)
}
