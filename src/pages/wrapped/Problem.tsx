import { Board } from '../../components/Board.tsx'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { Stroke } from './icons.tsx'
import { Mark } from './Brand.tsx'
import { PIECE } from './cards/pieces.ts'
import { NameForm } from './Entry.tsx'
import { Months } from './Months.tsx'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const GHOST =
  'M94 100V52C91 27 78 16 64 14L54 2L52 17C45 20 40 26 37 33L12 58C9 61 9 65 11 68.500L14 74C16 77.500 20 78.500 23.500 77L33 72.500C41 74.500 50 72.500 58 66C60 76 53 82 46 87C40 91 37 95 36 100Z'

function Missing() {
  return (
    <div className="ws-wa ws-rise" aria-hidden="true">
      <div className="ws-ghost">
        {Array.from({ length: 35 }, (_, i) => (
          <i key={i} className={i === 17 ? 'ws-v' : i % 2 ? undefined : 'ws-l'}>
            {(i === 16 || i === 18) && <img src={PIECE.wp} alt="" />}
          </i>
        ))}
        <svg className="ws-gp" viewBox="0 0 100 100">
          <path d={GHOST} />
        </svg>
        <span className="ws-gq">?</span>
      </div>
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
    <div className="ws-screen ws-wf" role="alert">
      <div className="ws-wl ws-rise">
        <Mark />
        {kind === 'notfound' && (
          <>
            <h1>{e.missingTitle}</h1>
            <div className="ws-row">
              <NameForm t={t} initial={user} problem={e.missingText} onSubmit={onStart} />
            </div>
          </>
        )}
        {kind === 'empty' && (
          <>
            <h1>{e.emptyTitle}</h1>
            <p className="ws-lead">
              <b>{user}</b>
              {e.emptyText}
            </p>
            <div className="ws-row">
              <button type="button" className="ed-btn ed-btn--primary ws-cta" onClick={onOther}>
                {e.emptyButton}
              </button>
            </div>
          </>
        )}
        {kind === 'network' && (
          <>
            <h1>{e.networkTitle}</h1>
            <p className="ws-lead">{e.networkText(loaded)}</p>
            <div className="ws-row">
              <button type="button" className="ed-btn ed-btn--primary ws-cta" onClick={() => onStart(user)}>
                <Stroke name="retry" />
                {e.networkButton}
              </button>
              <button type="button" className="ws-link" onClick={onBack}>
                {e.back}
              </button>
            </div>
          </>
        )}
      </div>
      {kind === 'notfound' ? (
        <Missing />
      ) : kind === 'empty' ? (
        <div className="ws-wa ws-full1 ws-rise" aria-hidden="true">
          <div className="ws-full">
            <Board fen={START} label="" />
          </div>
        </div>
      ) : (
        <Months t={t} visited={loaded - 1} lost />
      )}
    </div>
  )
}
