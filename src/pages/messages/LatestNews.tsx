import { useEffect, useState } from 'react'
import { imageUrl } from '../../../shared/news/rules.ts'
import { useMessages } from '../../features/messages/context.ts'
import { NewsLink } from '../../features/news/NewsLink.tsx'
import { useT } from '../../i18n/index.tsx'
import { shortDate } from '../../lib/dates.ts'
import '../../features/news/news.css'

export function LatestNews({ onAll }: { onAll: () => void }) {
  const { t: T, lang } = useT()
  const M = T.messages.news
  const { news, newsFailed, newsUnread, newsSeenAt, markNewsSeen } = useMessages()
  const [since] = useState(newsSeenAt)
  const item = news?.[0]
  useEffect(() => {
    if (item && newsUnread === 1 && item.at > newsSeenAt) markNewsSeen()
  }, [item, newsUnread, newsSeenAt, markNewsSeen])

  if (!news) {
    return newsFailed ? (
      <div className="card ms-card muted">{M.loadError}</div>
    ) : (
      <div className="skel ms-news-skel" role="status" aria-busy="true" />
    )
  }
  if (!item) return <div className="card ms-card muted">{M.empty}</div>
  return (
    <article className="card ms-news">
      {item.image && <img src={imageUrl(item.image)} alt="" />}
      <div>
        <p className="ms-news-meta">
          <b>{M.whats}</b>
          <time className="muted" dateTime={new Date(item.at).toISOString()}>
            {shortDate(item.at, lang)}
          </time>
          {item.important && <span className="news-hot">{M.important}</span>}
          {item.at > since && <span className="news-new">{M.isNew}</span>}
        </p>
        <h2 className="h">{item.title[lang]}</h2>
        <p className="ms-news-text">{item.text[lang]}</p>
        <div className="ms-news-actions">
          {item.link && <NewsLink to={item.link} label={M.open} />}
          {news.length > 1 && (
            <button type="button" className="ed-btn ed-btn--secondary ms-all" onClick={onAll}>
              {M.all}
              {newsUnread > 0 && <span className="ms-tabcount">{newsUnread}</span>}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
