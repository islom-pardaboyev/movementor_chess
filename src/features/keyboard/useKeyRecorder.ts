import { useEffect, useState } from 'react'
import { setAccountPrefs, useAccountPrefs } from '../preferences/store.ts'
import { assignKey, keyLabel } from './rules.ts'
import { setRecording } from './store.ts'
import type { ActionId, KeyRefusal } from './types.ts'

export type RecorderNote =
  { kind: 'swapped'; key: string; other: ActionId; now: string } | { kind: KeyRefusal; key: string } | null

const MODIFIERS = ['Alt', 'AltGraph', 'Shift', 'Control', 'Meta']

export function useKeyRecorder() {
  const { keys, shortcuts } = useAccountPrefs()
  const [recording, setAction] = useState<ActionId | null>(null)
  const [note, setNote] = useState<RecorderNote>(null)
  const active = shortcuts ? recording : null

  useEffect(() => {
    if (!active) return
    setRecording(true)
    const cancel = () => setAction(null)
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.key === 'Tab') return cancel()
      e.preventDefault()
      e.stopPropagation()
      if (e.repeat || MODIFIERS.includes(e.key)) return
      if (e.key === 'Escape') {
        setNote(null)
        return cancel()
      }
      const result = assignKey(keys, active, e.code)
      if (!result.ok) return setNote({ kind: result.reason, key: keyLabel(e.code) })
      setAccountPrefs({ keys: result.keys })
      const { swapped } = result
      setNote(
        swapped
          ? { kind: 'swapped', key: keyLabel(e.code), other: swapped, now: keyLabel(result.keys[swapped]) }
          : null,
      )
      cancel()
    }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('blur', cancel)
    return () => {
      setRecording(false)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('blur', cancel)
    }
  }, [active, keys])

  return {
    recording: active,
    note,
    record: (action: ActionId) => {
      setNote(null)
      setAction((current) => (current === action ? null : action))
    },
    clear: () => {
      setAction(null)
      setNote(null)
    },
  }
}
