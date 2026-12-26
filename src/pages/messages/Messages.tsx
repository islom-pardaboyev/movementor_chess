import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { MAX_TEXT, cleanText, sortThreads } from '../../../shared/feedback/rules.ts'
import { ChatComposer, ChatLog } from '../../components/ChatLog.tsx'
import { Header } from '../../components/Header.tsx'
import { Icon } from '../../components/Icons.tsx'
import { useFeedback } from '../../features/feedback/context.ts'
import { fetchThreads, markRead, sendReply } from '../../features/messages/api.ts'
import { useMessages } from '../../features/messages/context.ts'
import { forgetUnsent, keepUnsent, unsent } from '../../features/messages/unsent.ts'
import { NewsList } from '../../features/news/NewsList.tsx'
import type { MyThread } from '../../features/messages/types.ts'
import { useSeo } from '../../features/seo/useSeo.ts'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { clockTime, shortDate } from '../../lib/dates.ts'
import { Seg } from '../../motion/Seg.tsx'
import './Messages.css'

const WIDE = '(min-width: 768px)'
const lastOf = (t: MyThread) => t.messages[t.messages.length - 1]!
const isAnswered = (t: MyThread) => lastOf(t).from === 'admin'

type Filter = 'all' | 'waiting' | 'answered'
const FILTERS: Filter[] = ['all', 'waiting', 'answered']

export function Messages() {
  const { t: T, lang } = useT()
  const M = T.messages
  const { user } = useAuth()
  const feedback = useFeedback()
  const { refresh, news, newsFailed, newsUnread, newsSeenAt, markNewsSeen } = useMessages()
  const [params, setParams] = useSearchParams()
  const onNews = params.get('tab') === 'news'
  const newsRef = useRef(onNews)
  useEffect(() => {
    newsRef.current = onNews
  }, [onNews])
  useSeo('messages', { noindex: true })
  const [state, setState] = useState<{ status: 'loading' | 'ready' | 'error'; threads: MyThread[] }>({
    status: 'loading',
    threads: [],
  })
  const [sel, setSel] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [round, setRound] = useState(0)
  const [filter, setFilter] = useState<Filter>('all')
  const selected = useRef(sel)
  useEffect(() => {
    selected.current = sel
    return () => {
      selected.current = null
    }
  }, [sel])

  const open = useCallback(
    (t: MyThread) => {
      const failed = unsent(t.id)
      forgetUnsent(t.id)
      setSel(t.id)
      setDraft(failed?.text ?? '')
      setError(failed?.error ?? null)
      if (!t.unread || !user) return
      setState((s) => ({ ...s, threads: s.threads.map((x) => (x.id === t.id ? { ...x, unread: false } : x)) }))
      void markRead(user, t.id).then(refresh)
    },
    [user, refresh],
  )

  useEffect(() => {
    if (!user) return
    let live = true
    void fetchThreads(user)
      .then(({ threads }) => {
        if (!live) return
        setState({ status: 'ready', threads })
        const first = threads[0]
        if (first && !newsRef.current && window.matchMedia(WIDE).matches) open(first)
      })
      .catch(() => live && setState({ status: 'error', threads: [] }))
    return () => {
      live = false
    }
  }, [user, round, open, feedback.sent])

  const cur = state.threads.find((t) => t.id === sel) ?? null
  const shown = state.threads.filter((t) => filter === 'all' || (filter === 'answered') === isAnswered(t))
  const filterLabel: Record<Filter, string> = { all: M.filterAll, waiting: M.filterWaiting, answered: M.filterAnswered }
  const day = (at: number) =>
    new Date(at).toDateString() === new Date().toDateString() ? clockTime(at, lang) : shortDate(at, lang)

  function showTab(tab: 'chats' | 'news') {
    setParams(tab === 'news' ? { tab } : {}, { replace: true })
    const first = state.threads[0]
    if (tab === 'chats' && !sel && first && window.matchMedia(WIDE).matches) open(first)
  }

  async function send() {
    const text = cleanText(draft)
    if (!user || !cur || busy || text === null) return
    const { id } = cur
    const sent = { from: 'user' as const, text, at: Date.now() }
    const edit = (change: (t: MyThread) => MyThread) =>
      setState((s) => ({ ...s, threads: sortThreads(s.threads.map((t) => (t.id === id ? change(t) : t))) }))
    setBusy(true)
    setError(null)
    setDraft('')
    edit((t) => ({ ...t, messages: [...t.messages, sent] }))
    const r = await sendReply(user, id, text)
    setBusy(false)
    if (typeof r !== 'string') {
      edit(() => r)
      return refresh()
    }
    edit((t) => ({ ...t, messages: t.messages.filter((m) => m !== sent) }))
    const message = r === 'limit' ? M.errors.limit : r === 'full' ? M.errors.full : M.errors.generic
    if (selected.current !== id) return keepUnsent(id, text, message)
    setDraft((now) => (now ? `${text}\n${now}` : text))
    setError(message)
  }

  return (
    <div className="page">
      <Header />
      <main className="ms" data-chat={cur && !onNews ? 'open' : 'list'}>
        <div className="ms-head">
          <div>
            <h1 className="h">{M.title}</h1>
            <p>{onNews ? M.news.lead : M.lead}</p>
          </div>
          {!onNews && (
            <button type="button" className="ed-btn ed-btn--primary ms-new" onClick={feedback.open}>
              <Icon name="plus" size={18} width={2.6} />
              {M.newOne}
            </button>
          )}
        </div>

        <Seg className="ms-tabs" role="group" aria-label={M.news.tabs}>
          <button type="button" className={onNews ? '' : 'on'} aria-pressed={!onNews} onClick={() => showTab('chats')}>
            {M.list}
          </button>
          <button type="button" className={onNews ? 'on' : ''} aria-pressed={onNews} onClick={() => showTab('news')}>
            {M.news.tab}
            {newsUnread > 0 && <span className="ms-tabcount">{newsUnread}</span>}
          </button>
        </Seg>

        {onNews && <NewsList items={news} failed={newsFailed} seenAt={newsSeenAt} onSeen={markNewsSeen} />}

        {!onNews && state.status === 'loading' && <div className="skel ms-skel" role="status" aria-busy="true" />}
        {!onNews && state.status === 'error' && (
          <div className="ms-empty">
            <p>{M.loadError}</p>
            <button
              type="button"
              className="ed-btn ed-btn--secondary"
              onClick={() => {
                setState({ status: 'loading', threads: [] })
                setRound((n) => n + 1)
              }}
            >
              {M.retry}
            </button>
          </div>
        )}
        {!onNews && state.status === 'ready' && !state.threads.length && (
          <div className="ms-empty">
            <h2 className="h">{M.emptyTitle}</h2>
            <p>{M.emptyText}</p>
            <button type="button" className="ed-btn ed-btn--primary" onClick={feedback.open}>
              {M.newOne}
            </button>
          </div>
        )}

        {!onNews && state.threads.length > 0 && (
          <div className="ms-body">
            <div className="ms-side">
              <Seg className="ms-seg" role="group" aria-label={M.filterLabel}>
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={filter === f ? 'on' : ''}
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                  >
                    {filterLabel[f]}
                  </button>
                ))}
              </Seg>
              <nav className="ms-list" aria-label={M.list}>
                {shown.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="ms-item"
                    aria-current={t.id === sel ? 'true' : undefined}
                    onClick={() => open(t)}
                  >
                    <span className="ms-item-top">
                      <span className={`ms-kind ${t.kind}`}>{T.feedback.kinds[t.kind]}</span>
                      <span className="ms-date">{day(lastOf(t).at)}</span>
                    </span>
                    <b className="ms-title">
                      {t.unread && <span className="ms-dot" role="img" aria-label={M.unread} />}
                      {t.messages[0]!.text}
                    </b>
                    <span className="ms-preview">{lastOf(t).text}</span>
                    <span className={`ms-status ${isAnswered(t) ? 'answered' : 'waiting'}`}>
                      {isAnswered(t) ? M.answered : M.waiting}
                    </span>
                  </button>
                ))}
                {!shown.length && <p className="ms-none">{M.noMatch}</p>}
              </nav>
            </div>
            {cur && (
              <section className="ms-chat" aria-label={M.team}>
                <header className="ms-chat-head">
                  <button type="button" className="icon-btn ms-back" aria-label={M.back} onClick={() => setSel(null)}>
                    <Icon name="back" size={20} />
                  </button>
                  <div>
                    <h2 className="h">{cur.messages[0]!.text}</h2>
                    <span className="ms-sub">
                      <span className={`ms-kind ${cur.kind}`}>{T.feedback.kinds[cur.kind]}</span>
                      {M.sentFrom} <code className="code">{cur.page}</code>
                    </span>
                  </div>
                  <span className={`ms-status ms-badge ${isAnswered(cur) ? 'answered' : 'waiting'}`}>
                    {isAnswered(cur) ? M.answered : M.waiting}
                  </span>
                </header>
                <ChatLog messages={cur.messages} me="user" names={{ user: M.you, admin: M.team }} locale={lang} />
                <ChatComposer
                  value={draft}
                  onChange={setDraft}
                  onSend={() => void send()}
                  label={M.replyLabel}
                  placeholder={M.replyPlaceholder}
                  sendLabel={M.send}
                  disabled={busy || cleanText(draft) === null}
                  error={error}
                  max={MAX_TEXT}
                  hint={M.replyHint}
                />
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
