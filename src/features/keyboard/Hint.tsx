import { useAccountPrefs } from '../preferences/store.ts'
import { keyLabel } from './rules.ts'
import { altLabel, isMac } from './store.ts'
import type { ActionId } from './types.ts'

export function Hint({ action, row = false }: { action: ActionId; row?: boolean }) {
  const { keys, shortcuts, pageKeys } = useAccountPrefs()
  if (!shortcuts) return null
  return (
    <kbd className={`kc sb-kh${row ? ' sb-kh-row' : ''}${row && !pageKeys ? ' sb-kh-quiet' : ''}`} aria-hidden="true">
      {row && <span className={isMac() ? 'sb-kh-alt' : 'sb-kh-alt sb-kh-long'}>{altLabel()}</span>}
      {keyLabel(keys[action])}
    </kbd>
  )
}
