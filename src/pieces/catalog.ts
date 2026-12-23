import data from './design-data.json'

export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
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

export const DEFAULT_SET = 'etyud'

export const SET_ART = data.sets as unknown as Record<string, { pieces: Record<PieceType, PieceArt> }>
export const FINISHES = data.finishes as unknown as Record<string, { white: string[]; black: string[] }>
interface BoardColors {
  light: string
  dark: string
  lastLight: string
  lastDark: string
}
const board = (light: string, dark: string, lastLight: string, lastDark: string): BoardColors => ({
  light,
  dark,
  lastLight,
  lastDark,
})
export const BOARDS: Record<string, BoardColors> = {
  etyud: board('#ECE9F5', '#7D6BB0', '#F3DC8C', '#C7A95C'),
  stone: board('#E8E9EB', '#8E99A6', '#D7E3A0', '#A8B86A'),
  green: board('#ECE9D8', '#739A5C', '#F3EF8A', '#B5C63E'),
  blue: board('#E3E8EE', '#5F7A9E', '#CDE0A8', '#8FA97A'),
  walnut: board('#EED9B6', '#B07D52', '#F2DF7E', '#C9A84A'),
  ice: board('#E7EBEF', '#7D93A8', '#D6E6A5', '#9FB37A'),
  ash: board('#E5DDD1', '#8D7466', '#EAD98A', '#B4A15E'),
  tile: board('#EFE7D2', '#6E9FA6', '#EFE293', '#9BBB86'),
  rose: board('#EBD5BB', '#93553F', '#EFD783', '#BE9448'),
  marble: board('#F2F2F0', '#A9A9A6', '#E2E8A6', '#B8C07A'),
}

export const CLASSIC_SET = 'classic'
export const SET_IDS = [CLASSIC_SET, 'club', DEFAULT_SET, ...Object.keys(SET_ART).filter((k) => k !== 'club')]
export const BOARD_IDS = Object.keys(BOARDS)
export const FINISH_IDS = Object.keys(FINISHES)

export const MAIN_THEME: Theme = { board: 'etyud', set: CLASSIC_SET, finish: 'print' }

export const PRESETS: { key: string; theme: Theme }[] = [
  { key: 'etyud', theme: MAIN_THEME },
  { key: 'etyud-club', theme: { board: 'etyud', set: 'club', finish: 'print' } },
  ...data.themes.map((t) => ({ key: t.key, theme: { board: t.board, set: t.set, finish: t.finish } })),
]

const TINTABLE_SETS = Object.keys(SET_ART).filter((k) => k !== 'club')

const other = (list: string[], current: string) => {
  const rest = list.filter((x) => x !== current)
  return rest[Math.floor(Math.random() * rest.length)] ?? current
}

export const randomTheme = (current: Theme): Theme => ({
  board: other(BOARD_IDS, current.board),
  set: other(TINTABLE_SETS, current.set),
  finish: other(FINISH_IDS, current.finish),
})
