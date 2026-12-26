import type { GameInfo } from '../analysis/types.ts'
import { hash, parsePgn } from './pgn.ts'

const API = 'https://api.chess.com/pub/player'

export class ChessComError extends Error {
  kind: 'notFound' | 'network'
  constructor(kind: 'notFound' | 'network') {
    super(kind)
    this.kind = kind
  }
}

async function getJson<T>(url: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(url)
  } catch {
    throw new ChessComError('network')
  }
  if (res.status === 404) throw new ChessComError('notFound')
  if (!res.ok) throw new ChessComError('network')
  try {
    return (await res.json()) as T
  } catch {
    throw new ChessComError('network')
  }
}

export async function fetchArchives(username: string): Promise<string[]> {
  const data = await getJson<{ archives?: string[] }>(
    `${API}/${encodeURIComponent(username.toLowerCase())}/games/archives`,
  )
  return [...(data.archives ?? [])].reverse()
}

export interface RawGame {
  url?: string
  pgn?: string
  rules?: string
  rated?: boolean
  time_class?: string
  end_time?: number
  white?: { username?: string; rating?: number; result?: string }
  black?: { username?: string; rating?: number; result?: string }
  accuracies?: { white?: number; black?: number }
}

const SETTLE_MS = 24 * 3600 * 1000
const finished = new Map<string, Promise<RawGame[]>>()

export function isFinishedMonth(archiveUrl: string, now = Date.now()) {
  const found = /\/(\d{4})\/(\d{2})$/.exec(archiveUrl)
  return !!found && now > Date.UTC(Number(found[1]), Number(found[2]), 1) + SETTLE_MS
}

export function fetchRawMonth(archiveUrl: string): Promise<RawGame[]> {
  const kept = finished.get(archiveUrl)
  if (kept) return kept
  const games = getJson<{ games?: RawGame[] }>(archiveUrl).then((data) => data.games ?? [])
  if (isFinishedMonth(archiveUrl)) {
    finished.set(archiveUrl, games)
    games.catch(() => finished.delete(archiveUrl))
  }
  return games
}

export const gameId = (g: RawGame) => {
  const slug = g.url?.split('/').pop()
  return slug ? `cc-${slug}` : `cc-${hash(g.pgn ?? '')}`
}

export function toGameInfo(g: RawGame): GameInfo | null {
  if (!g.pgn) return null
  const parsed = parsePgn(g.pgn, { id: gameId(g), timeClass: g.time_class ?? 'rapid', date: g.end_time, url: g.url })
  if (!parsed.ok) return null
  const game = parsed.game
  if (g.white?.username) game.white = g.white.username
  if (g.black?.username) game.black = g.black.username
  game.whiteRating = g.white?.rating
  game.blackRating = g.black?.rating
  game.whiteResult = g.white?.result
  game.blackResult = g.black?.result
  game.accW = g.accuracies?.white
  game.accB = g.accuracies?.black
  return game
}

export async function fetchMonth(archiveUrl: string): Promise<GameInfo[]> {
  const games = [...(await fetchRawMonth(archiveUrl))].reverse()
  return games.map(toGameInfo).filter((g) => g !== null)
}

type Termination =
  | 'checkmate'
  | 'resignation'
  | 'timeout'
  | 'stalemate'
  | 'agreed'
  | 'repetition'
  | 'insufficient'
  | 'fiftymove'
  | 'abandoned'
export function termination(g: GameInfo): Termination | '' {
  const r = [g.whiteResult, g.blackResult]
  const has = (...k: string[]) => r.some((x) => x && k.includes(x))
  if (has('checkmated')) return 'checkmate'
  if (has('resigned')) return 'resignation'
  if (has('timeout')) return 'timeout'
  if (has('abandoned')) return 'abandoned'
  if (has('stalemate')) return 'stalemate'
  if (has('agreed')) return 'agreed'
  if (has('repetition')) return 'repetition'
  if (has('insufficient', 'timevsinsufficient')) return 'insufficient'
  if (has('50move')) return 'fiftymove'
  return ''
}
