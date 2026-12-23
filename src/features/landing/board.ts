import type { Quality } from '../../analysis/types.ts'
import { winPct } from './chance.ts'
import { GAME } from './game.ts'
import type { PlacedPiece } from './types.ts'

const FILES = 'abcdefgh'
export const PLIES = GAME.length

export const xy = (sq: string): [number, number] => [FILES.indexOf(sq[0]!), 8 - Number(sq[1])]
const isLight = (sq: string) => (xy(sq)[0] + xy(sq)[1]) % 2 === 0
export const place = (sq: string) => ({ left: `${xy(sq)[0] * 12.5}%`, top: `${xy(sq)[1] * 12.5}%` })
export const lastColor = (sq: string) => (isLight(sq) ? 'var(--board-last-light)' : 'var(--board-last-dark)')
export const squareColor = (sq: string) => (isLight(sq) ? 'var(--board-light)' : 'var(--board-dark)')

export const SQUARES: string[] = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((r) => [...FILES].map((f) => f + r))

const START: [string, string][] = [...'rnbqkbnr'].flatMap((p, i) => {
  const f = FILES[i]!
  return [
    [`b${p}`, `${f}8`],
    ['bp', `${f}7`],
    ['wp', `${f}2`],
    [`w${p}`, `${f}1`],
  ] as [string, string][]
})

const POS: PlacedPiece[][] = [START.map(([code, square]) => ({ code, square, captured: false }))]
for (const [san, from, to] of GAME) {
  const now = POS.at(-1)!.map((p) => (!p.captured && p.square === to ? { ...p, captured: true } : { ...p }))
  const move = (a: string, b: string) => {
    const p = now.find((x) => !x.captured && x.square === a)
    if (p) p.square = b
  }
  move(from, to)
  if (san === 'O-O-O') move(`a${to[1]}`, `d${to[1]}`)
  POS.push(now)
}
export const piecesAt = (ply: number) => POS[ply]!

export const evalAt = (ply: number) => (ply ? GAME[ply - 1]![3] : 30)
export const evalText = (cp: number) =>
  Math.abs(cp) > 90000 ? 'M' : (cp > 0 ? '+' : '−') + (Math.abs(cp) / 100).toFixed(1)
export const chanceAt = (ply: number) => winPct(evalAt(ply))
export const moveQuality = (ply: number): Quality | null => (ply ? GAME[ply - 1]![4] : null)
