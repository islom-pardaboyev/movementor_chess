export type ActionId = 'home' | 'games' | 'train' | 'messages' | 'account' | 'wrapped' | 'sidebar' | 'theme' | 'mode'

export type KeyMap = Record<ActionId, string>

export type ModePhase = 'idle' | 'hold' | 'on'

export interface KeyPress {
  code: string
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  repeat: boolean
}

export type KeyRefusal = 'browser' | 'invalid'

export type SwapResult = { ok: true; keys: KeyMap; swapped: ActionId | null } | { ok: false; reason: KeyRefusal }
