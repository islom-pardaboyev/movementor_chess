import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Footer } from '../../components/Footer.tsx'
import { GameRow } from '../../components/GameRow.tsx'
import { Header } from '../../components/Header.tsx'
import { Icon } from '../../components/Icons.tsx'
import { PgnDialog } from '../../components/PgnDialog.tsx'
import { StateCard } from '../../components/StateCard.tsx'
import { ConnectCard } from '../../features/connect/ConnectCard.tsx'
import { Onboarding, TourTip } from '../../components/Onboarding.tsx'
import { accountPrefs } from '../../features/preferences/store.ts'
import { finishIntro, needsIntro } from '../../lib/intro.ts'
import { useSeo } from '../../features/seo/useSeo.ts'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { rerunReview, startReview } from '../../lib/start-review.ts'
import { AccountChip } from './AccountChip.tsx'
import { GamePanel, GameSheet } from './GamePanel.tsx'
import { useNarrow } from './useNarrow.ts'
import { GamesFilters } from './GamesFilters.tsx'
import { GamesSkeleton } from './GamesSkeleton.tsx'
import { GamesStatsSkeleton } from './GamesStatsSkeleton.tsx'
import { GamesStats } from './GamesStats.tsx'
import { groupByDay, isNotReviewed, opponentOf, outcomeOf } from './stats.ts'
import type { Filter, ResultFilter } from './types.ts'
import { useFavorites } from '../../features/favorites/useFavorites.ts'
import { useGamesList } from './useGamesList.ts'
import { useReflow } from './useReflow.ts'
import { useStatuses } from './useStatuses.ts'
import './Games.css'

const ROWS = 20

export function Games() {
  const { t: T } = useT()
  const t = T.games
  const nav = useNavigate()
  const { user } = useAuth()
  useSeo('games', { noindex: true })
  const [filter, setFilter] = useState<Filter>(() => accountPrefs().first)
  const [result, setResult] = useState<ResultFilter>('any')
  const [edit, setEdit] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [now] = useState(() => new Date())
  const [pgnOpen, setPgnOpen] = useState(false)
  const [limit, setLimit] = useState(ROWS)
  const [query, setQuery] = useState('')
  const resetLimit = useCallback(() => setLimit(ROWS), [])
  const { name, setName, me, status, games, more, updated, load, fetchMore } = useGamesList(resetLimit, true)
  const statuses = useStatuses(games, me)
  const location = useLocation()
  const replay = (location.state as { intro?: boolean } | null)?.intro === true
  const [intro, setIntro] = useState<'closed' | 'tour' | null>(null)
  const introOpen = intro === null && (replay || (!!user && needsIntro(user)))
  const endIntro = () => {
    finishIntro(user)
    setIntro('closed')
    if (replay) void nav('.', { replace: true, state: null })
  }
  const { favs, toggle: toggleFav, offline } = useFavorites(user)

  const narrow = useNarrow()
  const [selected, setSelected] = useState<string | null>(null)
  const [sheet, setSheet] = useState(false)

  async function loadMore() {
    setLimit((n) => n + ROWS)
    if (shown.length <= limit) await fetchMore()
  }

  const q = query.trim().toLowerCase()
  const shown = games.filter(
    (g) =>
      (filter === 'all' ||
        (filter === 'fav'
          ? favs.includes(g.id)
          : filter === 'todo'
            ? isNotReviewed(g, statuses)
            : g.timeClass === filter)) &&
      (result === 'any' || outcomeOf(g, me) === result) &&
      (!q || [opponentOf(g, me), g.opening].some((s) => s?.toLowerCase().includes(q))),
  )
  const listed = shown.slice(0, limit)
  const current =
    listed.find((g) => g.id === selected) ??
    (intro === 'tour' ? listed.find((g) => isNotReviewed(g, statuses)) : undefined) ??
    listed[0]
  const review = () => current && void startReview(current, user, nav, me)
  const rerun = () => current && void rerunReview(current, nav, me)
  const closeSheet = () => {
    setSheet(false)
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-game="${current?.id}"]`)?.focus())
  }
  const clearFilters = () => {
    setFilter('all')
    setResult('any')
    setQuery('')
    resetLimit()
  }
  const loading = status === 'loading'
  const skeleton = loading && games.length === 0
  const [handoff, setHandoff] = useState(false)
  if (skeleton && !handoff) setHandoff(true)
  useEffect(() => {
    if (!handoff || skeleton) return
    const done = window.setTimeout(() => setHandoff(false), 1000)
    return () => window.clearTimeout(done)
  }, [handoff, skeleton])
  const list = useRef<HTMLDivElement>(null)
  useReflow(list, `${filter}|${result}|${query}`)
  const failedRefresh = !!me && !connecting && status === 'network'
  const blank = games.length === 0 && !failedRefresh && (status !== 'loading' || connecting)
  const u = T.ui.games
  const st = T.ui.state

  return (
    <div className="page">
      <Header />
      <main className="gm">
        <div className="gm-col">
          <div className="gm-head">
            <div className="gm-title">
              <h1>{blank ? u.connectTitle : t.title}</h1>
              <p className="muted">{blank ? u.connectLead : u.lead}</p>
            </div>
            {!blank && (
              <div className="gm-tools">
                <AccountChip
                  name={name}
                  me={me}
                  loading={loading}
                  updated={updated}
                  editing={edit}
                  onName={setName}
                  onEdit={setEdit}
                  onLoad={(n) => {
                    setConnecting(false)
                    void load(n)
                  }}
                />
                <button type="button" className="ed-btn ed-btn--secondary" onClick={() => setPgnOpen(true)}>
                  <Icon name="upload" size={18} />
                  {t.uploadPgn}
                </button>
              </div>
            )}
          </div>

          {blank ? (
            <ConnectCard
              name={name}
              status={status}
              onName={setName}
              onPgn={() => setPgnOpen(true)}
              onSubmit={(n) => {
                setConnecting(true)
                void load(n)
              }}
            />
          ) : (
            <>
              {status === 'network' && (
                <div className="gm-alert" role="alert">
                  <Icon name="warn" size={20} width={2} />
                  <div>
                    <p className="gm-alert-title">{games.length ? u.moreFailed : u.refreshFailed}</p>
                    <p>{games.length ? u.moreFailedText : u.refreshFailedText}</p>
                  </div>
                  <button
                    type="button"
                    className="ed-btn ed-btn--secondary"
                    onClick={() => void (games.length ? loadMore() : load(name))}
                  >
                    <Icon name="refresh" size={18} />
                    {st.retry}
                  </button>
                </div>
              )}

              {skeleton ? (
                <GamesStatsSkeleton />
              ) : (
                <GamesStats
                  games={games}
                  me={me}
                  statuses={statuses}
                  onShowTodo={() => {
                    setFilter('todo')
                    setResult('any')
                    setQuery('')
                    resetLimit()
                  }}
                />
              )}

              {(games.length > 0 || loading) && (
                <GamesFilters
                  filter={filter}
                  result={result}
                  query={query}
                  onFilter={(f) => {
                    setFilter(f)
                    resetLimit()
                  }}
                  onResult={(r) => {
                    setResult(r)
                    resetLimit()
                  }}
                  onQuery={(v) => {
                    setQuery(v)
                    resetLimit()
                  }}
                />
              )}

              {offline && (
                <p className="notice" role="status">
                  {u.favOffline}
                </p>
              )}
              {games.length > 0 && shown.length === 0 && !loading && (
                <StateCard kind="filter" title={st.filter} text={t.states.emptyFilter}>
                  <button type="button" className="ed-btn ed-btn--primary" onClick={clearFilters}>
                    {st.reset}
                  </button>
                </StateCard>
              )}

              {skeleton && <GamesSkeleton label={u.fetching} />}
              <div className="gm-md">
                <div className="gm-list-col">
                  <div className="gm-days" ref={list}>
                    {groupByDay(listed, now).map((grp) => (
                      <section key={grp.key} className="card gm-day" data-flip={grp.key}>
                        <h2 className="gm-day-head">
                          <span className="h">
                            {grp.today
                              ? u.today
                              : grp.date.getFullYear() === now.getFullYear()
                                ? t.date(grp.date.getDate(), grp.date.getMonth())
                                : t.dateY(grp.date.getDate(), grp.date.getMonth(), grp.date.getFullYear())}
                          </span>
                          <span className="num muted">{u.groupCount(grp.games.length)}</span>
                        </h2>
                        <ul className="gm-list">
                          {grp.games.map((g) => (
                            <GameRow
                              key={g.id}
                              g={g}
                              me={me}
                              status={statuses[g.id]}
                              selected={g.id === current?.id}
                              onSelect={() => {
                                setSelected(g.id)
                                if (narrow) setSheet(true)
                              }}
                              fav={favs.includes(g.id)}
                              onFav={() => toggleFav(g.id)}
                              handoff={handoff}
                            />
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>

                  {loading && games.length > 0 && <GamesSkeleton label={u.fetching} rows={3} />}
                  {(more || shown.length > limit) && !loading && (
                    <button type="button" className="ed-btn ed-btn--secondary gm-more" onClick={() => void loadMore()}>
                      {t.loadMore}
                    </button>
                  )}
                </div>
                {current && !narrow && (
                  <GamePanel game={current} me={me} status={statuses[current.id]} onReview={review} onRerun={rerun} />
                )}
              </div>
              {current && narrow && (sheet || intro === 'tour') && (
                <GameSheet
                  game={current}
                  me={me}
                  status={statuses[current.id]}
                  onReview={review}
                  onRerun={rerun}
                  onClose={closeSheet}
                />
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
      {introOpen && (
        <Onboarding
          onName={(u) => {
            setName(u)
            void load(u)
          }}
          onClose={endIntro}
          onTour={() => {
            finishIntro(user)
            setFilter('all')
            setResult('any')
            setQuery('')
            setIntro('tour')
          }}
        />
      )}
      {intro === 'tour' &&
        (status === 'ok' && games.length === 0 ? null : status === 'notFound' || status === 'network' ? null : (
          <TourTip ready={status === 'ok'} onClose={() => setIntro('closed')} />
        ))}
      {pgnOpen && (
        <PgnDialog
          onClose={() => setPgnOpen(false)}
          onGame={(g) => {
            setPgnOpen(false)
            void startReview(g, user, nav)
          }}
        />
      )}
    </div>
  )
}
