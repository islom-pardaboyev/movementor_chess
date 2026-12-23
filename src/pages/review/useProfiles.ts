import { useEffect, useState } from 'react'
import type { GameInfo } from '../../analysis/types.ts'
import { isChessCom } from '../../lib/game.ts'
import { fetchProfile, type Profile } from '../../lib/profile.ts'

export function useProfiles(game: GameInfo) {
  const [profiles, setProfiles] = useState<Record<string, Profile>>({})
  useEffect(() => {
    if (!isChessCom(game)) return
    let live = true
    for (const n of [game.white, game.black])
      void fetchProfile(n).then((p) => {
        if (live) setProfiles((o) => ({ ...o, [n]: p }))
      })
    return () => {
      live = false
    }
  }, [game])
  return profiles
}
