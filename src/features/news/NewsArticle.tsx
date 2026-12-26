import { shortDate } from '../../lib/dates.ts'
import { NewsLink } from './NewsLink.tsx'
import './news.css'

interface Props {
  at: number
  lang: string
  title: string
  text: string
  image: string | null
  link: string | null
  important: boolean
  fresh?: boolean
  labels: { important: string; isNew: string; open: string }
}

export function NewsArticle({ at, lang, title, text, image, link, important, fresh, labels }: Props) {
  return (
    <article className="news-item">
      {image && <img className="news-img" loading="lazy" decoding="async" src={image} alt="" />}
      <div className="news-meta">
        <time dateTime={new Date(at).toISOString()}>{shortDate(at, lang)}</time>
        {important && <span className="news-hot">{labels.important}</span>}
        {fresh && <span className="news-new">{labels.isNew}</span>}
      </div>
      <h2 className="h">{title}</h2>
      <p>{text}</p>
      {link && <NewsLink to={link} label={labels.open} />}
    </article>
  )
}
