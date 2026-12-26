import { calm, rubber } from '../motion/motion.ts'
import { Chess, type Square } from 'chess.js'
import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { useTheme } from '../lib/theme.ts'
import { BOARDS, type PieceType, type Theme } from '../pieces/catalog.ts'
import { Piece } from '../pieces/Piece.tsx'
import type { Mark, Quality } from '../analysis/types.ts'
import { MoveIcon } from './MoveIcon.tsx'
import './Board.css'

const FILES = 'abcdefgh'

interface Props {
  fen: string
  last?: [string, string] | null
  flipped?: boolean
  label?: string
  theme?: Theme
  slide?: boolean
  quality?: Quality | null
  badgeAt?: string
  arrow?: [string, string] | null
  arrows?: readonly (Mark & { fade?: number })[]
  tint?: Quality | null
  ring?: string | readonly string[] | null
  bad?: string | null
  mini?: boolean
  coords?: boolean
  showLast?: boolean
  onMove?: (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n') => void
}

export function Board({
  fen,
  last,
  flipped = false,
  label,
  theme: given,
  slide,
  quality,
  badgeAt,
  arrow,
  arrows,
  tint,
  ring,
  bad,
  mini,
  coords = true,
  showLast = true,
  onMove,
}: Props) {
  const chosen = useTheme()
  const theme = given ?? chosen
  const [picked, setPicked] = useState<{ fen: string; sq: string } | null>(null)
  const [drag, setDrag] = useState<{ x: number; y: number; moved: boolean } | null>(null)
  const swing = useRef({ x: 0, t: 0, rest: 0 })
  const [promo, setPromo] = useState<{ fen: string; from: string; to: string } | null>(null)
  const game = useMemo(() => (onMove ? new Chess(fen) : null), [fen, onMove])
  const from = game && picked?.fen === fen ? picked.sq : null
  const targets = useMemo(
    () => new Set(from ? game!.moves({ square: from as Square, verbose: true }).map((m) => m.to as string) : []),
    [from, game],
  )
  const pending = promo?.fen === fen ? promo : null

  const root = useRef<HTMLDivElement>(null)
  const from0 = last?.[0]
  const to0 = last?.[1]
  useLayoutEffect(() => {
    const el = root.current?.querySelector<HTMLElement>(`[data-sq="${to0}"] .piece`)
    if (!slide || !from0 || !to0 || !el?.animate || calm()) return
    const size = root.current!.clientWidth / 8
    const [x1, y1] = center(from0, !!flipped)
    const [x2, y2] = center(to0, !!flipped)
    el.style.zIndex = '2'
    const run = el.animate([{ translate: `${(x1 - x2) * size}px ${(y1 - y2) * size}px` }, { translate: '0px 0px' }], {
      duration: 320,
      easing: 'cubic-bezier(0.3, 0.1, 0.3, 1)',
    })
    run.onfinish = () => (el.style.zIndex = '')
    return () => run.cancel()
  }, [fen, slide, from0, to0, flipped])

  const squareAt = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const f = Math.floor(((e.clientX - r.left) / r.width) * 8)
    const k = Math.floor(((e.clientY - r.top) / r.height) * 8)
    if (f < 0 || f > 7 || k < 0 || k > 7) return null
    return FILES[flipped ? 7 - f : f]! + (flipped ? k + 1 : 8 - k)
  }
  const play = (a: string, b: string) => {
    setPicked(null)
    const piece = game!.get(a as Square)
    if (piece?.type === 'p' && (b[1] === '8' || b[1] === '1')) return setPromo({ fen, from: a, to: b })
    onMove!(a, b)
  }
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!game || e.button !== 0 || pending) return
    const sq = squareAt(e)
    if (!sq) return
    if (from && targets.has(sq)) return play(from, sq)
    if (game.get(sq as Square)?.color !== game.turn()) return setPicked(null)
    e.preventDefault()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setPicked({ fen, sq })
    swing.current = { x: e.clientX, t: performance.now(), rest: 0 }
    setDrag({ x: e.clientX, y: e.clientY, moved: false })
  }
  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = rubber(e.clientX, box.left, box.right)
    const y = rubber(e.clientY, box.top, box.bottom)
    setDrag((d) => d && { x: d.x, y: d.y, moved: true })
    const el = e.currentTarget.querySelector<HTMLElement>('.sq.picked .piece')
    if (!el) return
    el.style.translate = `${x - drag.x}px ${y - drag.y}px`
    if (calm()) return
    const now = performance.now()
    const speed = (x - swing.current.x) / Math.max(16, now - swing.current.t)
    swing.current.x = x
    swing.current.t = now
    el.style.rotate = `${Math.max(-28, Math.min(28, speed * -22))}deg`
    window.clearTimeout(swing.current.rest)
    swing.current.rest = window.setTimeout(() => (el.style.rotate = '0deg'), 90)
  }
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag) return
    setDrag(null)
    const el = e.currentTarget.querySelector<HTMLElement>('.sq.picked .piece')
    window.clearTimeout(swing.current.rest)
    if (el) el.style.translate = el.style.rotate = ''
    const sq = squareAt(e)
    if (from && sq && sq !== from) {
      if (targets.has(sq)) play(from, sq)
      else setPicked(null)
    }
  }
  const squares = useMemo(() => {
    const board = new Chess(fen, { skipValidation: true }).board()
    const out: {
      sq: string
      piece: { type: PieceType; color: 'w' | 'b' } | null
      light: boolean
      file: number
      rank: number
    }[] = []
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const rr = flipped ? 7 - r : r
        const ff = flipped ? 7 - f : f
        const cell = board[rr]![ff]
        out.push({
          sq: FILES[ff]! + (8 - rr),
          piece: cell ? { type: cell.type as PieceType, color: cell.color } : null,
          light: (rr + ff) % 2 === 0,
          file: f,
          rank: r,
        })
      }
    }
    return out
  }, [fen, flipped])

  const marks = new Map(arrows?.filter((a) => MARKED.has(a.tone ?? 'best')).map((a) => [a.to, TONE[a.tone!]]))
  const c = BOARDS[theme.board]!
  const vars = {
    '--board-light': c.light,
    '--board-dark': c.dark,
    '--board-last-light': c.lastLight,
    '--board-last-dark': c.lastDark,
    '--board-on-light': c.onLight ?? c.dark,
    '--board-on-dark': c.onDark ?? c.light,
    '--board-art': c.art ?? 'none',
    ...(tint ? { '--tint': `var(--q-${tint})` } : {}),
  } as React.CSSProperties
  return (
    <div
      ref={root}
      className={`board${tint ? ' tinted' : ''}${mini ? ' mini' : ''}${drag?.moved ? ' dragging' : ''}`}
      role={onMove ? 'group' : 'img'}
      onPointerDown={down}
      onPointerMove={moveDrag}
      onPointerUp={up}
      onPointerCancel={up}
      aria-label={label ?? 'Chess'}
      aria-hidden={label === '' ? true : undefined}
      style={vars}
    >
      {squares.map((s) => {
        const isLast = showLast && last && (last[0] === s.sq || last[1] === s.sq)
        const mark = last?.[1] === s.sq ? undefined : marks.get(s.sq)
        return (
          <div
            key={s.sq}
            data-sq={s.sq}
            className={`sq ${s.light ? 'light' : 'dark'}${isLast ? ' last' : ''}${from === s.sq ? ' picked' : ''}${ring && (typeof ring === 'string' ? ring === s.sq : ring.includes(s.sq)) ? ' ring' : ''}${bad === s.sq ? ' bad' : ''}${
              targets.has(s.sq) ? (s.piece ? ' target take' : ' target') : ''
            }${game && s.piece?.color === game.turn() ? ' can' : ''}${mark ? ' marked' : ''}`}
            style={mark ? ({ '--mark': `var(${mark})` } as React.CSSProperties) : undefined}
          >
            {!mini && coords && s.rank === 7 && <span className="coord file">{s.sq[0]}</span>}
            {!mini && coords && s.file === 0 && <span className="coord rank">{s.sq[1]}</span>}
            {quality && (badgeAt ?? last?.[1]) === s.sq && (
              <MoveIcon key={fen} q={quality} size={28} className="sq-badge pop" />
            )}
            {s.piece && <Piece type={s.piece.type} color={s.piece.color} set={theme.set} finish={theme.finish} />}
          </div>
        )
      })}
      {pending && (
        <div className="promo" role="group" aria-label="Promotion" onPointerDown={(e) => e.stopPropagation()}>
          {(['q', 'r', 'b', 'n'] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-label={p}
              onClick={() => {
                setPromo(null)
                onMove?.(pending.from, pending.to, p)
              }}
            >
              <Piece type={p} color={game!.turn()} set={theme.set} finish={theme.finish} />
            </button>
          ))}
        </div>
      )}
      {arrow && <Arrow key={arrow.join('')} from={arrow[0]} to={arrow[1]} flipped={flipped} />}
      {arrows?.map((a) => (
        <Arrow key={a.from + a.to + a.tone} {...a} flipped={flipped} />
      ))}
    </div>
  )
}

function center(sq: string, flipped: boolean): [number, number] {
  const f = FILES.indexOf(sq[0]!)
  const r = Number(sq[1])
  return [(flipped ? 7 - f : f) + 0.5, (flipped ? r - 1 : 8 - r) + 0.5]
}

const TONE = { best: '--arrow-best', main: '--arrow-main', danger: '--arrow-danger', reply: '--arrow-reply' }
const MARKED: ReadonlySet<string> = new Set(['main', 'danger'])

function Arrow({
  from,
  to,
  flipped,
  tone = 'best',
  fade = 1,
}: {
  from: string
  to: string
  flipped: boolean
  tone?: keyof typeof TONE
  fade?: number
}) {
  const color = `var(${TONE[tone]})`
  const [x1, y1] = center(from, flipped)
  const [x2, y2] = center(to, flipped)
  const dx = x2 - x1
  const dy = y2 - y1
  const knight = (Math.abs(dx) === 1 && Math.abs(dy) === 2) || (Math.abs(dx) === 2 && Math.abs(dy) === 1)
  const corner: [number, number] | null = knight ? (Math.abs(dx) > Math.abs(dy) ? [x2, y1] : [x1, y2]) : null
  const [px, py] = corner ?? [x1, y1]
  const len = Math.hypot(x2 - px, y2 - py)
  const ux = (x2 - px) / len
  const uy = (y2 - py) / len
  const hl = 0.42
  const hw = 0.27
  const bx = x2 - ux * hl
  const by = y2 - uy * hl
  const path = `M${x1},${y1} ${corner ? `L${corner[0]},${corner[1]} ` : ''}L${bx},${by}`
  const head = `${x2},${y2} ${bx - uy * hw},${by + ux * hw} ${bx + uy * hw},${by - ux * hw}`
  return (
    <svg className="arrow fade" viewBox="0 0 8 8" aria-hidden="true">
      <g opacity={0.85 * fade}>
        <path d={path} fill="none" stroke={color} strokeWidth={0.19} strokeLinejoin="miter" />
        <polygon points={head} fill={color} />
      </g>
    </svg>
  )
}
