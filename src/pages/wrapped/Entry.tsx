import { useState, type FormEvent } from 'react'
import { USERNAME, WRAPPED_YEAR } from '../../features/wrapped/config.ts'
import { SAMPLE } from '../../features/wrapped/sample.ts'
import { yearSquares } from '../../features/wrapped/yearSquares.ts'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { Stroke } from './icons.tsx'
import { Mark } from './Brand.tsx'

import { PIECE } from './cards/pieces.ts'
import { vars } from './cards/format.ts'
import { NameInput } from '../../features/name-search/NameInput.tsx'

const SQUARES = yearSquares(WRAPPED_YEAR)
const TONE = { light: undefined, shade: 'ws-k', gold: 'ws-g' } as const

interface FormProps {
  t: WrappedDict
  initial: string
  problem?: string
  focus?: boolean
  onSubmit: (user: string) => void
}

export function NameForm({ t, initial, problem, focus, onSubmit }: FormProps) {
  const [name, setName] = useState(initial)
  const [bad, setBad] = useState(false)
  const error = bad ? t.entry.hint : problem
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const user = name.trim()
    if (USERNAME.test(user)) onSubmit(user)
    else setBad(true)
  }
  return (
    <form className="ws-wfm" onSubmit={submit} noValidate>
      <label className="ws-label" htmlFor="ws-user">
        {t.entry.label}
      </label>
      <NameInput
        id="ws-user"
        className="ws-inp"
        value={name}
        maxLength={25}
        autoComplete="off"
        autoCapitalize="none"
        autoFocus={focus}
        spellCheck={false}
        placeholder={SAMPLE.user}
        aria-describedby="ws-hint"
        aria-invalid={error ? true : undefined}
        onValue={(v) => {
          setName(v)
          setBad(false)
        }}
      />
      <p className={`ws-hint${error ? ' ws-bad' : ''}`} id="ws-hint">
        {error ?? t.entry.hint}
      </p>
      <button className="ed-btn ed-btn--primary ws-cta" type="submit">
        {t.entry.button}
        <Stroke name="arrow" />
      </button>
    </form>
  )
}

interface EntryProps {
  t: WrappedDict
  known: string | null
  focus: boolean
  onStart: (user: string) => void
  onOther: () => void
}

export function Entry({ t, known, focus, onStart, onOther }: EntryProps) {
  return (
    <div className={`ws-screen ws-w26${known ? '' : ' ws-nw'}`} data-theme="dark">
      {SQUARES.map((s) => (
        <i
          key={`${s.x}-${s.y}`}
          className={TONE[s.tone]}
          style={vars({ '--x': s.x, '--y': s.y, '--px': s.px, '--py': s.py, '--d': s.delay })}
          aria-hidden="true"
        >
          {s.tone === 'gold' && <img src={PIECE.bn} alt="" />}
        </i>
      ))}
      <Mark />
      <div className="ws-lo ws-rise">
        <div>
          <h1>{known ? t.entry.knownTitle(known) : t.entry.title}</h1>
          <p className="ws-lead">{known ? t.entry.knownText : t.entry.text}</p>
          {!known && <p className="ws-note">{t.entry.foot}</p>}
        </div>
        {known ? (
          <div className="ws-row">
            <button type="button" className="ed-btn ed-btn--primary ws-cta" onClick={() => onStart(known)}>
              {t.entry.button}
              <Stroke name="arrow" />
            </button>
            <button type="button" className="ws-link" onClick={onOther}>
              {t.entry.other}
            </button>
          </div>
        ) : (
          <NameForm t={t} initial="" focus={focus} onSubmit={onStart} />
        )}
      </div>
    </div>
  )
}
