import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { groupOf } from '../../../shared/drills/rules.ts'
import type { Drill } from '../../../shared/drills/types.ts'
import { saveLastDrill } from '../../features/drills/last.ts'
import { markDrillSolved } from '../../features/drills/progress.ts'
import { useDrills } from '../../features/drills/useDrills.ts'
import { useSolvedDrills } from '../../features/drills/useSolvedDrills.ts'
import { useT } from '../../i18n/index.tsx'
import { GameView } from './GameView.tsx'
import { Back, GoalTag, Shell } from './parts.tsx'

export function DrillPlay() {
  const { id } = useParams()
  const { t: T } = useT()
  const t = T.ui.drills
  const state = useDrills()
  const drill = state.status === 'ready' ? state.drills.find((d) => d.id === id) : undefined
  return (
    <Shell board>
      {state.status === 'loading' && (
        <div className="dr-play" role="status" aria-label={T.games.loading}>
          <div className="dr-boardcol" aria-hidden="true">
            <div className="skel dr-skel-board" />
          </div>
          <div className="dr-side" aria-hidden="true">
            <div className="skel" style={{ height: 320, borderRadius: 16 }} />
          </div>
        </div>
      )}
      {(state.status === 'error' || (state.status === 'ready' && !drill)) && (
        <div className="card dr-empty" role="alert">
          <p>{state.status === 'error' ? t.loadError : t.notFound}</p>
          <Link to="/train/drills" className="ed-btn ed-btn--secondary">
            {t.toList}
          </Link>
        </div>
      )}
      {state.status === 'ready' && drill && <Play key={drill.id} drill={drill} all={state.drills} />}
    </Shell>
  )
}

function Play({ drill, all }: { drill: Drill; all: Drill[] }) {
  const { t: T, lang } = useT()
  const t = T.ui.drills
  const solved = useSolvedDrills()
  const setup = useMemo(
    () => ({ fen: drill.fen, goal: drill.goal, moves: drill.moves, solution: drill.solution ?? null }),
    [drill],
  )
  const group = groupOf(drill.category)
  const listUrl = group === 'endgames' ? '/train/drills?tab=endgames' : '/train/drills'
  const color = drill.fen.split(' ')[1] === 'b' ? 'b' : 'w'
  const same = all.filter((d) => groupOf(d.category) === group)
  const at = same.findIndex((d) => d.id === drill.id)
  const next = [...same.slice(at + 1), ...same.slice(0, at)].find((d) => !solved.has(d.id))

  return (
    <>
      <Back to={listUrl} label={t.groups[group]} />
      <GameView
        setup={setup}
        onFinish={(passed) => {
          if (passed) markDrillSolved(drill.id)
          saveLastDrill({ id: drill.id, passed })
        }}
        head={
          <div>
            <div className="dr-meta">
              <GoalTag goal={drill.goal} />
              <span className="muted">
                {t.levels[drill.level]} · {t.categories[drill.category]}
              </span>
            </div>
            <h1 className="h dr-title">{drill.title[lang]}</h1>
            <p className="dr-goal">
              <b>{t.goalTitle(drill.goal, color)}.</b> {t.goalText[drill.goal]}
              {drill.moves !== null && ` ${t.within(drill.moves)}`}
              {drill.hint && ` ${drill.hint[lang]}`}
            </p>
          </div>
        }
        after={(_, restart) => (
          <>
            <Link to={next ? `/train/drills/${next.id}` : listUrl} className="ed-btn ed-btn--primary">
              {next ? t.next : t.toList}
            </Link>
            <button type="button" className="ed-btn ed-btn--secondary" onClick={restart}>
              {t.restart}
            </button>
          </>
        )}
      />
    </>
  )
}
