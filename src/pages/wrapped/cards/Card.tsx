import type { ComponentType, CSSProperties } from 'react'
import { WRAPPED_LINK } from '../../../features/wrapped/config.ts'
import { isQuiet } from '../../../features/wrapped/deck.ts'
import type { CardId, LegendId, WrappedData } from '../../../features/wrapped/types.ts'
import type { Lang } from '../../../i18n/context.ts'
import { wrappedTexts } from '../../../i18n/wrapped/index.ts'
import { Wordmark } from './Art.tsx'
import { BrilliantArt, BrilliantCard } from './BrilliantCard.tsx'
import { LegendCard, Summary } from './ClosingCards.tsx'
import { Games, Intro, IntroArt, RatingCard, TimeCard } from './NumberCards.tsx'
import type { CardProps } from './parts.tsx'
import { BestWinCard, NemesisCard, Openings } from './RivalCards.tsx'

const BODY: Record<CardId, ComponentType<CardProps>> = {
  intro: Intro,
  games: Games,
  rating: RatingCard,
  time: TimeCard,
  openings: Openings,
  nemesis: NemesisCard,
  best: BestWinCard,
  brilliant: BrilliantCard,
  legend: LegendCard,
  summary: Summary,
}

const CHECKS = Array.from({ length: 40 }, (_, i) => ({ f: i % 4, r: Math.floor(i / 4) })).filter((s) => (s.f + s.r) % 2)

const legendLook = (id: LegendId) => `wr-card--${id}`

function variant(id: CardId, d: WrappedData) {
  if (id === 'legend' && d.legend) return legendLook(d.legend.id)
  if (id !== 'brilliant') return ''
  return d.brilliant.status === 'searching' ? 'wr-card--wait' : isQuiet(d) ? 'wr-card--none' : ''
}

interface Props {
  id: CardId
  d: WrappedData
  lang: Lang
  share?: boolean
  post?: boolean
  style?: CSSProperties
}

export function Card({ id, d, lang, share, post, style }: Props) {
  const Body = BODY[id]
  const look = ['wr-card', `wr-card--${id}`, variant(id, d), share && 'wr-is-share', post && 'wr-is-post']
  return (
    <article className={look.filter(Boolean).join(' ')} lang={lang} style={style}>
      <svg className="wr-ck" viewBox="0 0 360 900" aria-hidden="true" focusable="false">
        {CHECKS.map((s) => (
          <rect key={`${s.f}${s.r}`} x={s.f * 90} y={s.r * 90} width="90" height="90" />
        ))}
      </svg>
      {id === 'intro' && <IntroArt />}
      {id === 'brilliant' && d.brilliant.status === 'ready' && <BrilliantArt />}
      <div className="wr-card__in">
        {share && (
          <div className="wr-brand">
            <Wordmark />
            {id !== 'intro' && id !== 'summary' && <span className="wr-brand__u">{d.user}</span>}
          </div>
        )}
        <Body d={d} t={wrappedTexts[lang]} share={share} />
        {share && <p className="wr-url">{WRAPPED_LINK}</p>}
      </div>
    </article>
  )
}
