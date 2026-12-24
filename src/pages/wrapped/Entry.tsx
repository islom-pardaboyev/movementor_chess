import { useState, type FormEvent } from 'react'
import { USERNAME } from '../../features/wrapped/config.ts'
import { SAMPLE } from '../../features/wrapped/sample.ts'
import type { Lang } from '../../i18n/context.ts'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { Glyph, PieceIcon } from './cards/Art.tsx'
import { Examples } from './Examples.tsx'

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
    <form className="wr-form" onSubmit={submit} noValidate>
      <label htmlFor="wr-user">{t.entry.label}</label>
      <input
        id="wr-user"
        value={name}
        maxLength={25}
        autoComplete="off"
        autoCapitalize="none"
        autoFocus={focus}
        spellCheck={false}
        placeholder={SAMPLE.user}
        aria-describedby="wr-hint"
        aria-invalid={error ? true : undefined}
        onChange={(e) => {
          setName(e.target.value)
          setBad(false)
        }}
      />
      <p className={`wr-form__h${error ? ' wr-form__h--e' : ''}`} id="wr-hint">
        {error ?? t.entry.hint}
      </p>
      <button className="wr-btn wr-btn--xl" type="submit">
        {t.entry.button}
        <Glyph name="arrow" />
      </button>
    </form>
  )
}

export const Unbroken = ({ text }: { text: string }) =>
  text.split(/(\d{4}-[^\s,.]+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="wr-nobr">
        {part}
      </span>
    ) : (
      part
    ),
  )

interface EntryProps {
  t: WrappedDict
  lang: Lang
  known: string | null
  focus: boolean
  onStart: (user: string) => void
  onOther: () => void
}

export function Entry({ t, lang, known, focus, onStart, onOther }: EntryProps) {
  return (
    <div className="wr-page wr-page--entry">
      <div className="wr-entry">
        <div className="wr-entry__t">
          {known && (
            <p className="wr-who">
              <span className="wr-who__a">
                <PieceIcon type="n" tint="w" className="wr-who__p" />
              </span>
              <b>{known}</b>
            </p>
          )}
          <h1 className="wr-h1">
            <Unbroken text={known ? t.entry.knownTitle : t.entry.title} />
          </h1>
          <p className="wr-lead">{known ? t.entry.knownText : t.entry.text}</p>
          {known ? (
            <>
              <button type="button" className="wr-btn wr-btn--xxl" onClick={() => onStart(known)}>
                {t.entry.button}
                <Glyph name="arrow" />
              </button>
              <button type="button" className="wr-tbtn" onClick={onOther}>
                {t.entry.other}
              </button>
            </>
          ) : (
            <NameForm t={t} initial="" focus={focus} onSubmit={onStart} />
          )}
        </div>
        <Examples lang={lang} />
      </div>
      <p className="wr-foot">{t.entry.foot}</p>
    </div>
  )
}
