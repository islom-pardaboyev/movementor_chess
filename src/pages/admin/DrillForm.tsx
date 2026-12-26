import { useState } from 'react'
import type { Drill } from '../../../shared/drills/types.ts'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import { LineIcon } from '../../components/LineIcon.tsx'
import type { DrillListState } from '../../features/admin/useDrillList.ts'
import { AdminAlert } from './AdminAlert.tsx'
import { CopyPromptButton } from './CopyPromptButton.tsx'
import { ERRORS, GOAL_NAMES, LEVEL_NAMES, categoryName } from './drillLabels.ts'
import { useDrillCheck } from './useDrillCheck.ts'

export function DrillForm({
  list,
  editing,
  onClose,
  onSaved,
}: {
  list: DrillListState
  editing: Drill | null
  onClose: () => void
  onSaved: (notice: string) => void
}) {
  const { json, write, results, problem, setProblem, step, total, check } = useDrillCheck(list.drills, editing)
  const checking = step > 0
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const ready = (results ?? []).flatMap((r) => (r.drill && !r.error ? [r.drill] : []))

  const publish = async () => {
    setSaving(true)
    setProblem('')
    const failed = await list.act(
      editing ? { action: 'update', id: editing.id, drill: ready[0]! } : { action: 'add', drills: ready },
    )
    setSaving(false)
    if (failed) return setProblem(ERRORS[failed])
    const skipped = (results?.length ?? 0) - ready.length
    onSaved(editing ? 'Saved.' : `${ready.length} published${skipped ? `, ${skipped} skipped with errors` : ''}.`)
  }

  return (
    <>
      <button type="button" className="adm-dr-back" onClick={onClose}>
        <Icon name="back" size={16} width={2.4} />
        Drills
      </button>
      <div className="adm-dr-head">
        <div>
          <h1>{editing ? `Edit: ${editing.title.en}` : 'Add drills'}</h1>
          <p className="adm-muted">Paste a JSON list, check it, then publish the ones that pass.</p>
        </div>
        <CopyPromptButton onError={setError} />
      </div>
      <AdminAlert text={error} />
      <div className="adm-dr-cols">
        <label className="adm-dr-field">
          JSON
          <textarea
            className="adm-input adm-dr-json"
            value={json}
            onChange={(e) => write(e.target.value)}
            readOnly={saving}
            spellCheck={false}
          />
        </label>
        <section className="adm-card adm-dr-results">
          <h2 role="status">
            {checking
              ? `Checking ${step}/${total}…`
              : results
                ? `${ready.length} ready, ${results.length - ready.length} ${results.length - ready.length === 1 ? 'needs' : 'need'} fixing`
                : 'Not checked yet'}
          </h2>
          {results && <p className="adm-muted adm-small">Only the drills that pass are published.</p>}
          {(checking || results) && (
            <span className="adm-bar adm-dr-progress" aria-hidden="true">
              <i style={{ width: checking ? `${(step / Math.max(1, total)) * 100}%` : '100%' }} />
            </span>
          )}
          {problem && (
            <p className="adm-dr-problem" role="alert">
              {problem}
            </p>
          )}
          {!results && !problem && !checking && <p className="adm-muted">Publish turns on after a check.</p>}
          {results && (
            <ul>
              {results.map((r, i) => (
                <li key={i}>
                  {r.drill && (
                    <span className="adm-dr-mini" aria-hidden="true">
                      <Board fen={r.drill.fen} mini label="" />
                    </span>
                  )}
                  <div>
                    <b>{r.drill?.title.en ?? `Item ${i + 1}`}</b>
                    <span className={r.error ? 'bad' : 'ok'}>
                      {r.error ??
                        `OK. ${categoryName(r.drill!.category)}, ${GOAL_NAMES[r.drill!.goal].toLowerCase()}, ${LEVEL_NAMES[r.drill!.level].toLowerCase()}`}
                    </span>
                  </div>
                  <span className={r.error ? 'bad' : 'ok'}>
                    <LineIcon name={r.error ? 'warning' : 'check'} size={18} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="adm-dr-buttons">
            {results && (
              <button
                type="button"
                className="adm-btn adm-btn--sm"
                disabled={saving || !ready.length}
                aria-busy={saving}
                onClick={() => void publish()}
              >
                {saving && <Icon name="spin" size={16} className="adm-dr-spin" />}
                {saving
                  ? editing
                    ? 'Saving…'
                    : 'Publishing…'
                  : editing
                    ? 'Save changes'
                    : `Publish ${ready.length} drill${ready.length === 1 ? '' : 's'}`}
              </button>
            )}
            <button
              type="button"
              className={`adm-btn adm-btn--sm${results ? ' adm-btn--quiet' : ''}`}
              disabled={checking || saving || !json.trim()}
              onClick={() => void check()}
            >
              {checking && <Icon name="spin" size={16} className="adm-dr-spin" />}
              {checking ? 'Checking…' : results ? 'Check again' : 'Check'}
            </button>
          </div>
        </section>
      </div>
    </>
  )
}
