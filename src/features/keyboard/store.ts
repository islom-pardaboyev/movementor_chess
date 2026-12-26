import { useSyncExternalStore } from 'react'
import type { ModePhase } from './types.ts'

let phase: ModePhase = 'idle'
let recording = false
const listeners = new Set<() => void>()

export const modePhase = () => phase

export function setModePhase(next: ModePhase) {
  if (next === phase) return
  phase = next
  if (next === 'idle') delete document.documentElement.dataset.keys
  else document.documentElement.dataset.keys = next
  listeners.forEach((l) => l())
}

export const useModePhase = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => phase,
  )

export const isRecording = () => recording
export const setRecording = (next: boolean) => void (recording = next)

export const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform)
export const altLabel = () => (isMac() ? '⌥' : 'Alt')
