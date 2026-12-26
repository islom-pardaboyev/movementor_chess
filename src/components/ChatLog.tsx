import { useEffect, useRef, type FormEvent } from 'react'
import type { Message } from '../../shared/feedback/types.ts'
import { clockTime, shortDate } from '../lib/dates.ts'
import { Icon } from './Icons.tsx'
import '../features/messages/messages.css'

interface LogProps {
  messages: Message[]
  me: Message['from']
  names: Record<Message['from'], string>
  locale: string
}

export function ChatLog({ messages, me, names, locale }: LogProps) {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages.length])
  return (
    <div className="chat-log" role="log" aria-live="polite">
      {messages.map((m, i) => (
        <div key={`${m.at}-${i}`} className={`chat-msg${m.from === me ? ' mine' : ''}`}>
          <p>{m.text}</p>
          <time dateTime={new Date(m.at).toISOString()}>
            {names[m.from]}, {shortDate(m.at, locale)}, {clockTime(m.at, locale)}
          </time>
        </div>
      ))}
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
        <button type="submit" className="ed-btn ed-btn--primary chat-send" disabled={disabled} aria-label={sendLabel}>
          <Icon name="send" size={18} />
          <span>{sendLabel}</span>
        </button>
      </div>
      {hint && <p className="chat-hint">{hint}</p>}
    </form>
  )
}
