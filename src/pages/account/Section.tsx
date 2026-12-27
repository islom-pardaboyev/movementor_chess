import type { ReactNode } from 'react'

interface Props {
  id: string
  title: string
  about: string
  cardId?: string
  children: ReactNode
}

export function Section({ id, title, about, cardId, children }: Props) {
  return (
    <section className="ac-sect" aria-labelledby={id}>
      <div className="ac-side">
        <h2 id={id}>{title}</h2>
        <p>{about}</p>
      </div>
      <div id={cardId} tabIndex={cardId ? -1 : undefined} className="card ac-card">
        {children}
      </div>
    </section>
  )
}
