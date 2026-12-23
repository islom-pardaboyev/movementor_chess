import { useT } from '../i18n/index.tsx'
import { capital, isChessCom, timeControl } from '../lib/game.ts'
import { useTheme } from '../lib/theme.ts'
import type { GameInfo } from '../analysis/types.ts'
import { Board } from './Board.tsx'

export function GameSummary({
  game,
  halfMoves,
  fen,
  side,
}: {
  game: GameInfo
  halfMoves: number
  fen: string
  side: 'w' | 'b' | null
}) {
  const { t: T } = useT()
  const t = T.ui.setup
  const theme = useTheme()
  const sample = game.id === 'sample'
  const outcome = (side: 'w' | 'b') => {
    if (game.result === '1/2-1/2') return 'draw'
    if (game.result !== '1-0' && game.result !== '0-1') return null
    return (game.result === '1-0') === (side === 'w') ? 'win' : 'loss'
  }
  const sides = [
    { c: 'w' as const, name: sample ? T.review.white : game.white, rating: game.whiteRating },
    { c: 'b' as const, name: sample ? T.review.black : game.black, rating: game.blackRating },
  ]
  const d = new Date(game.date * 1000)
  const opening = sample ? T.review.sampleOpening : game.opening
  const chips = [
    isChessCom(game) ? [capital(game.timeClass), timeControl(game.pgn)].filter(Boolean).join(' ') : '',
    t.halfMoves(halfMoves),
    sample ? '' : T.games.dateY(d.getDate(), d.getMonth(), d.getFullYear()),
  ].filter(Boolean)
  return (
    <div className="card su-game">
      <div className="su-final" role="img" aria-label={t.finalPos}>
        <Board fen={fen} theme={theme} flipped={side === 'b'} mini label="" />
      </div>
      <ul className="su-sides">
        {sides.map((s) => {
          const o = outcome(s.c)
          return (
            <li key={s.c}>
              <span className={`sidesq ${s.c}`} aria-hidden="true" />
              <b>{s.name}</b>
              {s.rating !== undefined && <span className="num muted">{s.rating}</span>}
              {s.name.toLowerCase() !== (s.c === 'w' ? t.white : t.black).toLowerCase() && (
                <span className="muted">
                  ({s.c === 'w' ? t.white : t.black}
                  {side === s.c && `, ${t.you}`})
                </span>
              )}
              {o && <span className={`su-tag ${o}`}>{t.outcome[o]}</span>}
            </li>
          )
        })}
      </ul>
      <p className="su-chips num">{[opening, ...chips].filter(Boolean).join(' · ')}</p>
    </div>
  )
}
