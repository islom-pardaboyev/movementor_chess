import type { Legend, LegendId, YearGame } from './types.ts'

const MIN_GAMES = 30
const MIN_WINS = 12
const MIN_LONG = 10
const STARTING_PIECES = 32

const share = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0)
const moves = (g: YearGame) => Math.ceil(g.sans.length / 2)
const piecesLeft = (g: YearGame) => STARTING_PIECES - g.sans.filter((s) => s.includes('x')).length

export function legendStats(games: YearGame[]): Record<LegendId, number | null> {
  const wins = games.filter((g) => g.outcome === 'win')
  const white = games.filter((g) => g.side === 'w')
  const named = white.filter((g) => g.opening)
  const long = games.filter((g) => moves(g) >= 50)
  const families = new Map<string, number>()
  for (const g of named) families.set(g.opening, (families.get(g.opening) ?? 0) + 1)
  const won = (list: YearGame[]) => list.filter((g) => g.outcome === 'win').length
  return {
    tal: share(wins.filter((g) => g.mated && moves(g) <= 30).length, wins.length),
    morphy: share(wins.filter((g) => moves(g) <= 20).length, wins.length),
    capablanca: share(wins.filter((g) => piecesLeft(g) <= 12).length, wins.length),
    karpov: wins.length ? wins.reduce((n, g) => n + moves(g), 0) / wins.length : null,
    petrosian: share(games.filter((g) => g.outcome === 'loss').length, games.length),
    kasparov: white.length >= MIN_LONG ? share(won(white), white.length) : null,
    fischer: named.length >= MIN_LONG ? share(Math.max(...families.values()), named.length) : null,
    carlsen: long.length >= MIN_LONG ? share(won(long), long.length) : null,
  }
}

const TYPICAL: Record<LegendId, { mean: number; spread: number }> = {
  tal: { mean: 21, spread: 11.5 },
  morphy: { mean: 31, spread: 11.5 },
  capablanca: { mean: 26, spread: 9.5 },
  karpov: { mean: 29, spread: 4.7 },
  petrosian: { mean: 46, spread: -5 },
  kasparov: { mean: 51, spread: 6.7 },
  fischer: { mean: 30, spread: 18.5 },
  carlsen: { mean: 35, spread: 11 },
}

export function legendOf(games: YearGame[]): Legend | null {
  if (games.length < MIN_GAMES || games.filter((g) => g.outcome === 'win').length < MIN_WINS) return null
  const stats = Object.entries(legendStats(games)) as [LegendId, number | null][]
  const ranked = stats
    .filter((s): s is [LegendId, number] => s[1] !== null)
    .map(([id, v]) => ({ id, value: Math.round(v), score: (v - TYPICAL[id].mean) / TYPICAL[id].spread }))
    .sort((a, b) => b.score - a.score)
  const top = ranked[0]
  return top ? { id: top.id, value: top.value } : null
}
