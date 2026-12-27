import { classify } from '../../analysis/classify.ts'
import { phaseOf } from '../../analysis/phases.ts'
import type { Color, GameInfo, PositionEval } from '../../analysis/types.ts'
import { lineWin } from '../../analysis/winpct.ts'
import { moveList } from '../../lib/pgn.ts'
import type { Puzzle } from './types.ts'

const MINE = new Set(['mistake', 'blunder', 'miss'])
const MIN_WIN_BEFORE = 25
const ALT_GAP = 3
const CLEAR_GAP = 5

const colorOf = (game: GameInfo): Color | null => {
  const me = game.me?.toLowerCase()
  if (!me) return null
  if (game.white.toLowerCase() === me) return 'w'
  if (game.black.toLowerCase() === me) return 'b'
  return null
}

const winFor = (color: Color, line: PositionEval['lines'][number] | undefined) =>
  color === 'w' ? lineWin(line) : 100 - lineWin(line)

export function buildPuzzles(game: GameInfo, evals: PositionEval[]): Puzzle[] {
  const color = colorOf(game)
  if (!color) return []
  let parsed: ReturnType<typeof moveList>
  try {
    parsed = moveList(game.pgn)
  } catch {
    return []
  }
  const rows = classify(parsed.moves, parsed.fens, evals)
  const out: Puzzle[] = []
  for (const r of rows) {
    if (r.color !== color || !MINE.has(r.quality)) continue
    const before = evals[r.ply - 1]
    const best = before?.lines[0]?.pv[0]
    if (!before || !best || best === r.uci) continue
    const top = winFor(color, before.lines[0])
    if (top < MIN_WIN_BEFORE) continue
    const third = before.lines[2]
    if (third && top - winFor(color, third) <= CLEAR_GAP) continue
    const second = before.lines[1]
    const accept = [best]
    const alt = second?.pv[0]
    if (alt && alt !== best && top - winFor(color, second) <= ALT_GAP) accept.push(alt)
    const prev = parsed.moves[r.ply - 2]
    out.push({
      id: `${game.id}:${r.ply}`,
      gameId: game.id,
      ply: r.ply,
      fen: parsed.fens[r.ply - 1]!,
      color,
      best,
      accept,
      topWin: top,
      played: r.uci,
      loss: r.loss,
      quality: r.quality,
      phase: phaseOf(r.ply, parsed.fens[r.ply - 1]!),
      opponent: color === 'w' ? game.black : game.white,
      last: prev ? [prev.from, prev.to] : null,
    })
  }
  return out
}

export function pickPuzzles(all: Puzzle[], solved: ReadonlySet<string>, max = 30): Puzzle[] {
  return all
    .filter((p) => !solved.has(p.id))
    .sort((a, b) => b.loss - a.loss)
    .slice(0, max)
}

export function startFrom(queue: Puzzle[], id: string | undefined): Puzzle[] {
  const first = queue.find((p) => p.id === id)
  return first ? [first, ...queue.filter((p) => p !== first)] : queue
}

export const isCorrect = (p: Puzzle, uci: string) => p.accept.includes(uci)

const ACCEPT_LOSS = 2

export const isAcceptable = (p: Pick<Puzzle, 'topWin' | 'color'>, after: PositionEval | null | undefined) =>
  !!after && p.topWin - winFor(p.color, after.lines[0]) < ACCEPT_LOSS
