import { fit, fitLines } from '../../../features/wrapped/fit.ts'
import type { Opening } from '../../../features/wrapped/types.ts'
import { PieceIcon, PieceShape } from './Art.tsx'
import { OpeningBoard } from './BoardArt.tsx'
import { BigNumber, Head, sized, type CardProps } from './parts.tsx'

function Half({ side, o, t, share }: { side: 'w' | 'b'; o: Opening } & Omit<CardProps, 'd'>) {
  const name = t.openings.names[o.name] ?? o.name
  return (
    <div className={`wr-half wr-half--${side}`}>
      {side === 'b' && <span className="wr-half__bg" />}
      <div className="wr-half__t">
        <p className="wr-half__s">
          <PieceIcon type="k" tint={side} className="wr-half__k" />
          {t.openings[side]}
        </p>
        <h2 className="wr-half__n" style={sized(fitLines(name, share ? 168 : 158, 34, 14, 6, share ? 82 : 112))}>
          {name}
        </h2>
        <p className="wr-half__d">
          <b>{t.openings.percent(o.win)}</b>
          <span>
            {t.num(o.games)} {t.games(o.games)}
          </span>
        </p>
      </div>
      <OpeningBoard fen={o.fen} move={o.move} side={side} />
    </div>
  )
}

export function Openings({ d, t, share }: CardProps) {
  return (
    <>
      <Head grade="book">{t.openings.label}</Head>
      {d.white && <Half side="w" o={d.white} t={t} share={share} />}
      {d.black && <Half side="b" o={d.black} t={t} share={share} />}
    </>
  )
}

const PIPS = 10
const RESULTS = ['win', 'draw', 'loss'] as const

export function NemesisCard({ d, t }: CardProps) {
  const n = d.nemesis!
  const total = n.win + n.draw + n.loss
  return (
    <>
      <Head grade="blunder">{t.nemesis.label}</Head>
      <svg className="wr-villain" viewBox="0 0 312 226" aria-hidden="true" focusable="false">
        <circle className="wr-villain__o" cx="156" cy="113" r="113" fill="var(--wr-red)" />
        <g className="wr-villain__k">
          <g transform="translate(50 2) scale(2.240)">
            <PieceShape type="n" tint="var(--wr-night)" />
            <path d="M31 33.500 43 28 42.500 33.500Z" fill="var(--wr-red)" />
          </g>
        </g>
      </svg>
      <div className="wr-grp wr-grp--end">
        <h2 className="wr-nem__n" style={sized(fit(n.name, 312, 44, 14))}>
          {n.name}
        </h2>
        <div className="wr-pips">
          {RESULTS.flatMap((k) =>
            total <= PIPS
              ? Array.from({ length: n[k] }, (_, i) => <span key={k + i} className={`wr-pip wr-pip--${k}`} />)
              : n[k]
                ? [<span key={k} className={`wr-pip wr-pip--${k}`} style={{ flex: `${n[k]} 1 0` }} />]
                : [],
          )}
        </div>
        <p className="wr-say">
          {t.num(total)} {t.games(total)}: {n.win} {t.wins(n.win)}, {n.draw} {t.draws(n.draw)}, {n.loss}{' '}
          {t.losses(n.loss)}.
        </p>
        <p className="wr-tag">{t.nemesis.tag}</p>
      </div>
    </>
  )
}

export function BestWinCard({ d, t }: CardProps) {
  const b = d.bestWin!
  const gap = b.their - b.mine
  return (
    <>
      <Head grade="great">{t.best.label}</Head>
      <div className="wr-grp">
        <h2 className="wr-big">
          <BigNumber n={gap} t={t} size={140} />
        </h2>
        <p className="wr-say wr-say--l">{t.best.unit(gap)}</p>
      </div>
      <svg className="wr-fall" viewBox="0 0 312 128" aria-hidden="true" focusable="false">
        <g className="wr-fall__q">
          <g transform="translate(296 -6) rotate(88) scale(1.480)">
            <PieceShape type="q" tint="var(--wr-ink)" />
          </g>
        </g>
        <g transform="translate(4 36) scale(.92)">
          <PieceShape type="p" tint="w" />
        </g>
        <rect x="-60" y="121" width="432" height="7" fill="var(--wr-ink)" />
      </svg>
      <dl className="wr-duel">
        <div>
          <dt>{b.name}</dt>
          <dd>{b.their}</dd>
        </div>
        <div>
          <dt>{t.best.you}</dt>
          <dd>{b.mine}</dd>
        </div>
      </dl>
      <p className="wr-when">
        {t.modes[b.mode]}, {t.date(b.day, b.month)}
      </p>
    </>
  )
}
