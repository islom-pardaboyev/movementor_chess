import type { ComponentType } from 'react'
import type { PieceSymbol } from 'chess.js'
import type { CardId, WrappedData } from '../../../features/wrapped/types.ts'
import type { Lang } from '../../../i18n/context.ts'
import { wrappedTexts } from '../../../i18n/wrapped/index.ts'
import { BrilliantScene } from './Brilliant.tsx'
import { OpeningScene, PieceScene, SquareScene } from './Favourites.tsx'
import { RatingScene, StyleScene, SummaryScene } from './Finale.tsx'
import { Intro, TimeScene, Total } from './Openers.tsx'
import type { SceneProps } from './parts.tsx'
import { ComebackScene, MatesScene, RivalsScene, ThinkScene } from './Stories.tsx'
import { ws } from './ws.ts'

const SCENES: Record<CardId, ComponentType<SceneProps>> = {
  intro: Intro,
  total: Total,
  time: TimeScene,
  piece: PieceScene,
  square: SquareScene,
  opening: OpeningScene,
  think: ThinkScene,
  comeback: ComebackScene,
  rivals: RivalsScene,
  mates: MatesScene,
  brilliant: BrilliantScene,
  rating: RatingScene,
  style: StyleScene,
  summary: SummaryScene,
}

interface Props {
  id: CardId
  d: WrappedData
  lang: Lang
  still?: boolean
  open?: boolean
  act?: boolean
  guess?: PieceSymbol | null
  onGuess?: (piece: PieceSymbol) => void
}

export function Card({ id, d, lang, still, open = true, ...rest }: Props) {
  const Scene = SCENES[id]
  return (
    <div className={ws(`wsx${still ? ' still' : ''}`)} lang={lang}>
      <Scene d={d} t={wrappedTexts[lang]} open={open} {...rest} />
    </div>
  )
}
