import { Chess } from 'chess.js'
import { gameId, type RawGame } from '../../lib/chesscom.ts'
import {
  NIGHT_ENDS,
  hoursPlayed,
  isLate,
  matesOf,
  monthsOf,
  movesOf,
  percent,
  streakOf,
  styleOf,
  thinkOf,
  favouriteLineOf,
  versusOf,
} from './insights.ts'
import { legendOf } from './legend.ts'
import { familyOf } from './openings.ts'
import type { BestWin, Mode, Nemesis, Opening, Outcome, PlayTime, Rating, YearData, YearGame } from './types.ts'

export const MODES: Mode[] = ['blitz', 'rapid', 'bullet', 'daily']
const DRAWS = new Set(['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'])
const OPENING_PLIES = 8
const HOUR = 3600
const MIN_NEMESIS_GAMES = 3

export function sansOf(pgn: string): string[] {
  const body = pgn.slice(pgn.lastIndexOf(']\n') + 1)
  return body
    .replace(/\{[^}]*\}/g, ' ')
    .split(/\s+/)
    .filter((w) => /^(O-O|[KQRBNa-h])/.test(w))
}

const header = (pgn: string, key: string) => new RegExp(`\\[${key} "([^"]*)"\\]`).exec(pgn)?.[1]

function startOf(pgn: string, end: number): number {
  const d = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(header(pgn, 'UTCDate') ?? '')
  const t = /^(\d{2}):(\d{2}):(\d{2})$/.exec(header(pgn, 'UTCTime') ?? '')
  return d && t ? Date.UTC(+d[1]!, +d[2]! - 1, +d[3]!, +t[1]!, +t[2]!, +t[3]!) / 1000 : end
}

const outcomeOf = (code: string | undefined): Outcome =>
  code === 'win' ? 'win' : DRAWS.has(code ?? '') ? 'draw' : 'loss'

export function readGame(raw: RawGame, user: string, month: number): YearGame | null {
  const { white, black, pgn } = raw
  const mode = raw.time_class as Mode
  if (raw.rules !== 'chess' || !pgn || !MODES.includes(mode) || !white?.username || !black?.username) return null
  const isWhite = white.username.toLowerCase() === user.toLowerCase()
  const [me, foe] = isWhite ? [white, black] : [black, white]
  const end = raw.end_time ?? 0
  return {
    id: gameId(raw),
    raw,
    mode,
    rated: raw.rated !== false,
    side: isWhite ? 'w' : 'b',
    outcome: outcomeOf(me.result),
    mated: foe.result === 'checkmated',
    me: me.username!,
    foe: foe.username!,
    rating: me.rating ?? 0,
    foeRating: foe.rating ?? 0,
    start: startOf(pgn, end),
    end,
    month,
    opening: familyOf(pgn),
    sans: sansOf(pgn),
  }
}

const count = <T>(list: T[], test: (item: T) => boolean) => list.reduce((n, item) => n + (test(item) ? 1 : 0), 0)
export { percent }

function groupBy<T>(list: T[], key: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const item of list) {
    const k = key(item)
    const group = groups.get(k)
    if (group) group.push(item)
    else groups.set(k, [item])
  }
  return groups
}

const largest = <T>(groups: Map<string, T[]>): [string, T[]] | null =>
  [...groups].reduce<[string, T[]] | null>((top, g) => (!top || g[1].length > top[1].length ? g : top), null)

export function ratingOf(games: YearGame[]): Rating | null {
  const top = largest(
    groupBy(
      games.filter((g) => g.rated && g.rating > 0),
      (g) => g.mode,
    ),
  )
  if (!top) return null
  const list = top[1]
  const first = list[0]!
  const last = list[list.length - 1]!
  const best = list.reduce((a, b) => (b.rating > a.rating ? b : a))
  const line = new Array<number | null>(12).fill(null)
  for (const g of list) line[g.month] = g.rating
  if (first.month !== last.month) line[first.month] = first.rating
  line[best.month] = best.rating
  for (let m = first.month + 1; m <= last.month; m++) line[m] ??= line[m - 1]!
  return {
    mode: top[0] as Mode,
    line,
    start: first.rating,
    startMonth: first.month,
    now: last.rating,
    peak: best.rating,
    peakMonth: best.month,
  }
}

export function timeOf(games: YearGame[]): PlayTime | null {
  const live = games.filter((g) => g.mode !== 'daily')
  if (!live.length) return null
  const hours = new Array<number>(24).fill(0)
  const days = new Array<number>(7).fill(0)
  for (const g of live) {
    const d = new Date(g.start * 1000)
    hours[d.getHours()]!++
    days[d.getDay()]!++
  }
  const starts = live.map((g) => ({ hour: new Date(g.start * 1000).getHours(), won: g.outcome === 'win' }))
  const winRate = (list: typeof starts) =>
    list.length
      ? percent(
          count(list, (g) => g.won),
          list.length,
        )
      : null
  return {
    hours,
    day: days.indexOf(Math.max(...days)),
    night: hours.slice(0, NIGHT_ENDS).reduce((a, b) => a + b, 0),
    bullet: live.some((g) => g.mode === 'bullet'),
    peak: hours.indexOf(Math.max(...hours)),
    late: percent(
      count(starts, (g) => isLate(g.hour)),
      starts.length,
    ),
    winBefore: winRate(starts.filter((g) => g.hour >= NIGHT_ENDS)),
    winAfter: winRate(starts.filter((g) => g.hour < NIGHT_ENDS)),
  }
}

export function openingOf(games: YearGame[], side: 'w' | 'b'): Opening | null {
  const own = games.filter((g) => g.side === side && g.opening)
  const top = largest(groupBy(own, (g) => g.opening))
  if (!top) return null
  const [name, list] = top
  const board = new Chess()
  let shown: Pick<Opening, 'fen' | 'move'> | null = null
  let rest = list
  for (let ply = 0; ply < OPENING_PLIES; ply++) {
    const next = largest(
      groupBy(
        rest.filter((g) => g.sans.length > ply),
        (g) => g.sans[ply]!,
      ),
    )
    if (!next || next[1].length * 2 < rest.length) break
    let move
    try {
      move = board.move(next[0])
    } catch {
      break
    }
    if (move.color === side) shown = { fen: board.fen(), move: [move.from, move.to] }
    rest = next[1]
  }
  if (!shown) return null
  return {
    name,
    games: list.length,
    win: percent(
      count(list, (g) => g.outcome === 'win'),
      list.length,
    ),
    ...shown,
  }
}

export function nemesisOf(games: YearGame[]): Nemesis | null {
  let top: Nemesis | null = null
  for (const list of groupBy(games, (g) => g.foe.toLowerCase()).values()) {
    const n = {
      name: list[0]!.foe,
      win: count(list, (g) => g.outcome === 'win'),
      draw: count(list, (g) => g.outcome === 'draw'),
      loss: count(list, (g) => g.outcome === 'loss'),
    }
    if (list.length < MIN_NEMESIS_GAMES || n.loss <= n.win) continue
    if (!top || n.loss > top.loss || (n.loss === top.loss && n.win < top.win)) top = n
  }
  return top
}

export function bestWinOf(games: YearGame[]): BestWin | null {
  const gap = (g: YearGame) => g.foeRating - g.rating
  const won = games.filter((g) => g.rated && g.outcome === 'win' && g.rating > 0 && gap(g) > 0 && g.sans.length > 10)
  if (!won.length) return null
  const g = won.reduce((a, b) => (gap(b) > gap(a) ? b : a))
  const date = new Date(g.end * 1000)
  return {
    id: g.id,
    name: g.foe,
    their: g.foeRating,
    mine: g.rating,
    mode: g.mode,
    day: date.getDate(),
    month: date.getMonth(),
  }
}

export function buildYear(games: YearGame[], user: string, year: number, now = Date.now() / 1000): YearData {
  const list = [...games].sort((a, b) => a.end - b.end)
  const by = (o: Outcome) => count(list, (g) => g.outcome === o)
  const win = by('win')
  const mates = count(list, (g) => g.mated)
  const elapsed = (Math.min(now, Date.UTC(year + 1, 0, 1) / 1000) - Date.UTC(year, 0, 1) / 1000) / HOUR
  const nemesis = nemesisOf(list)
  return {
    user: list[0]?.me ?? user,
    year,
    games: {
      total: list.length,
      win,
      draw: by('draw'),
      loss: by('loss'),
      modes: Object.fromEntries(MODES.map((m) => [m, count(list, (g) => g.mode === m)])) as Record<Mode, number>,
    },
    hoursPerGame: Math.max(1, Math.round(elapsed / Math.max(1, list.length))),
    rating: ratingOf(list),
    time: timeOf(list),
    white: openingOf(list, 'w'),
    black: openingOf(list, 'b'),
    nemesis,
    bestWin: bestWinOf(list),
    quiet: mates ? { kind: 'mates', n: mates } : win ? { kind: 'wins', n: win } : { kind: 'games', n: list.length },
    legend: legendOf(list),
    months: monthsOf(list),
    hours: hoursPlayed(list),
    moves: movesOf(list),
    line: favouriteLineOf(list),
    think: thinkOf(list),
    mates: matesOf(list),
    streak: streakOf(list),
    versus: nemesis ? versusOf(list, nemesis.name) : [],
    style: styleOf(list),
  }
}
