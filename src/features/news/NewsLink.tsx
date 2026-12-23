import { Link } from 'react-router'

export function NewsLink({ to, label, onClick }: { to: string; label: string; onClick?: () => void }) {
  const cls = 'ed-btn ed-btn--primary ed-btn--sm news-link'
  return to.startsWith('/') ? (
    <Link to={to} className={cls} onClick={onClick}>
      {label}
    </Link>
  ) : (
    <a href={to} className={cls} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      {label}
    </a>
  )
}
