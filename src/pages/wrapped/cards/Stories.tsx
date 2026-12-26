import { PIECE } from './pieces.ts'
import { type SceneProps } from './parts.tsx'
import { ws } from './ws.ts'
import { clockOf, dayOf, vars } from './format.ts'

const TICKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2
  const major = i % 3 === 0
  const at = (cx: number, radius: number) => ({
    x: Math.round((cx + Math.cos(angle) * radius) * 100) / 100,
    y: Math.round((74 + Math.sin(angle) * radius) * 100) / 100,
  })
  return { major, at }
})

function Face({ cx, hour, minute, sweeping }: { cx: number; hour: number; minute: number; sweeping?: boolean }) {
  return (
    <>
      <circle cx={cx} cy="74" r="38" fill="#fff" stroke="var(--scene-ink)" strokeWidth="3.4" />
      {TICKS.map(({ major, at }, i) => {
        const outer = at(cx, 33)
        const inner = at(cx, major ? 28 : 30.5)
        return (
          <line
            key={i}
            x1={outer.x}
            y1={outer.y}
            x2={inner.x}
            y2={inner.y}
            stroke="var(--scene-ink)"
            strokeWidth={major ? 2.6 : 1.3}
          />
        )
      })}
      {sweeping && <path d={`M${cx} 45L${cx - 9} 51L${cx} 55Z`} fill="#c7301f" className={ws('flg')} />}
      <line
        x1={cx}
        y1="74"
        x2={cx}
        y2="54"
        stroke="var(--scene-ink)"
        strokeWidth="4"
        strokeLinecap="round"
        transform={`rotate(${hour} ${cx} 74)`}
      />
      <g transform={`rotate(${minute} ${cx} 74)`}>
        <line
          x1={cx}
          y1="74"
          x2={cx}
          y2="47"
          stroke="var(--scene-ink)"
          strokeWidth="2.6"
          strokeLinecap="round"
          className={sweeping ? ws('swp') : undefined}
          style={{ transformOrigin: `${cx}px 74px` }}
        />
      </g>
      <circle cx={cx} cy="74" r="3.4" fill="var(--scene-ink)" />
    </>
  )
}

export function ThinkScene({ d, t }: SceneProps) {
  const think = d.think!
  return (
    <div className={ws('sc rd s-th')}>
      <svg className={ws('clk')} viewBox="0 0 200 126" aria-hidden="true">
        <rect x="42" y="4" width="24" height="24" rx="4" fill="var(--scene-ink)" />
        <rect x="134" y="13" width="24" height="16" rx="4" fill="var(--scene-ink)" />
        <rect x="0" y="22" width="200" height="104" rx="12" fill="var(--scene-ivory)" />
        <Face cx={52} hour={-34} minute={-8} sweeping />
        <Face cx={148} hour={62} minute={140} />
        <rect x="94" y="66" width="12" height="16" rx="3" fill="#e3decd" />
      </svg>
      <div className={ws('tx')}>
        <p className={ws('n')}>{clockOf(think.seconds)}</p>
        <p className={ws('s')}>
          {t.think.text} {t.think[think.outcome]}
        </p>
        <p>{t.think.usual(dayOf(t, think.end), think.move, think.median)}</p>
      </div>
    </div>
  )
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const round = (n: number) => Math.round(n * 100) / 100
const SMOOTH = 3
const RISE_AT = 64
const PEAK_AT = 82
const LABEL_SPAN = 24
const LABEL_CEILING = 70

export function ComebackScene({ d, t }: SceneProps) {
  const { count, best } = d.comeback!
  const smooth = best.balance.map((_, i) => {
    const near = best.balance.slice(Math.max(0, i - SMOOTH), i + SMOOTH + 1)
    return near.reduce((sum, b) => sum + b, 0) / near.length
  })
  const last = Math.max(1, smooth.length - 1)
  const top = Math.max(1, ...smooth.map(Math.abs))
  const points = smooth.map((b, i) => ({
    x: round((i / last) * RISE_AT),
    y: round(75 - (b / top) * 16),
  }))
  const line = [...points, { x: PEAK_AT, y: 0 }, { x: 100, y: 0 }].map((p, i, all) => {
    if (!i) return `M${p.x} ${p.y}`
    const from = all[i - 1]!
    const mid = round((from.x + p.x) / 2)
    return `C${mid} ${from.y} ${mid} ${p.y} ${p.x} ${p.y}`
  })
  const worst = points[best.ply - 1]!
  const flip = worst.x < LABEL_SPAN
  const beside = points.filter((p) => {
    const away = flip ? p.x - worst.x : worst.x - p.x
    return away >= 0 && away <= LABEL_SPAN
  })
  const highest = Math.min(worst.y, ...beside.map((p) => p.y))
  const clear = Math.max(LABEL_CEILING, highest)
  const move = Math.ceil(best.ply / 2)
  const moves = Math.ceil(best.balance.length / 2)
  return (
    <div className={ws('sc s-cb')}>
      <svg className={ws('wfull')} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={`${line.join('')}L100 100L0 100Z`} fill="var(--scene-ivory)" />
      </svg>
      <div className={ws('tx')}>
        <h2>{t.comeback.title}</h2>
        <p className={ws('s')}>
          {t.comeback.text(dayOf(t, best.end), best.foe, best.deficit)} {t.comeback.count(count)}
        </p>
      </div>
      <span
        className={ws(`pin a${flip ? ' flip' : ''}${clear > highest ? ' chip' : ''}`)}
        style={vars({ '--px': `${clamp(worst.x, 2, 98)}%`, '--pb': `${100 - clear}%` })}
      >
        {t.comeback.behind(move, best.deficit)}
      </span>
      <i className={ws('dot')} style={vars({ '--px': `${worst.x}%`, '--pb': `${100 - worst.y}%` })} />
      <span className={ws('pin b')}>
        <b>{best.mated ? t.comeback.mate : t.comeback.won}</b>
        {t.comeback.moveNo(moves)}
      </span>
    </div>
  )
}

const LOOK = { win: 'w', draw: 'd', loss: '' } as const
const SHOWN = 12

export function RivalsScene({ d, t }: SceneProps) {
  const foe = d.nemesis!
  const games = foe.win + foe.draw + foe.loss
  const results = d.versus.slice(-SHOWN)
  const digits = String(Math.max(foe.win, foe.loss)).length
  const room = { '--nf': digits > 2 ? 0.5 : digits > 1 ? 0.7 : 1, '--kx': digits > 1 ? 4 : 0 }
  return (
    <div className={ws('sc lp s-ri')} style={vars(room)}>
      <div className={ws('foe')} />
      <div className={ws('me')}>
        <p className={ws('k')}>{d.user}</p>
        <p className={ws('n')}>{foe.win}</p>
      </div>
      <div className={ws('he')}>
        <p className={ws('k')}>{foe.name}</p>
        <p className={ws('n')}>{foe.loss}</p>
      </div>
      <img className={ws('kg a')} src={PIECE.wk} alt="" />
      <img className={ws('kg b')} src={PIECE.bk} alt="" />
      <div className={ws('tx')}>
        <h2>{t.rivals.title}</h2>
        <p className={ws('s')}>{t.rivals.text(games, foe.draw)}</p>
      </div>
      <div
        className={ws('nine')}
        role="img"
        aria-label={results.map((r) => t.rivals.results[r]).join(', ')}
        style={vars({
          '--cols': Math.max(9, results.length),
          gridTemplateColumns: `repeat(${results.length}, 1fr)`,
        })}
      >
        {results.map((result, i) => (
          <i key={i} className={LOOK[result] ? ws(LOOK[result]) : undefined}>
            {t.rivals.letters[result]}
          </i>
        ))}
      </div>
    </div>
  )
}

const KINGS = 48

export function MatesScene({ d, t }: SceneProps) {
  const mates = d.mates!
  const fallen = Math.min(mates.n, KINGS - 1)
  return (
    <div className={ws('sc vg s-ma')}>
      <div className={ws('kf')} aria-hidden="true">
        {Array.from({ length: KINGS }, (_, i) => (
          <i
            key={i}
            className={i === fallen ? ws('up') : undefined}
            style={vars({ '--i': i, '--r': `${((i * 37) % 5 ? 74 : -74) + ((i * 53) % 21)}deg` })}
          >
            {i <= fallen && <img src={PIECE.bk} alt="" />}
          </i>
        ))}
      </div>
      <div className={ws('tx')}>
        <p className={ws('n')}>{t.num(mates.n)}</p>
        <h2>{t.mates.title(mates.n)}</h2>
        <p className={ws('s')}>
          {t.mates.with(mates.count, t.withPiece[mates.piece])} {t.mates.fastest(mates.fastest)}
        </p>
        <p>{t.mates.standing(mates.n + 1)}</p>
      </div>
    </div>
  )
}
