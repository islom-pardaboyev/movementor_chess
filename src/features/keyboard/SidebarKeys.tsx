import { Link } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import { useAccountPrefs } from '../preferences/store.ts'
import { toggleMode } from './mode.ts'
import { keyLabel } from './rules.ts'
import { altLabel, useModePhase } from './store.ts'
import { useShortcutProps } from './useShortcutProps.ts'

export function SidebarKeys() {
  const { t: T } = useT()
  const t = T.ui.keyboard
  const { keys, shortcuts, keysButton } = useAccountPrefs()
  const phase = useModePhase()
  const shortcut = useShortcutProps()
  const on = phase === 'on'
  if (!shortcuts || !keysButton) return null

  return (
    <div className={`sb-keys${on ? ' on' : ''}`}>
      <button
        type="button"
        className="sb-link sb-keys-btn"
        aria-pressed={on}
        onClick={toggleMode}
        {...shortcut('mode')}
      >
        <Icon name="keyboard" size={22} width={1.9} className="sb-i" />
        <span className="sb-lb">{on ? t.close : t.title}</span>
        <span className="sb-kcs" aria-hidden="true">
          {on ? (
            <kbd className="kc">Esc</kbd>
          ) : (
            <>
              <kbd className="kc">{altLabel()}</kbd>
              <kbd className="kc">{keyLabel(keys.mode)}</kbd>
            </>
          )}
        </span>
        <kbd className="kc sb-kh" aria-hidden="true">
          {keyLabel(keys.mode)}
        </kbd>
      </button>
      {on && (
        <p className="sb-khelp">
          <kbd className="kc" aria-hidden="true">
            ↑
          </kbd>
          <kbd className="kc" aria-hidden="true">
            ↓
          </kbd>
          <span>{t.choose}</span>
          <Link to="/account/keyboard">{t.change}</Link>
        </p>
      )}
    </div>
  )
}
