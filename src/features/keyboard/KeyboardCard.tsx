import { useState } from 'react'
import { Icon } from '../../components/Icons.tsx'
import { Switch } from '../../components/Switch.tsx'
import { useT } from '../../i18n/index.tsx'
import { Section } from '../../pages/account/Section.tsx'
import { setAccountPrefs, useAccountPrefs } from '../preferences/store.ts'
import { ACTIONS, actionFor, assignKey, BLOCKED_CODES, DEFAULT_KEYS, isDefaultKeys, keyLabel } from './rules.ts'
import { altLabel } from './store.ts'
import type { ActionId } from './types.ts'
import { useKeyRecorder } from './useKeyRecorder.ts'
import './card.css'

const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row) =>
  [...row].map((c) => (c >= '0' && c <= '9' ? `Digit${c}` : `Key${c}`)),
)

export function KeyboardCard({ onSaved }: { onSaved: () => void }) {
  const { t: T } = useT()
  const t = T.ui.keyboard
  const { keys, shortcuts, holdHints, keysButton, pageKeys } = useAccountPrefs()
  const { recording, note: recorded, record, clear } = useKeyRecorder()
  const [selected, setSelected] = useState<ActionId>('home')
  const [clicked, setClicked] = useState<typeof recorded>(null)
  const note = recording ? recorded : (clicked ?? recorded)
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
  const short: Record<ActionId, string> = {
    home: T.nav.home,
    games: T.nav.games,
    train: T.nav.train,
    messages: T.nav.messages,
    account: T.ui.account.title,
    wrapped: 'Wrapped',
    sidebar: t.keySidebar,
    theme: t.keyTheme,
    mode: t.keyMode,
  }
  const save = (patch: Parameters<typeof setAccountPrefs>[0]) => {
    setAccountPrefs(patch)
    onSaved()
  }
  const refused = note?.kind === 'browser' || note?.kind === 'invalid'
  const message = !note
    ? recording
      ? t.pressAbout
      : t.selectedAbout
    : note.kind === 'swapped'
      ? t.swapped(note.key, names[note.other], note.now)
      : note.kind === 'browser'
        ? t.browser(note.key)
        : t.invalid

  const pick = (action: ActionId) => {
    clear()
    setClicked(null)
    setSelected(action)
  }
  const press = (code: string) => {
    const owner = actionFor(keys, code)
    if (owner) return pick(owner)
    const result = assignKey(keys, selected, code)
    if (!result.ok) return setClicked({ kind: result.reason, key: keyLabel(code) })
    clear()
    setClicked(null)
    save({ keys: result.keys })
  }

  const rows = [
    { name: t.control, about: t.controlAbout, on: shortcuts, set: (v: boolean) => save({ shortcuts: v }) },
    { name: t.pages, about: t.pagesAbout, on: pageKeys, set: (v: boolean) => save({ pageKeys: v }), sub: true },
    { name: t.hold, about: t.holdAbout, on: holdHints, set: (v: boolean) => save({ holdHints: v }), sub: true },
    { name: t.button, about: t.buttonAbout, on: keysButton, set: (v: boolean) => save({ keysButton: v }), sub: true },
  ]
  const caps = (id: ActionId) => (
    <span className="kset-caps">
      <kbd className="kc">{altLabel()}</kbd>
      <kbd className="kc">{keyLabel(keys[id])}</kbd>
    </span>
  )

  return (
    <>
      <section id="ac-keyboard" tabIndex={-1} className="card ac-card kset" aria-labelledby="ac-keyboard-title">
        <div className="kset-head">
          <div>
            <h2 id="ac-keyboard-title">{t.shortcuts}</h2>
            <p>{t.shortcutsAbout}</p>
          </div>
          <button
            type="button"
            className="ed-btn ed-btn--secondary"
            disabled={!shortcuts || isDefaultKeys(keys)}
            onClick={() => {
              clear()
              setClicked(null)
              save({ keys: { ...DEFAULT_KEYS } })
            }}
          >
            <Icon name="refresh" size={17} width={2.2} />
            {t.reset}
          </button>
        </div>
        <div className={shortcuts ? undefined : 'dim'}>
          <div className="kset-board">
            <div>
              {ROWS.map((row, i) => (
                <div key={i} className={`kset-line l${i}`}>
                  {row.map((code) => {
                    const owner = actionFor(keys, code)
                    return (
                      <button
                        key={code}
                        type="button"
                        className={`kset-cap${owner ? ' used' : ''}${owner === selected ? ' sel' : ''}`}
                        aria-label={owner ? `${keyLabel(code)}, ${names[owner]}` : keyLabel(code)}
                        aria-pressed={owner === selected}
                        disabled={!shortcuts || BLOCKED_CODES.includes(code)}
                        onClick={() => press(code)}
                      >
                        {keyLabel(code)}
                        {owner && <small>{short[owner]}</small>}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="kset-edit">
            <div>
              <b>{names[selected]}</b>
              <p className={refused ? 'bad' : note ? 'ok' : undefined} role="status">
                {message}
              </p>
            </div>
            {caps(selected)}
            <button
              type="button"
              className={`ed-btn ed-btn--primary kset-change${recording ? ' rec' : ''}`}
              aria-label={t.edit(names[selected], `${altLabel()} + ${keyLabel(keys[selected])}`)}
              aria-pressed={recording === selected}
              disabled={!shortcuts}
              onClick={() => {
                setClicked(null)
                record(selected)
              }}
            >
              {recording ? t.press : t.change}
            </button>
          </div>
          <ul className="kset-keys">
            {ACTIONS.map((id) => (
              <li key={id}>
                <button type="button" aria-pressed={id === selected} disabled={!shortcuts} onClick={() => pick(id)}>
                  <b>{names[id]}</b>
                  {caps(id)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Section id="ac-behavior" title={t.behavior} about={t.behaviorAbout}>
        {rows.map((row) => (
          <div key={row.name} className={`ac-row nowrap${row.sub && !shortcuts ? ' dim' : ''}`}>
            <div className="ac-row-t">
              <b>{row.name}</b>
              <span>{row.about}</span>
            </div>
            <Switch on={row.on} label={row.name} onChange={row.set} disabled={row.sub && !shortcuts} />
          </div>
        ))}
      </Section>
    </>
  )
}
