import { BOARDS } from './boards.ts'
import data from './design-data.json'
import flat from './flat-sets.json'
import type { FlatSet } from './flat.ts'
import type { PieceType } from './types.ts'

export { BOARDS, darkSquare } from './boards.ts'
export type { PieceType } from './types.ts'
interface PieceArt {
  body: string
  shade: string
  lines: string
  solid: string
  light: string
}
export interface Theme {
  board: string
  set: string
  finish: string
}

export const SET_ART = data.sets as unknown as Record<string, { pieces: Record<PieceType, PieceArt> }>
export const FINISHES = data.finishes as unknown as Record<string, { white: string[]; black: string[] }>
export const FLAT_SETS = flat as unknown as Record<string, FlatSet>

export const CLASSIC_SET = 'classic'
const FLAT_IDS = Object.keys(FLAT_SETS)
export const SET_IDS = [CLASSIC_SET, ...FLAT_IDS, 'club', ...Object.keys(SET_ART).filter((k) => k !== 'club')]
export const BOARD_IDS = Object.keys(BOARDS)
export const FINISH_IDS = Object.keys(FINISHES)

export const MAIN_THEME: Theme = { board: 'lojuvard', set: CLASSIC_SET, finish: 'print' }

export const parseTheme = (t: Partial<Theme>): Theme => ({
  board: t.board && Object.hasOwn(BOARDS, t.board) ? t.board : MAIN_THEME.board,
  set: t.set && SET_IDS.includes(t.set) ? t.set : MAIN_THEME.set,
  finish: t.finish && Object.hasOwn(FINISHES, t.finish) ? t.finish : MAIN_THEME.finish,
})

export const PRESETS: { key: string; theme: Theme }[] = [
  { key: 'etyud', theme: MAIN_THEME },
  { key: 'etyud-club', theme: { board: 'lojuvard', set: 'club', finish: 'print' } },
  { key: 'ustoz-tun', theme: { board: 'tun', set: 'ustoz', finish: 'print' } },
  { key: 'qirra-grafit', theme: { board: 'grafit', set: 'qirra', finish: 'print' } },
  { key: 'sodda-gazeta', theme: { board: 'gazeta', set: 'sodda', finish: 'print' } },
  { key: 'kontur-ganch', theme: { board: 'ganch', set: 'kontur', finish: 'print' } },
  { key: 'ustoz-parket', theme: { board: 'parket', set: 'ustoz', finish: 'print' } },
  { key: 'qirra-siyoh', theme: { board: 'siyoh', set: 'qirra', finish: 'print' } },
  { key: 'sodda-zumrad', theme: { board: 'zumrad', set: 'sodda', finish: 'print' } },
  ...data.themes.map((t) => ({ key: t.key, theme: { board: t.board, set: t.set, finish: t.finish } })),
]

const TINTABLE_SETS = [...FLAT_IDS, ...Object.keys(SET_ART)].filter((k) => k !== 'club')

const other = (list: string[], current: string) => {
  const rest = list.filter((x) => x !== current)
  return rest[Math.floor(Math.random() * rest.length)] ?? current
}

export const randomTheme = (current: Theme): Theme => ({
  board: other(BOARD_IDS, current.board),
  set: other(TINTABLE_SETS, current.set),
  finish: other(FINISH_IDS, current.finish),
})
