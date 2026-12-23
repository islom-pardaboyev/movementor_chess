import type { PieceType } from '../../pieces/catalog.ts'

export type { SiteStatus } from '../../../shared/site/types.ts'

export interface SystemScene {
  fen: string
  flipped?: boolean
  marked?: string[]
  stray?: PieceType
  fallen?: string
}
