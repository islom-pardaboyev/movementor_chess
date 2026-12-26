import { MAIN_THEME } from '../../pieces/catalog.ts'
import { Piece } from '../../pieces/Piece.tsx'
import { HOME, squareName } from './knight.ts'
import type { useKnightHome } from './useKnightHome.ts'

const CELLS = Array.from({ length: 64 }, (_, i) => ({ x: i % 8, y: Math.floor(i / 8) }))

export function KnightBoard({ walk, label }: { walk: ReturnType<typeof useKnightHome>; label: string }) {
  const { at, hops, targets, home, jump } = walk
  return (
    <div className="sys-art sys-lost" role="group" aria-label={label}>
      <div className="sys-board">
        {CELLS.map((cell) => {
          const name = squareName(cell)
          const goal = cell.x === HOME.x && cell.y === HOME.y
          const open = targets.includes(name)
          const Tag = open ? 'button' : 'span'
          return (
            <Tag
              key={name}
              className={`${(cell.x + cell.y) % 2 ? 'dark' : 'light'}${goal ? ' marked' : ''}${open ? ' open' : ''}${goal && home ? ' won' : ''}`}
              {...(open ? { type: 'button' as const, 'aria-label': name, onClick: () => jump(cell) } : {})}
            >
              {cell.x === 0 && <b>{8 - cell.y}</b>}
              {cell.y === 7 && <i>{name[0]}</i>}
            </Tag>
          )
        })}
      </div>
      <span
        className={`sys-knight${hops === 0 ? ' lost' : hops % 2 ? ' hop-a' : ' hop-b'}`}
        style={{ left: `${at.x * 12.5}%`, top: `${at.y * 12.5}%` }}
        aria-hidden="true"
      >
        <Piece type="n" color="w" set={MAIN_THEME.set} finish={MAIN_THEME.finish} />
      </span>
    </div>
  )
}
