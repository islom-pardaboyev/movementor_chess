import type { KeyMap } from '../keyboard/types.ts'

export type Avatar = '' | 'wn' | 'wq' | 'wr' | 'bk' | 'bb' | 'bp'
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
