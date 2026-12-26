import type { PieceSymbol } from 'chess.js'
import { clocksOf } from './clock.ts'
import type { Mates, MonthResult, Moves, Outcome, Streak, Style, Think, FavouriteLine, YearGame } from './types.ts'

export const NIGHT_ENDS = 6
const LATE_FROM = 18
const MIN_LINE = 5
const MIN_TIMED_MOVES = 20
const MIN_TIMED_GAMES = 10
const MIN_CHECKS = 20
const PIECES: PieceSymbol[] = ['p', 'n', 'b', 'r', 'q', 'k']

export const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)

export const isLate = (hour: number) => hour >= LATE_FROM || hour < NIGHT_ENDS

export function monthsOf(games: YearGame[]): MonthResult[] {
  const months = Array.from({ length: 12 }, () => ({ win: 0, draw: 0, loss: 0 }))
  for (const g of games) months[g.month]![g.outcome]++
  return months
}

const live = (games: YearGame[]) => games.filter((g) => g.mode !== 'daily')

export const hoursPlayed = (games: YearGame[]) =>
  Math.round(live(games).reduce((sum, g) => sum + Math.max(0, g.end - g.start), 0) / 3600)

export function lateShare(games: YearGame[]): number | null {
  const list = live(games)
  return list.length
    ? percent(list.filter((g) => isLate(new Date(g.start * 1000).getHours())).length, list.length)
    : null
}

const firstPly = (g: YearGame) => (g.side === 'w' ? 0 : 1)

function landingOf(san: string, side: 'w' | 'b'): { piece: PieceSymbol; square: string } {
  const clean = san.replace(/[+#!?]+$/, '')
  if (clean.startsWith('O-O')) return { piece: 'k', square: `${clean === 'O-O' ? 'g' : 'c'}${side === 'w' ? 1 : 8}` }
  const base = clean.split('=')[0]!
  const piece = /^[KQRBN]/.test(base) ? (base[0]!.toLowerCase() as PieceSymbol) : 'p'
  return { piece, square: base.slice(-2) }
}

const indexOf = (square: string) => 'abcdefgh'.indexOf(square[0]!) + 8 * (8 - Number(square[1]))
const nameOf = (index: number) => `${'abcdefgh'[index % 8]}${8 - Math.floor(index / 8)}`

export function movesOf(games: YearGame[]): Moves | null {
  const by = Object.fromEntries(PIECES.map((p) => [p, new Array<number>(64).fill(0)])) as Record<PieceSymbol, number[]>
  for (const g of games)
    for (let i = firstPly(g); i < g.sans.length; i += 2) {
      const { piece, square } = landingOf(g.sans[i]!, g.side)
      const at = indexOf(square)
      if (at >= 0 && at < 64) by[piece][at]!++
    }
  const visits = Array.from({ length: 64 }, (_, at) => PIECES.reduce((sum, p) => sum + by[p][at]!, 0))
  const most = Math.max(...visits)
  if (!most) return null
  const top = visits.indexOf(most)
  const fewest = Math.min(...visits)
  const total = (p: PieceSymbol) => by[p].reduce((a, b) => a + b, 0)
  return {
    pieces: { k: total('k'), q: total('q'), r: total('r'), b: total('b'), n: total('n') },
    visits,
    top: { square: nameOf(top), count: most, piece: PIECES.reduce((a, b) => (by[b][top]! > by[a][top]! ? b : a)) },
    least: { square: nameOf(visits.indexOf(fewest)), count: fewest },
  }
}

function ranked(games: YearGame[], ply: number): { san: string; list: YearGame[] }[] {
  const groups = new Map<string, YearGame[]>()
  for (const g of games) {
    const san = g.sans[ply]
    if (!san) continue
    const group = groups.get(san)
    if (group) group.push(g)
    else groups.set(san, [g])
  }
  return [...groups].map(([san, list]) => ({ san, list })).sort((a, b) => b.list.length - a.list.length)
}

function commonest(names: string[]): string {
  const counts = new Map<string, number>()
  for (const name of names) if (name) counts.set(name, (counts.get(name) ?? 0) + 1)
  return [...counts].reduce<[string, number]>((top, c) => (c[1] > top[1] ? c : top), ['', 0])[0]
}

export function favouriteLineOf(games: YearGame[]): FavouriteLine | null {
  const long = games.filter((g) => g.sans.length >= 4 && !g.raw.pgn?.includes('[SetUp "1"]'))
  const side = (['w', 'b'] as const).find((s) => long.filter((g) => g.side === s).length >= MIN_LINE)
  if (!side) return null
  const own = long.filter((g) => g.side === side)
  let path = own
  const moves: string[] = []
  for (let ply = 0; ply < (side === 'w' ? 3 : 4); ply++) {
    const next = ranked(path, ply)[0]
    if (!next) break
    moves.push(next.san)
    path = next.list
  }
  return {
    side,
    total: own.length,
    moves,
    n: path.length,
    name: commonest(path.map((g) => g.opening)),
    win: percent(path.filter((g) => g.outcome === 'win').length, path.length),
  }
}

interface Timed {
  game: YearGame
  spent: number[]
}

function timed(games: YearGame[]): Timed[] {
  return live(games).flatMap((game) => {
    const clocks = game.raw.pgn ? clocksOf(game.raw.pgn) : null
    if (!clocks || clocks.left.length < game.sans.length) return []
    const before = [clocks.base, clocks.base]
    const spent = game.sans.map((_, i) => {
      const used = Math.max(0, before[i % 2]! - clocks.left[i]! + clocks.increment)
      before[i % 2] = clocks.left[i]!
      return used
    })
    return [{ game, spent }]
  })
}

export function thinkOf(games: YearGame[]): Think | null {
  const all: number[] = []
  let top: Think | null = null
  for (const { game, spent } of timed(games))
    for (let i = firstPly(game); i < spent.length; i += 2) {
      const seconds = spent[i]!
      all.push(seconds)
      if (top && seconds <= top.seconds) continue
      top = { seconds, median: 0, move: Math.floor(i / 2) + 1, gameId: game.id, end: game.end, outcome: game.outcome }
    }
  if (!top || !top.seconds || all.length < MIN_TIMED_MOVES) return null
  all.sort((a, b) => a - b)
  return { ...top, seconds: Math.round(top.seconds), median: Math.round(all[Math.floor(all.length / 2)]!) }
}

export function fasterShare(games: YearGame[]): number | null {
  const list = timed(games).filter((t) => t.spent.length >= 4)
  if (list.length < MIN_TIMED_GAMES) return null
  const faster = list.filter(({ game, spent }) => {
    const sum = (first: number) => spent.reduce((a, b, i) => (i % 2 === first ? a + b : a), 0)
    return sum(firstPly(game)) < sum(1 - firstPly(game))
  })
  return percent(faster.length, list.length)
}

export function matesOf(games: YearGame[]): Mates | null {
  const won = games.filter((g) => g.mated && g.sans.at(-1)?.endsWith('#'))
  if (!won.length) return null
  const counts = new Map<PieceSymbol, number>()
  for (const g of won) {
    const san = g.sans.at(-1)!
    const promoted = /=([QRBN])/.exec(san)?.[1]?.toLowerCase() as PieceSymbol | undefined
    const piece = promoted ?? (san.startsWith('O-O') ? 'r' : landingOf(san, g.side).piece)
    counts.set(piece, (counts.get(piece) ?? 0) + 1)
  }
  const [piece, count] = [...counts].reduce((a, b) => (b[1] > a[1] ? b : a))
  return { n: won.length, piece, count, fastest: Math.min(...won.map((g) => Math.ceil(g.sans.length / 2))) }
}

export function streakOf(games: YearGame[]): Streak | null {
  let top: Streak | null = null
  let run: Streak | null = null
  for (const g of [...games].sort((a, b) => a.end - b.end)) {
    if (g.outcome !== 'win') {
      run = null
      continue
    }
    run = run ? { n: run.n + 1, from: run.from, to: g.end } : { n: 1, from: g.end, to: g.end }
    if (!top || run.n > top.n) top = run
  }
  return top && top.n > 1 ? top : null
}

export const versusOf = (games: YearGame[], name: string): Outcome[] =>
  games.filter((g) => g.foe.toLowerCase() === name.toLowerCase()).map((g) => g.outcome)

export function styleOf(games: YearGame[]): Style {
  let mine = 0
  let theirs = 0
  for (const g of games)
    g.sans.forEach((san, i) => {
      if (!/[+#]$/.test(san)) return
      if (i % 2 === firstPly(g)) mine++
      else theirs++
    })
  return {
    attack: mine + theirs >= MIN_CHECKS ? percent(mine, mine + theirs) : null,
    speed: fasterShare(games),
    night: lateShare(games),
  }
}
