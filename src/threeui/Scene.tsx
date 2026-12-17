// Mounts a ThreeUI renderer only while its section is near the viewport, so the page
// never holds more than a few WebGL contexts at once (mobile browsers cap them).
// Reduced motion slows every scene to a near-still frame; devices without WebGL get
// the static gradient that sits behind every scene anyway.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Capabilities } from '../lib/capabilities'

interface Props {
  caps: Capabilities
  className?: string
  /** CSS fallback / underlay, visible while the renderer is unmounted or loading. */
  tone?: string
  children: (opts: { speed: number }) => ReactNode
}

export function Scene({ caps, className = '', tone, children }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || caps.tier === 'none') return
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '60% 0px 60% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [caps.tier])
  const speed = caps.reducedMotion ? 0.02 : caps.tier === 'low' ? 0.6 : 1
  return (
    <div ref={ref} className={`scene ${className}`} style={tone ? { background: tone } : undefined} aria-hidden="true">
      {near && children({ speed })}
    </div>
  )
}
