import { Chess } from 'chess.js'
import { at, menOf } from '../../../features/wrapped/squares.ts'
import { PIECE, type PieceCode } from './pieces.ts'
import { CardBoard, type SceneProps } from './parts.tsx'
import { ws } from './ws.ts'
import { openingName, vars } from './format.ts'

const PIECES = ['k', 'q', 'r', 'b', 'n'] as const

export function PieceScene({ d, t, open, guess, onGuess }: SceneProps) {
  const counts = d.moves!.pieces
  const ranked = [...PIECES].sort((a, b) => counts[a] - counts[b])
  const top = ranked[ranked.length - 1]!
  const most = counts[top] || 1
  const Tag = onGuess ? 'button' : 'div'
  const verdict = guess ? (guess === top ? t.piece.right : t.piece.wrong(t.pieces[guess], t.pieces[top])) : ''
  return (
    <div className={ws(`sc vg s-pi${open ? '' : ' asks'}`)}>
      <div className={ws('tx')}>
        <h2>{open ? t.piece.title(t.pieces[top]) : t.piece.ask}</h2>
        <p className={ws('s')}>
          {open
            ? `${verdict} ${t.piece.moved(t.num(counts[top]), t.pieces[top], top === 'n')}`.trim()
            : t.piece.askText}
        </p>
      </div>
      <div className={ws('pks')}>
        {ranked.map((piece, i) => (
          <Tag
            key={piece}
            {...(onGuess && { type: 'button' as const, disabled: open, onClick: () => onGuess(piece) })}
            className={ws(`pce${open && piece === top ? ' on' : ''}${open && piece === guess ? ' me' : ''}`)}
            aria-label={t.pieces[piece]}
            style={vars({ '--h': open ? (counts[piece] / most).toFixed(3) : 0, '--i': i })}
          >
            <img src={PIECE[`w${piece}`]} alt="" />
            <span className={ws('col')}>
              <b>{t.num(counts[piece])}</b>
              <em>{t.pieces[piece]}</em>
            </span>
          </Tag>
        ))}
      </div>
    </div>
  )
}

export function SquareScene({ d, t }: SceneProps) {
  const { visits, top, least } = d.moves!
  return (
    <div className={ws('sc iv s-sq')}>
      <div className={ws('hb')} aria-hidden="true">
        {visits.map((count, i) => {
          const file = i % 8
          const rank = Math.floor(i / 8)
          const name = `${'abcdefgh'[file]}${8 - rank}`
          const base = (file + rank) % 2 ? '#e3decf' : 'var(--scene-ivory)'
          const share = Math.round((count / top.count) * 100)
          return (
            <i
              key={i}
              className={name === top.square ? ws('k3') : undefined}
              style={{
                ...vars({ '--i': file + rank }),
                background: name === top.square ? undefined : `color-mix(in srgb, #2348d6 ${share}%, ${base})`,
              }}
            >
              {name === top.square && <img src={PIECE[`w${top.piece}`]} alt="" />}
            </i>
          )
        })}
      </div>
      <div className={ws('tx')}>
        <p className={ws('k')}>{t.square.label}</p>
        <p className={ws('n')}>{top.square}</p>
        <p className={ws('s')}>{t.square.came(t.num(top.count), t.withPiece[top.piece])}</p>
        <p>{t.square.least(least.square, least.count, d.year + 1)}</p>
      </div>
    </div>
  )
}

function boardAfter(moves: string[], flipped: boolean) {
  const chess = new Chess()
  const last = moves.map((san) => chess.move(san)).at(-1)
  const squares = new Array<PieceCode | null>(64).fill(null)
  for (const man of menOf(chess.fen(), flipped)) squares[man.r * 8 + man.f] = `${man.color}${man.type}`
  const lit = (last ? [last.from, last.to] : []).map((square) => {
    const { f, r } = at(square, flipped)
    return r * 8 + f
  })
  return { squares, lit }
}

export function OpeningScene({ d, t }: SceneProps) {
  const line = d.line!
  const white = line.side === 'w'
  const other = white ? d.black : d.white
  const also = white ? t.opening.otherBlack : t.opening.otherWhite
  const games = white ? t.opening.white : t.opening.black
  return (
    <div className={ws('sc lp s-op')}>
      <CardBoard {...boardAfter(line.moves, !white)} />
      <div className={ws('tx')}>
        <div>
          <p className={ws('k')}>{t.opening.label}</p>
          <h2>{openingName(t, line.name)}</h2>
        </div>
        <ol className={ws('mvs')}>
          {line.moves.map((san, i) => (
            <li key={i}>
              {i % 2 === 0 && <i>{i / 2 + 1}.</i>}
              {san}
            </li>
          ))}
        </ol>
        <dl className={ws('nums')}>
          <div>
            <dt>{games(t.num(line.total))}</dt>
            <dd>{t.num(line.n)}</dd>
          </div>
          <div>
            <dt>{t.opening.wins}</dt>
            <dd>{line.win}%</dd>
          </div>
        </dl>
        {other && <p>{also(openingName(t, other.name), other.win)}</p>}
      </div>
    </div>
  )
}
