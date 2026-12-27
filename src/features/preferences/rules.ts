import { parseKeys } from '../keyboard/rules.ts'
import type { AccountPrefs, CharacterAvatar, FirstFilter, LegacyAvatar } from './types.ts'

export const LEGACY_AVATARS: LegacyAvatar[] = ['wn', 'wq', 'wr', 'bk', 'bb', 'bp']
export const AVATARS: CharacterAvatar[] = [
  'night-rider',
  'queen-beats',
  'robo-rook',
  'astro-pawn',
  'ninja-bishop',
  'storm-king',
  'dragon-knight',
  'ghost-pawn',
  'viking-rook',
  'wizard-bishop',
  'pirate-king',
  'frost-queen',
  'samurai-rook',
]

export const isCharacter = (avatar: string): avatar is CharacterAvatar => AVATARS.some((a) => a === avatar)
export const FIRST_FILTERS: FirstFilter[] = ['all', 'rapid', 'blitz', 'bullet']

export function parsePrefs(value: string | null): AccountPrefs {
  let p: Partial<AccountPrefs> = {}
  try {
    p = (JSON.parse(value ?? '{}') ?? {}) as Partial<AccountPrefs>
  } catch {}
  return {
    avatar: [...AVATARS, ...LEGACY_AVATARS].find((a) => a === p.avatar) ?? '',
    auto: p.auto !== false,
    first: FIRST_FILTERS.find((f) => f === p.first) ?? 'all',
    keys: parseKeys(p.keys),
    shortcuts: p.shortcuts !== false,
    holdHints: p.holdHints !== false,
    keysButton: p.keysButton !== false,
    pageKeys: p.pageKeys !== false,
  }
}
