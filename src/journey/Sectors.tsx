import type { Door, Lang } from './content'

/**
 * The sectors as an index the eye can scan (round 4, 2026-12-30). The earlier version showed 18 dim
 * names in one paragraph and revealed each promise only when a moving light reached it; a visitor
 * had to wait or hover to learn what any door meant. Now every name carries its promise and opens
 * its own page.
 */
export function Sectors({ items, open, lang }: { items: Door[]; open: string; lang: Lang }) {
  return (
    <ul className="sx-index" data-r aria-label={lang === 'ar' ? 'القطاعات' : 'Sectors'}>
      {items.map((d) => (
        <li key={d.id}>
          <a href={`#/doors/${d.id}`} aria-label={`${d.n}: ${open}`}>
            <b>{d.n}</b>
            <span>{d.line}</span>
            <i aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  )
}
