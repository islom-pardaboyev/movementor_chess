import { Chess } from 'chess.js'
import type { GameInfo } from '../analysis/types.ts'

export function hash(s: string): string {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0
  return h.toString(36)
}

type PgnResult = { ok: true; game: GameInfo } | { ok: false; reason: 'empty' | 'bad' | 'noMoves' }

export function parsePgn(raw: string, extra: Partial<GameInfo> = {}): PgnResult {
  const text = raw.trim()
  if (!text) return { ok: false, reason: 'empty' }
  const c = new Chess()
  try {
    c.loadPgn(text)
  } catch {
    return { ok: false, reason: 'bad' }
  }
  if (c.history().length === 0) return { ok: false, reason: 'noMoves' }
  const h = c.getHeaders()
  const clean = (v: string | null | undefined, d: string) => (v && v !== '?' ? v : d)
  const game: GameInfo = {
    id: extra.id ?? `pgn-${hash(text)}`,
    pgn: text,
    white: clean(h.White, 'Oq'),
    black: clean(h.Black, 'Qora'),
    result: clean(h.Result, '*'),
    opening: extra.opening ?? openingFrom(h),
    timeClass: extra.timeClass ?? 'pgn',
    date: extra.date ?? parseDate(h.Date),
    url: extra.url,
  }
  return { ok: true, game }
}

function parseDate(d: string | null | undefined): number {
  const m = d?.match(/^(\d{4})\.(\d{2})\.(\d{2})/)
  return m ? Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!) / 1000 : Math.floor(Date.now() / 1000)
}

function openingFrom(h: Record<string, string | null>): string {
  const url = h.ECOUrl
  if (url) {
    const slug = url.split('/openings/')[1]
    if (slug) {
      const parts: string[] = []
      for (const p of slug.split('-')) {
        if (/\d/.test(p)) break
        parts.push(p)
      }
      while (parts.length && ['with', 'after'].includes(parts[parts.length - 1]!.toLowerCase())) parts.pop()
      if (parts.length) return parts.join(' ')
    }
  }
  return h.Opening && h.Opening !== '?' ? h.Opening : ''
}

export function moveList(pgn: string) {
  const c = new Chess()
  c.loadPgn(pgn)
  const moves = c.history({ verbose: true })
  const fens = [moves[0]?.before ?? new Chess().fen(), ...moves.map((m) => m.after)]
  return { moves, fens }
}

export const SAMPLE_PGN = `[Event "Namuna"]
[White "Oq"]
[Black "Qora"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. O-O O-O *`
