import { useEffect, useMemo, useRef, useState } from 'react'
import { MAX_TEXT, cleanText, filterFeedback, moodShares, summarize } from '../../../shared/feedback/rules.ts'
import { KINDS, type FeedbackFilter, type FeedbackItem, type FeedbackKind } from '../../../shared/feedback/types.ts'
import { ChatComposer, ChatLog } from '../../components/ChatLog.tsx'
import { Icon } from '../../components/Icons.tsx'
import { LineIcon } from '../../components/LineIcon.tsx'
import { collapseAway } from '../../features/admin/collapse.ts'
import { HoldButton } from '../../features/admin/HoldButton.tsx'
import { useFeedbackList } from '../../features/admin/useFeedbackList.ts'
import { forgetUnsent, keepUnsent, unsent } from '../../features/messages/unsent.ts'
import { AdminSkeleton } from './AdminSkeleton.tsx'
import {
  KIND_ICON,
  KIND_NAMES,
  LANG_NAMES,
  QUICK_REPLIES,
  answered,
  formatWhen,
  needsReply,
} from './feedback-labels.ts'
import { Pager } from './Pager.tsx'
import './feedback.css'

const SIZE = 10
const STATUSES = { all: 'All', new: 'New', seen: 'Seen', answer: 'To answer' } as const
type Status = keyof typeof STATUSES

export function Feedback({ onNew, version }: { onNew: (count: number) => void; version: number }) {
  const list = useFeedbackList(onNew, version)
  const [kind, setKind] = useState<FeedbackFilter['kind']>('all')
  const [status, setStatus] = useState<Status>('all')
  const [current, setPage] = useState(1)
  const [chatId, setChatId] = useState<string | null>(null)
  const summary = useMemo(() => summarize(list.items), [list.items])
  const shares = moodShares(summary.moods)
  const found = useMemo(() => {
    const byKind = filterFeedback(list.items, { kind, status: status === 'answer' ? 'all' : status })
    return status === 'answer' ? byKind.filter(needsReply) : byKind
  }, [list.items, kind, status])
  const pages = Math.max(1, Math.ceil(found.length / SIZE))
  const page = Math.min(current, pages)
  const picked = list.items.find((i) => i.id === chatId)
  const chat = picked ?? found[0] ?? null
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
      <div className="adm-head adm-title">
        <div>
          <h1>Feedback</h1>
          <p className="adm-muted">
            Names are never shown. When you reply, the user gets a notification.
            {list.truncated && ' Showing the latest 500.'}
          </p>
        </div>
        <div className="adm-mood">
          <span className="adm-muted">Mood of all messages</span>
          <b className="good">{shares.pos}% good</b>
          <b className="bad">{shares.neg}% bad</b>
          <span className="adm-moodbar" role="img" aria-label={`${shares.neu}% okay`}>
            <i className="good" style={{ flexGrow: shares.pos }} />
            <i style={{ flexGrow: shares.neu }} />
            <i className="bad" style={{ flexGrow: shares.neg }} />
          </span>
        </div>
      </div>

      <div className="adm-head">
        <div role="group" aria-label="Type" className="adm-tchips">
          {kinds.map(([k, label, n]) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => {
                setKind(k)
                setPage(1)
                setChatId(null)
              }}
            >
              {label}
              <span>{n}</span>
            </button>
          ))}
        </div>
        <div role="group" aria-label="Status" className="adm-switch">
          {(Object.keys(STATUSES) as Status[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={status === s}
              onClick={() => {
                setStatus(s)
                setPage(1)
                setChatId(null)
              }}
            >
              {STATUSES[s]}
            </button>
          ))}
        </div>
      </div>

      {chat ? (
        <section className={`adm-card adm-table adm-fb${picked ? ' picked' : ''}`}>
          <div className="adm-fb-side">
            <ul>
              {found.slice((page - 1) * SIZE, page * SIZE).map((i) => (
                <li key={i.id} data-fb={i.id}>
                  <button type="button" aria-current={i.id === chat.id} onClick={() => openChat(i)}>
                    <span className={`adm-kd ${i.kind}`}>
                      <Icon name={KIND_ICON[i.kind]} size={19} width={2} />
                    </span>
                    <span>
                      <span className="adm-fb-meta">
                        <b>{KIND_NAMES[i.kind]}</b>
                        <span>{i.page}</span>
                        {i.status === 'new' && <i role="img" aria-label="New" />}
                      </span>
                      <span className="adm-fb-text">{i.messages[0]?.text}</span>
                      <small>
                        <span className={needsReply(i) ? 'wait' : undefined}>
                          {answered(i) ? 'Answered' : i.kind === 'praise' ? 'No reply needed' : 'Not answered'}
                        </span>
                        , {formatWhen(i.createdAt, true)}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Pager page={page} pages={pages} size={SIZE} total={found.length} onPage={setPage} />
          </div>
          <Conversation
            key={chat.id}
            item={chat}
            onBack={() => setChatId(null)}
            onStatus={() =>
              void list.act({ action: 'status', id: chat.id, status: chat.status === 'new' ? 'seen' : 'new' })
            }
            onRemove={() => {
              const row = document.querySelector<HTMLElement>(`[data-fb="${chat.id}"]`)
              const remove = () => {
                setChatId(null)
                return list.act({ action: 'remove', id: chat.id })
              }
              void (row ? collapseAway(row, remove) : remove())
            }}
            reply={(text) => {
              setChatId(chat.id)
              return list.act({ action: 'reply', id: chat.id, text })
            }}
          />
        </section>
      ) : (
        <section className="adm-card adm-empty">
          <b className="h adm-block">Nothing here</b>
          No feedback matches these filters.
        </section>
      )}
    </>
  )
}

interface ConversationProps {
  item: FeedbackItem
  onBack: () => void
  onStatus: () => void
  onRemove: () => void
  reply: (text: string) => Promise<boolean>
}

function Conversation({ item, onBack, onStatus, onRemove, reply }: ConversationProps) {
  const [draft, setDraft] = useState(() => unsent(item.id)?.text ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(() => unsent(item.id)?.error ?? null)
  const open = useRef(true)
  useEffect(() => {
    open.current = true
    forgetUnsent(item.id)
    return () => {
      open.current = false
    }
  }, [item.id])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onBack()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onBack])

  async function send() {
    const text = cleanText(draft)
    if (text === null) return
    setBusy(true)
    setError(null)
    setDraft('')
    const ok = await reply(text)
    setBusy(false)
    if (ok) return
    const message = "Couldn't send. The conversation may be full. Try again."
    if (!open.current) return keepUnsent(item.id, text, message)
    setDraft((now) => (now ? `${text}\n${now}` : text))
    setError(message)
  }

  return (
    <div className="adm-fb-chat">
      <header>
        <button type="button" className="adm-icon adm-fb-back" aria-label="Back to the list" onClick={onBack}>
          <Icon name="back" size={20} width={2} />
        </button>
        <div>
          <h2>Anonymous user</h2>
          <p className="adm-muted">
            <span>{KIND_NAMES[item.kind]}</span>
            <span>{item.page}</span>
            <span>Writes in {LANG_NAMES[item.lang]}</span>
            <span>{formatWhen(item.createdAt, true)}</span>
            {item.replyTo && <a href={`mailto:${encodeURIComponent(item.replyTo)}`}>{item.replyTo}</a>}
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn--quiet adm-btn--sm" onClick={onStatus}>
          {item.status === 'new' ? 'Mark as seen' : 'Mark as new'}
        </button>
        <HoldButton
          className="adm-icon adm-fb-del"
          aria-label="Delete feedback (hold)"
          question="Delete this feedback and its conversation? This cannot be undone."
          onConfirm={onRemove}
        >
          <LineIcon name="trash" size={18} />
        </HoldButton>
      </header>
      <ChatLog messages={item.messages} me="admin" names={{ user: 'User', admin: 'You (team)' }} locale="en-GB" />
      <div className="adm-quick">
        {QUICK_REPLIES[item.lang].map((text) => (
          <button key={text} type="button" onClick={() => setDraft(text)}>
            {text}
          </button>
        ))}
      </div>
      <ChatComposer
        value={draft}
        onChange={setDraft}
        onSend={() => void send()}
        label="Reply"
        placeholder="Write a reply as the MoveMentor team…"
        sendLabel="Send reply"
        disabled={busy || cleanText(draft) === null}
        error={error}
        max={MAX_TEXT}
        hint="The user sees it in Messages."
      />
    </div>
  )
}
