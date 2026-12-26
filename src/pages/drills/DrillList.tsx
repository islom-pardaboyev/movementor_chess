import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { groupOf } from '../../../shared/drills/rules.ts'
import {
  DRILL_CATEGORIES,
  ENDGAME_CATEGORIES,
  LEVELS,
  type Category,
  type Group,
} from '../../../shared/drills/types.ts'
import { useDrills } from '../../features/drills/useDrills.ts'
import { useSolvedDrills } from '../../features/drills/useSolvedDrills.ts'
import { useT } from '../../i18n/index.tsx'
import { Icon } from '../../components/Icons.tsx'
import { Back, GoalTag, MiniBoard, Segment, Shell } from './parts.tsx'

export function DrillList() {
  const { t: T, lang } = useT()
  const t = T.ui.drills
  const [params, setParams] = useSearchParams()
  const group: Group = params.get('tab') === 'endgames' ? 'endgames' : 'drills'
  const [picked, setPicked] = useState<Category | 'all'>('all')
  const state = useDrills()
  const solved = useSolvedDrills()
  const categories: readonly Category[] = group === 'drills' ? DRILL_CATEGORIES : ENDGAME_CATEGORIES
  const category = picked !== 'all' && categories.includes(picked) ? picked : 'all'
  const all = state.status === 'ready' ? state.drills : []
  const inGroup = all.filter((d) => groupOf(d.category) === group)
  const list = inGroup.filter((d) => category === 'all' || d.category === category)
  const done = inGroup.filter((d) => solved.has(d.id)).length
  const count = (g: Group) => all.filter((d) => groupOf(d.category) === g).length

  return (
    <Shell>
      <Back to="/train" label={t.hubTitle} />
      <div className="dr-head">
        <div>
          <h1 className="h">{t.listTitle}</h1>
          <p className="muted">{t.groupLead[group]}</p>
        </div>
        <Segment
          label={t.hubTitle}
          value={group}
          onChange={(g) => setParams(g === 'endgames' ? { tab: g } : {}, { replace: true })}
          options={(['endgames', 'drills'] as const).map((g) => [
            g,
            <>
              {t.groups[g]} <small className="num">{count(g)}</small>
            </>,
          ])}
        />
      </div>
      <div className="dr-chips">
        {(['all', ...categories] as const).map((c) => (
          <button
            key={c}
            type="button"
            className={`dr-chip${category === c ? ' on' : ''}`}
            aria-pressed={category === c}
            onClick={() => setPicked(c)}
          >
            {c === 'all' ? t.all : t.categories[c]}
            <small className="num">
              {c === 'all' ? inGroup.length : inGroup.filter((d) => d.category === c).length}
            </small>
          </button>
        ))}
        {state.status === 'ready' && (
          <span className="num dr-count">
            <span className="dr-bar" aria-hidden="true">
              <i style={{ width: `${inGroup.length ? (done / inGroup.length) * 100 : 0}%` }} />
            </span>
            <b className="h">{t.solvedCount(done, inGroup.length)}</b>
          </span>
        )}
      </div>

      {state.status === 'loading' && (
        <div className="dr-grid" role="status" aria-label={T.games.loading}>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="card dr-item">
              <div className="skel dr-skel-board" />
              <div className="skel dr-skel-line" />
              <div className="skel dr-skel-line short" />
            </div>
          ))}
        </div>
      )}
      {state.status === 'error' && (
        <p className="card dr-empty" role="alert">
          {t.loadError}
        </p>
      )}
      {state.status === 'ready' && !list.length && (
        <div className="card dr-empty fade">
          <MiniBoard fen="8/8/8/8/8/8/8/8 w - - 0 1" />
          <h2 className="h">{t.emptyTitle}</h2>
          <p className="muted">{t.emptyText}</p>
          {category !== 'all' && (
            <button type="button" className="ed-btn ed-btn--secondary" onClick={() => setPicked('all')}>
              {t.showAll}
            </button>
          )}
        </div>
      )}
      <div className="dr-grid">
        {list.map((d) => (
          <Link key={d.id} to={`/train/drills/${d.id}`} className="card dr-item">
            <MiniBoard fen={d.fen} />
            <span className="dr-itemhead">
              <b className="h">{d.title[lang]}</b>
              {solved.has(d.id) && (
                <span className="dr-solved" role="img" aria-label={t.solved}>
                  <Icon name="check" size={14} width={3} />
                </span>
              )}
            </span>
            <span className="dr-meta">
              <GoalTag goal={d.goal} />
              <span className="muted">{t.levels[d.level]}</span>
              <span className="dr-level" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <i key={i} className={i <= LEVELS.indexOf(d.level) ? 'on' : undefined} />
                ))}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </Shell>
  )
}
