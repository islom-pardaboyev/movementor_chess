import type { suggestions } from '../../analysis/insight.ts'
import type { MoveRow, Tone } from '../../analysis/types.ts'
import { formatEval } from '../../analysis/winpct.ts'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { useT } from '../../i18n/index.tsx'

interface Props {
  row?: MoveRow
  title: string
  text: string
  evalText: string
  line?: { label: string; sans: string[]; onPlay: (count: number) => void }
  ideas: ReturnType<typeof suggestions>
  ideasOn: boolean
  onIdeas: () => void
  onIdea: (uci: string) => void
  onWhy?: () => void
  onBest?: () => void
  onNext?: () => void
  onFind?: () => void
  tones: Tone[]
  bad: boolean
}

export function CoachCard(p: Props) {
  const { t: T } = useT()
  const t = T.review
  const u = T.ui.review.insight
  const { row, line } = p
  return (
    <div
      className="card rv-coach"
      aria-live="polite"
      style={row ? { borderColor: `color-mix(in srgb, var(--q-${row.quality}) 35%, transparent)` } : undefined}
    >
      <div className="rv-coach-top">
        {row ? (
          <MoveIcon q={row.quality} size={38} />
        ) : (
          <span className="qi rv-coach-start" aria-hidden="true">
            ·
          </span>
        )}
        <div className="rv-coach-head">
          <b className="h num">{p.title}</b>
          {row && <span style={{ color: `var(--q-${row.quality}-text)` }}>{t.qualities[row.quality]}</span>}
        </div>
        <span className={`rv-ev num${p.evalText.startsWith('-') || p.evalText === '0-1' ? ' dark' : ''}`}>
          {p.evalText}
        </span>
      </div>
      <div className="rv-coach-body">
        <p className="rv-coach-say">{p.text}</p>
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
      <div className="rv-coach-acts">
        {p.onNext && (
          <button type="button" className="ed-btn ed-btn--primary ed-btn--sm" onClick={p.onNext}>
            {u.next}
            <kbd className="kc rv-kh" aria-hidden="true">
              N
            </kbd>
          </button>
        )}
        {p.onBest && (
          <button type="button" className="ed-btn ed-btn--secondary ed-btn--sm" onClick={p.onBest}>
            {u.best}
            <kbd className="kc rv-kh" aria-hidden="true">
              E
            </kbd>
          </button>
        )}
        {p.onFind && (
          <button type="button" className="ed-btn ed-btn--secondary ed-btn--sm" onClick={p.onFind}>
            {u.find}
          </button>
        )}
        {p.onWhy && (
          <button type="button" className="ed-btn ed-btn--secondary ed-btn--sm" onClick={p.onWhy}>
            {p.bad ? u.why : u.line}
          </button>
        )}
        {p.ideas.length > 0 && (
          <button
            type="button"
            className="ed-btn ed-btn--secondary ed-btn--sm"
            aria-pressed={p.ideasOn}
            onClick={p.onIdeas}
          >
            {u.ideas}
          </button>
        )}
      </div>
    </div>
  )
}
