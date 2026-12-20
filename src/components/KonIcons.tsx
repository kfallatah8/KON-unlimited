// Round 29 (khalid: "innovative customized icons for the KON website"): one icon family drawn for KON.
// Grammar: a 24-unit grid, one hairline, round ends, open forms that breathe. Every icon carries
// the same signature, a small cut facet (the diamond hiding in plain sight, «مو كل قيمة تبان من أول
// نظرة»), drawn in brass. Lines draw themselves in once when the icon comes into view; the facet
// arrives last, like the light catching it. On hover the facet turns a quarter and glints.
import { useEffect, useRef } from 'react'

type Glyph = { d: string; f: [number, number, number?] }   // d: line drawing, f: facet centre x, y, size

export const KON_ICONS = {
  // sectors (the 15 doors)
  realestate: { d: 'M3 21h18M5.5 21V10.5L12 5l6.5 5.5V21M10 21v-4.5h4V21', f: [12, 10.4] },
  investors: { d: 'M3.5 20.5h17M4.5 16.5l4.8-4.3 3.7 2.2 4.4-5.1M4.5 20.5v-1.5M9.3 20.5v-4M13 20.5v-2.6', f: [18.6, 7.4, 1.7] },
  companies: { d: 'M3 21h18M5 21V8.5h8V21M13 12h6v9M7.6 12h2.8M7.6 15.4h2.8M7.6 18.6h2.8M15.4 15.4h1.8M15.4 18.6h1.8', f: [9, 4.6] },
  people: { d: 'M8.6 11a3 3 0 100-6 3 3 0 000 6zM3.5 20c0-3.1 2.3-5.4 5.1-5.4s5.1 2.3 5.1 5.4M15.8 11.2a2.4 2.4 0 100-4.8M16.8 14.8c2.1.4 3.7 2.3 3.7 5', f: [17.6, 3.2, 1.25] },
  founders: { d: 'M12 21v-8.2M7.5 21h9M12 12.8c0-3.4-2.4-5.8-5.8-5.8 0 3.4 2.4 5.8 5.8 5.8zM12 10.8c0-2.9 2.1-5.1 5.3-5.1 0 2.9-2.1 5.1-5.3 5.1z', f: [12, 3.3, 1.3] },
  restaurants: { d: 'M3 17.5h18M5 17.5a7 7 0 0114 0M12 10.5V9M6.5 20.5h11', f: [12, 5.6, 1.4] },
  clinics: { d: 'M12 3.8a8.2 8.2 0 110 16.4 8.2 8.2 0 010-16.4zM12 8.6v6.8M8.6 12h6.8', f: [17.8, 6.2, 1.35] },
  salons: { d: 'M12 3.2c-2.9 0-5 2.6-5 5.9S9.1 15 12 15s5-2.6 5-5.9-2.1-5.9-5-5.9zM12 15v5.8M9.3 20.8h5.4', f: [13.8, 7.2, 1.25] },
  nurseries: { d: 'M12 9.4a2.6 2.6 0 100-5.2 2.6 2.6 0 000 5.2zM7 20.5v-2.8a5 5 0 0110 0v2.8M4 20.5h16', f: [18.2, 6.4, 1.3] },
  factories: { d: 'M3 21h18M4 21v-9l4.6 3v-3l4.6 3v-3l4.4 3V6.5h2.4V21M8 18h.8M12.2 18h.8M16.4 18h.8', f: [18.4, 3, 1.25] },
  retail: { d: 'M5.2 8.5h13.6l-1 12.5H6.2zM9 8.5V7a3 3 0 016 0v1.5', f: [12, 14.6, 1.7] },
  perfume: { d: 'M7 11a2.5 2.5 0 012.5-2.5h5A2.5 2.5 0 0117 11v8a2 2 0 01-2 2H9a2 2 0 01-2-2zM10 8.5V6h4v2.5M9.2 3.4h5.6V6H9.2zM7 15.3h10', f: [19.6, 4.2, 1.2] },
  jewellery: { d: 'M12 21.2a6 6 0 100-12 6 6 0 000 12zM9.4 6.3h5.2', f: [12, 5.6, 2.2] },
  agencies: { d: 'M4 10v4h3l6 4V6l-6 4zM16.4 9.2a3.8 3.8 0 010 5.6M18.8 6.8a7.2 7.2 0 010 10.4', f: [18.8, 6.8, 1.25] },
  auctions: { d: 'M13.6 3.8l6.6 6.6M11.2 6.2l6.6 6.6M12.4 5l-5 5M18.9 11.6l-5 5M7.4 10l6.6 6.6M10.7 13.3L4 20M12.5 20.5h8', f: [20.2, 17.2, 1.25] },
  events: { d: 'M12 15a3 3 0 100-6 3 3 0 000 6zM3 12c0-2.5 4-4.6 9-4.6s9 2.1 9 4.6-4 4.6-9 4.6-9-2.1-9-4.6z', f: [20.6, 9.2, 1.3] },
  charities: { d: 'M12 19.6c-2.6-1.8-6-4.1-6-7.2 0-3 3.6-4 6-1.6 2.4-2.4 6-1.4 6 1.6 0 3.1-3.4 5.4-6 7.2zM4 21.5h16', f: [12, 5.2, 1.3] },
  law: { d: 'M12 5.3v15M7 20.3h10M4.6 8h14.8M4.6 8L2.3 13.6h4.6zM19.4 8l-2.3 5.6h4.6z', f: [12, 3.1, 1.25] },
  tools: { d: 'M6.5 3h11A1.5 1.5 0 0119 4.5v15a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 015 19.5v-15A1.5 1.5 0 016.5 3zM8.5 6.5h7v3h-7zM8.8 13.2h.4M11.8 13.2h.4M8.8 16.9h.4M11.8 16.9h.4', f: [15.3, 15, 1.5] },
  // what arrives every month
  decision: { d: 'M5 4.8h14a1 1 0 011 1v9.4a1 1 0 01-1 1h-7.6L7 19.8v-3.6H5a1 1 0 01-1-1V5.8a1 1 0 011-1z', f: [12, 10.5, 2.1] },
  plan: { d: 'M4.5 6h15v14.5h-15zM4.5 10.2h15M8.5 3.5v4.4M15.5 3.5v4.4M7.6 13.6h2.2M7.6 17h2.2', f: [15, 15.4, 1.7] },
  dashboard: { d: 'M4 16.8a8 8 0 0116 0M3 20h18M12 16.8l3.6-4.4M6.4 12.1l1 .6M12 8.8v1.1M17.6 12.1l-1 .6', f: [12, 16.8, 1.3] },
  team: { d: 'M6 18.6a2.1 2.1 0 100-4.2 2.1 2.1 0 000 4.2zM18 18.6a2.1 2.1 0 100-4.2 2.1 2.1 0 000 4.2zM12 7.6a2.1 2.1 0 100-4.2 2.1 2.1 0 000 4.2zM7.4 14.7l3.3-5.4M16.6 14.7l-3.3-5.4M8.3 16.5h7.4', f: [12, 12.8, 1.35] },
  content: { d: 'M3.5 6h17v12.5h-17zM10.4 9.6v5.3l4.2-2.65z', f: [19.6, 3.2, 1.25] },
  impact: { d: 'M6 3h8.6L19 7.4V21H6zM14.6 3v4.4H19M9.2 18v-2.6M12.2 18v-4.4', f: [15.4, 12.2, 1.5] },
} satisfies Record<string, Glyph>

export type KonIconId = keyof typeof KON_ICONS

const facet = (x: number, y: number, s = 1.5) => `M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z`

export function KonIcon({ id, className = '' }: { id: KonIconId; className?: string }) {
  const g: Glyph = KON_ICONS[id]
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('is-drawn'); return }
    el.classList.add('is-armed')
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('is-drawn'); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const [x, y, s] = g.f
  return (
    <svg ref={ref} className={`kon-ic ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path className="kon-ic-l" d={g.d} pathLength={1} />
      <g className="kon-ic-f" style={{ transformOrigin: `${x}px ${y}px` }}>
        <path d={facet(x, y, s)} />
        <path className="kon-ic-fx" d={`M${x - (s ?? 1.5)} ${y}H${x + (s ?? 1.5)}`} />
      </g>
    </svg>
  )
}
