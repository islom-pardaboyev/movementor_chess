import { useState, type FormEvent } from 'react'
import { cleanPage, cleanText, MAX_TEXT } from '../../../shared/feedback/rules.ts'
import { KINDS, type FeedbackKind } from '../../../shared/feedback/types.ts'
import { Icon } from '../../components/Icons.tsx'
import { sendFeedback } from '../../features/feedback/api.ts'
import { useFeedback } from '../../features/feedback/context.ts'
import { ICON, MOOD } from '../../features/feedback/kinds.ts'
import type { SendStatus } from '../../features/feedback/types.ts'
import { usePageName } from '../../features/feedback/usePageName.ts'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'

export function ComposeCard() {
  const { t: T, lang } = useT()
  const F = T.feedback
  const M = T.messages
  const { user } = useAuth()
  const { from, onSent } = useFeedback()
  const page = cleanPage(from) ?? '/'
  const pageName = usePageName(page)
  const [kind, setKind] = useState<FeedbackKind>('suggestion')
  const [text, setText] = useState('')
  const [status, setStatus] = useState<SendStatus>('idle')
  const busy = status === 'sending'
  const canSend = cleanText(text) !== null && !busy

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!user || !canSend) return
    setStatus('sending')
    const error = await sendFeedback(user, { kind, mood: MOOD[kind], text, page, lang, replyEmail: null })
    setStatus(error === null ? 'sent' : error === 'limit' ? 'limit' : 'error')
    if (error !== null) return
    setText('')
    onSent()
  }

  return (
    <section className="card ms-card" aria-labelledby="ms-write">
      <h2 id="ms-write" className="h">
        {M.writeTitle}
      </h2>
      <p className="muted">{M.answerTime}</p>
      <form onSubmit={(e) => void submit(e)}>
        <b id="ms-kind" className="ms-label">
          {F.kindLabel}
        </b>
        <div className="ms-kinds" role="group" aria-labelledby="ms-kind">
          {KINDS.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
              <Icon name={ICON[k]} size={26} width={2} />
              {F.kinds[k]}
            </button>
          ))}
        </div>
        <label htmlFor="ms-text" className="ms-label">
          {F.textLabel}
        </label>
        <textarea
          id="ms-text"
          rows={5}
          maxLength={MAX_TEXT}
          placeholder={F.placeholders[kind]}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            if (status !== 'sending') setStatus('idle')
          }}
        />
        {(status === 'error' || status === 'limit') && (
          <p className="ms-error" role="alert">
            {status === 'limit' ? F.errors.limit : F.errors.generic}
          </p>
        )}
        {status === 'sent' && (
          <p className="ms-ok" role="status">
            <b>{F.thanksTitle}</b> {F.thanks}
          </p>
        )}
        <div className="ms-send">
          <p className="muted">
            <Icon name="check" size={17} width={3} />
            {F.pageNote(pageName)}
          </p>
          <button type="submit" className="ed-btn ed-btn--primary" disabled={!canSend}>
            {busy ? F.sending : F.send}
            <Icon name="send" size={18} />
          </button>
        </div>
      </form>
    </section>
  )
}
