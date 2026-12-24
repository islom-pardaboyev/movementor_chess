import './cards/cards.css'
import './wrapped.css'
import './player.css'
import './wide.css'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Header } from '../../components/Header.tsx'
import { useSeo } from '../../features/seo/useSeo.ts'
import { WRAPPED_YEAR } from '../../features/wrapped/config.ts'
import { primeMusic, stopMusic } from '../../features/wrapped/music.ts'
import type { WrappedData } from '../../features/wrapped/types.ts'
import { useBrilliant } from '../../features/wrapped/useBrilliant.ts'
import { useYear } from '../../features/wrapped/useYear.ts'
import { buildYear } from '../../features/wrapped/year.ts'
import { useT } from '../../i18n/index.tsx'
import { wrappedTexts } from '../../i18n/wrapped/index.ts'
import { useAuth } from '../../lib/auth-context.tsx'
import { toGameInfo } from '../../lib/chesscom.ts'
import { startReview } from '../../lib/start-review.ts'
import { SYNCED_EVENT } from '../../lib/sync.ts'
import { Entry } from './Entry.tsx'
import { Loading } from './Loading.tsx'
import { Player } from './Player.tsx'
import { Problem } from './Problem.tsx'

const linkedName = () => localStorage.getItem('etyud:chesscom-user')?.trim() || null

function useLinkedName() {
  const [name, setName] = useState(linkedName)
  useEffect(() => {
    const on = () => setName(linkedName())
    window.addEventListener(SYNCED_EVENT, on)
    return () => window.removeEventListener(SYNCED_EVENT, on)
  }, [])
  return name
}

export function Wrapped() {
  const { lang } = useT()
  const t = wrappedTexts[lang]
  const { user } = useAuth()
  const navigate = useNavigate()
  useSeo('wrapped', { noindex: true })
  const linked = useLinkedName()
  const [other, setOther] = useState(false)
  const year = useYear(WRAPPED_YEAR)
  const { games, status, reset, load } = year
  const brilliant = useBrilliant(games, year.user, WRAPPED_YEAR)
  const stats = useMemo(() => (games?.length ? buildYear(games, year.user, WRAPPED_YEAR) : null), [games, year.user])
  const data = useMemo<WrappedData | null>(() => stats && { ...stats, brilliant }, [stats, brilliant])
  const start = (name: string) => {
    primeMusic()
    void load(name)
  }
  const live = status === 'loading' || status === 'ready'
  useEffect(() => (live ? stopMusic : undefined), [live])
  const pickOther = useCallback(() => {
    setOther(true)
    reset()
  }, [reset])

  const reviewBest = () => {
    const raw = games?.find((g) => g.id === data?.bestWin?.id)?.raw
    const game = raw && toGameInfo(raw)
    if (game) void startReview(game, user, navigate, data!.user)
  }

  if (status === 'ready' && data) {
    return <Player d={data} t={t} lang={lang} onClose={reset} onReviewBest={reviewBest} />
  }

  return (
    <div className="page">
      <Header />
      <main className="wr wr-site">
        {status === 'idle' || status === 'ready' ? (
          <Entry
            key={String(other)}
            t={t}
            lang={lang}
            known={other ? null : linked}
            focus={other}
            onStart={start}
            onOther={pickOther}
          />
        ) : status === 'loading' ? (
          <Loading t={t} months={year.months} onCancel={reset} />
        ) : (
          <Problem
            kind={status}
            t={t}
            user={year.user}
            loaded={year.months.length}
            onStart={start}
            onOther={pickOther}
            onBack={reset}
          />
        )}
      </main>
    </div>
  )
}
