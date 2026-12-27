import type { User } from 'firebase/auth'
import type { NavigateFunction } from 'react-router'
import type { GameInfo } from '../analysis/types.ts'
import { saveGame } from './db.ts'
import { loadComplete } from './game.ts'

export async function startReview(game: GameInfo, user: User | null, navigate: NavigateFunction, me?: string) {
  await saveGame({ ...game, me })
  const reviewed = !!(await loadComplete(game))
  const target = reviewed ? `/review/${game.id}` : `/review/${game.id}/setup`
  navigate(user || reviewed ? target : `/auth?next=${encodeURIComponent(target)}`)
}

export async function rerunReview(game: GameInfo, navigate: NavigateFunction, me?: string) {
  await saveGame({ ...game, me })
  navigate(`/review/${game.id}/setup`)
}
