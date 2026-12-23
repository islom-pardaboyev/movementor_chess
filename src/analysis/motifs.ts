import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js'
import type { Color } from './types.ts'

export const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }
const FILES = 'abcdefgh'
const RAYS: Partial<Record<PieceSymbol, [number, number][]>> = {
  b: [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  r: [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
}
RAYS.q = [...RAYS.b!, ...RAYS.r!]

interface Target {
  square: Square
  piece: PieceSymbol
}
interface Line2 {
  kind: 'pin' | 'skewer'
  front: Target
  back: Target
}

const toMove = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })

export function tryUci(c: Chess, uci: string | undefined): Move | null {
  if (!uci) return null
  try {
    return c.move(toMove(uci))
  } catch {
    return null
  }
}

export function targetsFrom(c: Chess, from: Square, color: Color): Target[] {
  const me = c.get(from)
  if (!me) return []
  const them: Color = color === 'w' ? 'b' : 'w'
  return c
    .board()
    .flat()
    .filter((p) => {
      if (!p || p.color !== them || !c.attackers(p.square, color).includes(from)) return false
      if (p.type === 'k' || VALUE[p.type] > VALUE[me.type]) return true
      return p.type !== 'p' && !c.attackers(p.square, them).length
    })
    .map((p) => ({ square: p!.square, piece: p!.type }))
}

export function isLoose(c: Chess, square: Square): boolean {
  const p = c.get(square)
  if (!p || p.type === 'k') return false
  const takers = c.attackers(square, p.color === 'w' ? 'b' : 'w')
  if (!takers.length) return false
  if (!c.attackers(square, p.color).length) return true
  return Math.min(...takers.map((s) => VALUE[c.get(s)!.type])) < VALUE[p.type]
}

export function lineTactics(c: Chess, square: Square): Line2[] {
  const me = c.get(square)
  const dirs = me && RAYS[me.type]
  if (!me || !dirs) return []
  const out: Line2[] = []
  for (const [df, dr] of dirs) {
    const seen: Target[] = []
    let f = FILES.indexOf(square[0]!) + df
    let r = Number(square[1]) + dr
    while (f >= 0 && f < 8 && r >= 1 && r <= 8 && seen.length < 2) {
      const sq = `${FILES[f]}${r}` as Square
      const p = c.get(sq)
      if (p) {
        if (p.color === me.color) break
        seen.push({ square: sq, piece: p.type })
      }
      f += df
      r += dr
    }
    const [front, back] = seen
    if (!front || !back) continue
    if (back.piece === 'k' || (VALUE[back.piece] > VALUE[front.piece] && VALUE[back.piece] > VALUE[me.type])) {
      if (front.piece !== 'p') out.push({ kind: 'pin', front, back })
    } else if (VALUE[front.piece] > VALUE[back.piece] && VALUE[front.piece] > VALUE[me.type] && back.piece !== 'p')
      out.push({ kind: 'skewer', front, back })
  }
  return out
}

export function discovered(before: Chess, after: Chess, move: Move): { from: Square; target: Target } | null {
  const color = move.color
  const them: Color = color === 'w' ? 'b' : 'w'
  for (const p of after.board().flat()) {
    if (!p || p.color !== them || p.type === 'p') continue
    const old = before.attackers(p.square, color)
    for (const from of after.attackers(p.square, color)) {
      if (from === move.to || old.includes(from) || !RAYS[after.get(from)!.type]) continue
      if (p.type === 'k' || VALUE[p.type] > VALUE[after.get(from)!.type] || !after.attackers(p.square, them).length)
        return { from, target: { square: p.square, piece: p.type } }
    }
  }
  return null
}

export function threatensMate(c: Chess): boolean {
  if (c.inCheck() || c.isGameOver()) return false
  const [board, turn, castling] = c.fen().split(' ')
  try {
    const again = new Chess(`${board} ${turn === 'w' ? 'b' : 'w'} ${castling} - 0 1`)
    return again.moves().some((san) => san.endsWith('#'))
  } catch {
    return false
  }
}

function balance(c: Chess, color: Color): number {
  let sum = 0
  for (const p of c.board().flat()) if (p && p.type !== 'k') sum += (p.color === color ? 1 : -1) * VALUE[p.type]
  return sum
}

interface Swing {
  gain: number
  taken: PieceSymbol[]
  plies: number
}

export function swing(fen: string, pv: string[], color: Color, max = 8): Swing {
  const c = new Chess(fen)
  const start = balance(c, color)
  let result: Swing = { gain: 0, taken: [], plies: 0 }
  const taken: PieceSymbol[] = []
  const moves: Move[] = []
  for (const uci of pv.slice(0, max + 1)) {
    const m = tryUci(c, uci)
    if (!m) break
    moves.push(m)
  }
  c.load(fen)
  for (let i = 0; i < moves.length && i < max; i++) {
    const m = c.move(moves[i]!.san)
    if (m.color === color && m.captured) taken.push(m.captured)
    const next = moves[i + 1]
    const cut = !next && (c.inCheck() || (!!m.captured && c.moves({ verbose: true }).some((x) => x.to === m.to)))
    if (!next?.captured && !next?.promotion && !cut)
      result = { gain: balance(c, color) - start, taken: [...taken].sort((x, y) => VALUE[y] - VALUE[x]), plies: i + 1 }
  }
  return result
}
