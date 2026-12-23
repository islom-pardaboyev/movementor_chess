import { useEffect, useMemo, useState } from 'react'
import { MAX_TEXT, cleanText, filterFeedback, moodShares, summarize } from '../../../shared/feedback/rules.ts'
import {
  KINDS,
  MOODS,
  type FeedbackFilter,
  type FeedbackItem,
  type FeedbackKind,
} from '../../../shared/feedback/types.ts'
import { ChatComposer, ChatLog } from '../../components/ChatLog.tsx'
import { LineIcon } from '../../components/LineIcon.tsx'
import { useFeedbackList } from '../../features/admin/useFeedbackList.ts'
import { MoodFace } from '../../features/feedback/MoodFace.tsx'
import { KIND_NAMES, MOOD_NAMES, formatWhen } from './feedback-labels.ts'
import { Pager } from './Pager.tsx'
import './kpi.css'
import './feedback.css'
import { AdminSkeleton } from './AdminSkeleton.tsx'
import { collapseAway } from '../../features/admin/collapse.ts'
import { HoldButton } from '../../features/admin/HoldButton.tsx'

const SIZE = 10
const MOOD_WORD = { pos: 'good', neu: 'okay', neg: 'bad' } as const
const answered = (i: FeedbackItem) => i.messages.some((m) => m.from === 'admin')
const needsReply = (i: FeedbackItem) => i.kind !== 'praise' && !answered(i)

export function Feedback({ onNew, version }: { onNew: (count: number) => void; version: number }) {
  const list = useFeedbackList(onNew, version)
  const [filter, setFilter] = useState<FeedbackFilter>({ kind: 'all', status: 'all' })
  const [current, setPage] = useState(1)
  const [chatId, setChatId] = useState<string | null>(null)
  const summary = useMemo(() => summarize(list.items), [list.items])
  const shares = moodShares(summary.moods)
  const found = useMemo(() => filterFeedback(list.items, filter), [list.items, filter])
  const waiting = list.items.filter(needsReply).length
  const pages = Math.max(1, Math.ceil(found.length / SIZE))
  const page = Math.min(current, pages)
  const chat = list.items.find((i) => i.id === chatId) ?? null
  const change = (next: Partial<FeedbackFilter>) => {
    setFilter({ ...filter, ...next })
    setPage(1)
  }
  const openChat = (i: FeedbackItem) => {
    setChatId(i.id)
    if (i.status === 'new') void list.act({ action: 'status', id: i.id, status: 'seen' })
  }

  if (list.status === 'loading' && !list.items.length) return <AdminSkeleton rows={5} />
  if (list.status === 'error' && !list.items.length)
    return (
      <div className="adm-center">
        <p>Couldn&apos;t load feedback.</p>
        <button type="button" className="adm-btn" onClick={list.reload}>
          Try again
        </button>
      </div>
    )

  const kinds: [FeedbackFilter['kind'], string, number][] = [
    ['all', 'All', summary.total],
    ...KINDS.map((k): [FeedbackKind, string, number] => [k, KIND_NAMES[k], summary.kinds[k]]),
  ]

  return (
    <>
      <div>
        <h1>Feedback</h1>
        <p className="adm-muted">
          What users send from the site. Names are never shown; when you reply, the user gets a notification.
          {list.truncated && ' Showing the latest 500.'}
        </p>
      </div>

      <div className="adm-stats adm-stats--4">
        <div className="adm-card adm-stat">
          <span className="adm-stat-title">Total</span>
          <span className="adm-stat-val">
            <b>{summary.total}</b>
          </span>
          <span className="adm-notes">
            <span>all time</span>
          </span>
        </div>
        <div className={`adm-card adm-stat${summary.new ? ' hot' : ''}`}>
          <span className="adm-stat-title">New</span>
          <span className="adm-stat-val">
            <b className={summary.new ? 'warn' : undefined}>{summary.new}</b>
          </span>
          <span className="adm-notes">
            <span>not seen yet</span>
          </span>
        </div>
        <div className="adm-card adm-stat">
          <span className="adm-stat-title">Waiting for a reply</span>
          <span className="adm-stat-val">
            <b>{waiting}</b>
          </span>
          <span className="adm-notes">
            <span>bugs and questions</span>
          </span>
        </div>
        <div className="adm-card adm-stat">
          <span className="adm-stat-title">Mood</span>
          <div className="adm-moodbar" aria-hidden="true">
            {MOODS.map((m) => (
              <i key={m} className={`mood-${m}`} style={{ width: `${shares[m]}%` }} />
            ))}
          </div>
          <div className="adm-moodlegend">
            {MOODS.map((m) => (
              <span key={m} className={`mood-${m}`}>
                <strong>{shares[m]}%</strong> <span className="adm-muted">{MOOD_WORD[m]}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="adm-card adm-table">
        <div className="adm-head adm-pad">
          <div role="group" aria-label="Type" className="adm-tchips">
            {kinds.map(([k, label, n]) => (
              <button key={k} type="button" aria-pressed={filter.kind === k} onClick={() => change({ kind: k })}>
                {label}
                <span>{n}</span>
              </button>
            ))}
          </div>
          <div role="group" aria-label="Status" className="adm-switch">
            {(['all', 'new', 'seen'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={filter.status === s} onClick={() => change({ status: s })}>
                {s === 'all' ? 'All' : s === 'new' ? 'New' : 'Seen'}
              </button>
            ))}
          </div>
        </div>
        <ul className="adm-fb">
          {found.slice((page - 1) * SIZE, page * SIZE).map((i) => (
            <li key={i.id} className="adm-fb-item">
              <span className={`adm-moodmark mood-${i.mood}`} role="img" aria-label={MOOD_NAMES[i.mood]}>
                <MoodFace mood={i.mood} size={20} />
              </span>
              <div className="adm-fb-main">
                <div className="adm-fb-meta">
                  <span className={`adm-kind adm-kind--${i.kind}`}>{KIND_NAMES[i.kind]}</span>
                  <span className="adm-muted">{formatWhen(i.createdAt, true)}</span>
                  <code className="code">{i.page}</code>
                  {i.status === 'new' && (
                    <b className="adm-newtag">
                      <i aria-hidden="true" />
                      New
                    </b>
                  )}
                </div>
                <p className="adm-fb-text">{i.messages[0]?.text}</p>
                <span className="adm-muted adm-small">
                  {answered(i)
                    ? `Answered · ${i.messages.length} messages`
                    : i.kind === 'praise'
                      ? 'No reply needed'
                      : 'Not answered yet'}
                  {i.replyTo && (
                    <>
                      {' · '}
                      <a href={`mailto:${encodeURIComponent(i.replyTo)}`}>{i.replyTo}</a>
                    </>
                  )}
                </span>
              </div>
              <div className="adm-fb-act">
                <button
                  type="button"
                  className="adm-status"
                  data-status={i.status}
                  aria-label={i.status === 'new' ? 'Mark as seen' : 'Mark as new'}
                  onClick={() =>
                    void list.act({ action: 'status', id: i.id, status: i.status === 'new' ? 'seen' : 'new' })
                  }
                >
                  <i />
                  {i.status === 'new' ? 'New' : 'Seen'}
                </button>
                <button type="button" className="adm-btn adm-btn--quiet adm-btn--sm" onClick={() => openChat(i)}>
                  {answered(i) ? 'Open chat' : 'Reply'}
                </button>
                <HoldButton
                  className="adm-icon adm-icon--flat"
                  aria-label="Delete feedback (hold)"
                  question="Delete this feedback and its conversation? This cannot be undone."
                  onConfirm={(button) =>
                    void collapseAway(button.closest('li')!, () => list.act({ action: 'remove', id: i.id }))
                  }
                >
                  <LineIcon name="trash" size={18} />
                </HoldButton>
              </div>
            </li>
          ))}
        </ul>
        {!found.length && (
          <div className="adm-empty">
            <b className="h adm-block">Nothing here</b>
            No feedback matches these filters.
          </div>
        )}
        <Pager page={page} pages={pages} size={SIZE} total={found.length} onPage={setPage} />
      </section>

      {chat && (
        <ChatDrawer
          item={chat}
          onClose={() => setChatId(null)}
          reply={(text) => list.act({ action: 'reply', id: chat.id, text })}
        />
      )}
    </>
  )
}

function ChatDrawer({
  item,
  onClose,
  reply,
}: {
  item: FeedbackItem
  onClose: () => void
  reply: (text: string) => Promise<boolean>
}) {
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  async function send() {
    const text = cleanText(draft)
    if (text === null) return
    setBusy(true)
    setError(null)
    const ok = await reply(text)
    setBusy(false)
    if (ok) setDraft('')
    else setError("Couldn't send. The conversation may be full. Try again.")
  }

  return (
    <>
      <button type="button" className="adm-scrim" aria-label="Close conversation" onClick={onClose} />
      <aside className="adm-drawer" role="dialog" aria-modal="true" aria-label="Conversation">
        <header>
          <div>
            <div className="adm-row">
              <span className={`adm-kind adm-kind--${item.kind}`}>{KIND_NAMES[item.kind]}</span>
              <code className="code">{item.page}</code>
            </div>
            <h2>Anonymous user</h2>
          </div>
          <button type="button" className="adm-icon adm-icon--flat" aria-label="Close" onClick={onClose}>
            <LineIcon name="close" size={20} />
          </button>
        </header>
        <ChatLog messages={item.messages} me="admin" names={{ user: 'User', admin: 'You (team)' }} locale="en-GB" />
        <ChatComposer
          value={draft}
          onChange={setDraft}
          onSend={() => void send()}
          label="Reply"
          placeholder="Write a reply as the MoveMentor team…"
          sendLabel="Send reply"
          disabled={busy || cleanText(draft) === null}
          busy={busy}
          error={error}
          max={MAX_TEXT}
          hint="The user sees it in Messages."
        />
      </aside>
    </>
  )
}
