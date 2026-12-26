import { useFeedback } from '../../features/feedback/context.ts'
import { Chess } from 'chess.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { openingName } from '../../analysis/book.ts'
import { classify, summarize } from '../../analysis/classify.ts'
import { insight, isGood, owedBy, suggestions } from '../../analysis/insight.ts'
import { phaseAccuracy } from '../../analysis/phases.ts'
import { offerOf, sacrificeOf } from '../../analysis/sacrifice.ts'
import type { GameInfo, PositionEval, Quality, Tone } from '../../analysis/types.ts'
import { useLiveEval } from '../../analysis/useLiveEval.ts'
import { formatEval, lineWin, winsOf } from '../../analysis/winpct.ts'
import { Board } from '../../components/Board.tsx'
import { GameEnd } from '../../components/GameEnd.tsx'
import { EnginePanel } from '../../components/EnginePanel.tsx'
import { Ribbon } from '../../components/Ribbon.tsx'
import { Header } from '../../components/Header.tsx'
import { Icon } from '../../components/Icons.tsx'
import { ThemePanel } from '../../components/ThemePanel.tsx'
import { useT } from '../../i18n/index.tsx'
import { termination } from '../../lib/chesscom.ts'
import { capital, isChessCom } from '../../lib/game.ts'
import { material } from '../../lib/material.ts'
import { moveList } from '../../lib/pgn.ts'
import { loadMeta, loadPrefs } from '../../lib/settings.ts'
import { playSound, soundFor } from '../../lib/sound.ts'
import { useBoardOptions, useTheme } from '../../lib/theme.ts'
import { Seg } from '../../motion/Seg.tsx'
import { CoachCard } from './CoachCard.tsx'
import { EvalBar } from './EvalBar.tsx'
import { MoveList } from './MoveList.tsx'
import { NavButtons } from './NavButtons.tsx'
import { PlayerRow } from './PlayerRow.tsx'
import { moveLabel, sanList, uciSan } from './san.ts'
import { SummaryTab } from './SummaryTab.tsx'
import type { Tab } from './types.ts'
import { useAutoPlay } from './useAutoPlay.ts'
import { useProfiles } from './useProfiles.ts'
import { useReviewKeys } from './useReviewKeys.ts'
import { useVariant } from './useVariant.ts'
import { VariantPanel } from './VariantPanel.tsx'

const mistakesOf = (c: Record<Quality, number>) => c.mistake + c.miss + c.blunder

const bestOf = (c: Record<Quality, number>) => c.brilliant + c.great + c.best

export function ReviewResult({ id, game, evals }: { id: string; game: GameInfo; evals: PositionEval[] }) {
  const { t: T } = useT()
  const t = T.review
  const u = T.ui.review
  const nav = useNavigate()
  const theme = useTheme()
  const feedback = useFeedback()
  const opts = useBoardOptions()
  const [tab, setTab] = useState<Tab>('moves')
  const [themeOpen, setThemeOpen] = useState(false)
  const profiles = useProfiles(game)
  const parsed = useMemo(() => moveList(game.pgn), [game])
  const rows = useMemo(() => classify(parsed.moves, parsed.fens, evals), [parsed, evals])
  const summary = useMemo(() => summarize(rows), [rows])
  const phases = useMemo(() => phaseAccuracy(rows, parsed.fens), [rows, parsed])
  const total = parsed.fens.length
  const used = useMemo(() => loadMeta(id) ?? loadPrefs(), [id])
  const {
    ply,
    at,
    max,
    branch,
    path,
    pathRows,
    live,
    go,
    step,
    tryMove,
    select: selectRaw,
    show,
  } = useVariant(parsed, evals, rows, used)
  const { goTo, stepBy, playMoves, select, replay, playing } = useAutoPlay({ go, step, tryMove, select: selectRaw })
  const [ideasOn, setIdeasOn] = useState(false)
  const wName = id === 'sample' ? t.white : game.white
  const bName = id === 'sample' ? t.black : game.black
  const flipped = !!game.me && game.black.toLowerCase() === game.me.toLowerCase()
  const fen = path.fens[at]!
  const move = at > 0 ? path.moves[at - 1] : undefined
  const lastMove = move ? ([move.from, move.to] as [string, string]) : null
  const cur = path.evals[at]
  const mate = useMemo(() => new Chess(fen).isCheckmate(), [fen])
  const winner = fen.split(' ')[1] === 'w' ? 'b' : 'w'
  const heard = useRef(fen)
  useEffect(() => {
    if (heard.current === fen) return
    heard.current = fen
    if (opts.sound) playSound(soundFor(move))
  }, [fen, move, opts.sound])
  const thinking = !cur && !live.failed
  const shownEval = cur ?? [...path.evals.slice(0, at)].reverse().find(Boolean)
  const mat = material(fen)
  const row = at > 0 ? pathRows[at - 1] : undefined
  const bestUci = path.evals[at - 1]?.lines[0]?.pv[0]
  const bad = !!row && ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(row.quality)
  const why = useMemo(
    () => (row ? insight(path.fens[at - 1]!, row, path.evals[at - 1], cur, owedBy(path.moves.slice(0, at - 1))) : null),
    [row, path, at, cur],
  )
  const offer = useMemo(
    () => (row?.quality === 'brilliant' ? offerOf(path.fens[at - 1]!, row.uci) : null),
    [row, path, at],
  )
  const probe = useLiveEval(offer ? [offer.fen] : [], used)
  const reply = offer ? probe.evals[offer.fen]?.lines[0] : undefined
  const deal = useMemo(
    () => (offer ? sacrificeOf(path.fens[at - 1]!, row!.uci, reply) : null),
    [offer, reply, row, path, at],
  )
  const ideas = useMemo(() => suggestions(fen, cur), [fen, cur])
  const drawn = deal?.arrows ?? why?.arrows
  const marks = ideasOn
    ? ideas.slice(0, 3).map((s, i) => ({ from: s.from, to: s.to, tone: 'best' as Tone, fade: 1 - i * 0.3 }))
    : (drawn ?? []).filter((a, i, all) => all.findIndex((b) => a.from === b.from && a.to === b.to) === i)
  const tones = [...new Set(marks.map((m) => m.tone))]
  const bestPv = path.evals[at - 1]?.lines[0]?.pv ?? []
  const whyPv = cur?.lines[0]?.pv.slice(0, 5) ?? []
  const punishPv = !branch && bad ? (path.evals[at]?.lines[0]?.pv.slice(0, 4) ?? []) : []
  const punishSans = sanList(fen, punishPv)
  const whitePct = lineWin(shownEval?.lines[0])
  const evalText = mate ? (winner === 'w' ? '1-0' : '0-1') : formatEval(shownEval?.lines[0])
  const myColor =
    game.me && game.black.toLowerCase() === game.me.toLowerCase()
      ? 'b'
      : game.me && game.white.toLowerCase() === game.me.toLowerCase()
        ? 'w'
        : null
  const slips = rows.filter(
    (r) => (!myColor || r.color === myColor) && ['mistake', 'miss', 'blunder'].includes(r.quality),
  )
  const nextSlip = slips.find((r) => r.ply > (branch ? branch.from : ply)) ?? slips[0]
  const toNext = nextSlip ? () => goTo(nextSlip.ply) : undefined
  const onBest =
    row && !isGood(row.quality) && bestPv[0] && bestPv[0] !== row.uci
      ? () => replay(show(at - 1, bestPv.slice(0, 5)))
      : undefined
  const togglePlay = () => {
    if (playing) return replay(0)
    if (branch) return
    const from = ply >= max ? 0 : ply
    goTo(from)
    replay(max - from)
  }
  useReviewKeys(max, branch, stepBy, goTo, { n: toNext, e: onBest })
  const nextPv = branch ? (cur?.lines[0]?.pv.slice(0, 6) ?? []) : []
  const metaBits = [
    id === 'sample' ? t.sampleOpening : (openingName(parsed.fens) ?? game.opening),
    isChessCom(game) ? capital(game.timeClass) : '',
  ].filter(Boolean)
  const term = termination(game)
  const ended = !branch && at > 0 && at === max && game.result !== '*'
  const over = mate || ended
  const endWinner = mate ? winner : game.result === '1-0' ? 'w' : game.result === '0-1' ? 'b' : null
  const myName = game.me?.toLowerCase()
  const endMe =
    branch || !myName
      ? null
      : game.white.toLowerCase() === myName
        ? 'w'
        : game.black.toLowerCase() === myName
          ? 'b'
          : null
  const showSummary = () => {
    setTab('summary')
    requestAnimationFrame(() => document.querySelector('.rv-tabs')?.scrollIntoView({ block: 'start' }))
  }
  const date = new Date(game.date * 1000)
  const info = [
    ...metaBits,
    term ? T.games.term[term] : '',
    isChessCom(game) ? T.games.dateY(date.getDate(), date.getMonth(), date.getFullYear()) : '',
  ]
    .filter(Boolean)
    .join(' · ')

  const player = (c: 'w' | 'b') => (
    <PlayerRow
      name={c === 'w' ? wName : bName}
      c={c}
      mat={mat}
      theme={theme}
      profile={profiles[c === 'w' ? wName : bName]}
      rating={c === 'w' ? game.whiteRating : game.blackRating}
      accuracy={summary.accuracy[c]}
      mine={myColor ? c === myColor : c === 'w'}
      best={(summary.accuracy[c] ?? 0) >= (summary.accuracy[c === 'w' ? 'b' : 'w'] ?? 0)}
    />
  )

  const title = move ? moveLabel(path.moves, at) : t.startPos
  const fact = why && !deal ? t.fb.facts(why.facts) : ''
  const reason = deal
    ? t.fb.sacrifice(
        deal,
        t.fb.facts([{ k: 'sacrifice', p: deal.piece }]),
        t.fb.facts(deal.threats),
        t.fb.facts(deal.tactic),
      )
    : ''
  const say = row
    ? t.fb.say(row.quality, {
        san: row.san,
        best: bestUci && bestUci !== row.uci ? uciSan(path.fens[at - 1]!, bestUci) : '',
        before: formatEval(path.evals[at - 1]?.lines[0]),
        after: evalText,
        loss: row.loss,
      })
    : ''

  return (
    <div className="page review-page">
      <Header />
      <main className="rv">
        <h1 className="sr-only">
          {wName} – {bName}
        </h1>
        <section className="rv-board rise">
          {player(flipped ? 'w' : 'b')}
          <div className="rv-board-row">
            <EvalBar whitePct={whitePct} flipped={flipped} text={evalText} />
            <div className="rv-board-box">
              <Board
                fen={fen}
                last={lastMove}
                onMove={(a, b, promo) => playMoves(a + b + (promo ?? ''))}
                flipped={flipped}
                theme={theme}
                quality={opts.badges ? (row?.quality ?? null) : null}
                arrows={marks}
                tint={opts.badges ? row?.quality : null}
                coords={opts.coords}
                showLast={opts.last}
                label={title}
              />
              {over && (
                <GameEnd
                  key={fen}
                  winner={endWinner}
                  me={endMe}
                  winnerName={endWinner === 'b' ? bName : wName}
                  loserName={endWinner === 'b' ? wName : bName}
                  mate={mate}
                  reason={mate ? T.games.term.checkmate : term ? T.games.term[term] : ''}
                  stats={
                    endMe && summary.accuracy[endMe] !== null
                      ? {
                          accuracy: summary.accuracy[endMe]!,
                          mistakes: mistakesOf(summary.counts[endMe]),
                          best: bestOf(summary.counts[endMe]),
                        }
                      : null
                  }
                  theme={theme}
                  onSummary={branch ? undefined : showSummary}
                />
              )}
            </div>
          </div>
          {player(flipped ? 'b' : 'w')}
        </section>

        <aside className="rv-side rise d1">
          <div className="rv-top">
            <Link to="/games" className="backlink">
              <Icon name="back" size={16} width={2.6} />
              {t.back.replace(/^←\s*/, '')}
            </Link>
            <span className="rv-tools">
              {feedback.canSend && (
                <button
                  type="button"
                  className="ed-btn ed-btn--secondary ed-btn--sm rv-flag"
                  onClick={feedback.open}
                  aria-label={u.disagree}
                  title={u.disagree}
                >
                  <Icon name="flag" size={18} />
                </button>
              )}
              <button type="button" className="ed-btn ed-btn--secondary ed-btn--sm" onClick={() => setThemeOpen(true)}>
                <Icon name="grid" size={16} />
                {T.theme.button}
              </button>
            </span>
          </div>

          <CoachCard
            row={row}
            title={title}
            text={
              row
                ? [[fact, say].filter(Boolean).join(' '), reason].filter(Boolean).join('\n\n')
                : thinking
                  ? u.thinking
                  : live.failed && branch
                    ? u.engineFail
                    : metaBits.join(' · ')
            }
            evalText={thinking ? '…' : evalText}
            line={
              deal
                ? {
                    label: u.ifTaken,
                    sans: sanList(fen, deal.line),
                    onPlay: (n) => playMoves(...deal.line.slice(0, n)),
                  }
                : {
                    label: u.punish,
                    sans: punishSans,
                    onPlay: (n) => playMoves(...punishPv.slice(0, n)),
                  }
            }
            ideas={ideas}
            ideasOn={ideasOn}
            onIdeas={() => setIdeasOn(!ideasOn)}
            onIdea={(uci) => playMoves(uci)}
            onWhy={row && whyPv.length ? () => replay(show(at, whyPv)) : undefined}
            onBest={onBest}
            onNext={toNext}
            onFind={bad && !branch ? () => goTo(at - 1) : undefined}
            tones={tones}
            bad={bad}
          />

          <Seg className="rv-tabs">
            {(['moves', 'engine', 'summary'] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={tab === k}
                className={tab === k ? 'on' : ''}
                onClick={() => setTab(k)}
              >
                {t.tabs[k]}
              </button>
            ))}
          </Seg>

          <div className="rv-pane">
            {branch && (
              <VariantPanel
                branch={branch}
                moves={parsed.moves}
                fen={fen}
                nextPv={nextPv}
                thinking={thinking}
                onSelect={select}
                onExit={() => goTo(branch.from)}
                onPlay={(ucis) => playMoves(...ucis)}
              />
            )}
            {tab === 'moves' && !branch && (
              <>
                <p className="rv-hint muted">{u.tryHint}</p>
                <MoveList moves={parsed.moves} rows={rows} ply={ply} go={goTo} />
              </>
            )}
            {tab === 'engine' && (
              <EnginePanel
                fen={fen}
                cur={cur}
                onPlay={(uci) => playMoves(uci)}
                modelLabel={used.model === 'full' ? 'Full' : 'Lite'}
                depth={used.depth}
                onRerun={() => nav(`/review/${id}/setup`)}
              />
            )}
            {tab === 'summary' && (
              <SummaryTab
                wName={wName}
                bName={bName}
                summary={summary}
                phases={phases}
                rows={rows}
                moves={parsed.moves}
                ply={ply}
                go={goTo}
                info={info}
                sample={id === 'sample'}
              />
            )}
          </div>

          <section className="card rv-deck" aria-label={u.nav}>
            <div className="rv-graph">
              <Ribbon
                wins={winsOf(evals, total)}
                rows={rows}
                ply={ply}
                total={total}
                onSelect={goTo}
                label={u.graph}
                height={64}
              />
            </div>
            <NavButtons
              atStart={at === 0}
              atEnd={branch ? branch.at >= branch.moves.length : ply >= max}
              atLast={!branch && ply >= max}
              playing={playing}
              onPlay={togglePlay}
              onFirst={() => goTo(0)}
              onPrev={() => stepBy(-1)}
              onNext={() => stepBy(1)}
              onLast={() => goTo(max)}
            />
          </section>
        </aside>
      </main>
      {themeOpen && <ThemePanel onClose={() => setThemeOpen(false)} />}
    </div>
  )
}
