import { useState } from 'react'
import { Link } from 'react-router'
import { PHASES } from '../../analysis/phases.ts'
import { Icon } from '../../components/Icons.tsx'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { phaseCost, worstPhase } from '../../features/train/phaseCost.ts'
import { groupOf } from '../../../shared/drills/rules.ts'
import type { Group } from '../../../shared/drills/types.ts'
import { START_FEN } from '../../features/drills/editor.ts'
import { loadLastDrill } from '../../features/drills/last.ts'
import { useDrills } from '../../features/drills/useDrills.ts'
import { useSolvedDrills } from '../../features/drills/useSolvedDrills.ts'
import { loadSolved } from '../../features/train/progress.ts'
import { pickPuzzles } from '../../features/train/puzzles.ts'
import { usePuzzles } from '../../features/train/usePuzzles.ts'
import { StreakCard } from '../../features/streak/StreakCard.tsx'
import { useT } from '../../i18n/index.tsx'
import { MiniBoard, Shell } from './parts.tsx'

const FENS = {
  drills: 'r4rk1/ppp2ppp/2n5/3qN3/3P4/2P5/PP3PPP/R2QR1K1 w - - 0 1',
  endgames: '8/8/8/4k3/8/4K3/4P3/8 w - - 0 1',
  custom: '8/8/3k4/8/2R5/4K3/8/8 w - - 0 1',
}

export function Hub() {
  const { t: T, lang } = useT()
  const t = T.ui.drills
  const state = useDrills()
  const solved = useSolvedDrills()
  const mine = usePuzzles()
  const puzzles = mine.status === 'ready' ? mine.puzzles : []
  const open = pickPuzzles(puzzles, loadSolved(), puzzles.length)
  const waiting = mine.status === 'loading' ? null : open.length
  const cost = phaseCost(puzzles)
  const worst = worstPhase(cost)
  const max = Math.max(...PHASES.map((p) => cost[p].drop), 1)
  const drills = state.status === 'ready' ? state.drills : []
  const last = loadLastDrill()
  const lastDrill = drills.find((d) => d.id === last?.id)
  const [chosen, setChosen] = useState<string | null>(null)
  const shelf = open.slice(0, 8)
  const current = shelf.find((p) => p.id === chosen) ?? shelf[0]
  const cost1 = current ? t.mine.cost(current.opponent, Math.round(current.loss)) : null

  const groupCard = (group: Group, to: string, desc: string) => {
    const list = drills.filter((d) => groupOf(d.category) === group)
    const done = list.filter((d) => solved.has(d.id)).length
    return (
      <Card to={to} fen={FENS[group]} title={t.groups[group]} desc={desc}>
        {state.status === 'loading' && <div className="skel" style={{ height: 32 }} aria-hidden="true" />}
        {state.status === 'error' && <p className="dr-bad">{t.loadError}</p>}
        {state.status === 'ready' && (
          <>
            <b className="num">{t.solvedCount(done, list.length)}</b>
            <div className="dr-bar" aria-hidden="true">
              <i style={{ width: `${list.length ? (done / list.length) * 100 : 0}%` }} />
            </div>
          </>
        )}
      </Card>
    )
  }

  return (
    <Shell>
      <div className="dr-head">
        <div>
          <h1 className="h">{t.hubTitle}</h1>
          <p className="muted">{t.hubLead}</p>
        </div>
      </div>

      {waiting === null && <div className="skel dr-hero-skel" aria-hidden="true" />}
      {waiting !== null && waiting > 0 && current && cost1 && (
        <section className="card dr-mine" aria-labelledby="dr-mine">
          <MiniBoard fen={current.fen} className="dr-big" />
          <div className="dr-mine-side">
            <h2 id="dr-mine" className="h num">
              {t.mine.heroTitle(waiting)}
            </h2>
            <p className="dr-mine-desc">{t.mine.desc}</p>
            <div className="dr-shelf" role="group" aria-label={t.mine.biggest}>
              {shelf.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p === current}
                  aria-label={`${p.opponent}: −${Math.round(p.loss)}%`}
                  onClick={() => setChosen(p.id)}
                >
                  <MiniBoard fen={p.fen} />
                  <span className="dr-drop">
                    <MoveIcon q={p.quality} size={18} />
                    <b className="h num">−{Math.round(p.loss)}%</b>
                  </span>
                </button>
              ))}
            </div>
            <div className="dr-mine-go">
              <Link to="/train/mistakes" state={{ start: current.id }} className="ed-btn ed-btn--primary ed-btn--lg">
                {t.mine.cta}
              </Link>
              <p role="status">
                {cost1[0]}
                <b>{cost1[1]}</b>
                {cost1[2]}
              </p>
            </div>
          </div>
        </section>
      )}
      {waiting === 0 && (
        <section className="card dr-hero empty">
          <MiniBoard fen={START_FEN} />
          <div>
            <h2 className="h">{t.mine.emptyTitle}</h2>
            <p className="muted">{t.mine.emptyText}</p>
            <div className="dr-row">
              <Link to="/games" className="ed-btn ed-btn--primary">
                {t.mine.pick}
              </Link>
              <Link to="/train/mistakes" className="ed-btn ed-btn--secondary">
                {t.mine.title}
              </Link>
            </div>
          </div>
        </section>
      )}

      {last && lastDrill && (
        <section className="card dr-last">
          <MiniBoard fen={lastDrill.fen} />
          <div>
            <div className="muted">{t.last}</div>
            <div className="h">{lastDrill.title[lang]}</div>
            <div className="muted">
              {t.groups[groupOf(lastDrill.category)]} · {t.categories[lastDrill.category]} · {t.goals[lastDrill.goal]} ·{' '}
              <b className={last.passed ? 'dr-ok' : 'dr-bad'}>{last.passed ? t.lastPassed : t.lastFailed}</b>
            </div>
          </div>
          <Link to={`/train/drills/${lastDrill.id}`} className="ed-btn ed-btn--secondary">
            {t.again}
          </Link>
        </section>
      )}

      <div className="dr-two">
        {worst && (
          <section className="card dr-where" aria-labelledby="dr-where">
            <h2 id="dr-where" className="h">
              {t.where.title[worst]}
            </h2>
            <p className="muted">{t.where.text}</p>
            <ul>
              {PHASES.map((p) => (
                <li key={p}>
                  <span>
                    <b className="h">{T.ui.review.phases[p]}</b>
                    <span className="muted">{cost[p].count ? t.where.count(cost[p].count) : t.where.none}</span>
                  </span>
                  <span className={p === worst ? 'dr-bar worst' : 'dr-bar'} aria-hidden="true">
                    <i style={{ width: `${(cost[p].drop / max) * 82}%` }} />
                  </span>
                  <b className="h num">{cost[p].drop ? `−${cost[p].drop}` : 0}%</b>
                </li>
              ))}
            </ul>
          </section>
        )}
        <StreakCard />
      </div>

      <h2 className="h dr-practice">{t.practice}</h2>
      <div className="dr-hub">
        {groupCard('drills', '/train/drills', t.drillsCard)}
        {groupCard('endgames', '/train/drills?tab=endgames', t.endCard)}
        <Card to="/train/board" fen={START_FEN} title={t.board.title} desc={t.board.card}>
          <b className="dr-cta">
            {t.customCard.cta}
            <Icon name="arrowRight" size={16} />
          </b>
        </Card>
        <Card to="/train/custom" fen={FENS.custom} title={t.customTitle} desc={t.customCard.desc}>
          <b className="dr-cta">
            {t.customCard.cta}
            <Icon name="arrowRight" size={16} />
          </b>
        </Card>
      </div>
    </Shell>
  )
}

interface CardProps {
  to: string
  fen: string
  title: string
  desc: string
  children: React.ReactNode
}

function Card({ to, fen, title, desc, children }: CardProps) {
  return (
    <Link to={to} className="card dr-hubcard">
      <MiniBoard fen={fen} />
      <div className="dr-hubtext">
        <h2 className="h">{title}</h2>
        <p className="muted">{desc}</p>
        {children}
      </div>
    </Link>
  )
}
