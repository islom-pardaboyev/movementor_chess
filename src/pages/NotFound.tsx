import { Link } from 'react-router'
import { BrandMark, BrandName } from '../components/BrandMark.tsx'
import { useSeo } from '../features/seo/useSeo.ts'
import { SystemPage } from '../features/site/SystemPage.tsx'
import { useT } from '../i18n/index.tsx'

const SCENE = { fen: '8/8/8/8/8/8/8/8', marked: ['f4'], stray: 'n' } as const

export function NotFound() {
  const { t: T } = useT()
  useSeo('notFound', { noindex: true })
  return (
    <SystemPage
      brand={
        <Link className="sys-brand" to="/">
          <BrandMark className="brand-mark" />
          <BrandName className="brand-name" />
        </Link>
      }
      scene={{ ...SCENE, marked: [...SCENE.marked] }}
      title={T.notFound.title}
      text={T.notFound.text}
    >
      <div className="sys-actions">
        <Link className="ed-btn ed-btn--primary" to="/">
          {T.notFound.home}
        </Link>
        <Link className="ed-btn ed-btn--secondary" to="/games">
          {T.review.toGames}
        </Link>
      </div>
    </SystemPage>
  )
}
