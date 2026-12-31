import type React from 'react'

/** Lines of a string: "\n" in the copy is a deliberate break (the Arabic carries no commas). */
export function Lines({ t }: { t: string }) {
  return <>{t.split('\n').map((l, i) => <span className="l" key={i}>{l}</span>)}</>
}

/** A heading whose lines rise out of a mask, one after the other. */
export function Title({ lines, as: Tag = 'h2', id }: { lines: string[]; as?: 'h1' | 'h2'; id?: string }) {
  return (
    <Tag className="ttl" id={id} data-r>
      {lines.map((l, i) => (
        <span className="ln" key={i} style={{ ['--i' as string]: i }}><span>{l}</span></span>
      ))}
    </Tag>
  )
}

/** Every chapter opens with the question the reader is already asking. */
export function Chapter({ n, id, q, title, lede, ask, children, wide }: {
  n: string; id: string; q: string; title: string[]; lede?: string; ask?: string; children: React.ReactNode; wide?: boolean
}) {
  return (
    <section className={`ch${wide ? ' ch-wide' : ''}`} id={id} aria-labelledby={`${id}-t`}>
      <div className="wrap">
        <header className="ch-h">
          <p className="ch-q" data-r>
            <span className="ch-n">{n}</span>
            {ask && <span className="ch-ask">{ask}</span>}
            <span className="ch-qt">{q}</span>
          </p>
          <Title lines={title} id={`${id}-t`} as="h1" />
          {lede && <p className="lede" data-r><Lines t={lede} /></p>}
        </header>
        {children}
      </div>
    </section>
  )
}
