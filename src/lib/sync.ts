import { inCloud, session } from './cloud.ts'
import { readSettings, writeSettings } from './cloud-docs.ts'
import { unionIds } from './id-set.ts'

export const SYNCED_EVENT = 'etyud:synced'
export const OWNER = 'etyud:owner'
const KEYS = {
  prefs: 'etyud:engine-prefs',
  theme: 'etyud:theme',
  board: 'etyud:board-options',
  lang: 'etyud:lang',
  chesscom: 'etyud:chesscom-user',
  intro: 'etyud:intro',
  account: 'etyud:account-prefs',
  practice: 'etyud:practice-solved',
  drills: 'etyud:drills-solved',
} as const
const isIdSet = (name: string): name is 'practice' | 'drills' => name === 'practice' || name === 'drills'

export function pushSetting(name: keyof typeof KEYS) {
  const value = localStorage.getItem(KEYS[name])
  if (value === null) return
  if (isIdSet(name)) {
    void inCloud(async (s) => {
      const theirs = (await readSettings(s))[name]
      const merged = unionIds(typeof theirs === 'string' ? theirs : null, value)
      localStorage.setItem(KEYS[name], merged)
      await writeSettings(s, { [name]: merged })
    })
    return
  }
  void inCloud((s) => writeSettings(s, { [name]: value }))
}

const SOLVED_KEY = KEYS.practice

export async function setChesscomUser(next: string) {
  const prev = localStorage.getItem(KEYS.chesscom)
  if (prev && prev.toLowerCase() !== next.toLowerCase()) {
    const { clearAllGames } = await import('./db.ts')
    await clearAllGames()
    localStorage.setItem(SOLVED_KEY, '[]')
    await inCloud((s) => writeSettings(s, { practice: '[]' }))
  }
  localStorage.setItem(KEYS.chesscom, next)
  pushSetting('chesscom')
}

export async function syncAccount(): Promise<void> {
  try {
    const s = await session()
    if (!s) return
    const remote = await readSettings(s)
    const owner = localStorage.getItem(OWNER)
    const mine = !owner || owner === s.uid
    const upload: Record<string, string> = {}
    for (const [name, key] of Object.entries(KEYS)) {
      const theirs = remote[name]
      const local = localStorage.getItem(key)
      if (isIdSet(name)) {
        const merged = unionIds(typeof theirs === 'string' ? theirs : null, mine ? local : null)
        if (merged !== '[]') localStorage.setItem(key, merged)
        if (mine && merged !== '[]' && merged !== theirs) upload[name] = merged
      } else if (typeof theirs === 'string') localStorage.setItem(key, theirs)
      else if (mine && local !== null) upload[name] = local
    }
    window.dispatchEvent(new Event(SYNCED_EVENT))
    if (Object.keys(upload).length) await writeSettings(s, upload)
    if (!owner) {
      const { uploadLocal } = await import('./db.ts')
      await uploadLocal()
      localStorage.setItem(OWNER, s.uid)
    }
  } catch (e) {
    console.warn('cloud sync failed', (e as { code?: string }).code ?? e)
  }
}
