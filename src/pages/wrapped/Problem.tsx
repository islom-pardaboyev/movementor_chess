import type { ReactNode } from 'react'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { Glyph, GradeMark, PieceShape } from './cards/Art.tsx'
import { NameForm, Unbroken } from './Entry.tsx'

const BACK = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'] as const
const GHOST =
  'M50 15a17 17 0 0 1 10.500 30.400h4.500a4 4 0 0 1 4 4v1.200a4 4 0 0 1-4 4h-6.500c.800 9.500 5 15.500 11.500 21.400H30c6.500-5.900 10.700-11.900 11.500-21.400H35a4 4 0 0 1-4-4v-1.200a4 4 0 0 1 4-4h4.500A17 17 0 0 1 50 15ZM27 79h46v13H27Z'

function Squares({ files, ranks, size, skip }: { files: number; ranks: number; size: number; skip?: number }) {
  return Array.from({ length: files * ranks }, (_, i) => {
    const f = i % files
    const r = Math.floor(i / files)
    const light = (f + r) % 2 === 0
    if (f === skip) return null
    return (
      <rect
        key={i}
        x={f * size}
        y={r * size}
        width={size}
        height={size}
        fill={`var(--wr-${light ? 'paper' : 'board'})`}
        className={light ? 'wr-lt' : undefined}
      />
    )
  })
}

const At = ({ x, y, k = 0.52, children }: { x: number; y: number; k?: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g>
)

function MissingArt() {
  return (
    <div className="wr-err__a">
      <svg viewBox="0 0 300 180" aria-hidden="true">
        <Squares files={5} ranks={3} size={60} />
        <rect x="120" y="60" width="60" height="60" fill="var(--wr-gold-deep)" />
        <At x={124} y={62}>
          <path
            d={GHOST}
            fill="none"
            stroke="var(--wr-ink)"
            strokeWidth="5"
            strokeDasharray="9 8"
            strokeLinejoin="round"
          />
        </At>
        <At x={64} y={62}>
          <PieceShape type="p" tint="w" />
        </At>
        <At x={184} y={62}>
          <PieceShape type="p" tint="w" />
        </At>
      </svg>
      <span className="wr-err__m" style={{ left: '60%', top: '33.3%' }}>
        <GradeMark grade="blunder" sign="?" />
      </span>
    </div>
  )
}

function EmptyArt() {
  return (
    <div className="wr-err__a wr-err__a--w">
      <svg viewBox="0 0 360 135" aria-hidden="true">
        <Squares files={8} ranks={3} size={45} />
        {BACK.map((type, f) => (
          <g key={f}>
            <At x={f * 45 + 2.5} y={46.5} k={0.4}>
              <PieceShape type="p" tint="w" />
            </At>
            <At x={f * 45 + 2.5} y={91.5} k={0.4}>
              <PieceShape type={type} tint="w" />
            </At>
          </g>
        ))}
      </svg>
    </div>
  )
}

function BrokenArt() {
  return (
    <div className="wr-err__a">
      <svg viewBox="0 0 300 220" aria-hidden="true">
        <Squares files={5} ranks={2} size={60} skip={2} />
        <rect
          x="120"
          y="78"
          width="60"
          height="60"
          fill="var(--wr-paper)"
          className="wr-lt"
          transform="rotate(14 150 130)"
        />
        <rect x="124" y="150" width="60" height="60" fill="var(--wr-board)" transform="rotate(-9 154 180)" />
        <At x={64} y={62}>
          <PieceShape type="r" tint="w" />
        </At>
        <At x={184} y={62}>
          <PieceShape type="r" tint="b" />
        </At>
      </svg>
    </div>
  )
}

interface Props {
  kind: 'notfound' | 'empty' | 'network'
  t: WrappedDict
  user: string
  loaded: number
  onStart: (user: string) => void
  onOther: () => void
  onBack: () => void
}

export function Problem({ kind, t, user, loaded, onStart, onOther, onBack }: Props) {
  const e = t.error
  return (
    <div className="wr-page wr-page--err">
      <div className="wr-err" role="alert">
        {kind === 'notfound' ? <MissingArt /> : kind === 'empty' ? <EmptyArt /> : <BrokenArt />}
        <div className="wr-err__t">
          {kind === 'notfound' && (
            <>
              <h1 className="wr-h2">{e.missingTitle}</h1>
              <NameForm t={t} initial={user} problem={e.missingText} onSubmit={onStart} />
            </>
          )}
          {kind === 'empty' && (
            <>
              <h1 className="wr-h2">
                <Unbroken text={e.emptyTitle} />
              </h1>
              <p className="wr-lead">
                <b>{user}</b>
                {e.emptyText}
              </p>
              <button type="button" className="wr-btn wr-btn--xl" onClick={onOther}>
                {e.emptyButton}
              </button>
            </>
          )}
          {kind === 'network' && (
            <>
              <h1 className="wr-h2">{e.networkTitle}</h1>
              <p className="wr-lead">{e.networkText(loaded)}</p>
              <button type="button" className="wr-btn wr-btn--xl" onClick={() => onStart(user)}>
                <Glyph name="retry" />
                {e.networkButton}
              </button>
              <button type="button" className="wr-tbtn" onClick={onBack}>
                {e.back}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
