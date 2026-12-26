import { useEffect, useMemo, useState } from 'react'
import { groupOf } from '../../../shared/drills/rules.ts'
import { CATEGORIES, type Category, type Drill, type Group } from '../../../shared/drills/types.ts'
import { Icon } from '../../components/Icons.tsx'
import { LineIcon } from '../../components/LineIcon.tsx'
import { useDrillList, type DrillListState } from '../../features/admin/useDrillList.ts'
import './drills.css'
import './feedback.css'
import { AdminAlert } from './AdminAlert.tsx'
import { AdminSkeleton } from './AdminSkeleton.tsx'
import { DrillEmpty } from './DrillEmpty.tsx'
import { DrillForm } from './DrillForm.tsx'
import { DrillTable, type DrillChange } from './DrillTable.tsx'
import { ERRORS, NAMES } from './drillLabels.ts'

export function Drills({ version }: { version: number }) {
  return <DrillsView list={useDrillList(version)} />
}

function DrillsView({ list }: { list: DrillListState }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Drill | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [category, setCategory] = useState<Category | Group | 'all'>('all')
  const [status, setStatus] = useState<'all' | 'published' | 'hidden'>('all')
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [open, editing])

  const rows = useMemo(
    () =>
      list.drills.filter(
        (d) =>
          (category === 'all' || d.category === category || groupOf(d.category) === category) &&
          (status === 'all' || d.hidden === (status === 'hidden')),
      ),
    [list.drills, category, status],
  )
  const hidden = list.drills.filter((d) => d.hidden).length

  const openPanel = (drill: Drill | null) => {
    setEditing(drill)
    setOpen(true)
    setNotice('')
    setError('')
  }
  const change = async (action: DrillChange) => {
    setNotice('')
    setError('')
    const failed = await list.act(action)
    if (failed) setError(ERRORS[failed])
  }

  if (list.status === 'loading' && !list.drills.length) return <AdminSkeleton rows={5} />
  if (list.status === 'error' && !list.drills.length)
    return (
      <div className="adm-center">
        <p>Couldn&apos;t load drills.</p>
        <button type="button" className="adm-btn" onClick={list.reload}>
          Try again
        </button>
      </div>
    )

  if (open)
    return (
      <DrillForm
        list={list}
        editing={editing}
        onClose={() => setOpen(false)}
        onSaved={(text) => {
          setNotice(text)
          setEditing(null)
          setOpen(false)
        }}
      />
    )

  const group = category === 'all' || category === 'drills' || category === 'endgames' ? category : groupOf(category)
  const inGroup = (g: Group) => list.drills.filter((d) => groupOf(d.category) === g).length
  const groups = [
    ['all', 'All', list.drills.length],
    ['endgames', 'Endgames', inGroup('endgames')],
    ['drills', 'Drills', inGroup('drills')],
  ] as const
  const counts = { all: list.drills.length, published: list.drills.length - hidden, hidden }

  return (
    <>
      <div className="adm-dr-head">
        <div>
          <h1>Drills</h1>
          <p className="adm-muted">Positions people play out against the computer.</p>
        </div>
        <button type="button" className="adm-btn" onClick={() => openPanel(null)}>
          <Icon name="plus" size={18} width={2.4} />
          Add drills
        </button>
      </div>

      {notice && (
        <p className="adm-dr-notice" role="status">
          <LineIcon name="check" size={18} />
          {notice}
        </p>
      )}
      <AdminAlert text={error} />

      {!list.drills.length ? (
        <DrillEmpty onError={setError} />
      ) : (
        <>
          <div className="adm-dr-filters">
            <div className="adm-dr-seg" role="group" aria-label="Status">
              {(['all', 'published', 'hidden'] as const).map((s) => (
                <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)}>
                  {s[0]!.toUpperCase() + s.slice(1)} {counts[s]}
                </button>
              ))}
            </div>
            <div className="adm-tchips" role="group" aria-label="Category">
              {groups.map(([key, label, n]) => (
                <button key={key} type="button" aria-pressed={group === key} onClick={() => setCategory(key)}>
                  {label}
                  <span>{n}</span>
                </button>
              ))}
            </div>
          </div>
          {group !== 'all' && (
            <div className="adm-tchips" role="group" aria-label={`${group} categories`}>
              {CATEGORIES.filter((c) => groupOf(c) === group).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(category === c ? group : c)}
                >
                  {NAMES[c]}
                </button>
              ))}
            </div>
          )}
          <DrillTable rows={rows} onEdit={openPanel} onChange={change} />
        </>
      )}
    </>
  )
}
