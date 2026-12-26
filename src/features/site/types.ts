export type { SiteStatus } from '../../../shared/site/types.ts'

export interface SystemScene {
  fen: string
  flipped?: boolean
  marked?: string[]
  fallen?: string
  drops?: string[]
}

export interface Spot {
  x: number
  y: number
}
