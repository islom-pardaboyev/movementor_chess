import type { Results } from '../../features/train/session.ts'
import type { Puzzle } from '../../features/train/types.ts'
import { useT } from '../../i18n/index.tsx'

export function SetCard({
  queue,
  results,
  current,
  onJump,
}: {
  queue: readonly Puzzle[]
  results: Results
  current: number
  onJump: (i: number) => void
}) {
  const { t: T } = useT()
  const t = T.ui.train
  return (
    <section className="card pr-set" aria-label={t.setLabel}>
      <div className="pr-set-head">
        <h2 className="h">
          {t.setTitle} <span>· {t.setCount(queue.length)}</span>
        </h2>
        <Legend />
      </div>
      <div className="pr-nums">
        {queue.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`pr-n num ${results.get(p.id) ?? 'todo'}${i === current ? ' now' : ''}`}
            aria-label={t.dotTip(i + 1)}
            aria-current={i === current ? 'step' : undefined}
            onClick={() => onJump(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </section>
  )
}

function Legend() {
  const { t: T } = useT()
  const l = T.ui.train.legend
  return (
    <div className="pr-legend">
      <span>
        <i className="pr-d solved" />
        {l.solved}
      </span>
      <span>
        <i className="pr-d revealed" />
        {l.revealed}
      </span>
      <span>
        <i className="pr-d skipped" />
        {l.skipped}
      </span>
    </div>
  )
}
