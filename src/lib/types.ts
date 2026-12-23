import type { User } from 'firebase/auth'

export interface AuthState {
  user: User | null
  loading: boolean
  refresh: () => void
}

export type ModelId = 'lite' | 'full'
export interface Prefs {
  model: ModelId
  depth: number
}

export interface BoardOptions {
  coords: boolean
  last: boolean
  badges: boolean
  sound: boolean
}

export interface Profile {
  avatar?: string
  country?: string
}
