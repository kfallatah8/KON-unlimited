// Elite dark glass: the light on a pane follows the pointer (one listener, one write per frame,
// mouse and pen only; phones keep the still top-left light).
const SEL = '.lx-door-grid > li, .rv-case, .lx-member, .of-tier, .of-g, .rv-promise, .start-card, .rv-panel'
export function startGlassLight() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
  let el: HTMLElement | null = null, x = 0, y = 0, raf = 0
  const paint = () => {
    raf = 0
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--gx-x', ((x - r.left) / r.width * 100).toFixed(1) + '%')
    el.style.setProperty('--gx-y', ((y - r.top) / r.height * 100).toFixed(1) + '%')
  }
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    const t = (e.target as Element | null)?.closest?.(SEL) as HTMLElement | null
    if (el && el !== t) { el.style.removeProperty('--gx-x'); el.style.removeProperty('--gx-y') }
    el = t; x = e.clientX; y = e.clientY
    if (el && !raf) raf = requestAnimationFrame(paint)
  }, { passive: true })
}
