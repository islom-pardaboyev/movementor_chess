import { useState } from 'react'
import type { Drill } from '../../../shared/drills/types.ts'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import { LineIcon } from '../../components/LineIcon.tsx'
import type { DrillListState } from '../../features/admin/useDrillList.ts'
import { GOAL_NAMES, LEVEL_NAMES, categoryName } from './drillLabels.ts'

export type DrillChange = Extract<Parameters<DrillListState['act']>[0], { id: string }>

export function DrillTable({
  rows,
  onEdit,
  onChange,
}: {
  rows: Drill[]
  onEdit: (drill: Drill) => void
  onChange: (action: DrillChange) => Promise<void>
}) {
  const [confirm, setConfirm] = useState<string | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const change = async (action: DrillChange) => {
    setPending(action.id)
    await onChange(action)
    setPending(null)
    setConfirm(null)
  }

  return (
    <section className="adm-card adm-table">
      <div className="adm-dr-scroll">
        <div className="adm-dr-row adm-dr-th">
          <span>Drill</span>
          <span>Category</span>
          <span>Goal</span>
          <span>Level</span>
          <span>Status</span>
          <span>Actions</span>
        </div>
        {rows.map((d) => (
          <div key={d.id} className={`adm-dr-row${d.hidden ? ' is-hidden' : ''}`}>
            <span className="adm-dr-name">
              <span className="adm-dr-mini" aria-hidden="true">
                <Board fen={d.fen} mini label="" />
              </span>
              <b>{d.title.en}</b>
            </span>
            <span>{categoryName(d.category)}</span>
            <span>{GOAL_NAMES[d.goal]}</span>
            <span>{LEVEL_NAMES[d.level]}</span>
            <span>
              <em className={d.hidden ? '' : 'win'}>{d.hidden ? 'Hidden' : 'Published'}</em>
            </span>
            <span className="adm-dr-acts">
              {confirm === d.id ? (
                <>
                  <span>Delete?</span>
                  <button type="button" className="adm-btn adm-btn--quiet adm-btn--sm" onClick={() => setConfirm(null)}>
                    No
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--sm adm-dr-delete"
                    disabled={pending === d.id}
                    onClick={() => void change({ action: 'remove', id: d.id })}
                  >
                    Delete
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="adm-icon"
                    aria-label={`Edit ${d.title.en}`}
                    onClick={() => onEdit(d)}
                  >
                    <Icon name="edit" size={18} width={2} />
                  </button>
                  <button
                    type="button"
                    className="adm-icon"
                    disabled={pending === d.id}
                    aria-label={`${d.hidden ? 'Show' : 'Hide'} ${d.title.en}`}
                    title={d.hidden ? 'Show' : 'Hide'}
                    onClick={() => void change({ action: 'hide', id: d.id, hidden: !d.hidden })}
                  >
                    <LineIcon name={pending === d.id ? 'spinner' : d.hidden ? 'eyeOff' : 'eye'} size={18} />
                  </button>
                  <button
                    type="button"
                    className="adm-icon"
                    aria-label={`Delete ${d.title.en}`}
                    onClick={() => setConfirm(d.id)}
                  >
                    <LineIcon name="trash" size={18} />
                  </button>
                </>
              )}
            </span>
          </div>
        ))}
        {!rows.length && <p className="adm-muted adm-dr-none">No drills match these filters.</p>}
      </div>
    </section>
  )
}
