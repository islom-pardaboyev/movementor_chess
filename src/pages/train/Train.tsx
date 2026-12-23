import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Footer } from '../../components/Footer.tsx'
import { Header } from '../../components/Header.tsx'
import { Icon } from '../../components/Icons.tsx'
import { StateCard } from '../../components/StateCard.tsx'
import { loadSolved, saveSolved } from '../../features/train/progress.ts'
import { pickPuzzles } from '../../features/train/puzzles.ts'
import { record, retryIds, tally, type Results } from '../../features/train/session.ts'
import type { Outcome } from '../../features/train/types.ts'
import { useMoveCheck } from '../../features/train/useMoveCheck.ts'
import { usePuzzles } from '../../features/train/usePuzzles.ts'
import { useSeo } from '../../features/seo/useSeo.ts'
import { useT } from '../../i18n/index.tsx'
import { SYNCED_EVENT } from '../../lib/sync.ts'
import { DoneView, EmptyView, LoadingView } from './TrainStates.tsx'
import { PuzzleView } from './PuzzleView.tsx'
import { SetCard } from './SetCard.tsx'
import './Train.css'

export function Train() {
  const { t: T } = useT()
  const t = T.ui.train
  useSeo('train', { noindex: true })
  const state = usePuzzles()
  const [base, setBase] = useState<ReadonlySet<string>>(loadSolved)
  const [solved, setSolved] = useState<ReadonlySet<string>>(base)
  const [results, setResults] = useState<Results>(new Map())
  const [redo, setRedo] = useState<ReadonlySet<string> | null>(null)
  const [index, setIndex] = useState(0)
  const [movedId, setMovedId] = useState<string | null>(null)
  const queue = useMemo(() => {
    if (state.status !== 'ready') return []
    if (redo) return state.puzzles.filter((p) => redo.has(p.id)).sort((a, b) => b.loss - a.loss)
    return pickPuzzles(state.puzzles, base)
  }, [state, base, redo])

  const note = (id: string, outcome: Outcome) => setResults((r) => record(r, id, outcome))
  const markSolved = (id: string) => {
    note(id, 'solved')
    setSolved((prev) => {
      const next = new Set(prev).add(id)
      saveSolved(next)
      return next
    })
  }
  const begin = (nextBase: ReadonlySet<string>, nextRedo: ReadonlySet<string> | null) => {
    setBase(nextBase)
    setRedo(nextRedo)
    setResults(new Map())
    setIndex(0)
    setMovedId(null)
  }
  const restart = () => {
    const empty = new Set<string>()
    saveSolved(empty)
    setSolved(empty)
    begin(empty, null)
  }
  const fresh = useRef(true)
  useEffect(() => {
    fresh.current = solved.size === base.size
  }, [solved, base])
  useEffect(() => {
    const onSynced = () => {
      const next = loadSolved()
      setSolved(next)
      if (fresh.current) {
        setBase(next)
        setIndex(0)
      }
    }
    window.addEventListener(SYNCED_EVENT, onSynced)
    return () => window.removeEventListener(SYNCED_EVENT, onSynced)
  }, [])
  const puzzle = queue[index]
  const check = useMoveCheck(!!puzzle)
  const counts = tally(queue, results)
  const done = index + (puzzle && movedId === puzzle.id ? 1 : 0)

  return (
    <div className="page">
      <Header />
      <main className="pr">
        {puzzle ? (
          <div className="pr-top">
            <Link to="/train" className="ed-btn ed-btn--secondary pr-close" aria-label={t.close}>
              <Icon name="close" size={18} width={2.4} />
            </Link>
            <div
              className="pr-bar"
              role="progressbar"
              aria-label={t.progress(index + 1, queue.length)}
              aria-valuemin={0}
              aria-valuemax={queue.length}
              aria-valuenow={done}
            >
              <i style={{ width: `${(done / queue.length) * 100}%` }} />
            </div>
            <b className="num">
              {index + 1} / {queue.length}
            </b>
          </div>
        ) : (
          !(queue.length > 0) && (
            <div>
              <h1 className="h pr-title">{t.title}</h1>
              <p className="muted">{t.lead}</p>
            </div>
          )
        )}
        {state.status === 'loading' && <LoadingView />}
        {state.status === 'error' && <StateCard kind="broken" title={T.ui.state.network} text={t.error} alert />}
        {state.status === 'ready' && state.puzzles.length === 0 && <EmptyView />}
        {state.status === 'ready' && state.puzzles.length > 0 && queue.length === 0 && (
          <StateCard kind="empty" title={t.allTitle} text={t.allText}>
            <button type="button" className="ed-btn ed-btn--primary" onClick={restart}>
              {t.restart}
            </button>
            <Link to="/games" className="ed-btn ed-btn--secondary">
              {t.toGames}
            </Link>
          </StateCard>
        )}
        {queue.length > 0 && !puzzle && (
          <DoneView
            queue={queue}
            results={results}
            tally={counts}
            retry={retryIds(queue, results).size}
            onNewSet={() => begin(solved, null)}
            onRetry={() => begin(base, retryIds(queue, results))}
          />
        )}
        {puzzle && (
          <>
            <PuzzleView
              key={puzzle.id}
              puzzle={puzzle}
              onMoved={() => setMovedId(puzzle.id)}
              onSolved={markSolved}
              onRevealed={(id) => note(id, 'revealed')}
              onSkip={() => {
                note(puzzle.id, 'skipped')
                setIndex((i) => i + 1)
              }}
              onNext={() => setIndex((i) => i + 1)}
              check={check}
            />
            <div className="pr-counts num">
              <span className="ok">{t.solved(counts.solved)}</span>
              <span className="shown">{t.shown(counts.revealed)}</span>
              <span>{t.left(queue.length - counts.solved - counts.revealed - counts.skipped)}</span>
            </div>
            <SetCard queue={queue} results={results} current={index} onJump={setIndex} />
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
