import type { ActionId, KeyMap, KeyPress, SwapResult } from './types.ts'

export const ACTIONS: ActionId[] = [
  'home',
  'games',
  'train',
  'messages',
  'account',
  'wrapped',
  'sidebar',
  'theme',
  'mode',
]

export const DEFAULT_KEYS: KeyMap = {
  home: 'Digit1',
  games: 'Digit2',
  train: 'Digit3',
  messages: 'Digit4',
  account: 'Digit5',
  wrapped: 'KeyW',
  sidebar: 'KeyB',
  theme: 'KeyM',
  mode: 'KeyK',
}

export const BLOCKED_CODES = ['KeyD', 'KeyE', 'KeyF']

const USABLE = /^(Key[A-Z]|Digit[0-9])$/

export const isUsable = (code: string) => USABLE.test(code) && !BLOCKED_CODES.includes(code)

export function parseKeys(value: unknown): KeyMap {
  const saved = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const keys = { ...DEFAULT_KEYS }
  for (const id of ACTIONS) {
    const code = saved[id]
    if (typeof code === 'string' && isUsable(code)) keys[id] = code
  }
  return new Set(Object.values(keys)).size === ACTIONS.length ? keys : { ...DEFAULT_KEYS }
}

export const isDefaultKeys = (keys: KeyMap) => ACTIONS.every((id) => keys[id] === DEFAULT_KEYS[id])

export function assignKey(keys: KeyMap, action: ActionId, code: string): SwapResult {
  if (BLOCKED_CODES.includes(code)) return { ok: false, reason: 'browser' }
  if (!USABLE.test(code)) return { ok: false, reason: 'invalid' }
  const taken = ACTIONS.find((id) => id !== action && keys[id] === code) ?? null
  const next = { ...keys, [action]: code }
  if (taken) next[taken] = keys[action]
  return { ok: true, keys: next, swapped: taken }
}

export const keyLabel = (code: string) => code.replace(/^(Key|Digit)/, '')

export const actionFor = (keys: KeyMap, code: string) => ACTIONS.find((id) => keys[id] === code) ?? null

export const isShortcut = (e: KeyPress) => e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.repeat

export const isPlain = (e: KeyPress) => !e.altKey && !e.ctrlKey && !e.metaKey

export function moveIndex(index: number, count: number, key: string) {
  if (!count) return -1
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  if (index < 0) return key === 'ArrowUp' ? count - 1 : 0
  return (index + (key === 'ArrowUp' ? -1 : 1) + count) % count
}
