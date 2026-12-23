import { useEffect, useState } from 'react'
import { imageUrl } from '../../../shared/news/rules.ts'
import type { NewsItem } from '../../../shared/news/types.ts'
import { useT } from '../../i18n/index.tsx'
import { NewsLink } from './NewsLink.tsx'
import './news.css'

interface Props {
  items: NewsItem[] | null
  failed: boolean
  seenAt: number
  onSeen: () => void
}

export function NewsList({ items, failed, ...rest }: Props) {
  const { t: T } = useT()
  if (items) return <Loaded items={items} {...rest} />
  return failed ? (
    <div className="news-empty">{T.messages.news.loadError}</div>
  ) : (
    <div className="skel news-skel" role="status" aria-busy="true" />
  )
}

function Loaded({ items, seenAt, onSeen }: { items: NewsItem[]; seenAt: number; onSeen: () => void }) {
  const { t: T, lang } = useT()
  const M = T.messages.news
  const [since] = useState(seenAt)
  useEffect(onSeen, [items, onSeen])

  if (!items.length) return <div className="news-empty">{M.empty}</div>
  const day = new Intl.DateTimeFormat(lang, { day: '2-digit', month: '2-digit', year: 'numeric' })
  return (
    <div className="news-list">
      {items.map((i) => (
        <article key={i.id} className="news-item">
          <div className="news-meta">
            <time dateTime={new Date(i.at).toISOString()}>{day.format(i.at)}</time>
            {i.at > since && <span className="news-new">{M.isNew}</span>}
          </div>
          <h2 className="h">{i.title[lang]}</h2>
          {i.image && <img className="news-img" src={imageUrl(i.image)} alt="" loading="lazy" />}
          <p>{i.text[lang]}</p>
          {i.link && <NewsLink to={i.link} label={M.open} />}
        </article>
      ))}
    </div>
  )
}
