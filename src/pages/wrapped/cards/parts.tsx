import type { PieceSymbol } from 'chess.js'
import type { ReactNode } from 'react'
import type { WrappedData } from '../../../features/wrapped/types.ts'
import type { WrappedDict } from '../../../i18n/wrapped/index.ts'
import { vars } from './format.ts'
import { PIECE, type PieceCode } from './pieces.ts'
import { ws } from './ws.ts'

export interface SceneProps {
  d: WrappedData
  t: WrappedDict
  open: boolean
  act?: boolean
  guess?: PieceSymbol | null
  onGuess?: (piece: PieceSymbol) => void
}

interface BoardProps {
  squares: (PieceCode | null)[]
  lit: number[]
  scan?: boolean
  move?: [number, number]
  children?: ReactNode
}

export function CardBoard({ squares, lit, scan, move, children }: BoardProps) {
  const slide = move && {
    className: ws('mv'),
    style: vars({ '--dx': (move[0] % 8) - (move[1] % 8), '--dy': (move[0] >> 3) - (move[1] >> 3) }),
  }
  return (
    <div className={ws('fb')} aria-hidden="true">
      <div className={ws('grid')}>
        {squares.map((piece, i) => (
          <div key={i} className={ws(`sq${lit.includes(i) ? ' lit' : ((i % 8) + Math.floor(i / 8)) % 2 ? ' dk' : ''}`)}>
            {piece && <img src={PIECE[piece]} alt="" {...(i === move?.[1] ? slide : undefined)} />}
          </div>
        ))}
      </div>
      {scan && (
        <div className={ws('scan')}>
          {Array.from({ length: 64 }, (_, i) => (
            <i key={i} style={vars({ '--i': (i % 8) + Math.floor(i / 8) })} />
          ))}
        </div>
      )}
      {children}
    </div>
  )
}

export function KnightArt() {
  return (
    <svg className={ws('kn')} viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="M100 100V44C90 24 78 16 64 14L54 2L52 17C45 20 40 26 37 33L12 58C9 61 9 65 11 68.500L14 74C16 77.500 20 78.500 23.500 77L33 72.500C41 74.500 50 72.500 58 66C60 76 53 82 46 87C40 91 37 95 36 100Z"
        fill="var(--scene-ink)"
      />
      <path d="M43.500 37L53.500 32.500L54.700 41.500L47 42.700Z" fill="var(--scene-gold)" />
    </svg>
  )
}
