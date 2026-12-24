import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { PieceIcon } from './cards/Art.tsx'
import { vars } from './cards/parts.tsx'
import { useCount } from './cards/useCount.ts'

const TOUR = [
  [0, 0],
  [2, 1],
  [0, 2],
  [1, 0],
  [3, 1],
  [1, 2],
  [2, 0],
  [0, 1],
  [2, 2],
  [3, 0],
  [1, 1],
  [3, 2],
] as const

const LAST = TOUR.length - 1

function Total({ n, t }: { n: number; t: WrappedDict }) {
  const ref = useCount(n, t.num, true)
  return <b ref={ref}>{t.num(n)}</b>
}

export function Loading({ t, months, onCancel }: { t: WrappedDict; months: number[]; onCancel: () => void }) {
  const done = months.length
  const now = Math.min(done, LAST)
  const [file, rank] = TOUR[now]!
  const total = months.reduce((a, b) => a + b, 0)
  return (
    <div className="wr-page wr-page--load">
      <div className="wr-load">
        <div className="wr-load__t">
          <h1 className="wr-h2">{t.load.title}</h1>
          <p className="wr-load__n">
            <Total n={total} t={t} />
            <span>{t.load.unit}</span>
          </p>
          <div
            className="wr-lbar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TOUR.length}
            aria-valuenow={done}
            aria-label={t.load.title}
          >
            <span style={{ width: `${(done / TOUR.length) * 100}%` }} />
          </div>
          <p className="wr-load__m" aria-live="polite">
            {t.months[now]}, {now + 1} / {TOUR.length}
          </p>
        </div>
        <div className="wr-tour">
          {TOUR.map(([f, r], i) => {
            const state = i < done ? 'done' : i === now ? 'now' : 'wait'
            return (
              <div
                key={i}
                className={`wr-mo wr-mo--${state} wr-mo--${(f + r) % 2 ? 'd' : 'l'}`}
                style={{ gridColumn: f + 1, gridRow: r + 1 }}
              >
                <span>{t.monthsShort[i]}</span>
                <b>{i < done ? months[i] : ''}</b>
              </div>
            )
          })}
          <div className="wr-tour__k wr-is-hop" style={vars({ '--f': file, '--r': rank })}>
            <PieceIcon key={now} type="n" tint="w" className="wr-tour__p" />
          </div>
        </div>
        <div className="wr-load__f">
          <p>{t.load.facts[Math.floor(now / 5)]}</p>
          <button type="button" className="wr-tbtn" onClick={onCancel}>
            {t.load.cancel}
          </button>
        </div>
      </div>
    </div>
  )
}
