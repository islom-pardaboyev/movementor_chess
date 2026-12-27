import { Chess } from 'chess.js'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import type { Quality } from '../analysis/types.ts'
import { terrain } from '../features/landing/terrain.ts'
import { useT } from '../i18n/index.tsx'
import { useTheme } from '../lib/theme.ts'
import { Board } from './Board.tsx'
import { MoveIcon } from './MoveIcon.tsx'
import { Ribbon } from './Ribbon.tsx'
import { NameInput } from '../features/name-search/NameInput.tsx'
import './Onboarding.css'

const PUZZLE = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4'

interface Tried {
  fen: string
  last: [string, string]
  quality: Quality
  win: number
}

function judge(from: string, to: string): Tried {
  const game = new Chess(PUZZLE)
  const move = game.move({ from, to, promotion: 'q' })
  const fen = game.fen()
  const base = { fen, last: [from, to] as [string, string] }
  if (game.isCheckmate()) return { ...base, quality: 'best', win: 100 }
  const hung = move.piece !== 'p' && game.isAttacked(move.to, 'b')
  return hung ? { ...base, quality: 'blunder', win: 12 } : { ...base, quality: 'miss', win: 58 }
}

interface Props {
  onName: (username: string) => void
  onClose: () => void
  onTour: () => void
}

export function Onboarding({ onName, onClose, onTour }: Props) {
  const { t: T } = useT()
  const t = T.ui.intro
  const theme = useTheme()
  const ref = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState(0)
  const [name, setName] = useState(() => localStorage.getItem('etyud:chesscom-user') ?? '')
  const [named, setNamed] = useState(false)
  const [tried, setTried] = useState<Tried | null>(null)

  useEffect(() => {
    const d = ref.current
    d?.showModal()
    return () => d?.close()
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const u = name.trim()
    if (!u) return
    onName(u)
    setNamed(true)
    setStep(1)
  }
  const solved = tried?.quality === 'best'

  return (
    <dialog
      ref={ref}
      className="ob"
      aria-labelledby="ob-title"
      onClose={() => {
        if (!ref.current?.open) onClose()
      }}
    >
      <div className="ob-head">
        <ol className="ob-dots" aria-label={t.step(step + 1, 3)}>
          {[0, 1, 2].map((i) => (
            <li key={i} className={i === step ? 'now' : i < step ? 'on' : ''} />
          ))}
        </ol>
        <button type="button" className="ob-skip" onClick={onClose}>
          {t.skip}
        </button>
      </div>

      {step === 0 && (
        <form className="ob-step fade" onSubmit={submit}>
          <h2 id="ob-title" className="h">
            {t.nameTitle}
          </h2>
          <p>{t.nameText}</p>
          <NameInput
            className="ed-input"
            aria-label={T.games.userLabel}
            placeholder={T.games.userPlaceholder}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            autoFocus
            value={name}
            onValue={setName}
          />
          <button type="submit" className="ed-btn ed-btn--primary" disabled={!name.trim()}>
            {t.next}
          </button>
          <button type="button" className="ob-link" onClick={() => setStep(1)}>
            {t.noAccount}
          </button>
        </form>
      )}

      {step === 1 && (
        <div className="ob-step fade">
          <h2 id="ob-title" className="h">
            {t.puzzleTitle}
          </h2>
          <p>{t.puzzleText}</p>
          <div className="ob-board">
            <div className="ob-eval" aria-hidden="true">
              <span style={{ transform: `scaleY(${(tried?.win ?? 60) / 100})` }} />
            </div>
            <Board
              fen={tried?.fen ?? PUZZLE}
              last={tried?.last}
              quality={tried?.quality}
              theme={theme}
              coords={false}
              slide
              label={t.puzzleText}
              onMove={tried ? undefined : (a, b) => setTried(judge(a, b))}
            />
          </div>
          <p className={`ob-say ${tried?.quality ?? ''}`} role="status">
            {tried && <MoveIcon q={tried.quality} size={30} />}
            {tried ? t.say[tried.quality as 'best' | 'miss' | 'blunder'] : t.hint}
          </p>
          <div className="ob-row">
            {!solved && (
              <button
                type="button"
                className="ed-btn ed-btn--secondary"
                onClick={() => setTried(tried ? null : judge('h5', 'f7'))}
              >
                {tried ? t.again : t.show}
              </button>
            )}
            <button type="button" className="ed-btn ed-btn--primary" disabled={!solved} onClick={() => setStep(2)}>
              {t.next}
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="ob-step fade">
          <h2 id="ob-title" className="h">
            {t.lastTitle}
          </h2>
          <p>{named ? t.lastText : t.sampleText}</p>
          <div className="ob-rib">
            <Ribbon wins={terrain.wins} rows={terrain.rows} height={150} label={t.lastTitle} />
          </div>
          {named && (
            <button type="button" className="ed-btn ed-btn--primary" onClick={onTour}>
              {t.showMine}
            </button>
          )}
          <Link to="/review/sample" className={`ed-btn ed-btn--${named ? 'secondary' : 'primary'}`} onClick={onClose}>
            {t.showSample}
          </Link>
        </div>
      )}
    </dialog>
  )
}

export function TourTip({ ready, onClose }: { ready: boolean; onClose: () => void }) {
  const { t: T } = useT()
  const t = T.ui.intro
  useEffect(() => {
    if (!ready) return
    const target = document.querySelector('.gm-go[data-todo]')
    target?.classList.add('ob-target')
    target?.scrollIntoView({ block: 'center' })
    return () => target?.classList.remove('ob-target')
  }, [ready])
  if (!ready) return null
  return (
    <div className="ob-tip" role="status">
      <span>{t.tip}</span>
      <button type="button" className="ed-btn ed-btn--secondary ed-btn--sm" onClick={onClose}>
        {t.done}
      </button>
    </div>
  )
}
