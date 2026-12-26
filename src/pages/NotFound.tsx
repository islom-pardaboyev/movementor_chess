import { Link } from 'react-router'
import { BrandMark, BrandName } from '../components/BrandMark.tsx'
import { useSeo } from '../features/seo/useSeo.ts'
import { SHORTEST } from '../features/site/knight.ts'
import { KnightBoard } from '../features/site/KnightBoard.tsx'
import { useKnightHome } from '../features/site/useKnightHome.ts'
import { SystemPage } from '../features/site/SystemPage.tsx'
import { useT } from '../i18n/index.tsx'

export function NotFound() {
  const { t: T } = useT()
  useSeo('notFound', { noindex: true })
  const t = T.notFound
  const walk = useKnightHome()
  return (
    <SystemPage
      brand={
        <Link className="sys-brand" to="/">
          <BrandMark className="brand-mark" />
          <BrandName className="brand-name" />
        </Link>
      }
      art={<KnightBoard walk={walk} label={t.board} />}
      title={t.title}
      text={t.text}
    >
      <p className="sys-walk" role="status">
        <span className="num">{t.hops(walk.hops)}</span>
        <span>{walk.home ? (walk.hops === SHORTEST ? t.best : t.done) : walk.hops ? t.good : t.how}</span>
      </p>
      <div className="sys-actions">
        <Link className="ed-btn ed-btn--primary" to="/">
          {t.home}
        </Link>
        <Link className="ed-btn ed-btn--secondary" to="/games">
          {t.games}
        </Link>
      </div>
    </SystemPage>
  )
}
