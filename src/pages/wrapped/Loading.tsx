import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { Mark } from './Brand.tsx'
import { Months } from './Months.tsx'

export function Loading({ t, months, onCancel }: { t: WrappedDict; months: number[]; onCancel: () => void }) {
  const now = Math.min(months.length, 11)
  const total = months.reduce((a, b) => a + b, 0)
  return (
    <div className="ws-screen ws-wf">
      <div className="ws-wl" role="status">
        <Mark />
        <p className="ws-count">{t.num(total)}</p>
        <p className="ws-unit">{t.load.unit}</p>
        <p className="ws-lead">{t.load.facts[Math.floor(now / 4)]}</p>
        <div className="ws-row">
          <button type="button" className="ed-btn ed-btn--secondary" onClick={onCancel}>
            {t.load.cancel}
          </button>
        </div>
      </div>
      <Months t={t} visited={now} />
    </div>
  )
}
