import { Fragment } from 'react'
import { at, menOf } from '../../../features/wrapped/squares.ts'
import type { BrilliantMove } from '../../../features/wrapped/types.ts'
import { vars } from './format.ts'
import type { PieceCode } from './pieces.ts'
import { CardBoard, type SceneProps } from './parts.tsx'
import { ws } from './ws.ts'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'

function boardOf(move?: BrilliantMove) {
  const flipped = move?.color === 'b'
  const men = menOf(move?.fen ?? START, flipped)
  const squares = new Array<PieceCode | null>(64).fill(null)
  for (const man of men) squares[man.r * 8 + man.f] = `${man.color}${man.type}`
  if (!move) return { squares, lit: [] as number[], move: undefined }
  const [from, to] = [move.from, move.to].map((square) => {
    const { f, r } = at(square, flipped)
    return r * 8 + f
  }) as [number, number]
  squares[to] = squares[from]!
  squares[from] = null
  return { squares, lit: [from, to], move: [from, to] as [number, number] }
}

const TILES = Array.from({ length: 48 }, (_, i) => ({ x: ((i % 6) + 0.5) / 6, y: (Math.floor(i / 6) + 0.5) / 8 }))
const wave = (x: number, y: number) => `${Math.round(Math.hypot(x, y) * 450)}ms`

function Flood() {
  return (
    <div className={ws('flood')} aria-hidden="true">
      {TILES.map(({ x, y }, i) => (
        <i key={i} style={vars({ '--d': wave(x - 0.5, y - 0.75), '--w': wave(x - 0.75, y - 0.5) })} />
      ))}
    </div>
  )
}

const BITS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2 + 0.26
  const reach = 190 + (i % 3) * 80
  return { '--x': `${Math.round(Math.cos(angle) * reach)}%`, '--y': `${Math.round(Math.sin(angle) * reach)}%` }
})

function Impact({ move: [from, to] }: { move: [number, number] }) {
  const dx = (to % 8) - (from % 8)
  const dy = (to >> 3) - (from >> 3)
  const reach = Math.hypot(dx, dy)
  const angle = Math.round((Math.atan2(dy, dx) * 1800) / Math.PI) / 10
  return (
    <>
      <svg className={ws('arw')} viewBox="0 0 8 8">
        <path
          transform={`translate(${(from % 8) + 0.5} ${(from >> 3) + 0.5}) rotate(${angle})`}
          d={`M0.2 -0.11H${reach - 0.85}V-0.3L${reach - 0.38} 0L${reach - 0.85} 0.3V0.11H0.2Z`}
        />
      </svg>
      <div className={ws('boom')} style={vars({ '--c': to % 8, '--r': to >> 3 })}>
        <i className={ws('ring')} />
        {BITS.map((bit, i) => (
          <i key={i} className={ws('bit')} style={vars(bit)} />
        ))}
        <svg className={ws(to % 8 === 7 ? 'bang edge' : 'bang')} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10.5" />
          <text x="12" y="12.5" textAnchor="middle" dominantBaseline="middle">
            !!
          </text>
        </svg>
      </div>
    </>
  )
}

const numberOf = (m: BrilliantMove) => `${m.no}${m.color === 'w' ? '.' : '…'}`

function Story({ m, t }: { m: BrilliantMove; t: SceneProps['t'] }) {
  const b = t.brilliant
  const text = m.outcome === 'mate' ? (m.mate === 1 ? b.mateNow : b.mateIn(m.mate ?? 1)) : b[m.outcome]
  return (
    <p className={ws('s')}>
      {text.split(/(\{[ar]\})/).map((part, i) => (
        <Fragment key={i}>{part === '{a}' ? m.accept : part === '{r}' ? m.reply.replace('#', '') : part}</Fragment>
      ))}
    </p>
  )
}

export function BrilliantScene({ d, t }: SceneProps) {
  const b = d.brilliant
  if (b.status === 'searching') {
    const done = b.total ? Math.round((b.checked / b.total) * 100) : 0
    return (
      <div className={ws('sc gd s-br')}>
        <CardBoard {...boardOf()} scan />
        <div className={ws('tx')}>
          <p className={ws('k')}>{t.brilliant.label}</p>
          <h2>{t.brilliant.searching}</h2>
          <div
            role="progressbar"
            className={ws('pg')}
            aria-label={t.brilliant.searching}
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${done}%` }} />
          </div>
          <p className={ws('s')}>{t.brilliant.progress(t.num(b.checked), t.num(b.total))}</p>
        </div>
      </div>
    )
  }
  if (b.status === 'ready') {
    const { move } = b
    const board = boardOf(move)
    return (
      <div className={ws('sc gd s-br hit')}>
        <Flood />
        <CardBoard {...board}>
          <Impact move={board.move!} />
        </CardBoard>
        <div className={ws('tx')}>
          <p className={ws('k')}>{t.brilliant.label}</p>
          <p
            className={ws('n')}
            style={vars({ '--len': move.san.length + 2 })}
            aria-label={`${numberOf(move)} ${move.san}!!`}
          >
            {move.san}!!
          </p>
          <h2>{t.brilliant.gave[move.piece as keyof typeof t.brilliant.gave]}</h2>
          <Story m={move} t={t} />
        </div>
      </div>
    )
  }
  const { kind, n } = d.quiet
  return (
    <div className={ws('sc gd s-br')}>
      <CardBoard {...boardOf()} />
      <div className={ws('tx')}>
        <p className={ws('k')}>{t.quiet.label[kind]}</p>
        <p className={ws('n')}>{t.num(n)}</p>
        <h2>{t.quiet.line[kind](n)}</h2>
        {b.status === 'none' && <p className={ws('s')}>{t.quiet.none}</p>}
      </div>
    </div>
  )
}
