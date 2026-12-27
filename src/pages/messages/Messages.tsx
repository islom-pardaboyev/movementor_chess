import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { MAX_TEXT, cleanText, sortThreads } from '../../../shared/feedback/rules.ts'
import { ChatComposer, ChatLog } from '../../components/ChatLog.tsx'
import { Footer } from '../../components/Footer.tsx'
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
import { ComposeCard } from './ComposeCard.tsx'
import { LatestNews } from './LatestNews.tsx'
import './Messages.css'

const lastOf = (t: MyThread) => t.messages[t.messages.length - 1]!
const isAnswered = (t: MyThread) => lastOf(t).from === 'admin'

type Filter = 'all' | 'waiting' | 'answered'
const FILTERS: Filter[] = ['all', 'waiting', 'answered']

export function Messages() {
  const { t: T, lang } = useT()
  const M = T.messages
  const { user } = useAuth()
  const feedback = useFeedback()
  const { refresh, news, newsFailed, newsSeenAt, markNewsSeen } = useMessages()
  const [params, setParams] = useSearchParams()
  const onNews = params.get('tab') === 'news'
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
  const main = useRef<HTMLElement>(null)
  const focusNext = useRef<string | null>(null)
  useEffect(() => {
    if (!focusNext.current) return
    const target = main.current?.querySelector<HTMLElement>(focusNext.current)
    if (!target) return
    focusNext.current = null
    target.focus()
  })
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
      })
      .catch(() => live && setState({ status: 'error', threads: [] }))
    return () => {
      live = false
    }
  }, [user, round, feedback.sent])

  const cur = state.threads.find((t) => t.id === sel) ?? null
  const shown = state.threads.filter((t) => filter === 'all' || (filter === 'answered') === isAnswered(t))
  const filterLabel: Record<Filter, string> = { all: M.filterAll, waiting: M.filterWaiting, answered: M.filterAnswered }
  const day = (at: number) =>
    new Date(at).toDateString() === new Date().toDateString() ? clockTime(at, lang) : shortDate(at, lang)

  const showNews = (on: boolean) => {
    focusNext.current = on ? '.ms-home' : '.ms-all'
    setParams(on ? { tab: 'news' } : {}, { replace: true })
    window.scrollTo(0, 0)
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
      <main className="ms" ref={main}>
        <div className="ms-head">
          <h1 className="h">{M.title}</h1>
          <p className="muted">{onNews ? M.news.lead : M.pageLead}</p>
        </div>

        {onNews ? (
          <>
            <button type="button" className="ed-btn ed-btn--secondary ms-home" onClick={() => showNews(false)}>
              <Icon name="back" size={18} />
              {M.back}
            </button>
            <NewsList items={news} failed={newsFailed} seenAt={newsSeenAt} onSeen={markNewsSeen} />
          </>
        ) : (
          <div className="ms-grid">
            <div className="ms-stack">
              <ComposeCard />
              <section className="card ms-card" aria-labelledby="ms-talks">
                <h2 id="ms-talks" className="h">
                  {M.list}
                </h2>
                {state.status === 'loading' && <div className="skel ms-skel" role="status" aria-busy="true" />}
                {state.status === 'error' && (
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
                {state.status === 'ready' && !state.threads.length && (
                  <div className="ms-empty">
                    <img src="/avatars/ghost-pawn.svg" alt="" width="72" height="72" />
                    <div>
                      <h3 className="h">{M.emptyTitle}</h3>
                      <p className="muted">{M.emptyText}</p>
                    </div>
                  </div>
                )}
                {!cur && state.threads.length > 0 && (
                  <>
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
                          data-thread={t.id}
                          onClick={() => {
                            focusNext.current = '.ms-back'
                            open(t)
                          }}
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
                  </>
                )}
                {cur && (
                  <div className="ms-chat">
                    <header className="ms-chat-head">
                      <button
                        type="button"
                        className="icon-btn ms-back"
                        aria-label={M.back}
                        onClick={() => {
                          focusNext.current = `[data-thread="${cur.id}"]`
                          setSel(null)
                        }}
                      >
                        <Icon name="back" size={20} />
                      </button>
                      <div>
                        <h3 className="h">{cur.messages[0]!.text}</h3>
                        <span className="ms-sub">
                          <span className={`ms-kind ${cur.kind}`}>{T.feedback.kinds[cur.kind]}</span>
                          {M.sentFrom} <code className="code">{cur.page}</code>
                          <span className={`ms-status ${isAnswered(cur) ? 'answered' : 'waiting'}`}>
                            {isAnswered(cur) ? M.answered : M.waiting}
                          </span>
                        </span>
                      </div>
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
                  </div>
                )}
              </section>
            </div>
            <LatestNews onAll={() => showNews(true)} />
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
