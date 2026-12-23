import { Link } from 'react-router'
import { imageUrl } from '../../../shared/news/rules.ts'
import type { NewsItem } from '../../../shared/news/types.ts'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import { NewsLink } from './NewsLink.tsx'
import './news.css'

export function NewsCard({ item, onClose }: { item: NewsItem; onClose: () => void }) {
  const { t: T, lang } = useT()
  const M = T.messages.news
  return (
    <aside className="news-card" aria-label={M.tab}>
      <div className="news-card-head">
        <Link to="/messages?tab=news" onClick={onClose}>
          <b>{item.title[lang]}</b>
        </Link>
        <button type="button" className="news-card-close" aria-label={M.close} onClick={onClose}>
          <Icon name="close" size={16} />
        </button>
      </div>
      {item.image && <img className="news-card-img" src={imageUrl(item.image)} alt="" />}
      <p>{item.text[lang]}</p>
      <div className="news-card-actions">
        {item.link && <NewsLink to={item.link} label={M.open} onClick={onClose} />}
        <Link to="/messages?tab=news" onClick={onClose}>
          {M.more}
        </Link>
      </div>
    </aside>
  )
}
