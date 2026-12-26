import { useEffect, useState } from 'react'
import { imageUrl } from '../../../shared/news/rules.ts'
import type { NewsItem } from '../../../shared/news/types.ts'
import { useT } from '../../i18n/index.tsx'
import { NewsArticle } from './NewsArticle.tsx'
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
  return (
    <div className="news-list">
      {items.map((i) => (
        <NewsArticle
          key={i.id}
          at={i.at}
          lang={lang}
          title={i.title[lang]}
          text={i.text[lang]}
          image={i.image ? imageUrl(i.image) : null}
          link={i.link}
          important={i.important}
          fresh={i.at > since}
          labels={M}
        />
      ))}
    </div>
  )
}
