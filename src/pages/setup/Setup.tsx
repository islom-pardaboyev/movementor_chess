import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { classify, summarize } from '../../analysis/classify.ts'
import { SetupBoard } from './SetupBoard.tsx'
import { Header } from '../../components/Header.tsx'
import { StateCard } from '../../components/StateCard.tsx'
import { Icon } from '../../components/Icons.tsx'
import { useSeo } from '../../features/seo/useSeo.ts'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { loadComplete, loadGameById } from '../../lib/game.ts'
import { moveList } from '../../lib/pgn.ts'
import { DEEP, estimateSeconds, loadMeta, loadPrefs, MODELS, savePrefs } from '../../lib/settings.ts'
import type { ModelId, Prefs } from '../../lib/types.ts'
import { RunView } from './RunView.tsx'
import { PRESETS, SetupForm } from './SetupForm.tsx'
import type { Load } from './types.ts'
import { useAnalysisRun } from './useAnalysisRun.ts'
import './Setup.css'

export function Setup() {
  const { id = '' } = useParams()
  const wantsFull = useSearchParams()[0].get('model') === 'full'
  const { t: T } = useT()
  const t = T.ui.setup
  const nav = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [load, setLoad] = useState<Load>({ s: 'loading' })
  const { phase, evals, count, ready, start: runAnalysis, cancel } = useAnalysisRun(id)
  useSeo('setup', { noindex: true })
  const [prefs, setPrefs] = useState<Prefs>(() => (wantsFull ? DEEP : loadPrefs()))
  const [fullOk, setFullOk] = useState<boolean | null>(null)
  const [remember, setRemember] = useState(!wantsFull)
  useEffect(() => {
    let live = true
    setLoad({ s: 'loading' })
    void loadGameById(id).then(async (game) => {
      const saved = game ? await loadComplete(game) : null
      if (!live) return
      if (!game) return setLoad({ s: 'missing' })
      setLoad({ s: 'ok', game, saved, used: saved ? loadMeta(id) : null })
    })
    return () => {
      live = false
    }
  }, [id])

  useEffect(() => {
    void fetch(MODELS.full.wasm, { method: 'HEAD' })
      .then((r) => setFullOk(r.ok && (r.headers.get('content-type') ?? '').includes('wasm')))
      .catch(() => setFullOk(false))
  }, [])

  const game = load.s === 'ok' ? load.game : null
  const parsed = useMemo(() => (game ? moveList(game.pgn) : null), [game])
  const rows = useMemo(() => (parsed ? classify(parsed.moves, parsed.fens, evals) : []), [parsed, evals])

  const savedEvals = load.s === 'ok' ? load.saved : null
  const savedAccuracy = useMemo(
    () => (parsed && savedEvals ? summarize(classify(parsed.moves, parsed.fens, savedEvals)).accuracy : null),
    [parsed, savedEvals],
  )

  if (load.s === 'missing') {
    return (
      <div className="page">
        <Header />
        <main className="state">
          <StateCard kind="lost" as="h1" title={T.ui.state.gameMissing} text={T.review.notFound} alert>
            <Link to="/games" className="ed-btn ed-btn--primary">
              {T.review.toGames}
            </Link>
          </StateCard>
        </main>
      </div>
    )
  }
  if (!game || !parsed || authLoading) {
    return (
      <div className="page" aria-busy="true">
        <Header />
        <main className="su" role="status" aria-label={T.games.loading}>
          <div className="su-grid">
            <div className="skel" style={{ aspectRatio: '1', borderRadius: 14 }} />
            <div>
              {[60, 176, 160, 56].map((h) => (
                <div key={h} className="skel" style={{ height: h, borderRadius: 14 }} />
              ))}
            </div>
          </div>
        </main>
      </div>
    )
  }
  const saved = !!savedEvals
  if (!user && id !== 'sample' && !saved)
    return <Navigate to={`/auth?next=${encodeURIComponent(`/review/${id}/setup`)}`} replace />

  const positions = parsed.fens.length
  const model: ModelId = prefs.model === 'full' && fullOk === false ? 'lite' : prefs.model
  const chosen: Prefs = { model, depth: prefs.depth }
  const change = (p: Partial<Prefs>) => setPrefs({ ...prefs, ...p })
  const eta = estimateSeconds(model, prefs.depth, positions)
  const times = PRESETS.map((p) =>
    estimateSeconds(p.prefs.model === 'full' && fullOk === false ? 'lite' : p.prefs.model, p.prefs.depth, positions),
  )
  const start = () => {
    if (!user && id !== 'sample') return nav(`/auth?next=${encodeURIComponent(`/review/${id}/setup`)}`)
    if (remember) savePrefs(chosen)
    runAnalysis(game.id, parsed.fens, chosen)
  }
  const names = id === 'sample' ? [T.review.white, T.review.black] : [game.white, game.black]
  const me = game.me?.toLowerCase()
  const side = me === game.white.toLowerCase() ? 'w' : me === game.black.toLowerCase() ? 'b' : null
  const used = load.s === 'ok' ? load.used : null

  const accuracy = savedAccuracy
    ? (side ? [savedAccuracy[side]] : [savedAccuracy.w, savedAccuracy.b])
        .flatMap((a) => (a === null ? [] : [`${a.toFixed(1)}%`]))
        .join(' · ')
    : ''
  const running = phase === 'running' || phase === 'done'
  return (
    <div className="page">
      <Header />
      <main className="su">
        <Link to="/games" className="backlink">
          <Icon name="back" size={16} width={2.6} />
          {T.review.back.replace(/^←\s*/, '')}
        </Link>
        <div className="su-grid">
          <SetupBoard
            game={game}
            moves={parsed.moves}
            fens={parsed.fens}
            rows={rows}
            running={running}
            done={phase === 'done'}
            side={side}
          />
          <section className="su-side">
            {running ? (
              <RunView
                done={phase === 'done'}
                chosen={chosen}
                eta={eta}
                moves={parsed.moves}
                rows={rows}
                evals={evals}
                count={count}
                ready={ready}
                side={side}
                names={names}
                onCancel={cancel}
                onView={() => nav(`/review/${id}`)}
              />
            ) : phase === 'error' ? (
              <StateCard kind="broken" title={T.ui.state.engine} text={T.review.engineError} alert>
                <button type="button" className="ed-btn ed-btn--primary" onClick={start}>
                  {t.retry}
                </button>
                <button type="button" className="ed-btn ed-btn--secondary" onClick={cancel}>
                  {t.cancel}
                </button>
              </StateCard>
            ) : (
              <SetupForm
                chosen={chosen}
                fullOk={fullOk}
                eta={eta}
                times={times}
                remember={remember}
                onChange={change}
                onRemember={setRemember}
                onStart={start}
                saved={
                  saved ? (
                    <div className="su-used" role="note">
                      {accuracy && <span className="su-acc num">{accuracy}</span>}
                      <div>
                        <b>{t.reviewedTitle}</b>
                        {used && <p>{t.analyzed(used.model === 'full' ? 'Full' : 'Lite', used.depth)}</p>}
                      </div>
                      <button type="button" className="ed-btn ed-btn--secondary" onClick={() => nav(`/review/${id}`)}>
                        {t.openResult}
                      </button>
                    </div>
                  ) : null
                }
              />
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
