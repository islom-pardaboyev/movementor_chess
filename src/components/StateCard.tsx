import type { ReactNode } from 'react'
import { MAIN_THEME, type PieceType } from '../pieces/catalog.ts'
import { Piece } from '../pieces/Piece.tsx'
import './StateCard.css'

type StateKind = 'empty' | 'filter' | 'lost' | 'broken' | 'gone'

const SCENES: Record<StateKind, { pieces: [PieceType, 'w' | 'b', number, string?][]; mark?: [string, number] }> = {
  empty: { pieces: [['p', 'w', 3, 'wait']] },
  filter: {
    pieces: [
      ['b', 'w', 2, 'ghost'],
      ['n', 'w', 3, 'ghost'],
      ['r', 'w', 4, 'ghost'],
    ],
  },
  lost: { pieces: [['n', 'w', 6, 'astray']], mark: ['?', 2] },
  gone: {
    pieces: [
      ['k', 'w', 3],
      ['k', 'b', 4],
    ],
  },
  broken: { pieces: [['k', 'w', 3, 'down']], mark: ['??', 5] },
}

interface Props {
  kind: StateKind
  title: string
  text: string
  alert?: boolean
  as?: 'h1' | 'h2'
  children?: ReactNode
}

export function StateCard({ kind, title, text, alert, as: Title = 'h2', children }: Props) {
  const scene = SCENES[kind]
  return (
    <div className="card sc fade" role={alert ? 'alert' : 'status'}>
      <div className="sc-art" aria-hidden="true">
        {scene.pieces.map(([type, color, col, cls]) => (
          <span key={col} className={`sc-fig${cls ? ` ${cls}` : ''}`} style={{ gridColumn: col }}>
            <Piece type={type} color={color} set={MAIN_THEME.set} finish={MAIN_THEME.finish} />
          </span>
        ))}
        {scene.mark && (
          <b className="sc-mark h" style={{ gridColumn: scene.mark[1] }}>
            {scene.mark[0]}
          </b>
        )}
      </div>
      <Title className="sc-title h">{title}</Title>
      <p className="sc-text">{text}</p>
      {children && <div className="sc-actions">{children}</div>}
    </div>
  )
}
