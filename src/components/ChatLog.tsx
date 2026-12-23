import { Fragment, useEffect, useRef, type FormEvent } from 'react'
import type { Message } from '../../shared/feedback/types.ts'
import { Icon } from './Icons.tsx'
import '../features/messages/messages.css'

interface LogProps {
  messages: Message[]
  me: Message['from']
  names: Record<Message['from'], string>
  locale: string
  today?: string
  initial?: string
}

const time = (at: number, locale: string) =>
  new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(at)
const dayLabel = (at: number, locale: string, today?: string) =>
  today && new Date(at).toDateString() === new Date().toDateString()
    ? today
    : new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(at)

export function ChatLog({ messages, me, names, locale, today, initial }: LogProps) {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])
  return (
    <div className="chat-log" role="log" aria-live="polite">
      {messages.map((m, i) => {
        const prev = messages[i - 1]
        const newDay = !prev || new Date(prev.at).toDateString() !== new Date(m.at).toDateString()
        const letter = m.from === 'admin' ? 'M' : (initial ?? names[m.from]).charAt(0).toUpperCase()
        return (
          <Fragment key={`${m.at}-${i}`}>
            {newDay && <div className="chat-day">{dayLabel(m.at, locale, today)}</div>}
            <div className={`chat-msg${m.from === me ? ' mine' : ''}${m.from === 'admin' ? ' team' : ''}`}>
              <span className="chat-ava" aria-hidden="true">
                {letter}
              </span>
              <div className="chat-col">
                <div className="chat-who">
                  <b>{names[m.from]}</b>
                  <time dateTime={new Date(m.at).toISOString()}>{time(m.at, locale)}</time>
                </div>
                <div className="chat-bubble">{m.text}</div>
              </div>
            </div>
          </Fragment>
        )
      })}
      <div ref={end} />
    </div>
  )
}

interface ComposerProps {
  value: string
  onChange: (v: string) => void
  onSend: () => void
  label: string
  placeholder: string
  sendLabel: string
  disabled: boolean
  busy: boolean
  error?: string | null
  max: number
  hint?: string
}

export function ChatComposer({
  value,
  onChange,
  onSend,
  label,
  placeholder,
  sendLabel,
  disabled,
  busy,
  error,
  max,
  hint,
}: ComposerProps) {
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!disabled) onSend()
  }
  return (
    <form className="chat-composer" onSubmit={submit}>
      {error && (
        <p className="chat-error" role="alert">
          {error}
        </p>
      )}
      <div className="chat-composer-row">
        <label className="visually-hidden" htmlFor="chat-input">
          {label}
        </label>
        <textarea
          id="chat-input"
          rows={1}
          readOnly={busy}
          maxLength={max}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
            e.preventDefault()
            if (!disabled) onSend()
          }}
        />
        <button
          type="submit"
          className="ed-btn ed-btn--primary chat-send"
          disabled={disabled}
          aria-busy={busy}
          aria-label={sendLabel}
        >
          {busy ? <i className="chat-spin" aria-hidden="true" /> : <Icon name="send" size={18} />}
          <span>{sendLabel}</span>
        </button>
      </div>
      {hint && <p className="chat-hint">{hint}</p>}
    </form>
  )
}
