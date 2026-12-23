import { createContext, useContext } from 'react'
import type { StreakState } from './types.ts'

export const StreakCtx = createContext<StreakState>({ streak: 0, best: 0, celebrate: null, dismiss: () => {} })
export const useStreak = () => useContext(StreakCtx)
