import type { KeyMap } from '../keyboard/types.ts'

export type LegacyAvatar = 'wn' | 'wq' | 'wr' | 'bk' | 'bb' | 'bp'
export type CharacterAvatar =
  | 'night-rider'
  | 'queen-beats'
  | 'robo-rook'
  | 'astro-pawn'
  | 'ninja-bishop'
  | 'storm-king'
  | 'dragon-knight'
  | 'ghost-pawn'
  | 'viking-rook'
  | 'wizard-bishop'
  | 'pirate-king'
  | 'frost-queen'
  | 'samurai-rook'
export type Avatar = '' | LegacyAvatar | CharacterAvatar
export type FirstFilter = 'all' | 'rapid' | 'blitz' | 'bullet'

export interface AccountPrefs {
  avatar: Avatar
  auto: boolean
  first: FirstFilter
  keys: KeyMap
  shortcuts: boolean
  holdHints: boolean
  keysButton: boolean
  pageKeys: boolean
}
