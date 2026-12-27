import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { GameInfo } from '../../analysis/types.ts'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { Ribbon } from '../../components/Ribbon.tsx'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { termination } from '../../lib/chesscom.ts'
import { clockTime, shortDate } from '../../lib/dates.ts'
import { moveList } from '../../lib/pgn.ts'
import { startReview } from '../../lib/start-review.ts'
import { calm } from '../../motion/motion.ts'
import { mySide, opponentOf, opponentRating, outcomeOf, type RowStatus } from '../games/stats.ts'
import { Marks } from './Marks.tsx'
import { lastReview, type LastReview } from './review.ts'

const STEP = 950
const HOLD = 3200

const reelOf = (slips: LastReview['slips'], total: number) => {
  const plies = slips.length ? slips.flatMap((s) => [s.row.ply - 2, s.row.ply - 1, s.row.ply]) : []
  const all = plies.length ? plies : Array.from({ length: total }, (_, i) => i)
  return [...new Set(all.filter((p) => p >= 0 && p < total))].sort((a, b) => a - b)
}

interface Props {
  game: GameInfo
  me: string
  status: RowStatus | undefined
  latest: boolean
}

export function Hero({ game, me, status, latest }: Props) {
  const { t: T, lang } = useT()
  const t = T.ui.home
  const nav = useNavigate()
  const { user } = useAuth()
  const parsed = useMemo(() => {
    try {
      return moveList(game.pgn)
    } catch {
      return null
    }
  }, [game.pgn])
  const [found, setFound] = useState<{ id: string; data: LastReview | null } | null>(null)
  const reviewed = !!status?.reviewed
  useEffect(() => {
    if (!reviewed) return
    let live = true
    void lastReview(game, me).then((data) => live && setFound({ id: game.id, data }))
    return () => {
      live = false
    }
  }, [game, me, reviewed])
  const data = found?.id === game.id ? found.data : null

  const total = parsed?.fens.length ?? 1
  const reel = useMemo(() => (data ? reelOf(data.slips, total) : []), [data, total])
  const [at, setAt] = useState<number | null>(null)
  const [day] = useState(() => new Date().toDateString())
  const [playing, setPlaying] = useState(() => !calm())
  const ply = at ?? data?.slips.at(-1)?.row.ply ?? total - 1
  const slip = data?.slips.find((s) => s.row.ply === ply)
  const shown = slip ?? [...(data?.slips ?? [])].reverse().find((s) => s.row.ply <= ply) ?? data?.slips[0]
  const root = useRef<HTMLElement>(null)
  const seen = useRef(true)
  useEffect(() => {
    if (!root.current) return
    const watch = new IntersectionObserver((e) => (seen.current = !!e[0]?.isIntersecting), { threshold: 0.2 })
    watch.observe(root.current)
    return () => watch.disconnect()
  }, [])
  useEffect(() => {
    if (!playing || reel.length < 2) return
    const timer = setTimeout(
      () => {
        if (!seen.current || document.hidden) return setAt(ply)
        setAt(reel.find((p) => p > ply) ?? reel[0]!)
      },
      slip ? HOLD : STEP,
    )
    return () => clearTimeout(timer)
  }, [playing, reel, ply, slip, at])

  const seek = (p: number) => {
    setPlaying(false)
    setAt(p)
  }
  const outcome = outcomeOf(game, me)
  const color = mySide(game, me)
  const moved = ply > 0 ? parsed?.moves[ply - 1] : undefined
  const win = data?.wins[ply] ?? 50
  const stamp = game.date * 1000
  const today = new Date(stamp).toDateString() === day
  const when = today ? clockTime(stamp, lang) : shortDate(stamp, lang)
  const term = termination(game)
  const facts = [
    [t.youPlayed, t.sides[color]],
    [t.opponent, opponentRating(game, me) ?? '?'],
    [t.movesCount, parsed ? Math.ceil(parsed.moves.length / 2) : '—'],
    [t.endedBy, term ? T.games.term[term] : '—'],
  ]
  const [pre, mark, post] = t.lastTitle(opponentOf(game, me), outcome ?? 'draw')
  const acc = status?.acc ?? null
  const fen = parsed?.fens[data ? ply : total - 1]

  const foot = (
    <>
      <Marks />
      <div className="hu-actions">
        <button type="button" className="ed-btn ed-btn--primary" onClick={() => void startReview(game, user, nav, me)}>
          {reviewed ? t.openReview : t.startReview}
        </button>
        {data && (
          <button
            type="button"
            className="ed-btn ed-btn--secondary hu-play"
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? t.pause : t.play}
            title={playing ? t.pause : t.play}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5v14l11-7z'} />
            </svg>
          </button>
        )}
        <Link to="/games" className="hu-link h">
          {t.allGames}
          <Icon name="arrowRight" size={18} />
        </Link>
      </div>
    </>
  )

  return (
    <section className="card hu-hero" ref={root} aria-labelledby="hu-last">
      <div className={`hu-hero-top${data ? '' : ' plain'}`}>
        <div className="hu-hero-board">
          {data && (
            <div className="hu-eval" aria-hidden="true">
              <i style={{ transform: `scaleY(${Math.max(0.03, win / 100)})` }} />
            </div>
          )}
          <div>
            {fen && (
              <Board
                fen={fen}
                flipped={color === 'b'}
                slide
                label={t.boardLabel}
                last={data && moved ? [moved.from, moved.to] : null}
                quality={slip?.row.quality ?? null}
                arrow={slip?.best ?? null}
              />
            )}
          </div>
        </div>
        <div className="hu-hero-side">
          <div className="hu-hero-head">
            <div>
              <p className="muted">{latest ? t.lastWhen(when) : when}</p>
              <h2 id="hu-last" className="h">
                {pre}
                <span className={`hu-res ${outcome ?? ''}`}>{mark}</span>
                {post}
              </h2>
              {game.opening && <p className="muted">{game.opening}</p>}
            </div>
            {acc !== null && (
              <div className="hu-acc-big">
                <b className="h num">{acc.toFixed(1)}%</b>
                <span className="muted">{t.accuracy}</span>
              </div>
            )}
          </div>
          <dl className="hu-facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {data && data.slips.length > 0 && (
            <>
              <h3 className="h">{t.turned}</h3>
              <ul className="hu-slips">
                {data.slips.map((s) => (
                  <li key={s.row.ply}>
                    <button type="button" aria-pressed={s === shown} onClick={() => seek(s.row.ply)}>
                      <MoveIcon q={s.row.quality} size={28} />
                      <b className="h num">{s.label}</b>
                      <span className="hu-bar">
                        <i
                          style={{
                            background: `var(--q-${s.row.quality})`,
                            transform: `scaleX(${Math.min(1, s.drop / 50)})`,
                          }}
                        />
                      </span>
                      <b className="h num">−{s.drop}%</b>
                    </button>
                  </li>
                ))}
              </ul>
              {shown && (
                <p className="hu-note" aria-live="polite">
                  <b className="h">{T.review.qualities[shown.row.quality]}.</b>{' '}
                  {t.slipNote(shown.bestSan, shown.before, shown.after)}
                </p>
              )}
            </>
          )}
          {data && data.slips.length === 0 && <p className="hu-note">{t.noSlips}</p>}
          {!data && foot}
        </div>
        {data && <div className="hu-hero-foot">{foot}</div>}
      </div>
      {data && (
        <Ribbon wins={data.wins} rows={data.rows} ply={ply} onSelect={seek} label={T.ui.review.graph} height={132} />
      )}
    </section>
  )
}
