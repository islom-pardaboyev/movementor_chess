import type { GameInfo, PositionEval } from '../analysis/types.ts'
import { loadAnalyses, loadAnalysis, loadGame } from './db.ts'
import { moveList, parsePgn, SAMPLE_PGN } from './pgn.ts'

export async function loadGameById(id: string): Promise<GameInfo | undefined> {
  if (id !== 'sample') return loadGame(id)
  const p = parsePgn(SAMPLE_PGN, { id: 'sample', opening: '', timeClass: 'sample' })
  return p.ok ? p.game : undefined
}

function complete(game: GameInfo, cached: PositionEval[] | null | undefined): PositionEval[] | null {
  if (!cached) return null
  let need: number
  try {
    need = moveList(game.pgn).fens.length
  } catch {
    return null
  }
  return cached.length === need && cached.every((e) => e?.lines?.length) ? cached : null
}

export async function loadCompleteAll(games: GameInfo[]): Promise<(PositionEval[] | null)[]> {
  const found = await loadAnalyses(games.map((g) => g.id))
  return games.map((g) => complete(g, found.get(g.id)))
}

export const loadComplete = async (game: GameInfo) => complete(game, await loadAnalysis(game.id))

export function timeControl(pgn: string): string {
  const m = /\[TimeControl "(\d+)(?:\+(\d+))?"\]/.exec(pgn)
  return m ? `${Math.round((Number(m[1]) / 60) * 10) / 10}+${m[2] ?? 0}` : ''
}

export const isChessCom = (g: GameInfo) => g.timeClass !== 'sample' && g.timeClass !== 'pgn'
export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
