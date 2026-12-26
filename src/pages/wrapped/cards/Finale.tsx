import { WRAPPED_LINK } from '../../../features/wrapped/config.ts'
import { percent } from '../../../features/wrapped/insights.ts'
import { PIECE, type PieceCode } from './pieces.ts'
import { KnightArt, type SceneProps } from './parts.tsx'
import { ws } from './ws.ts'
import { characterOf, clockOf, hourOf, openingName, spanOf, vars } from './format.ts'

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')

const HILL = { start: 9, end: 91, top: 14, under: 36, bottom: 58, text: 45 }

export function RatingScene({ d, t }: SceneProps) {
  const r = d.rating!
  const seen = r.line.flatMap((value, month) => (value === null ? [] : [{ value, month }]))
  const values = seen.length > 1 ? seen : [seen[0]!, seen[0]!]
  const low = Math.min(...values.map((v) => v.value))
  const at = (top: number) =>
    values.map((v, i) => ({
      ...v,
      x: Math.round((HILL.start + (i / (values.length - 1)) * (HILL.end - HILL.start)) * 100) / 100,
      y:
        r.peak === low
          ? 40
          : Math.round((top + ((r.peak - v.value) / (r.peak - low)) * (HILL.bottom - top)) * 100) / 100,
    }))
  const high = at(HILL.top)
  const points = high.some((p) => p.x < HILL.text && p.y < HILL.under) ? at(HILL.under) : high
  const curve = points
    .map((p, i) => {
      if (!i) return `M0 ${p.y}L${p.x} ${p.y}`
      const from = points[i - 1]!
      const mid = Math.round(((from.x + p.x) / 2) * 100) / 100
      return `C${mid} ${from.y} ${mid} ${p.y} ${p.x} ${p.y}`
    })
    .join('')
  const path = `${curve}L100 ${points[points.length - 1]!.y}`
  const peak = points.find((p) => p.value === r.peak) ?? points[points.length - 1]!
  const mode = t.modes[r.mode]
  const diff = r.now - r.start
  return (
    <div className={ws('sc s-ra')}>
      <svg className={ws('hill')} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={`${path}L100 100L0 100Z`} fill="#2a49b8" />
        <path d={path} fill="none" stroke="var(--scene-ivory)" strokeWidth="5" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={ws('top')} style={{ ...vars({ '--y': peak.y }), left: `${peak.x}%` }}>
        <i />
        {r.peak}
      </span>
      <div className={ws('tx')}>
        <p className={ws('n')}>{signed(diff)}</p>
        <p className={ws('s')}>
          {diff > 0
            ? t.rating.up(mode, r.start, r.startMonth, r.now)
            : diff < 0
              ? t.rating.down(mode, r.startMonth, r.now)
              : t.rating.flat(mode, r.now)}
        </p>
      </div>
      <p className={ws('fx')}>
        {d.streak && (
          <span>
            <b>{d.streak.n}</b>
            {t.rating.streak(spanOf(t, d.streak.from, d.streak.to))}
          </span>
        )}
        {d.bestWin && (
          <span>
            <b>{d.bestWin.their}</b>
            {t.rating.best(d.bestWin.name)}
          </span>
        )}
      </p>
    </div>
  )
}

const DIMENSIONS = [
  ['attack', 'wq'],
  ['speed', 'wn'],
  ['night', 'bk'],
] as const satisfies readonly (readonly [keyof SceneProps['d']['style'], PieceCode])[]

export function StyleScene({ d, t }: SceneProps) {
  const { legend } = d
  return (
    <div className={ws('sc iv s-st')}>
      <div className={ws('tx')}>
        <div>
          <p className={ws('k')}>{t.style.label}</p>
          <h2>{characterOf(d, t)}</h2>
        </div>
        {legend && (
          <p className={ws('s')}>
            {t.legend.why[legend.id](legend.value)} {t.style.like(t.legend.names[legend.id])}
          </p>
        )}
      </div>
      <div className={ws('rks')}>
        {DIMENSIONS.map(([key, piece]) => {
          const value = d.style[key]
          if (value === null) return null
          const [more, less] = t.style[key]
          const spot = Math.min(9, Math.floor((100 - value) / 10))
          return (
            <div key={key} className={ws('rk')}>
              <p>
                <b>
                  {more} {value}%
                </b>
                <span>
                  {less} {100 - value}%
                </span>
              </p>
              <div className={ws('rs')} aria-hidden="true">
                {Array.from({ length: 10 }, (_, i) => (
                  <i key={i} className={i === spot ? ws('on') : i % 2 ? ws('l') : undefined}>
                    {i === spot && <img src={PIECE[piece]} alt="" />}
                  </i>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

interface Tile {
  label: string
  value: string
  piece?: PieceCode
}

function tilesOf(d: SceneProps['d'], t: SceneProps['t']): Tile[] {
  const s = t.summary
  const { total, win, draw, loss } = d.games
  const favourite = d.moves
    ? (['n', 'b', 'r', 'q', 'k'] as const).reduce((a, b) => (d.moves!.pieces[b] > d.moves!.pieces[a] ? b : a))
    : null
  const move = d.brilliant.status === 'ready' ? d.brilliant.move : null
  const opening = d.line?.name ?? d.white?.name ?? d.black?.name
  const delta = d.rating ? d.rating.now - d.rating.start : 0
  return [
    { label: d.hours ? s.hours(d.hours) : s.games, value: s.count(t.num(total), total) },
    favourite
      ? { label: s.piece, value: t.pieces[favourite], piece: `w${favourite}` }
      : { label: s.wins, value: t.num(win) },
    d.moves ? { label: s.square, value: d.moves.top.square } : { label: s.draws, value: t.num(draw) },
    opening ? { label: s.opening, value: openingName(t, opening) } : { label: s.losses, value: t.num(loss) },
    move ? { label: s.move, value: `${move.san}!!` } : { label: s.mates, value: t.num(d.mates?.n ?? 0) },
    d.time ? { label: s.peak, value: hourOf(d.time.peak) } : { label: s.draws, value: t.num(draw) },
    d.think
      ? { label: s.think, value: clockOf(d.think.seconds) }
      : d.streak
        ? { label: s.streak, value: t.num(d.streak.n) }
        : { label: s.wins, value: t.num(win) },
    d.rating
      ? { label: s.rating(signed(delta)), value: String(d.rating.now) }
      : { label: s.winRate, value: `${percent(win, total)}%` },
  ]
}

const SLOTS = ['b', 'c vg', 'd lp', 'e lp2', 'f gd', 'g nb', 'h rd', 'i']

export function SummaryScene({ d, t, act }: SceneProps) {
  return (
    <div className={ws(`sc s-su${act ? ' act' : ''}`)}>
      <div className={ws('wbn')}>
        <div className={ws('wtl a iv')}>
          <KnightArt />
          <p>
            {d.user}, {d.year}
          </p>
          <b>{characterOf(d, t)}</b>
          <em>{WRAPPED_LINK}</em>
        </div>
        {tilesOf(d, t).map((tile, i) => (
          <div key={SLOTS[i]} className={ws(`wtl ${SLOTS[i]}`)}>
            <p>{tile.label}</p>
            <b>{tile.value}</b>
            {tile.piece && <img src={PIECE[tile.piece]} alt="" />}
          </div>
        ))}
      </div>
    </div>
  )
}
