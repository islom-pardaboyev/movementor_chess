import { CheckDraw } from '../../motion/CheckDraw.tsx'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { cleanPage, cleanText, MAX_TEXT } from '../../../shared/feedback/rules.ts'
import { KINDS, type FeedbackKind, type Mood } from '../../../shared/feedback/types.ts'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { sendFeedback } from './api.ts'
import type { SendStatus } from './types.ts'
import './feedback.css'

const ICON = { suggestion: 'bulb', bug: 'warn', praise: 'heart', other: 'navMessages' } as const
const MOOD: Record<FeedbackKind, Mood> = { suggestion: 'neu', bug: 'neg', praise: 'pos', other: 'neu' }

export function FeedbackDialog({
  note,
  onClose,
  onSent,
}: {
  note?: string | null
  onClose: () => void
  onSent: () => void
}) {
  const { t: T, lang } = useT()
  const F = T.feedback
  const { user } = useAuth()
  const { pathname } = useLocation()
  const page = cleanPage(pathname) ?? '/'
  const names: Record<string, string> = {
    '': T.nav.home,
    games: T.nav.games,
    review: F.pages.review,
    train: T.nav.train,
    messages: T.nav.messages,
    wrapped: T.nav.wrapped,
    account: F.pages.account,
  }
  const pageName = names[page.split('/')[1] ?? ''] ?? F.pages.other
  const [kind, setKind] = useState<FeedbackKind>(note ? 'bug' : 'suggestion')
  const [text, setText] = useState(note ? `${note}\n\n` : '')
  const [status, setStatus] = useState<SendStatus>('idle')
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
  }, [])

  const busy = status === 'sending'
  const canSend = cleanText(text) !== null && !busy

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!user || !canSend) return
    setStatus('sending')
    const error = await sendFeedback(user, {
      kind,
      mood: MOOD[kind],
      text,
      page,
      lang,
      replyEmail: null,
    })
    if (error === null) onSent()
    setStatus(error === null ? 'sent' : error === 'limit' ? 'limit' : 'error')
  }

  return (
    <dialog ref={dialog} className="modal fb-dialog" aria-labelledby="fb-title" onClose={onClose}>
      {status === 'sent' ? (
        <div className="fb-thanks">
          <span className="fb-check" aria-hidden="true">
            <CheckDraw size={44} />
          </span>
          <h2 id="fb-title" className="h" role="status">
            {F.thanksTitle}
          </h2>
          <p>{F.thanks}</p>
          <div className="fb-thanks-acts">
            <Link to="/messages" className="ed-btn ed-btn--primary" onClick={() => dialog.current?.close()}>
              {F.openMessages}
            </Link>
            <button type="button" className="ed-btn ed-btn--secondary" onClick={() => dialog.current?.close()}>
              {F.close}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void submit(e)}>
          <div className="modal-head">
            <h2 id="fb-title" className="h">
              {F.title}
            </h2>
            <button type="button" className="icon-btn" aria-label={F.close} onClick={() => dialog.current?.close()}>
              <Icon name="close" size={18} />
            </button>
          </div>

          <div className="fb-group">
            <span id="fb-kind" className="fb-label">
              {F.kindLabel}
            </span>
            <div className="fb-kinds" role="group" aria-labelledby="fb-kind">
              {KINDS.map((k) => (
                <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
                  <Icon name={ICON[k]} size={26} width={2} />
                  {F.kinds[k]}
                </button>
              ))}
            </div>
          </div>

          <div className="fb-group">
            <label htmlFor="fb-text" className="fb-label">
              {F.textLabel}
            </label>
            <textarea
              id="fb-text"
              rows={5}
              maxLength={MAX_TEXT}
              placeholder={F.placeholders[kind]}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <p className="fb-page">
              <Icon name="check" size={17} width={3} />
              {F.pageNote(pageName)}
            </p>
          </div>

          {(status === 'error' || status === 'limit') && (
            <p className="fb-error" role="alert">
              {status === 'limit' ? F.errors.limit : F.errors.generic}
            </p>
          )}
          <div className="fb-actions">
            <button type="button" className="ed-btn ed-btn--secondary" onClick={() => dialog.current?.close()}>
              {F.cancel}
            </button>
            <button type="submit" className="ed-btn ed-btn--primary" disabled={!canSend}>
              {busy ? F.sending : F.send}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
