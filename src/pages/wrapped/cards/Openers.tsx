import { KnightArt, type SceneProps } from './parts.tsx'
import { ws } from './ws.ts'
import { hourOf, vars } from './format.ts'

export function Intro({ d, t }: SceneProps) {
  return (
    <div className={ws('sc iv s-in')}>
      <KnightArt />
      <div className={ws('tx')}>
        <h2>{t.intro.title(d.user)}</h2>
        <p className={ws('s')}>{t.intro.text(d.games.total, t.num(d.games.total))}</p>
      </div>
    </div>
  )
}

const TINT = { win: 'var(--scene-ivory)', draw: '#8d90a0', loss: '#3f66e0' } as const
const RESULTS = ['win', 'draw', 'loss'] as const
const CHARTS = [
  { look: 'la', cols: 4, rows: 18, pitch: 5.2 },
  { look: 'po', cols: 2, rows: 35, pitch: 2.8 },
] as const

function Units({ d, look, cols, rows, pitch }: { d: SceneProps['d'] } & (typeof CHARTS)[number]) {
  const busiest = Math.max(...d.months.map((m) => m.win + m.draw + m.loss))
  const per = Math.max(1, Math.ceil(busiest / (cols * rows)))
  const height = Math.max(1, Math.ceil(Math.ceil(busiest / per) / cols))
  const paths = { win: '', draw: '', loss: '' }
  d.months.forEach((month, m) => {
    let at = 0
    let carry = 0
    for (const result of RESULTS) {
      carry += month[result]
      for (; at < Math.round(carry / per); at++) {
        const x = Math.round((m * pitch + (at % cols)) * 10) / 10
        paths[result] += `M${x} ${height - 1 - Math.floor(at / cols)}h.86v.86h-.86z`
      }
    }
  })
  return (
    <svg className={ws(`uc ${look}`)} viewBox={`0 0 ${11 * pitch + cols - 0.14} ${height}`} aria-hidden="true">
      {RESULTS.map((result) => (
        <path key={result} d={paths[result]} fill={TINT[result]} />
      ))}
    </svg>
  )
}

export function Total({ d, t }: SceneProps) {
  return (
    <div className={ws('sc s-to')}>
      <div className={ws('tx')}>
        <h2>{t.total.title(d.games.total, t.num(d.games.total))}</h2>
        <div>
          {d.hours > 0 && <p className={ws('s')}>{t.total.hours(d.hours)}</p>}
          <p className={ws('lg')}>
            {(
              [
                ['win', t.wins],
                ['draw', t.draws],
                ['loss', t.losses],
              ] as const
            ).map(([result, word]) => (
              <span key={result}>
                <i style={{ background: TINT[result] }} />
                {t.num(d.games[result])} {word(d.games[result])}
              </span>
            ))}
          </p>
        </div>
      </div>
      <div className={ws('uw')}>
        {CHARTS.map((chart) => (
          <Units key={chart.look} d={d} {...chart} />
        ))}
        <p className={ws('mth')}>
          {t.monthsShort.map((month) => (
            <span key={month}>{month}</span>
          ))}
        </p>
      </div>
    </div>
  )
}

const point = (angle: number, radius: number) => ({
  x: Math.round(Math.sin(angle) * radius * 100) / 100,
  y: Math.round(-Math.cos(angle) * radius * 100) / 100,
})

export function TimeScene({ d, t }: SceneProps) {
  const time = d.time!
  const busiest = Math.max(...time.hours)
  const title = time.late >= 50 ? t.time.night : time.peak >= 5 && time.peak < 12 ? t.time.morning : t.time.day
  const both = time.winBefore !== null && time.winAfter !== null
  return (
    <div className={ws('sc nb s-ti')}>
      <svg className={ws('dial')} viewBox="-100 -100 200 200" aria-hidden="true">
        {time.hours.map((games, hour) => {
          const angle = (hour / 24) * Math.PI * 2
          const from = point(angle, 41)
          const to = point(angle, 42.4 + (games / busiest) * 56)
          const stroke = hour === time.peak ? 'var(--scene-gold)' : hour < 6 ? '#e05a4a' : 'var(--scene-ivory)'
          return (
            <line
              key={hour}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={stroke}
              style={vars({ '--i': hour })}
            />
          )
        })}
        <text x="0" y="-29.8">
          00
        </text>
        <text x="32" y="2.2">
          06
        </text>
        <text x="0" y="34.2">
          12
        </text>
        <text x="-32" y="2.2">
          18
        </text>
        <g className={ws('hnd')}>
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="-24"
            stroke="var(--scene-gold)"
            strokeWidth="2.6"
            transform={`rotate(${time.peak * 15})`}
          />
        </g>
        <circle r="4" fill="var(--scene-gold)" />
      </svg>
      <div className={ws('tx')}>
        <h2>{title}</h2>
        <p className={ws('s')}>
          {t.time.share(time.late)} {t.time.busiest(time.day, hourOf(time.peak))}
        </p>
        {both && (
          <div className={ws('vs')}>
            <p>
              <b>{time.winBefore}%</b>
              {t.time.before}
            </p>
            <p className={ws('bad')}>
              <b>{time.winAfter}%</b>
              {t.time.after}
            </p>
          </div>
        )}
        {both && <p className={ws('s')}>{time.winAfter! < time.winBefore! ? t.time.stop : t.time.keep}</p>}
      </div>
    </div>
  )
}
