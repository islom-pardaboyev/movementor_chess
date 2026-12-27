import type { suggestions } from '../../analysis/insight.ts'
import type { MoveRow, Quality, Tone } from '../../analysis/types.ts'
import { formatEval } from '../../analysis/winpct.ts'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { useT } from '../../i18n/index.tsx'

export interface CardAct {
  label: string
  onClick: () => void
  pressed?: boolean
  kbd?: string
}

interface Props {
  moments: { ply: number; label: string; onClick: () => void }[]
  cursor: number
  row?: MoveRow
  quality?: Quality
  title: string
  kind: string
  evalText: string
  text: string
  counts: { quality: Quality; n: number }[]
  better?: { san: string; onClick: () => void }
  line?: { label: string; sans: string[]; onPlay: (count: number) => void }
  ideas: ReturnType<typeof suggestions>
  ideasOn: boolean
  onIdea: (uci: string) => void
  tones: Tone[]
  acts: CardAct[]
  main: { label: string; onClick: () => void; kbd?: string }
}

const Kbd = ({ k }: { k: string }) => (
  <kbd className="kc rv-kh" aria-hidden="true">
    {k}
  </kbd>
)

export function CoachCard(p: Props) {
  const { t: T } = useT()
  const t = T.review
  const u = T.ui.review.insight
  const { quality, line } = p
  const index = p.moments.findIndex((m) => m.ply === p.cursor)
  return (
    <div
      className="card rv-coach"
      style={quality ? { borderColor: `color-mix(in srgb, var(--q-${quality}) 35%, transparent)` } : undefined}
    >
      <div className="rv-moments">
        <p className="num">
          {!p.moments.length
            ? T.ui.review.noMoments
            : index < 0
              ? u.moments(p.moments.length)
              : u.moment(index + 1, p.moments.length)}
        </p>
        {p.moments.length > 0 && (
          <div className="rv-pg">
            {p.moments.map((m, i) => (
              <button
                key={m.ply}
                type="button"
                className={m.ply === p.cursor ? 'now' : m.ply < p.cursor ? 'was' : undefined}
                aria-label={`${u.moment(i + 1, p.moments.length)}, ${m.label}`}
                aria-current={m.ply === p.cursor || undefined}
                onClick={m.onClick}
              >
                <i />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="rv-coach-top">
        {quality && <MoveIcon q={quality} size={42} />}
        <div className="rv-coach-head">
          <b className="h num">{p.title}</b>
          {p.kind && <span style={quality ? { color: `var(--q-${quality}-text)` } : undefined}>{p.kind}</span>}
        </div>
        {p.evalText && <span className="rv-ev num">{p.evalText}</span>}
      </div>
      <div className="rv-coach-body" aria-live="polite">
        <p className="rv-coach-say">{p.text}</p>
        {p.counts.length > 0 && (
          <ul className="rv-counts">
            {p.counts.map((c) => (
              <li key={c.quality}>
                <MoveIcon q={c.quality} label={t.qualities[c.quality]} />
                <b className="num">{c.n}</b>
              </li>
            ))}
          </ul>
        )}
        {p.better && (
          <div className="rv-coach-line">
            <span className="muted">{u.betterWas}</span>
            <button type="button" className="rv-mv num good" onClick={p.better.onClick}>
              {p.better.san}
            </button>
          </div>
        )}
        {line && line.sans.length > 0 && (
          <div className="rv-coach-line">
            <span className="muted">{line.label}</span>
            {line.sans.map((san, i) => (
              <button key={i} type="button" className="rv-mv num" onClick={() => line.onPlay(i + 1)}>
                {san}
              </button>
            ))}
          </div>
        )}
        {p.ideasOn && (
          <ol className="rv-ideas">
            {p.ideas.map((s, i) => (
              <li key={s.uci}>
                <button type="button" onClick={() => p.onIdea(s.uci)}>
                  <i aria-hidden="true" style={{ opacity: 1 - i * 0.3 }} />
                  <b>{s.san}</b>
                  <span className="num">{formatEval(s.line)}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
        {p.tones.length > 0 && (
          <ul className="rv-legend">
            {p.tones.map((tone) => (
              <li key={tone} className={tone}>
                {u.tones[tone]}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="rv-coach-foot">
        {p.acts.length > 0 && (
          <div className="rv-coach-acts">
            {p.acts.map((a) => (
              <button
                key={a.label}
                type="button"
                className="ed-btn ed-btn--secondary ed-btn--sm"
                aria-pressed={a.pressed}
                onClick={a.onClick}
              >
                {a.label}
                {a.kbd && <Kbd k={a.kbd} />}
              </button>
            ))}
          </div>
        )}
        <button type="button" className="ed-btn ed-btn--primary rv-main" onClick={p.main.onClick}>
          {p.main.label}
          {p.main.kbd && <Kbd k={p.main.kbd} />}
        </button>
      </div>
    </div>
  )
}
