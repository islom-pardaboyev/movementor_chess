import type { Quality } from '../../analysis/types.ts'

export type GameMove = readonly [string, string, string, number, Quality, string]

export interface PlacedPiece {
  code: string
  square: string
  captured: boolean
}

export interface BoardBadge {
  square: string
  quality: Quality
}
