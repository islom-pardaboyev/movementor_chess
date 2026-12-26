import { useAccountPrefs } from '../preferences/store.ts'
import { keyLabel } from './rules.ts'
import type { ActionId } from './types.ts'

export function useShortcutProps() {
  const { keys, shortcuts } = useAccountPrefs()
  return (action: ActionId) => ({
    'data-k': action,
    'aria-keyshortcuts': shortcuts ? `Alt+${keyLabel(keys[action])}` : undefined,
  })
}
