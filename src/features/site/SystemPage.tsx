import type { CSSProperties, ReactNode } from 'react'
import { MAIN_THEME, type PieceType } from '../../pieces/catalog.ts'
import { Piece } from '../../pieces/Piece.tsx'
import type { SystemScene } from './types.ts'
import './system.css'

const FILES = 'abcdefgh'

function rows(fen: string) {
  return fen.split('/').map((row) => [...row].flatMap((c) => (c > '0' && c <= '8' ? Array(Number(c)).fill('') : [c])))
}

function SystemBoard({ fen, flipped, marked = [], fallen, drops = [] }: SystemScene) {
  const cells = rows(fen).flatMap((row, r) =>
    row.map((piece: string, f) => ({ piece, name: FILES[f]! + (8 - r), r, f })),
  )
  if (flipped) cells.reverse()
  return (
    <div className="sys-art" aria-hidden="true">
      <div className="sys-board">
        {cells.map(({ piece, name, r, f }, i) => (
          <span
            key={name}
            className={`${(r + f) % 2 ? 'dark' : 'light'}${marked.includes(name) ? ' marked' : ''}${name === fallen ? ' fallen' : ''}${drops.includes(name) ? ' drop' : ''}`}
            style={drops.includes(name) ? ({ '--i': drops.indexOf(name) } as CSSProperties) : undefined}
          >
            {i % 8 === 0 && <b>{8 - r}</b>}
            {i >= 56 && <i>{FILES[f]}</i>}
            {piece && (
              <Piece
                type={piece.toLowerCase() as PieceType}
                color={piece === piece.toLowerCase() ? 'b' : 'w'}
                set={MAIN_THEME.set}
                finish={MAIN_THEME.finish}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  )
}

export function SystemPage({
  brand,
  corner,
  scene,
  art,
  titleId,
  title,
  text,
  children,
}: {
  brand: ReactNode
  corner?: ReactNode
  scene?: SystemScene
  art?: ReactNode
  titleId?: string
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <div className="sys">
      <header>
        {brand}
        {corner}
      </header>
      <main>
        <div className="sys-copy">
          <h1 id={titleId}>{title}</h1>
          <p className="sys-text">{text}</p>
          {children}
        </div>
        {scene ? <SystemBoard {...scene} /> : art}
      </main>
    </div>
  )
}
