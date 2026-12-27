import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useT } from '../../i18n/index.tsx'
import { calm } from '../../motion/motion.ts'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { Ribbon } from '../../components/Ribbon.tsx'
import { Board } from './Board.tsx'
import { chanceAt, moveQuality, piecesAt, PLIES } from './board.ts'
import { GAME } from './game.ts'
import { Line, Solid, Tick } from './icons.tsx'
import { CHESS_NAME } from './pending.ts'
import { NameInput } from '../name-search/NameInput.tsx'
import { terrain, terrainTop } from './terrain.ts'
import { useMoveText } from './useMoveText.ts'

const pause = (ply: number) => {
  if (ply === PLIES) return 5000
  if (ply === 0) return 1200
  const q = moveQuality(ply)
  return q === 'book' ? 900 : q === 'great' || q === 'mistake' ? 2600 : 1600
}

export function Hero({ onOpenGames }: { onOpenGames: (name: string) => void }) {
  const { t: T } = useT()
  const t = T.landing
  const [name, setName] = useState('')
  const [error, setError] = useState<'errEmpty' | 'errBad' | null>(null)
  const [playing, setPlaying] = useState(() => !calm())
  const [ply, setPly] = useState(() => (calm() ? 18 : 0))
  const stage = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    if (!playing) return
    let away = false
    let timer = 0
    const io = new IntersectionObserver((es) => (away = !es[0]!.isIntersecting))
    io.observe(stage.current!)
    const tick = () => {
      if (away || document.hidden) timer = window.setTimeout(tick, 700)
      else setPly((p) => (p >= PLIES ? 0 : p + 1))
    }
    timer = window.setTimeout(tick, started.current ? pause(ply) : 2300)
    started.current = true
    return () => {
      clearTimeout(timer)
      io.disconnect()
    }
  }, [playing, ply])

  const jump = (d: number) => {
    setPlaying(false)
    setPly((p) => Math.max(0, Math.min(PLIES, p + d)))
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) return setError('errEmpty')
    if (!CHESS_NAME.test(n)) return setError('errBad')
    onOpenGames(n)
  }

  const m = useMoveText(ply)
  const move = ply ? GAME[ply - 1]! : null
  return (
    <>
      <section id="top" className="lp-w lp-hgrid">
        <div>
          <h1 className="rise">{t.h1}</h1>
          <p className="lp-lead rise d1">{t.sub}</p>
          <form className="rise d2" onSubmit={submit} noValidate>
            <label className="lp-label" htmlFor="lp-name">
              {t.nameLabel}
            </label>
            <div className="lp-ask">
              <NameInput
                id="lp-name"
                value={name}
                onValue={(v) => {
                  setName(v)
                  setError(null)
                }}
                placeholder={t.ph}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-invalid={!!error}
                aria-describedby="lp-err"
              />
              <button className="btn btn-p btn-lg" type="submit">
                {t.cta}
              </button>
            </div>
            <p className="lp-err" id="lp-err" role="alert">
              {error && (
                <>
                  <Line d="M12 4 2.5 20h19zM12 10v4M12 17v.01" size={18} />
                  {t[error]}
                </>
              )}
            </p>
          </form>
          <ul className="lp-oks rise d3">
            {[t.ok1, t.ok2, t.ok3].map((ok) => (
              <li key={ok}>
                <Tick />
                {ok}
              </li>
            ))}
          </ul>
        </div>
        <div className="lp-stage" ref={stage}>
          <div className="lp-eval" role="img" aria-label={`${t.evalL} ${m.ev}`}>
            <i style={{ transform: `scaleY(${(chanceAt(ply) / 100).toFixed(3)})` }} />
          </div>
          <Board
            assemble
            coords
            label={t.sample}
            pieces={piecesAt(ply)}
            last={move ? [move[1], move[2]] : []}
            badge={move ? { square: move[2], quality: move[4] } : null}
            tick={ply}
          />
          <div className="lp-say">
            {m.quality && <MoveIcon q={m.quality} size={42} />}
            <div key={ply} className="w0">
              <p className="lp-san">
                <span className="num">{m.san}</span> <span>{m.name}</span>
              </p>
              <p className="lp-desc">
                {m.desc}
                {m.best && <b> {m.best}</b>}
              </p>
            </div>
            <button type="button" className="lp-ib" onClick={() => jump(-1)} aria-label={t.prev}>
              <Line d="M15 6l-6 6 6 6" size={20} width={2.6} />
            </button>
            <button
              type="button"
              className="lp-ib"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t.pause : t.play}
            >
              <Solid d={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4.5v15l13-7.5z'} />
            </button>
            <button type="button" className="lp-ib" onClick={() => jump(1)} aria-label={t.next}>
              <Line d="M9 6l6 6-6 6" size={20} width={2.6} />
            </button>
          </div>
        </div>
      </section>
      <div className="lp-terr">
        <Ribbon
          wins={terrain.wins}
          rows={terrain.rows}
          ply={ply}
          label={t.sample}
          height={250}
          onSelect={(p) => {
            setPlaying(false)
            setPly(p)
          }}
        />
        {move && (
          <span
            className="lp-flag num"
            style={{
              left: `clamp(64px, ${(ply / PLIES) * 100}%, calc(100% - 64px))`,
              top: `max(4px, calc(${terrainTop(ply)}% - 56px))`,
            }}
          >
            {m.san}
          </span>
        )}
      </div>
    </>
  )
}
