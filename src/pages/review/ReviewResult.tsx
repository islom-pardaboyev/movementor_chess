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
import { CoachCard, type CardAct } from './CoachCard.tsx'
import { EvalBar } from './EvalBar.tsx'
import { MoveList } from './MoveList.tsx'
import { NavButtons } from './NavButtons.tsx'
import { PlayerRow } from './PlayerRow.tsx'
import { moveLabel, sanList, uciSan } from './san.ts'
import { SummaryTab } from './SummaryTab.tsx'
import type { Moment, Tab } from './types.ts'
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
  const canUpgrade = useMemo(() => loadMeta(id)?.model === 'lite', [id])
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
  const auto = useAutoPlay({ go, step, tryMove, select: selectRaw })
  const { replay, playing } = auto
  const [moment, setMoment] = useState<Moment | null>(null)
  const [nudge, setNudge] = useState<'hint' | 'wrong' | null>(null)
  const [ideasOn, setIdeasOn] = useState(false)
  const [arrowsOn, setArrowsOn] = useState(true)
  const leave = () => {
    setMoment(null)
    setNudge(null)
  }
  const goTo = (n: number) => {
    leave()
    auto.goTo(Math.max(0, Math.min(max, n)))
  }
  const stepBy = (d: 1 | -1) => {
    if (!moment) return auto.stepBy(d)
    const next = branch ? branch.at + d : 0
    if (moment.mode !== 'try' && branch && next >= 1 && next <= branch.moves.length) return auto.stepBy(d)
    goTo(moment.at + d)
  }
  const playMoves = (...ucis: string[]) => {
    leave()
    auto.playMoves(...ucis)
  }
  const replayLine = (ucis: string[]) => {
    if (!moment) return playMoves(...ucis)
    leave()
    replay(show(moment.at, ucis, true))
  }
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
  const boardRow = at > 0 ? pathRows[at - 1] : undefined
  const k = moment ? moment.at : at
  const spine = moment ? { ...parsed, evals: evals as (PositionEval | undefined)[] } : path
  const row = k > 0 ? (moment ? rows : pathRows)[k - 1] : undefined
  const prev = spine.evals[k - 1]
  const after = spine.evals[k]
  const bestUci = prev?.lines[0]?.pv[0]
  const bad = !!row && ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(row.quality)
  const why = useMemo(
    () => (row ? insight(spine.fens[k - 1]!, row, prev, after, owedBy(spine.moves.slice(0, k - 1))) : null),
    [row, spine.fens, spine.moves, prev, after, k],
  )
  const offer = useMemo(
    () => (row?.quality === 'brilliant' ? offerOf(spine.fens[k - 1]!, row.uci) : null),
    [row, spine.fens, k],
  )
  const probe = useLiveEval(offer ? [offer.fen] : [], used)
  const reply = offer ? probe.evals[offer.fen]?.lines[0] : undefined
  const deal = useMemo(
    () => (offer ? sacrificeOf(spine.fens[k - 1]!, row!.uci, reply) : null),
    [offer, reply, row, spine.fens, k],
  )
  const ideas = useMemo(() => suggestions(fen, cur), [fen, cur])
  const drawn = moment || !arrowsOn ? [] : (deal?.arrows ?? why?.arrows)
  const showIdeas = ideasOn && !moment && !bad
  const marks = showIdeas
    ? ideas.slice(0, 3).map((s, i) => ({ from: s.from, to: s.to, tone: 'best' as Tone, fade: 1 - i * 0.3 }))
    : (drawn ?? []).filter((a, i, all) => all.findIndex((b) => a.from === b.from && a.to === b.to) === i)
  const tones = moment ? [] : [...new Set(marks.map((m) => m.tone))]
  const bestPv = prev?.lines[0]?.pv ?? []
  const whyPv = after?.lines[0]?.pv.slice(0, 5) ?? []
  const punishPv = moment?.mode === 'why' ? (after?.lines[0]?.pv.slice(0, bad ? 4 : 5) ?? []) : []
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
  const cursor = moment ? moment.at : ply
  const onLine = moment ? moment.at : branch ? branch.from : ply
  const later = slips.find((r) => r.ply > onLine)
  const showSummary = () => {
    setTab('summary')
    requestAnimationFrame(() => document.querySelector('.rv-tabs')?.scrollIntoView({ block: 'start' }))
  }
  const onNext = later ? () => goTo(later.ply) : showSummary
  const toggle = (mode: Moment['mode']) => {
    if (moment?.mode === mode) return goTo(moment.at)
    if (branch && !moment) return replay(mode === 'best' ? show(k - 1, bestPv.slice(0, 5)) : show(k, whyPv))
    setNudge(null)
    setMoment({ mode, at: k })
    if (mode === 'try') return auto.goTo(k - 1)
    replay(mode === 'best' ? show(k - 1, bestPv.slice(0, 5), true) : show(k, whyPv, true))
  }
  const canTry = bad && !!bestUci && bestUci !== row!.uci && (!!moment || !branch)
  const canBest = !!row && !isGood(row.quality) && !!bestPv[0] && bestPv[0] !== row.uci
  const onBest = canBest ? () => toggle('best') : undefined
  const tried = moment?.mode === 'try' && branch?.from === moment.at - 1 ? branch.moves[0] : undefined
  const judged = tried && moment ? pathRows[moment.at - 1] : undefined
  const solved = !!tried && (tried.lan === bestUci || (!!judged && isGood(judged.quality)))
  const failed = !!judged && !solved
  const backTo = moment && failed ? moment.at - 1 : null
  useEffect(() => {
    if (backTo === null) return
    const timer = setTimeout(() => {
      go(backTo)
      setNudge('wrong')
    }, 900)
    return () => clearTimeout(timer)
  }, [backTo, go])
  const onTry = (from: string, to: string, promotion?: string) => {
    const uci = from + to + (promotion ?? '')
    if (parsed.moves[moment!.at - 1]?.lan === uci) return setNudge('wrong')
    setNudge(null)
    auto.playMoves(uci)
  }
  const togglePlay = () => {
    if (playing) return replay(0)
    if (!moment && branch) return
    const at0 = moment ? moment.at : ply
    const from = at0 >= max ? 0 : at0
    goTo(from)
    replay(max - from)
  }
  useReviewKeys(max, moment ? { from: moment.at, moves: [], at: 0 } : branch, stepBy, goTo, { n: onNext, e: onBest })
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

  const i = T.ui.review.insight
  const bestSan = bestUci && k > 0 ? uciSan(spine.fens[k - 1]!, bestUci) : ''
  const played = k > 0 ? moveLabel(spine.moves, k) : ''
  const showingBest = (moment?.mode === 'best' || solved) && !!row
  const trying = moment?.mode === 'try' && !solved
  const before = formatEval(prev?.lines[0])
  const afterText = after ? formatEval(after.lines[0]) : ''
  const swing = !!prev && !!after && Math.abs(lineWin(after.lines[0]) - lineWin(prev.lines[0])) >= 3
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
        best: !bad && bestUci && bestUci !== row.uci ? bestSan : '',
        before,
        after: afterText,
        loss: row.loss,
        brief: true,
      })
    : ''
  const opening = metaBits[0]
  const busy = thinking || (!!tried && !judged && !solved)
  const text = trying
    ? busy
      ? live.failed
        ? u.engineFail
        : u.thinking
      : nudge === 'hint'
        ? i.hintText
        : nudge === 'wrong' || failed
          ? i.notThat
          : i.yourTurn
    : moment?.mode === 'try'
      ? i.solved(tried!.san)
      : moment?.mode === 'best'
        ? i.stronger(bestSan, before)
        : row
          ? [[fact, say].filter(Boolean).join(' '), reason].filter(Boolean).join('\n\n')
          : k > 0
            ? live.failed
              ? u.engineFail
              : u.thinking
            : [opening, slips.length ? i.worthALook(slips.length) : ''].filter(Boolean).join('. ')
  const cardQuality = trying ? undefined : showingBest ? (solved ? (judged?.quality ?? 'best') : 'best') : row?.quality
  const counts =
    k === 0 && !moment
      ? (['blunder', 'miss', 'mistake'] as const)
          .map((quality) => ({ quality, n: slips.filter((r) => r.quality === quality).length }))
          .filter((c) => c.n > 0)
      : []
  const acts: CardAct[] = []
  if (canTry)
    acts.push({
      label: moment?.mode === 'try' && solved ? i.again : i.find,
      pressed: moment?.mode === 'try',
      onClick: () => (solved && moment ? (setNudge(null), auto.goTo(moment.at - 1)) : toggle('try')),
    })
  if (onBest) acts.push({ label: i.best, pressed: moment?.mode === 'best', onClick: onBest, kbd: 'E' })
  if (trying) acts.push({ label: i.hint, pressed: nudge === 'hint', onClick: () => setNudge('hint') })
  else if (row && whyPv.length)
    acts.push({ label: bad ? i.why : i.line, pressed: moment?.mode === 'why', onClick: () => toggle('why') })
  if (!bad && !moment && ideas.length)
    acts.push({ label: i.ideas, pressed: ideasOn, onClick: () => setIdeasOn(!ideasOn) })
  const main = {
    label: later ? (onLine > 0 ? i.next : i.first) : i.toSummary,
    onClick: onNext,
    kbd: 'N',
  }
  const moments = slips.map((r) => ({
    ply: r.ply,
    label: moveLabel(parsed.moves, r.ply),
    onClick: () => goTo(r.ply),
  }))

  return (
    <div className="page review-page">
      <Header />
      <main className="rv rv-game">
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
                onMove={trying ? (tried ? undefined : onTry) : (a, b, promo) => playMoves(a + b + (promo ?? ''))}
                flipped={flipped}
                theme={theme}
                quality={opts.badges ? (boardRow?.quality ?? null) : null}
                arrows={marks}
                tint={opts.badges ? boardRow?.quality : null}
                ring={trying && nudge === 'hint' && !tried ? bestUci?.slice(0, 2) : null}
                coords={opts.coords}
                showLast={opts.last}
                label={move ? moveLabel(path.moves, at) : t.startPos}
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
              <button
                type="button"
                className="ed-btn ed-btn--secondary ed-btn--sm rv-arrows"
                aria-pressed={arrowsOn}
                aria-label={i.arrows}
                title={i.arrows}
                onClick={() => setArrowsOn(!arrowsOn)}
              >
                <Icon name="bulb" size={16} />
                <span>{i.arrows}</span>
              </button>
              <button
                type="button"
                className="ed-btn ed-btn--secondary ed-btn--sm rv-flag"
                onClick={() => setThemeOpen(true)}
                aria-label={T.theme.button}
                title={T.theme.button}
              >
                <Icon name="grid" size={18} />
              </button>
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
            </span>
          </div>

          {canUpgrade && (
            <Link to={`/review/${id}/setup?model=full`} className="ed-btn ed-btn--secondary ed-btn--sm rv-upgrade">
              <Icon name="refresh" size={16} />
              {u.rerunFull}
            </Link>
          )}

          <CoachCard
            moments={moments}
            cursor={onLine}
            row={row}
            quality={cardQuality}
            title={
              trying
                ? i.findTitle
                : showingBest
                  ? played.replace(row!.san, solved ? tried!.san : bestSan)
                  : played || t.startPos
            }
            kind={trying && row ? i.insteadOf(row.san) : cardQuality ? t.qualities[cardQuality] : ''}
            evalText={
              !row || trying ? '' : showingBest ? before : swing ? `${before} → ${afterText}` : afterText || '…'
            }
            text={text}
            counts={counts}
            better={
              bad && !moment && !deal && bestSan && canBest
                ? { san: bestSan, onClick: () => toggle('best') }
                : undefined
            }
            line={
              moment?.mode === 'try'
                ? undefined
                : moment?.mode === 'best'
                  ? {
                      label: u.continuation,
                      sans: sanList(spine.fens[k - 1]!, bestPv.slice(0, 5)),
                      onPlay: (n) => replay(show(moment.at - 1, bestPv.slice(0, n), true)),
                    }
                  : deal
                    ? {
                        label: u.ifTaken,
                        sans: sanList(spine.fens[k]!, deal.line),
                        onPlay: (n) => replayLine(deal.line.slice(0, n)),
                      }
                    : punishPv.length
                      ? {
                          label: bad ? u.punish : u.continuation,
                          sans: sanList(spine.fens[k]!, punishPv),
                          onPlay: (n) => replayLine(punishPv.slice(0, n)),
                        }
                      : undefined
            }
            ideas={ideas}
            ideasOn={showIdeas}
            onIdea={(uci) => playMoves(uci)}
            tones={tones}
            acts={acts}
            main={main}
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
            {branch && !moment && (
              <VariantPanel
                branch={branch}
                moves={parsed.moves}
                fen={fen}
                nextPv={nextPv}
                thinking={thinking}
                onSelect={auto.select}
                onExit={() => goTo(branch.from)}
                onPlay={(ucis) => playMoves(...ucis)}
              />
            )}
            {tab === 'moves' && (!branch || moment) && (
              <>
                <p className="rv-hint muted">{u.tryHint}</p>
                <MoveList moves={parsed.moves} rows={rows} ply={cursor} go={goTo} />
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
                ply={cursor}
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
                ply={cursor}
                total={total}
                onSelect={goTo}
                label={u.graph}
                height={52}
              />
            </div>
            <NavButtons
              atStart={k === 0}
              atEnd={branch && !moment ? branch.at >= branch.moves.length : cursor >= max}
              atLast={(!branch || !!moment) && cursor >= max}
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
