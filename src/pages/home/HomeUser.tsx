import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Board } from '../../components/Board.tsx'
import { Footer } from '../../components/Footer.tsx'
import { Header } from '../../components/Header.tsx'
import { Icon } from '../../components/Icons.tsx'
import { useSeo } from '../../features/seo/useSeo.ts'
import { useUnsolved } from '../../features/train/useUnsolved.ts'
import { useStreak } from '../../features/streak/context.ts'
import { Flame } from '../../features/streak/Flame.tsx'
import { StreakWeek } from '../../features/streak/StreakWeek.tsx'
import { wrappedShown } from '../../features/wrapped/config.ts'
import { MIN_VISIBLE } from '../../../shared/streak/rules.ts'
import { useT } from '../../i18n/index.tsx'
import { useAuth, userLabel } from '../../lib/auth-context.tsx'
import { termination } from '../../lib/chesscom.ts'
import { capital } from '../../lib/game.ts'
import { moveList } from '../../lib/pgn.ts'
import { startReview } from '../../lib/start-review.ts'
import { GamesStats } from '../games/GamesStats.tsx'
import { GamesStatsSkeleton } from '../games/GamesStatsSkeleton.tsx'
import { mySide, opponentOf, opponentRating, outcomeOf } from '../games/stats.ts'
import { useGamesList } from '../games/useGamesList.ts'
import { useStatuses } from '../games/useStatuses.ts'
import { keyMoment, type KeyMoment } from './keyMoment.ts'
import { LastGameSkeleton } from './HomeSkeleton.tsx'
import { QualityTiers } from './QualityTiers.tsx'
import './HomeUser.css'

const noop = () => {}

export function HomeUser() {
  const { t: T } = useT()
  const t = T.ui.home
  const nav = useNavigate()
  const { user } = useAuth()
  useSeo('home')
  const { name, setName, me, status, games } = useGamesList(noop)
  const statuses = useStatuses(games, me)
  const todo = useUnsolved(true)
  const { streak } = useStreak()
  const [hour] = useState(() => new Date().getHours())
  const [details, setDetails] = useState(true)
  const last = games[0]
  const [moment, setMoment] = useState<{ id: string; m: KeyMoment | null } | null>(null)
  const lastId = last?.id
  const lastReviewed = !!(lastId && statuses[lastId]?.reviewed)
  useEffect(() => {
    if (!last || !lastReviewed) return
    let live = true
    void keyMoment(last, me).then((m) => live && setMoment({ id: last.id, m }))
    return () => {
      live = false
    }
  }, [last, lastReviewed, me])

  const greeting = hour < 5 ? t.night : hour < 12 ? t.morning : hour < 18 ? t.afternoon : t.evening
  const open = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (n && n.toLowerCase() === me.toLowerCase()) return void nav('/games')
    nav('/games', { state: n ? { user: n } : undefined })
  }

  const parsed = (() => {
    if (!last) return null
    try {
      return moveList(last.pgn)
    } catch {
      return null
    }
  })()
  const fen = parsed?.fens[parsed.fens.length - 1]
  const outcome = last ? outcomeOf(last, me) : null
  const row = last ? statuses[last.id] : undefined
  const km = moment && moment.id === last?.id ? moment.m : null
  const first = userLabel(user!).split(' ')[0]

  return (
    <div className="page">
      <Header />
      <main className="hu">
        <div className="hu-head rise">
          <div>
            <h1>{greeting(first!)}</h1>
            <p className="muted">{t.sub}</p>
          </div>
          <form className="hu-form" onSubmit={open}>
            <label className="sr-only" htmlFor="hu-user">
              {t.userLabel}
            </label>
            <div className="hu-input">
              <Icon name="user" size={18} width={2} />
              <input
                id="hu-user"
                value={name}
                placeholder={t.placeholder}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <button type="submit" className="ed-btn ed-btn--secondary">
              {t.openGames}
            </button>
          </form>
        </div>

        {wrappedShown() && (
          <Link to="/wrapped" className="hu-wrapped rise d1">
            <span>
              <b className="h">{t.wrappedTitle}</b>
              <span>{t.wrappedText}</span>
            </span>
            <span className="hu-wrapped-go h">
              {t.wrappedOpen}
              <Icon name="arrowRight" size={18} />
            </span>
          </Link>
        )}

        <div className="hu-cards">
          <section className="card hu-last rise d1" aria-labelledby="hu-last">
            <div className="eyebrow" id="hu-last">
              {t.lastGame}
            </div>
            {last ? (
              <div className="hu-last-body">
                <div className="hu-board" aria-hidden="true">
                  {fen && <Board fen={fen} flipped={mySide(last, me) === 'b'} mini label="" />}
                </div>
                <div className="hu-last-info">
                  <h2 className="h">
                    <span className={`hu-res ${outcome ?? ''}`}>{outcome ? t.result[outcome] : '—'}</span>{' '}
                    <span className="muted">{t.vs}</span> {opponentOf(last, me)}{' '}
                    <span className="muted num">({opponentRating(last, me) ?? '?'})</span>
                  </h2>
                  <p className="muted">
                    {[last.opening, capital(last.timeClass), termination(last)].filter(Boolean).join(' · ')}
                  </p>
                  {row?.reviewed && row.acc !== null && (
                    <ul className="hu-stats">
                      <li>
                        <b className="h num">{row.acc.toFixed(1)}%</b>
                        <span>{t.accuracy}</span>
                      </li>
                      <li className="bad">
                        <b className="h num">{row.bl ?? 0}</b>
                        <span>{t.blunders}</span>
                      </li>
                      <li className="mid">
                        <b className="h num">{row.mi ?? 0}</b>
                        <span>{t.mistakes}</span>
                      </li>
                    </ul>
                  )}
                  {km && (
                    <p className="hu-key">
                      <b>{t.keyMoment}</b> {t.keyText(km.move, km.san, km.loss)}
                    </p>
                  )}
                  <div className="hu-actions">
                    <button
                      type="button"
                      className="ed-btn ed-btn--primary magnet"
                      onClick={() => void startReview(last, user, nav, me)}
                    >
                      <span>{row?.reviewed ? t.openReview : t.startReview}</span>
                    </button>
                    <Link to="/games" className="ed-btn ed-btn--secondary">
                      {t.allGames}
                    </Link>
                  </div>
                </div>
              </div>
            ) : status === 'loading' ? (
              <LastGameSkeleton label={T.games.loading} />
            ) : (
              <p className="muted hu-empty">{t.noGames}</p>
            )}
          </section>

          <section className="card hu-daily rise d2" aria-labelledby="hu-daily">
            <div className="eyebrow">{t.daily}</div>
            <h2 id="hu-daily" className="h" aria-busy={todo === null}>
              {todo === null ? (
                <span className="skel hu-skel-title" role="img" aria-label={T.games.loading} />
              ) : todo > 0 ? (
                t.waiting(todo)
              ) : (
                t.allDone
              )}
            </h2>
            {todo === null ? (
              <div className="skel hu-skel-line" aria-hidden="true" />
            ) : (
              <p className="muted">{todo > 0 ? t.dailyText : t.allDoneText}</p>
            )}
            <div className="hu-streak">
              {streak > 0 && (
                <p className="h num">
                  <Flame size={26} live={streak >= MIN_VISIBLE} />
                  {T.ui.streak.title(streak)}
                </p>
              )}
              <StreakWeek streak={streak} />
            </div>
            <Link to="/train/mistakes" className="ed-btn ed-btn--primary">
              {t.startTraining}
            </Link>
          </section>
        </div>

        {status === 'loading' && games.length === 0 ? (
          <GamesStatsSkeleton />
        ) : (
          <GamesStats games={games} me={me} statuses={statuses} onShowTodo={() => void nav('/games')} />
        )}

        <section className="hu-legend rise d3" aria-labelledby="hu-q">
          <div className="hu-legend-head">
            <h2 id="hu-q" className="h">
              {t.qTitle}
            </h2>
            <button type="button" className="hu-toggle" aria-expanded={details} onClick={() => setDetails((v) => !v)}>
              {details ? t.hideDetails : t.showDetails}
            </button>
          </div>
          <div className="hu-acc" data-open={details} inert={!details}>
            <div>
              <QualityTiers />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
