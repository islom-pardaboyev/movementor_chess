import type { AccountPrefs, Avatar, FirstFilter } from './types.ts'

export const AVATARS: Exclude<Avatar, ''>[] = ['wn', 'wq', 'wr', 'bk', 'bb', 'bp']
export const FIRST_FILTERS: FirstFilter[] = ['all', 'rapid', 'blitz', 'bullet']

export function parsePrefs(value: string | null): AccountPrefs {
  let p: Partial<AccountPrefs> = {}
  try {
    p = (JSON.parse(value ?? '{}') ?? {}) as Partial<AccountPrefs>
  } catch {}
  return {
    avatar: AVATARS.find((a) => a === p.avatar) ?? '',
    auto: p.auto !== false,
    first: FIRST_FILTERS.find((f) => f === p.first) ?? 'all',
  }
}
