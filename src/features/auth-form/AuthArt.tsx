import { Board } from '../../components/Board.tsx'
import { useT } from '../../i18n/index.tsx'

const FEN = 'rn2kb1r/pp2qppp/2p2n2/4p1B1/2B1P3/1QN5/PPP2PPP/R3K2R b KQkq - 1 9'
const ARROW = [{ from: 'e8', to: 'd8', tone: 'best' as const }]

export function AuthArt() {
  const { t: T } = useT()
  return (
    <aside className="au-side">
      <div className="au-art">
        <Board fen={FEN} label={T.ui.auth.artLabel} arrows={ARROW} />
        <div className="au-card">
          <span className="au-mark" aria-hidden="true">
            ★
          </span>
          <div>
            <p className="au-move">
              <span className="num">9… Kd8</span> <span>{T.review.qualities.best}</span>
            </p>
            <p className="au-note">{T.ui.auth.artText}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
