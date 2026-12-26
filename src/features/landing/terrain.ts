import { chanceAt, moveQuality, PLIES } from './board.ts'
import { GAME } from './game.ts'

export const terrain = {
  wins: Array.from({ length: PLIES + 1 }, (_, i) => chanceAt(i)),
  rows: GAME.map((move, i) => ({ ply: i + 1, san: move[0], quality: moveQuality(i + 1)! })),
}

export const terrainTop = (ply: number) => 6 + (100 - chanceAt(ply)) * 0.88
