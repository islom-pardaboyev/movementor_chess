import { Fragment } from 'react'
import { isQuiet } from '../../../features/wrapped/deck.ts'
import { fit } from '../../../features/wrapped/fit.ts'
import { at, menOf, SIZE } from '../../../features/wrapped/squares.ts'
import type { BrilliantMove } from '../../../features/wrapped/types.ts'
import type { WrappedDict } from '../../../i18n/wrapped/index.ts'
import { GradeMark, PieceShape, San } from './Art.tsx'
import { Man100, Square } from './BoardArt.tsx'
import { BigNumber, Head, unit, vars, type CardProps } from './parts.tsx'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'
const SQUARES = Array.from({ length: 64 }, (_, i) => ({ f: i % 8, r: Math.floor(i / 8) }))
const numberOf = (m: BrilliantMove) => `${m.no}${m.color === 'w' ? '.' : '…'}`

const floodDelay = (i: number, x: number, y: number) =>
  `${Math.round(Math.hypot((i % 4) - x, Math.floor(i / 4) - y) * 70)}ms`

export function BrilliantArt() {
  return (
    <div className="wr-flood" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => (
        <i key={i} style={vars({ '--d': floodDelay(i, 0.6, 1.8), '--wide': floodDelay(i, 2.5, 0.7) })} />
      ))}
    </div>
  )
}

function Shards() {
  return Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2 + 0.2
    const reach = 95 + ((i * 37) % 70)
    const fly = vars({ '--x': unit(Math.cos(angle) * reach), '--y': unit(Math.sin(angle) * reach) })
    return <i key={i} className={`wr-shard wr-shard--${i % 3}`} style={fly} />
  })
}

function MoveBoard({ m }: { m: BrilliantMove }) {
  const flipped = m.color === 'b'
  const from = at(m.from, flipped)
  const to = at(m.to, flipped)
  const men = menOf(m.fen, flipped)
  const on = (a: { f: number; r: number }, b: { f: number; r: number }) => a.f === b.f && a.r === b.r
  const mover = men.find((p) => on(p, from))!
  const dx = (to.f - from.f) * SIZE
  const dy = (to.r - from.r) * SIZE
  const reach = Math.hypot(dx, dy)
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return (
    <div className="wr-bb">
      <svg className="wr-bb__s" viewBox="0 0 800 800" role="img" aria-label={`${numberOf(m)} ${m.san}!!`}>
        {SQUARES.map((s) => (
          <Fragment key={`${s.f}${s.r}`}>
            <Square {...s} />
            {(on(s, from) || on(s, to)) && <Square {...s} lit className={on(s, to) ? 'wr-hit' : undefined} />}
          </Fragment>
        ))}
        {men
          .filter((p) => p !== mover && !on(p, to))
          .map((p) => (
            <Man100 key={`${p.f}${p.r}`} man={p} />
          ))}
        <g
          className="wr-arw"
          transform={`translate(${from.f * SIZE + 50} ${from.r * SIZE + 50}) rotate(${angle.toFixed(2)})`}
        >
          <path
            d={`M-12 -13H${reach - 100}V-34L${reach - 44} 0 ${reach - 100} 34V13H-12Z`}
            fill="var(--wr-teal)"
            stroke="var(--wr-teal-ink)"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        </g>
        <Man100 man={{ ...mover, ...to }}>
          <g className="wr-mover" style={vars({ '--dx': `${-dx / 0.9}px`, '--dy': `${-dy / 0.9}px` })}>
            <PieceShape type={mover.type} tint={mover.color} />
          </g>
        </Man100>
      </svg>
      <span className="wr-bb__m" style={{ left: `${(to.f + 1) * 12.5}%`, top: `${to.r * 12.5}%` }}>
        <i className="wr-ring" />
        <Shards />
        <GradeMark grade="brilliant" className="wr-mark--hero" />
      </span>
    </div>
  )
}

function Story({ m, t }: { m: BrilliantMove; t: WrappedDict }) {
  const b = t.brilliant
  const text = m.outcome === 'mate' ? (m.mate === 1 ? b.mateNow : b.mateIn(m.mate ?? 1)) : b[m.outcome]
  const gave = b.gave[m.piece as keyof typeof b.gave]
  return (
    <p className="wr-say wr-brl__l">
      {gave}{' '}
      {text
        .split(/(\{[ar]\})/)
        .map((part, i) =>
          part === '{a}' ? (
            <San key={i} san={m.accept} />
          ) : part === '{r}' ? (
            <San key={i} san={m.reply.replace('#', '')} />
          ) : (
            part
          ),
        )}
    </p>
  )
}

function SearchingCard({ checked, total, t }: { checked: number; total: number; t: WrappedDict }) {
  const done = total ? Math.round((checked / total) * 100) : 0
  return (
    <>
      <Head grade="brilliant">{t.brilliant.label}</Head>
      <div className="wr-grp">
        <h2 className="wr-wait__h">{t.brilliant.searching}</h2>
      </div>
      <div className="wr-bb">
        <svg className="wr-bb__s" viewBox="0 0 800 800" aria-hidden="true" focusable="false">
          {SQUARES.map((s) => {
            const fill = `var(--wr-${(s.f + s.r) % 2 ? 'board' : 'paper'})`
            return (
              <g key={`${s.f}${s.r}`} className="wr-scan" style={vars({ '--i': s.f + s.r, '--b': fill, fill })}>
                <rect x={s.f * SIZE} y={s.r * SIZE} width={SIZE} height={SIZE} />
              </g>
            )
          })}
          {menOf(START, false).map((man) => (
            <Man100 key={`${man.f}${man.r}`} man={man} />
          ))}
        </svg>
      </div>
      <div className="wr-wait">
        <div
          className="wr-wait__bar"
          role="progressbar"
          aria-label={t.brilliant.searching}
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${done}%` }} />
        </div>
        <p className="wr-wait__p">{t.brilliant.progress(t.num(checked), t.num(total))}</p>
        <p className="wr-say">{t.brilliant.meanwhile}</p>
      </div>
    </>
  )
}

const FILES = [0, 1, 2, 3, 4, 5]

function QuietCard({ d, t }: CardProps) {
  const { kind, n } = d.quiet
  return (
    <>
      <Head grade="best">{t.quiet.label[kind]}</Head>
      <div className="wr-grp wr-grp--mid">
        <h2 className="wr-big">
          <BigNumber n={n} t={t} size={fit(t.num(n), 304, 120)} />
        </h2>
        <p className="wr-say wr-say--l">
          {t.quiet.line[kind](n)}
          {d.brilliant.status === 'none' && ` ${t.quiet.none}`}
        </p>
      </div>
      <svg className="wr-stars" viewBox="0 0 312 104" aria-hidden="true" focusable="false">
        {FILES.map((i) => (
          <g key={i} transform={`translate(${i * 52} 0)`}>
            <rect width="52" height="52" fill={`var(--wr-${i % 2 ? 'board' : 'paper'})`} />
            <rect y="52" width="52" height="52" fill={`var(--wr-${i % 2 ? 'paper' : 'board'})`} />
            <g transform={`translate(3 ${i % 2 ? 3 : 55}) scale(.46)`}>
              <PieceShape type="p" tint="w" />
            </g>
          </g>
        ))}
      </svg>
    </>
  )
}

export function BrilliantCard({ d, t }: CardProps) {
  const b = d.brilliant
  if (b.status === 'searching') return <SearchingCard checked={b.checked} total={b.total} t={t} />
  if (isQuiet(d) || b.status !== 'ready') return <QuietCard d={d} t={t} />
  return (
    <>
      <Head grade="brilliant">{t.brilliant.label}</Head>
      <MoveBoard m={b.move} />
      <div className="wr-grp">
        <h2 className="wr-brl__h">
          {numberOf(b.move)} <San san={b.move.san} />
          <span className="wr-brl__x">!!</span>
        </h2>
        <Story m={b.move} t={t} />
      </div>
    </>
  )
}
