import { analysesRev, analyzedGames } from '../../lib/db.ts'
import { loadCompleteAll } from '../../lib/game.ts'
import { OWNER } from '../../lib/sync.ts'
import { buildPuzzles } from './puzzles.ts'
import type { Puzzle } from './types.ts'

const GAMES = 20
let flight: { key: string; puzzles: Promise<Puzzle[]> } | null = null

export const puzzlesKey = () => `${analysesRev}:${localStorage.getItem(OWNER)}`

export function loadPuzzles(): Promise<Puzzle[]> {
  const key = puzzlesKey()
  if (flight?.key === key) return flight.puzzles
  const puzzles = analyzedGames(GAMES).then(async (games) => {
    const evals = await loadCompleteAll(games)
    return games.flatMap((g, i) => (evals[i] ? buildPuzzles(g, evals[i]) : []))
  })
  const mine = { key, puzzles }
  flight = mine
  const clear = () => {
    if (flight === mine) flight = null
  }
  puzzles.then(clear, clear)
  return puzzles
}
