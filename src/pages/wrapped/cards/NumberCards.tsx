import { climbed } from '../../../features/wrapped/deck.ts'
import { fit } from '../../../features/wrapped/fit.ts'
import type { Mode, Rating } from '../../../features/wrapped/types.ts'
import type { WrappedDict } from '../../../i18n/wrapped/index.ts'
import { PieceShape } from './Art.tsx'
import { BigNumber, Head, sized, unit, vars, type CardProps } from './parts.tsx'

const CROWD = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'] as const

export function IntroArt() {
  return (
    <svg className="wr-crowd" viewBox="0 0 360 64" aria-hidden="true" focusable="false">
      {CROWD.map((type, i) => (
        <g key={i} transform={`translate(${i * 45 - 8} 0) scale(.62)`}>
          <PieceShape type={type} tint="currentColor" />
        </g>
      ))}
    </svg>
  )
}

export function Intro({ d, t }: CardProps) {
  const name = `${d.user},`
  return (
    <div className="wr-grp">
      <h2 className="wr-intro__h">
        <span className="wr-intro__n" style={sized(fit(name, 312, 44, 18))}>
          {name}
        </span>{' '}
        <span className="wr-intro__p">{t.intro.before}</span>{' '}
        <span className="wr-yr" role="text" aria-label={String(d.year)}>
          {[...String(d.year)].map((c, i) => (
            <span key={i} className={`wr-yr__s wr-yr__s--${i === 0 || i === 3 ? 'l' : 'd'}`} style={vars({ '--i': i })}>
              {c}
            </span>
          ))}
        </span>
      </h2>
      <p className="wr-intro__post">{t.intro.after}</p>
    </div>
  )
}

const RESULTS = ['win', 'draw', 'loss'] as const
const ROW = 312
const NUMBER_ROW = 296
const GAP = 12

export function Games({ d, t, share }: CardProps) {
  const g = d.games
  const words = { win: t.wins(g.win), draw: t.draws(g.draw), loss: t.losses(g.loss) }
  const modes = (Object.entries(g.modes) as [Mode, number][]).filter(([, n]) => n > 0)
  const most = Math.max(...modes.map(([, n]) => n))
  const [large, small] = share ? [84, 40] : [112, 48]
  const wanted = modes.map(([, n]) => Math.max(small, Math.sqrt(n / most) * large))
  const room = ROW - GAP * (modes.length - 1)
  const scale = Math.min(1, room / wanted.reduce((a, b) => a + b, 0))
  return (
    <>
      <Head grade="good">{t.total.label}</Head>
      <div className="wr-grp">
        <h2 className="wr-big">
          <BigNumber n={g.total} t={t} size={fit(t.num(g.total), NUMBER_ROW, share ? 106 : 116)} />{' '}
          <span className="wr-unit">{t.games(g.total)}</span>
        </h2>
        <p className="wr-say">{t.total.every(d.hoursPerGame)}</p>
      </div>
      <div className="wr-wdl">
        <div className="wr-wdl__bar">
          {RESULTS.filter((k) => g[k]).map((k) => (
            <span key={k} className={`wr-wdl__s wr-wdl__s--${k}`} style={{ flexGrow: g[k] }} />
          ))}
        </div>
        <div className="wr-wdl__leg">
          {RESULTS.map((k) => (
            <span key={k} className="wr-wdl__i">
              <b>{t.num(g[k])}</b>
              <span>
                <i className={`wr-dot wr-dot--${k}`} />
                {words[k]}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="wr-tcs">
        {modes.map(([mode, n], i) => {
          const side = wanted[i]! * scale
          return (
            <div key={mode} className={`wr-tc wr-tc--${mode}`}>
              <span
                className="wr-tc__b"
                style={{ width: unit(side), height: unit(side), fontSize: unit(Math.max(13, side * 0.3)) }}
              >
                {t.num(n)}
              </span>
              <span className="wr-tc__l">{t.modes[mode]}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}

const COLUMN = 26
const FLOOR = 45

function RatingChart({ r, t, height }: { r: Rating; t: WrappedDict; height: number }) {
  const known = r.line.flatMap((v, i) => (v === null ? [] : [{ v, i }]))
  const low = Math.min(...known.map((p) => p.v)) - FLOOR
  const y = (v: number) => height - ((v - low) / (r.peak - low)) * height
  const squares = known.flatMap(({ v, i }) => {
    const out = []
    for (let k = 0, base = height; base > y(v) + 0.1; k++) {
      const h = Math.min(COLUMN, base - y(v))
      base -= h
      out.push(
        <rect
          key={`${i}-${k}`}
          className="wr-sqr"
          style={vars({ '--i': i })}
          x={i * COLUMN}
          y={base}
          width={COLUMN}
          height={h}
          fill={(i + k) % 2 ? 'var(--wr-edge)' : 'var(--wr-board)'}
        />,
      )
    }
    return out
  })
  const mid = (i: number) => i * COLUMN + COLUMN / 2
  const px = mid(r.peakMonth)
  const anchor = r.peakMonth > 7 ? 'end' : r.peakMonth < 4 ? 'start' : 'middle'
  const textX = anchor === 'end' ? Math.min(ROW, px + 21) : anchor === 'start' ? Math.max(0, px - 21) : px
  const first = known[0]!
  return (
    <svg
      className="wr-rt"
      viewBox={`0 -62 ${ROW} ${height + 80}`}
      role="img"
      aria-label={known.map((p) => `${t.months[p.i]} ${p.v}`).join(', ')}
    >
      {squares}
      {known.length > 1 && (
        <path
          className="wr-rt__l"
          pathLength="1"
          d={`M${known.map((p) => `${mid(p.i)} ${y(p.v).toFixed(1)}`).join('L')}`}
          fill="none"
          stroke="var(--wr-white)"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {first.i !== r.peakMonth && (
        <g transform={`translate(${mid(first.i) - 17} ${y(first.v) - 33}) scale(.34)`}>
          <PieceShape type="p" tint="w" />
        </g>
      )}
      <g className="wr-rt__q">
        <g transform={`translate(${px - 21} ${y(r.peak) - 41}) scale(.42)`}>
          <PieceShape type="q" tint="w" />
        </g>
        <text x={textX} y={y(r.peak) - 47} textAnchor={anchor} className="wr-rt__t wr-rt__t--peak">
          {r.peak}, {t.months[r.peakMonth]}
        </text>
      </g>
      <text x="0" y={height + 15} className="wr-rt__t">
        {t.monthsShort[0]}
      </text>
      <text x={ROW} y={height + 15} textAnchor="end" className="wr-rt__t">
        {t.monthsShort[11]}
      </text>
    </svg>
  )
}

export function RatingCard({ d, t, share }: CardProps) {
  const r = d.rating!
  const up = climbed(d)
  const height = share ? (up ? 128 : 106) : 182
  const diff = r.now - r.start
  return (
    <>
      <Head grade={up ? 'great' : 'good'}>{t.rating.label(t.modes[r.mode])}</Head>
      <div className="wr-grp">
        {up ? (
          <h2 className="wr-big">
            <BigNumber n={diff} t={t} size={fit(`+${diff}`, NUMBER_ROW, 122)} sign="+" />
          </h2>
        ) : (
          <h2 className="wr-big">
            <span className="wr-num" style={sized(112)}>
              {r.peak}
            </span>{' '}
            <span className="wr-unit">{t.rating.peak(r.peakMonth)}</span>
          </h2>
        )}
        <p className="wr-say">
          {up
            ? t.rating.up(r.start, r.startMonth, r.now)
            : diff === 0
              ? t.rating.flat(r.now)
              : t.rating.down(r.now, -diff, r.startMonth)}
        </p>
      </div>
      <RatingChart r={r} t={t} height={height} />
    </>
  )
}

const TILE = 45
const clock = (h: number) => `${String(h).padStart(2, '0')}:00`

export function TimeCard({ d, t }: CardProps) {
  const time = d.time!
  const most = Math.max(...time.hours)
  const top = time.hours.indexOf(most)
  return (
    <>
      <Head grade="inaccuracy">{t.time.label}</Head>
      <div className="wr-grp">
        <h2 className="wr-big">
          <span className="wr-num" style={sized(110)}>
            {clock(top)}
          </span>
        </h2>
        <p className="wr-say">{t.time.line(time.day)}</p>
      </div>
      <svg
        className="wr-hours"
        viewBox="0 0 360 135"
        role="img"
        aria-label={time.hours.map((n, h) => `${clock(h)} ${n}`).join(', ')}
      >
        {time.hours.map((n, h) => {
          const f = h % 8
          const r = Math.floor(h / 8)
          const hot = h === top
          const ground = hot ? 'gold' : (f + r) % 2 ? 'hour' : 'edge'
          return (
            <g key={h}>
              <rect x={f * TILE} y={r * TILE} width={TILE} height={TILE} fill={`var(--wr-${ground})`} />
              <circle
                className="wr-hr"
                style={vars({ '--i': h })}
                cx={f * TILE + 22.5}
                cy={r * TILE + 26}
                r={Math.max(1.6, Math.sqrt(n / most) * 15.5)}
                fill={`var(--wr-${hot ? 'ink' : h < 6 ? 'flame' : 'paper'})`}
              />
              <text
                x={f * TILE + 3.5}
                y={r * TILE + 10.5}
                className="wr-hr__t"
                fill={`var(--wr-${hot ? 'ink' : 'white'})`}
              >
                {h}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="wr-say wr-night">
        <i className="wr-dot wr-dot--late" />
        <span>{t.time.night(time.night, time.bullet)}</span>
      </p>
    </>
  )
}
