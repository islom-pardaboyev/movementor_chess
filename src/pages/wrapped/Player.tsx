import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import type { PieceSymbol } from 'chess.js'
import { Link } from 'react-router'
import { BrandMark } from '../../components/BrandMark.tsx'
import { deckOf } from '../../features/wrapped/deck.ts'
import { hitMusic } from '../../features/wrapped/music.ts'
import { moodOf } from '../../features/wrapped/score.ts'
import type { CardId, WrappedData } from '../../features/wrapped/types.ts'
import { useMusic } from '../../features/wrapped/useMusic.ts'
import type { Lang } from '../../i18n/context.ts'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { calm } from '../../motion/motion.ts'
import { Card } from './cards/Card.tsx'

import { ws } from './cards/ws.ts'
import { Stroke } from './icons.tsx'
import { ShareSheet } from './ShareSheet.tsx'
import { usePictures } from './usePictures.tsx'
import { vars } from './cards/format.ts'

const SECONDS = 8
const GUESS_SECONDS = 9
const FLIP_MS = 1500
const HIT_MS = 1360
const HOLD_MS = 280
const FOUND_MS = 6000
const NOTE_MS = 2400
const SWIPE = 45
const DROP = 90
const BACK_ZONE = 0.3
const SQUARES = Array.from({ length: 64 }, (_, i) => (i % 8) + Math.floor(i / 8))
const GROUNDS: Record<CardId, string> = {
  intro: 'var(--scene-ivory)',
  total: 'var(--scene-ink)',
  time: 'var(--scene-midnight)',
  piece: 'var(--scene-green)',
  square: 'var(--scene-ivory)',
  opening: 'var(--scene-lapis)',
  think: 'var(--scene-red)',
  comeback: 'var(--scene-ink)',
  rivals: 'var(--scene-lapis)',
  mates: 'var(--scene-green)',
  brilliant: 'var(--scene-gold)',
  rating: 'var(--scene-ink)',
  style: 'var(--scene-ivory)',
  summary: '#07080c',
}

interface Props {
  d: WrappedData
  t: WrappedDict
  lang: Lang
  onClose: () => void
  onReviewBest: () => void
}

export function Player({ d, t, lang, onClose, onReviewBest }: Props) {
  const ids = useMemo(() => deckOf(d), [d])
  const [at, setAt] = useState<{ index: number; turns: number; from: CardId }>({ index: 0, turns: 0, from: 'intro' })
  const [paused, setPaused] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [told, setTold] = useState(false)
  const [guess, setGuess] = useState<PieceSymbol | null>(null)
  const [seen, setSeen] = useState(d.brilliant.status !== 'searching')
  const [note, setNote] = useState('')
  const pictures = usePictures(d, lang, t)
  const stage = useRef<HTMLDivElement>(null)
  const press = useRef<{ x: number; y: number; hold: number; held: boolean } | null>(null)

  const index = Math.min(at.index, ids.length - 1)
  const id = ids[index]!
  const first = index === 0
  const last = index === ids.length - 1
  const { status } = d.brilliant
  const revealing = id === 'brilliant' && status === 'ready'
  const found = status === 'ready' && !seen && id !== 'brilliant'
  const hushed = revealing && !flipped && !calm()
  const unfinished = id === 'brilliant' && status === 'searching'
  const asking = id === 'piece' && !told
  const stopped = paused || sharing || !!pictures.busy
  const { on: sound, toggle: toggleSound } = useMusic(moodOf(id, d, hushed), !stopped)

  const go = useCallback(
    (to: number) => {
      const next = Math.min(ids.length - 1, Math.max(0, to))
      setAt((now) => (now.index === next ? now : { index: next, turns: now.turns + 1, from: ids[now.index]! }))
      setPaused(false)
      if (ids[next] === 'brilliant' && status === 'ready') setSeen(true)
    },
    [ids, status],
  )

  const answer = (piece: PieceSymbol) => {
    setGuess(piece)
    setTold(true)
  }

  useEffect(() => {
    stage.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!revealing) return
    const timer = setTimeout(() => setFlipped(true), FLIP_MS)
    const hit = calm() ? 0 : window.setTimeout(() => void hitMusic(), HIT_MS)
    return () => {
      clearTimeout(timer)
      clearTimeout(hit)
      setFlipped(false)
      setSeen(true)
    }
  }, [revealing])

  useEffect(() => {
    if (!found) return
    const timer = setTimeout(() => setSeen(true), FOUND_MS)
    return () => clearTimeout(timer)
  }, [found])

  useEffect(() => {
    if (!note) return
    const timer = setTimeout(() => setNote(''), NOTE_MS)
    return () => clearTimeout(timer)
  }, [note])

  useEffect(() => {
    if (sharing) return
    const onKey = (e: KeyboardEvent) => {
      const onControl = /^(A|BUTTON)$/.test(document.activeElement?.tagName ?? '')
      if (e.key === 'ArrowRight') go(index + 1)
      else if (e.key === 'ArrowLeft') go(index - 1)
      else if (e.key === 'Escape') onClose()
      else if (e.code === 'KeyM' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) toggleSound()
      else if (e.key === ' ' && !onControl) {
        e.preventDefault()
        setPaused((p) => !p)
      }
    }
    const onHide = () => setPaused(document.hidden)
    document.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [go, index, onClose, sharing, toggleSound])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button || (e.target as Element).closest('button, a')) return
    const hold = window.setTimeout(() => {
      if (!press.current) return
      press.current.held = true
      setPaused(true)
    }, HOLD_MS)
    press.current = { x: e.clientX, y: e.clientY, hold, held: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current
    if (!p) return
    press.current = null
    clearTimeout(p.hold)
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    if (p.held) setPaused(false)
    else if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1))
    else if (dy > DROP) onClose()
    else {
      const box = e.currentTarget.getBoundingClientRect()
      go(index + ((e.clientX - box.left) / box.width < BACK_ZONE ? -1 : 1))
    }
  }
  const cancel = () => {
    if (press.current?.held) setPaused(false)
    clearTimeout(press.current?.hold)
    press.current = null
  }

  const fullScreen = () => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.()
    if (request) request.catch(() => setNote(t.ui.noFull))
    else setNote(t.ui.noFull)
  }

  return (
    <div className="ws-screen ws-story">
      <div
        ref={stage}
        className="ws-wst"
        role="region"
        aria-roledescription="story"
        aria-label={`MoveMentor Wrapped ${d.year}`}
        tabIndex={-1}
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={cancel}
      >
        <Card key={id} id={id} d={d} lang={lang} open={!asking} guess={guess} onGuess={answer} act={last} />
        {at.turns > 0 && (
          <div
            key={at.turns}
            className={ws(`wwp ${at.turns % 2 ? 'a' : 'b'}`)}
            style={vars({ '--wc': GROUNDS[at.from] })}
            aria-hidden="true"
          >
            {SQUARES.map((delay, i) => (
              <i key={i} style={vars({ '--i': delay })} />
            ))}
          </div>
        )}
        <div className="ws-plr" data-theme="dark">
          <Link className="ws-lgo" to="/" aria-label="MoveMentor">
            <BrandMark />
            <b>MoveMentor</b>
          </Link>
          <button type="button" className="ws-pn" disabled={first} aria-label={t.ui.prev} onClick={() => go(index - 1)}>
            <Stroke name="prev" size={22} />
          </button>
          <div
            key={`${index}-${asking}-${unfinished}`}
            className={ws(`sg go${stopped ? ' st' : ''}`)}
            role="img"
            aria-label={t.ui.card(index + 1, ids.length)}
            style={vars({ '--d': `${asking ? GUESS_SECONDS : SECONDS}s` })}
            onAnimationEnd={() => {
              if (asking) setTold(true)
              else if (!unfinished && !last) go(index + 1)
            }}
          >
            {ids.map((card, k) => (
              <i key={card} className={k < index ? ws('dn') : k === index ? ws('on') : undefined} />
            ))}
          </div>
          <button type="button" className="ws-pn" disabled={last} aria-label={t.ui.next} onClick={() => go(index + 1)}>
            <Stroke name="next" size={22} />
          </button>
          <div className="ws-bs">
            <button type="button" disabled={unfinished} aria-label={t.ui.shareCard} onClick={() => setSharing(true)}>
              <Stroke name="share" size={19} />
            </button>
            <button type="button" aria-label={sound ? t.ui.soundOff : t.ui.soundOn} onClick={toggleSound}>
              <Stroke name={sound ? 'sound' : 'mute'} />
            </button>
            <button type="button" aria-label={paused ? t.ui.play : t.ui.pause} onClick={() => setPaused(!paused)}>
              <Stroke name={paused ? 'play' : 'pause'} size={19} />
            </button>
            <button type="button" className="ws-fs" aria-label={t.ui.full} onClick={fullScreen}>
              <Stroke name="full" />
            </button>
            <button type="button" aria-label={t.ui.close} onClick={onClose}>
              <Stroke name="close" />
            </button>
          </div>
        </div>
        {last && (
          <div className="ws-wacts" data-theme="dark">
            <button type="button" className="ed-btn ed-btn--primary" onClick={() => setSharing(true)}>
              <Stroke name="share" size={19} />
              {t.finish.share}
            </button>
            <button
              type="button"
              className="ed-btn ed-btn--secondary"
              disabled={pictures.busy}
              onClick={pictures.saveAll}
            >
              {t.finish.all}
            </button>
            <Link className="ed-btn ed-btn--secondary" to="/games">
              {t.finish.review}
            </Link>
          </div>
        )}
        {id === 'rating' && d.bestWin && (
          <div className="ws-wacts ws-over" data-theme="dark">
            <button type="button" className="ed-btn ed-btn--secondary" onClick={onReviewBest}>
              {t.ui.reviewBest}
            </button>
          </div>
        )}
        {found && (
          <div className="ws-toast" role="status" data-theme="dark">
            <b>!!</b>
            <span>{t.brilliant.found}</span>
            <button type="button" onClick={() => go(ids.indexOf('brilliant'))}>
              {t.brilliant.watch}
            </button>
          </div>
        )}
        {note && (
          <p className="ws-toast" role="status" data-theme="dark">
            {note}
          </p>
        )}
      </div>
      {!sharing && pictures.note}
      {sharing && <ShareSheet id={id} d={d} t={t} lang={lang} pictures={pictures} onClose={() => setSharing(false)} />}
    </div>
  )
}
