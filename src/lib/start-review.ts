import type { User } from 'firebase/auth'
import type { NavigateFunction } from 'react-router'
import type { GameInfo } from '../analysis/types.ts'
import { saveGame } from './db.ts'
import { loadComplete } from './game.ts'

export async function startReview(game: GameInfo, user: User | null, navigate: NavigateFunction, me?: string) {
  await saveGame({ ...game, me })
  const target = `/review/${game.id}/setup`
  navigate(user || (await loadComplete(game)) ? target : `/auth?next=${encodeURIComponent(target)}`)
}
