import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { deckOf, gradeOf, isQuiet, type Tone } from '../../features/wrapped/deck.ts'
import type { CardId, WrappedData } from '../../features/wrapped/types.ts'
import type { Lang } from '../../i18n/context.ts'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { calm } from '../../motion/motion.ts'
import { Glyph, GradeMark, Wordmark } from './cards/Art.tsx'
import { Card } from './cards/Card.tsx'
import { LiveCard } from './cards/live.ts'
import { vars } from './cards/parts.tsx'
import { FinishActions } from './FinishActions.tsx'
import { ShareSheet } from './ShareSheet.tsx'
import { usePictures } from './usePictures.tsx'

const SECONDS: Partial<Record<CardId, number>> = { brilliant: 11, rating: 8, openings: 8, summary: 1e6 }
const DEFAULT_SECONDS = 7
const FLIP_MS = 1500
const HOLD_MS = 280
const FOUND_MS = 6000
const SWIPE = 45
const DROP = 90
const LIGHT_LEGENDS = new Set(['tal', 'capablanca', 'fischer', 'kasparov', 'morphy'])
const TONES: Partial<Record<CardId, Tone>> = { openings: 'split', intro: 'light', games: 'light', best: 'light' }

function toneOf(id: CardId, d: WrappedData): Tone {
  if (id === 'legend') return LIGHT_LEGENDS.has(d.legend!.id) ? 'light' : 'dark'
  if (id === 'brilliant') return d.brilliant.status === 'searching' ? 'dark' : 'light'
  return TONES[id] ?? 'dark'
}

function nameOf(id: CardId, d: WrappedData, t: WrappedDict): string {
  if (id === 'rating') return t.rating.label(t.modes[d.rating!.mode])
  if (id === 'brilliant' && isQuiet(d)) return t.quiet.label[d.quiet.kind]
  return { ...t, games: t.total }[id].label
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
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [seen, setSeen] = useState(d.brilliant.status !== 'searching')
  const pictures = usePictures(d, lang, t)
  const frame = useRef<HTMLElement>(null)
  const press = useRef<{ x: number; y: number; hold: number; held: boolean } | null>(null)
  const swallow = useRef(false)

  const id = ids[index]!
  const last = index === ids.length - 1
  const { status } = d.brilliant
  const revealing = id === 'brilliant' && status === 'ready'
  const found = status === 'ready' && !seen && id !== 'brilliant'
  const tone = revealing && !flipped && !calm() ? 'dark' : toneOf(id, d)
  const violet = id === 'intro' || (id === 'brilliant' && isQuiet(d))
  const unfinished = id === 'brilliant' && status === 'searching'
  const stopped = paused || sharing || !!pictures.busy

  const go = useCallback(
    (to: number) => {
      const next = Math.min(ids.length - 1, Math.max(0, to))
      setIndex(next)
      setPaused(false)
      if (ids[next] === 'brilliant' && status === 'ready') setSeen(true)
    },
    [ids, status],
  )

  useEffect(() => {
    frame.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!revealing) return
    const timer = setTimeout(() => setFlipped(true), FLIP_MS)
    return () => {
      clearTimeout(timer)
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
    if (sharing) return
    const onKey = (e: KeyboardEvent) => {
      const onControl = /^(A|BUTTON)$/.test(document.activeElement?.tagName ?? '')
      if (e.key === 'ArrowRight') go(index + 1)
      else if (e.key === 'ArrowLeft') go(index - 1)
      else if (e.key === 'Escape') onClose()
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
  }, [go, index, onClose, sharing])

  const down = (e: PointerEvent) => {
    swallow.current = false
    const hold = window.setTimeout(() => {
      if (!press.current) return
      press.current.held = true
      setPaused(true)
    }, HOLD_MS)
    press.current = { x: e.clientX, y: e.clientY, hold, held: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const up = (e: PointerEvent) => {
    const p = press.current
    if (!p) return
    press.current = null
    clearTimeout(p.hold)
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    swallow.current = true
    if (p.held) setPaused(false)
    else if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1))
    else if (dy > DROP) onClose()
    else swallow.current = false
  }
  const cancel = () => {
    if (press.current?.held) setPaused(false)
    clearTimeout(press.current?.hold)
    press.current = null
  }
  const tap = (step: number) => ({
    onPointerDown: down,
    onPointerUp: up,
    onPointerCancel: cancel,
    onClick: () => {
      if (swallow.current) swallow.current = false
      else go(index + step)
    },
  })

  const share = () => setSharing(true)
  const finish = <FinishActions t={t} total={d.games.total} pictures={pictures} onShare={share} />

  return (
    <div className="wr wr-story">
      <div
        className="wr-player"
        data-tone={tone}
        data-last={last}
        data-paused={stopped}
        data-violet={violet}
        onMouseDown={(e) => e.preventDefault()}
      >
        <aside className="wr-side wr-side--l">
          <h2 className="wr-side__h">{t.ui.sheet}</h2>
          <ol className="wr-moves">
            {ids.map((card, k) => {
              const grade = gradeOf(card, d)
              return (
                <li key={card}>
                  <button
                    type="button"
                    className={k <= index ? 'wr-is-seen' : ''}
                    aria-current={k === index ? 'step' : undefined}
                    onClick={() => go(k)}
                  >
                    <span className="wr-moves__n">{k + 1}.</span>
                    <span className="wr-moves__t">{nameOf(card, d, t)}</span>
                    {grade && <GradeMark grade={grade} />}
                  </button>
                </li>
              )
            })}
          </ol>
        </aside>

        <div className="wr-stage">
          <button type="button" className="wr-arr wr-arr--l" aria-label={t.ui.prev} onClick={() => go(index - 1)}>
            <Glyph name="left" />
          </button>
          <section
            ref={frame}
            className="wr-frame"
            tabIndex={-1}
            aria-roledescription="story"
            aria-label={`MoveMentor Wrapped ${d.year}`}
          >
            <div className="wr-slides">
              {ids.map((card, k) => (
                <div
                  key={card}
                  className={`wr-slide ${k === index ? 'wr-is-live' : k < index ? 'wr-is-prev' : 'wr-is-next'}`}
                  inert={k !== index}
                >
                  <LiveCard value={k === index}>
                    {card === 'summary' ? (
                      <>
                        <div className="wr-fin">
                          <div className="wr-fin__c">
                            <Card id={card} d={d} lang={lang} share post />
                          </div>
                          <div className="wr-fin__a">{finish}</div>
                        </div>
                        <div className="wr-fin__d">
                          <Card id={card} d={d} lang={lang} />
                        </div>
                      </>
                    ) : (
                      <Card id={card} d={d} lang={lang} />
                    )}
                  </LiveCard>
                </div>
              ))}
            </div>
            <button type="button" className="wr-tap wr-tap--prev" aria-label={t.ui.prev} {...tap(-1)} />
            <button type="button" className="wr-tap wr-tap--next" aria-label={t.ui.next} {...tap(1)} />
            <div className="wr-top">
              <div
                key={`${index}-${unfinished}`}
                className="wr-segs"
                role="img"
                aria-label={t.ui.card(index + 1, ids.length)}
                style={vars({ '--dur': `${SECONDS[id] ?? DEFAULT_SECONDS}s` })}
                onAnimationEnd={() => go(index + 1)}
              >
                {ids.map((card, k) => (
                  <i key={card} className={k < index ? 'wr-is-done' : k === index ? 'wr-is-on' : ''}>
                    <b />
                  </i>
                ))}
              </div>
              <div className="wr-top__r">
                <span className="wr-top__l">
                  <Wordmark />
                </span>
                <button
                  type="button"
                  className="wr-pbtn wr-pbtn--pause"
                  aria-label={paused ? t.ui.play : t.ui.pause}
                  onClick={() => setPaused(!paused)}
                >
                  <Glyph name={paused ? 'play' : 'pause'} />
                </button>
                <button type="button" className="wr-pbtn" aria-label={t.ui.close} onClick={onClose}>
                  <Glyph name="close" />
                </button>
              </div>
            </div>
            <div className="wr-bot">
              {id === 'best' && (
                <button type="button" className="wr-btn wr-btn--c" onClick={onReviewBest}>
                  {t.best.button}
                </button>
              )}
              <button type="button" className="wr-btn wr-btn--c" disabled={unfinished} onClick={share}>
                <Glyph name="share" />
                <span className={id === 'best' ? 'wr-sr' : undefined}>{t.ui.shareCard}</span>
              </button>
            </div>
            {found && (
              <div className="wr-toast" role="status">
                <GradeMark grade="brilliant" />
                <span>{t.brilliant.found}</span>
                <button type="button" onClick={() => go(ids.indexOf('brilliant'))}>
                  {t.brilliant.watch}
                </button>
              </div>
            )}
          </section>
          <button type="button" className="wr-arr wr-arr--r" aria-label={t.ui.next} onClick={() => go(index + 1)}>
            <Glyph name="right" />
          </button>
        </div>

        <aside className="wr-side wr-side--r">
          {last ? (
            finish
          ) : (
            <>
              <h2 className="wr-side__h">{t.ui.shareCard}</h2>
              <button type="button" className="wr-btn wr-btn--xl" disabled={unfinished} onClick={share}>
                <Glyph name="share" />
                {t.ui.share}
              </button>
              <button
                type="button"
                className="wr-btn wr-btn--s"
                disabled={!!pictures.busy || unfinished}
                onClick={() => pictures.saveOne(id)}
              >
                <Glyph name="down" />
                {t.finish.download}
              </button>
              <p className="wr-side__p">{t.ui.size}</p>
            </>
          )}
          <p className="wr-keys">
            <kbd>←</kbd>
            <kbd>→</kbd>
            <kbd>Space</kbd>
            <kbd>Esc</kbd>
            <span>{t.ui.keys}</span>
          </p>
        </aside>
      </div>
      {!sharing && pictures.note}
      {sharing && <ShareSheet id={id} d={d} t={t} lang={lang} pictures={pictures} onClose={() => setSharing(false)} />}
    </div>
  )
}
