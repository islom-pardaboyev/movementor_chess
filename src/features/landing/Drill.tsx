import { useEffect, useState } from 'react'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { Link } from 'react-router'
import { useT } from '../../i18n/index.tsx'
import { Coords, Pieces, SquareBadge } from './Board.tsx'
import { lastColor, piecesAt, place, PLIES, squareColor, SQUARES } from './board.ts'
import { ANSWER, DRILL_PLY, LEGAL } from './puzzle.ts'

const START = { step: 0, mid: false, sel: '', wrong: '', hint: false }

export function Drill() {
  const { t: T } = useT()
  const t = T.landing
  const [s, set] = useState(START)
  const done = s.step === 2
  const legal = LEGAL[s.step] ?? {}

  useEffect(() => {
    if (!s.mid) return
    const timer = window.setTimeout(() => set((x) => ({ ...x, mid: false, step: 1 })), 750)
    return () => clearTimeout(timer)
  }, [s.mid])

  const press = (sq: string) => {
    if (done || s.mid) return
    if (legal[sq]) return set({ ...s, sel: s.sel === sq ? '' : sq, wrong: '' })
    if (!s.sel) return
    if (!legal[s.sel]?.includes(sq)) return set({ ...s, sel: '' })
    const [a, b] = ANSWER[s.step]!
    if (s.sel !== a || sq !== b) return set({ ...s, sel: '', wrong: sq })
    set({ ...s, sel: '', wrong: '', hint: false, step: s.step === 1 ? 2 : 0, mid: s.step === 0 })
  }

  const pieces = piecesAt(done ? PLIES : s.mid ? PLIES - 2 : DRILL_PLY[s.step]!)
  const last: string[] = done ? [...ANSWER[1]] : s.mid ? [...ANSWER[0]] : s.step === 1 ? ['d7', 'b8'] : []
  const occupied = new Set(pieces.filter((p) => !p.captured).map((p) => p.square))
  const msg = done
    ? { q: 'best' as const, h: t.pYes, d: '' }
    : s.step === 1 || s.mid
      ? { q: 'best' as const, h: t.pMid, d: s.wrong ? t.pNo : s.hint ? t.pH2 : t.pHow }
      : s.wrong
        ? { q: 'miss' as const, h: t.pNo, d: s.hint ? t.pH1 : t.pTask }
        : { q: 'best' as const, h: t.pTask, d: s.hint ? t.pH1 : t.pHow }

  return (
    <section id="try" className="lp-ivory" data-theme="light">
      <div className="lp-w lp-sec lp-try">
        <div className="lp-ani">
          <div className={done ? 'lp-board glow' : 'lp-board'} role="group" aria-label={t.pTask}>
            {SQUARES.map((q) => (
              <button
                key={q}
                type="button"
                className="lp-sq"
                style={{
                  ...place(q),
                  background:
                    q === s.sel || last.includes(q) ? lastColor(q) : q === s.wrong ? 'var(--q-miss)' : squareColor(q),
                }}
                aria-label={q}
                onClick={() => press(q)}
              />
            ))}
            <Coords />
            {(legal[s.sel] ?? []).map((q) => (
              <span key={q} className={occupied.has(q) ? 'tgt cap' : 'tgt'} style={place(q)} />
            ))}
            <Pieces pieces={pieces} />
            {(done || s.mid) && (
              <SquareBadge badge={{ square: done ? 'd8' : 'b8', quality: 'best' }} tick={done ? 1 : 0} />
            )}
          </div>
        </div>
        <div className="lp-ani">
          <h2>{t.pH}</h2>
          <p className="lp-lead">{t.pD}</p>
          <div className="lp-msg" role="status">
            <MoveIcon q={msg.q} size={40} />
            <span key={msg.h + msg.d} className="w0">
              <b>{msg.h}</b>
              <span>{msg.d}</span>
            </span>
          </div>
          <div className="lp-btns">
            <button type="button" className="btn" onClick={() => set({ ...s, hint: true, wrong: '' })} disabled={done}>
              {t.pHint}
            </button>
            <button type="button" className="btn" onClick={() => set(START)}>
              {t.pReset}
            </button>
            {done && (
              <Link className="btn btn-p" to="/auth?next=/train">
                {t.pOpen}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
