import { useId } from 'react'
import { CLASSIC_SET, FINISHES, FLAT_SETS, SET_ART, type PieceType } from './catalog.ts'
import { FlatPiece } from './FlatPiece.tsx'

interface Props {
  type: PieceType
  color: 'w' | 'b'
  set: string
  finish: string
}

export function Piece({ type, color, set, finish }: Props) {
  const gid = useId().replace(/:/g, '')
  const art = SET_ART[set]?.pieces[type]
  const layers = FLAT_SETS[set]?.[type]
  if (layers) {
    const { white, black } = FINISHES[finish] ?? FINISHES.print!
    return <FlatPiece layers={layers} color={color} finish={finish} colors={color === 'w' ? white : black} />
  }
  if (set === CLASSIC_SET || !art) return <span className={`pc pc-${color}${type} piece`} aria-hidden="true" />
  const f = FINISHES[finish] ?? FINISHES.print!
  const c = color === 'w' ? f.white : f.black
  const flat = set === 'club' && finish !== 'ivory'
  return (
    <svg viewBox="0 0 60 60" className="piece" aria-hidden="true" focusable="false">
      {!flat && (
        <defs>
          <linearGradient id={gid} x1="0" y1="0.1" x2="1" y2="0.25">
            <stop offset="0.1" stopColor={c[0]} />
            <stop offset="1" stopColor={c[1]} />
          </linearGradient>
        </defs>
      )}
      <path d={art.body} fill={c[2]} stroke={c[2]} strokeWidth="2.7" strokeLinejoin="round" />
      <path d={art.body} fill={flat ? c[0] : `url(#${gid})`} />
      {flat && art.shade && <path d={art.shade} fill={c[1]} />}
      {art.lines && (
        <path d={art.lines} fill="none" stroke={c[3]} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {art.solid && <path d={art.solid} fill={c[3]} />}
      {art.light && (
        <path
          d={art.light}
          fill="none"
          stroke="#fff"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity={color === 'w' ? 0.7 : 0.25}
        />
      )}
    </svg>
  )
}
