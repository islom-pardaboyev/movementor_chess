import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Header } from '../../components/Header.tsx'
import { StateCard } from '../../components/StateCard.tsx'
import { ReviewSkeleton } from '../../components/ReviewSkeleton.tsx'
import { useSeo } from '../../features/seo/useSeo.ts'
import { useT } from '../../i18n/index.tsx'
import { loadComplete, loadGameById } from '../../lib/game.ts'
import { ReviewResult } from './ReviewResult.tsx'
import type { Load } from './types.ts'
import './review-board.css'
import './review-coach.css'
import './review-panels.css'
import './review-responsive.css'

export function Review() {
  const { id = '' } = useParams()
  const { t: T } = useT()
  const [load, setLoad] = useState<Load>({ s: 'loading' })
  const own = load.s === 'ok' && id !== 'sample'
  useSeo('review', {
    noindex: id !== 'sample',
    title: own ? `${load.game.white} – ${load.game.black}` : undefined,
  })

  useEffect(() => {
    let live = true
    setLoad({ s: 'loading' })
    void (async () => {
      const game = await loadGameById(id)
      const evals = game ? await loadComplete(game) : null
      if (!live) return
      setLoad(game ? { s: 'ok', id, game, evals } : { s: 'missing' })
    })()
    return () => {
      live = false
    }
  }, [id])

  if (load.s === 'missing') {
    return (
      <div className="page">
        <Header />
        <main className="state">
          <StateCard kind="lost" as="h1" title={T.ui.state.gameMissing} text={T.review.notFound} alert>
            <Link to="/games" className="ed-btn ed-btn--primary">
              {T.review.toGames}
            </Link>
          </StateCard>
        </main>
      </div>
    )
  }
  if (load.s !== 'ok' || load.id !== id) return <ReviewSkeleton label={T.games.loading} />
  if (!load.evals) return <Navigate to={`/review/${id}/setup`} replace />
  return <ReviewResult key={id} id={id} game={load.game} evals={load.evals} />
}
