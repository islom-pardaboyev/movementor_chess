import type { GameInfo, PositionEval } from '../analysis/types.ts'
import { loadAnalysis, loadGame } from './db.ts'
import { moveList, parsePgn, SAMPLE_PGN } from './pgn.ts'

export async function loadGameById(id: string): Promise<GameInfo | undefined> {
  if (id !== 'sample') return loadGame(id)
  const p = parsePgn(SAMPLE_PGN, { id: 'sample', opening: '', timeClass: 'sample' })
  return p.ok ? p.game : undefined
}

export async function loadComplete(game: GameInfo): Promise<PositionEval[] | null> {
  const cached = await loadAnalysis(game.id)
  if (!cached) return null
  let need: number
  try {
    need = moveList(game.pgn).fens.length
  } catch {
    return null
  }
  return cached.length === need && cached.every((e) => e?.lines?.length) ? cached : null
}

export function timeControl(pgn: string): string {
  const m = /\[TimeControl "(\d+)(?:\+(\d+))?"\]/.exec(pgn)
  return m ? `${Math.round((Number(m[1]) / 60) * 10) / 10}+${m[2] ?? 0}` : ''
}

export const isChessCom = (g: GameInfo) => g.timeClass !== 'sample' && g.timeClass !== 'pgn'
export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
