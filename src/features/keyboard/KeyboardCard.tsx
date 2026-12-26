import { Switch } from '../../components/Switch.tsx'
import { useT } from '../../i18n/index.tsx'
import { setAccountPrefs, useAccountPrefs } from '../preferences/store.ts'
import { ACTIONS, DEFAULT_KEYS, isDefaultKeys, keyLabel } from './rules.ts'
import { altLabel } from './store.ts'
import type { ActionId } from './types.ts'
import { useKeyRecorder } from './useKeyRecorder.ts'
import './card.css'

export function KeyboardCard({ onSaved }: { onSaved: () => void }) {
  const { t: T } = useT()
  const t = T.ui.keyboard
  const { keys, shortcuts, holdHints, keysButton, pageKeys } = useAccountPrefs()
  const { recording, note, record, clear } = useKeyRecorder()
  const names: Record<ActionId, string> = {
    home: T.nav.home,
    games: T.nav.games,
    train: T.nav.train,
    messages: T.nav.messages,
    account: T.ui.account.title,
    wrapped: T.nav.wrapped,
    sidebar: t.sidebar,
    theme: t.theme,
    mode: t.mode,
  }
  const save = (patch: Parameters<typeof setAccountPrefs>[0]) => {
    setAccountPrefs(patch)
    onSaved()
  }
  const refused = note?.kind === 'browser' || note?.kind === 'invalid'
  const message = !note
    ? recording
      ? t.pressAbout
      : ''
    : note.kind === 'swapped'
      ? t.swapped(note.key, names[note.other], note.now)
      : note.kind === 'browser'
        ? t.browser(note.key)
        : t.invalid

  const rows = [
    { name: t.control, about: t.controlAbout, on: shortcuts, set: (v: boolean) => save({ shortcuts: v }) },
    { name: t.pages, about: t.pagesAbout, on: pageKeys, set: (v: boolean) => save({ pageKeys: v }), sub: true },
    { name: t.hold, about: t.holdAbout, on: holdHints, set: (v: boolean) => save({ holdHints: v }), sub: true },
    { name: t.button, about: t.buttonAbout, on: keysButton, set: (v: boolean) => save({ keysButton: v }), sub: true },
  ]

  return (
    <section id="ac-keyboard" tabIndex={-1} className="card ac-card kset" aria-labelledby="ac-keyboard-title">
      <h2 id="ac-keyboard-title">{t.title}</h2>
      <p className="muted kset-about">{t.about}</p>
      <div className="kset-cols">
        <div>
          {rows.map((row) => (
            <div key={row.name} className={`kset-row${row.sub && !shortcuts ? ' dim' : ''}`}>
              <div>
                <b>{row.name}</b>
                <span>{row.about}</span>
              </div>
              <Switch on={row.on} label={row.name} onChange={row.set} disabled={row.sub && !shortcuts} />
            </div>
          ))}
        </div>
        <div className={shortcuts ? '' : 'dim'}>
          <ul className="kset-keys">
            {ACTIONS.map((id) => {
              const on = recording === id
              return (
                <li key={id}>
                  <b>{names[id]}</b>
                  <button
                    type="button"
                    className={`kset-key${on ? ' rec' : ''}`}
                    aria-label={t.edit(names[id], `${altLabel()} + ${keyLabel(keys[id])}`)}
                    aria-pressed={on}
                    disabled={!shortcuts}
                    onClick={() => record(id)}
                  >
                    {on ? (
                      t.press
                    ) : (
                      <>
                        <kbd className="kc">{altLabel()}</kbd>
                        <kbd className="kc">{keyLabel(keys[id])}</kbd>
                      </>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="kset-foot">
            <p className={refused ? 'bad' : note ? 'ok' : ''} role="status">
              {message}
            </p>
            <button
              type="button"
              className="ed-btn ed-btn--secondary ed-btn--sm"
              disabled={!shortcuts || isDefaultKeys(keys)}
              onClick={() => {
                clear()
                save({ keys: { ...DEFAULT_KEYS } })
              }}
            >
              {t.reset}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
