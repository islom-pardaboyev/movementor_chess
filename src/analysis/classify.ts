import { Chess, type Move } from 'chess.js'
import { accuracy } from './accuracy.ts'
import { isBookMove } from './book.ts'
import { isThreat } from './tricky.ts'
import { BRILLIANT, GREAT, MISS, THRESHOLDS, TRICKY } from './thresholds.ts'
import type { Color, MoveRow, PositionEval, Quality, Summary } from './types.ts'
import { lineWin } from './winpct.ts'

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
export const QUALITIES: Quality[] = [
  'brilliant',
  'great',
  'tricky',
  'book',
  'best',
  'excellent',
  'good',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
]

const mine = (whiteWin: number, color: Color) => (color === 'w' ? whiteWin : 100 - whiteWin)

export function qualityOf(loss: number, isBest: boolean): Quality {
  if (isBest || loss <= 0) return 'best'
  if (loss < THRESHOLDS.excellent) return 'excellent'
  if (loss < THRESHOLDS.good) return 'good'
  if (loss < THRESHOLDS.inaccuracy) return 'inaccuracy'
  if (loss < THRESHOLDS.mistake) return 'mistake'
  return 'blunder'
}

function isBrilliant(before: string, move: Move, loss: number, winBefore: number, winAfter: number): boolean {
  if (loss > BRILLIANT.maxLoss || winBefore > BRILLIANT.maxWinBefore || winAfter < BRILLIANT.minWinAfter) return false
  if (move.piece === 'p' || move.piece === 'k' || move.captured === 'q') return false
  const c = new Chess(before)
  c.move(move)
  const attackers = c.moves({ verbose: true }).filter((m) => m.to === move.to && m.captured)
  if (!attackers.length) return false
  const lowest = Math.min(...attackers.map((m) => VALUE[m.piece] ?? 0))
  const gained = move.captured ? (VALUE[move.captured] ?? 0) : 0
  const lost = (VALUE[move.piece] ?? 0) - gained
  return lowest < (VALUE[move.piece] ?? 0) + 0 && lost >= BRILLIANT.minSacrifice
}

function isGreat(before: PositionEval, winBefore: number, color: Color): boolean {
  const second = before.lines[1]
  if (!second?.pv.length || winBefore > GREAT.maxWinBefore) return false
  return winBefore - mine(lineWin(second), color) >= GREAT.minGap
}

function isTricky(fen: string, uci: string, before: PositionEval, after: PositionEval, color: Color): boolean {
  const [first, second] = after.lines
  const best = before.lines[0]?.pv[0]
  if (!first?.pv.length || !second?.pv.length || !best) return false
  const opp = color === 'w' ? 'b' : 'w'
  if (mine(lineWin(first), opp) - mine(lineWin(second), opp) < TRICKY.minGap) return false
  return isThreat(fen, uci) && !isThreat(fen, best)
}

const isRecapture = (prev: Move | undefined, move: Move) => !!prev?.captured && !!move.captured && prev.to === move.to

function isMiss(prev: MoveRow | undefined, winBefore: number): boolean {
  return !!prev && prev.loss >= MISS.oppLoss && winBefore >= MISS.minWinBefore
}

export function classify(pgnMoves: Move[], fens: string[], evals: (PositionEval | undefined)[]): MoveRow[] {
  const rows: MoveRow[] = []
  for (let i = 0; i < pgnMoves.length; i++) {
    const m = pgnMoves[i]!
    const before = evals[i]
    const after = evals[i + 1]
    if (!before || !after) break
    const color = m.color
    const winBefore = mine(lineWin(before.lines[0]), color)
    const winAfter = mine(lineWin(after.lines[0]), color)
    const uci = m.from + m.to + (m.promotion ?? '')
    const inBook = isBookMove(fens[i]!, fens[i + 1]!, i)
    const isBest = before.lines[0]?.pv[0] === uci
    const loss = inBook || isBest ? 0 : Math.max(0, winBefore - winAfter)
    let quality: Quality = inBook ? 'book' : qualityOf(loss, isBest)
    const top = quality === 'best' || quality === 'excellent'
    if (top && isBrilliant(fens[i]!, m, loss, winBefore, winAfter)) quality = 'brilliant'
    else if (quality === 'best' && !isRecapture(pgnMoves[i - 1], m) && isGreat(before, winBefore, color))
      quality = 'great'
    else if ((quality === 'inaccuracy' || quality === 'mistake') && isMiss(rows[i - 1], winBefore)) quality = 'miss'
    if ((quality === 'good' || quality === 'inaccuracy') && isTricky(fens[i]!, uci, before, after, color))
      quality = 'tricky'
    rows.push({ ply: i + 1, color, san: m.san, uci, quality, loss })
  }
  return rows
}

export function summarize(rows: MoveRow[]): Summary {
  const empty = () => Object.fromEntries(QUALITIES.map((q) => [q, 0])) as Record<Quality, number>
  const counts = { w: empty(), b: empty() }
  const losses: Record<Color, number[]> = { w: [], b: [] }
  for (const r of rows) {
    counts[r.color][r.quality]++
    losses[r.color].push(r.loss)
  }
  return { accuracy: { w: accuracy(losses.w), b: accuracy(losses.b) }, counts }
}
