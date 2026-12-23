import { useSyncExternalStore } from 'react'
import { pushSetting, SYNCED_EVENT } from './sync.ts'
import type { BoardOptions } from './types.ts'
import { BOARDS, FINISHES, MAIN_THEME, SET_IDS, type Theme } from '../pieces/catalog.ts'

const KEY = 'etyud:theme'

function valid(t: Partial<Theme>): t is Theme {
  return !!t.board && !!t.set && !!t.finish && t.board in BOARDS && SET_IDS.includes(t.set) && t.finish in FINISHES
}
function read(): Theme {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Theme>
    return valid(t) ? t : MAIN_THEME
  } catch {
    return MAIN_THEME
  }
}

let state: Theme = read()
const listeners = new Set<() => void>()

export function setTheme(patch: Partial<Theme>) {
  state = { ...state, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    pushSetting('theme')
  } catch {}
  listeners.forEach((l) => l())
}
export const useTheme = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => state,
  )

export type { BoardOptions }
const OPT_KEY = 'etyud:board-options'
function readOptions(): BoardOptions {
  const base = { coords: true, last: true, badges: true, sound: true }
  try {
    return { ...base, ...(JSON.parse(localStorage.getItem(OPT_KEY) ?? '{}') as Partial<BoardOptions>) }
  } catch {
    return base
  }
}
let options = readOptions()
export function setBoardOption(key: keyof BoardOptions, value: boolean) {
  options = { ...options, [key]: value }
  try {
    localStorage.setItem(OPT_KEY, JSON.stringify(options))
    pushSetting('board')
  } catch {}
  listeners.forEach((l) => l())
}
export const useBoardOptions = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => options,
  )

if (typeof window !== 'undefined')
  window.addEventListener(SYNCED_EVENT, () => {
    state = read()
    options = readOptions()
    listeners.forEach((l) => l())
  })
