import { Chess } from 'chess.js'
import {
  CATEGORIES,
  DRILL_CATEGORIES,
  GOALS,
  LEVELS,
  type Category,
  type Drill,
  type DrillAction,
  type DrillError,
  type DrillInput,
  type Goal,
  type Group,
  type ParsedDrill,
  type ParsedImport,
  type Text,
  type Verdict,
} from './types.ts'

const MAX_IMPORT = 100
const MAX_DRILLS = 500
const DRAW_MOVES = 30
const MAX_TITLE = 80
const MAX_HINT = 300
const MAX_MOVES = 100
const MAX_LINE = 15

export const groupOf = (c: Category): Group =>
  (DRILL_CATEGORIES as readonly string[]).includes(c) ? 'drills' : 'endgames'

const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => (list as readonly unknown[]).includes(v)

function parseText(v: unknown, max: number): Text | null {
  const t = v as Record<string, unknown> | null
  const out = {} as Text
  for (const lang of ['uz', 'en', 'ru'] as const) {
    const s = t?.[lang]
    if (typeof s !== 'string' || !s.trim() || s.trim().length > max) return null
    out[lang] = s.trim()
  }
  return out
}

const CATEGORY_ALIASES: Record<string, Category> = {
  attack: 'attacking',
  defence: 'defending',
  defense: 'defending',
  imbalance: 'imbalances',
  mate: 'checkmates',
  'minor piece': 'minor',
}
const toCategory = (v: unknown) => {
  if (typeof v !== 'string') return v
  const s = v.trim().toLowerCase()
  return CATEGORY_ALIASES[s] ?? s
}
const toLevel = (v: unknown) => (v === 1 || v === 2 || v === 3 ? LEVELS[v - 1] : v)

export function positionError(fen: string): string | null {
  let c: Chess
  try {
    c = new Chess(fen)
  } catch (e) {
    return `Invalid FEN: ${e instanceof Error ? e.message.replace(/^Invalid FEN:\s*/, '') : 'unreadable'}`
  }
  const waiting = c.turn() === 'w' ? 'b' : 'w'
  const [king] = c.findPiece({ type: 'k', color: waiting })
  if (king && c.isAttacked(king, c.turn())) return 'Illegal position: the side not to move is in check'
  return c.isGameOver() ? 'The game is already over in this position' : null
}

function parseLine(fen: string, v: unknown): string[] | null {
  if (!Array.isArray(v) || v.length > MAX_LINE || v.length % 2 === 0) return null
  const c = new Chess(fen)
  try {
    return v.map((m) => c.move(String(m)).san)
  } catch {
    return null
  }
}

export function parseDrill(raw: unknown): ParsedDrill {
  const fail = (error: string): ParsedDrill => ({ ok: false, error })
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fail('Not an object')
  const d = raw as Record<string, unknown>
  const category = toCategory(d.category)
  const level = toLevel(d.level)
  if (!oneOf(CATEGORIES, category)) return fail(`category must be one of: ${CATEGORIES.join(', ')}`)
  if (!oneOf(GOALS, d.goal)) return fail(`goal must be one of: ${GOALS.join(', ')}`)
  if (!oneOf(LEVELS, level)) return fail(`level must be one of: ${LEVELS.join(', ')}`)
  const one = typeof d.title === 'string' ? { uz: d.title, en: d.title, ru: d.title } : d.title
  const title = parseText(one, MAX_TITLE)
  if (!title) return fail(`title needs uz, en and ru (1-${MAX_TITLE} characters each)`)
  const hint = d.hint == null ? null : parseText(d.hint, MAX_HINT)
  if (d.hint != null && !hint) return fail(`hint needs uz, en and ru (1-${MAX_HINT} characters each)`)
  const moves = d.goal === 'best' ? null : (d.moves ?? null)
  if (moves !== null && !(typeof moves === 'number' && Number.isInteger(moves) && moves >= 1 && moves <= MAX_MOVES))
    return fail(`moves must be a whole number from 1 to ${MAX_MOVES}`)
  if (typeof d.fen !== 'string') return fail('fen is missing')
  const fen = d.fen.trim()
  const error = positionError(fen)
  if (error) return fail(error)
  if (d.side != null && d.side !== fen.split(' ')[1]) return fail('side does not match the side to move in fen')
  const solution = d.goal === 'best' ? parseLine(fen, d.solution) : null
  if (d.goal === 'best' && !solution)
    return fail(`solution must be an odd number (1-${MAX_LINE}) of legal SAN moves starting from fen`)
  return { ok: true, drill: { category, goal: d.goal, level, fen, title, hint, moves, solution } }
}

export function parseImport(text: string): ParsedImport {
  let data: unknown
  try {
    data = JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/g, ''))
  } catch {
    return { ok: false, error: 'This is not valid JSON' }
  }
  const list = Array.isArray(data) ? data : [data]
  if (!list.length) return { ok: false, error: 'The list is empty' }
  if (list.length > MAX_IMPORT) return { ok: false, error: `At most ${MAX_IMPORT} drills at a time` }
  return { ok: true, items: list.map(parseDrill) }
}

export function verdict(drill: Pick<DrillInput, 'goal' | 'moves' | 'solution'>, game: Chess, user: 'w' | 'b'): Verdict {
  if (drill.goal === 'best') {
    if (game.isCheckmate() && game.turn() !== user) return 'passed'
    const line = drill.solution ?? []
    const played = game.history()
    if (played.some((m, i) => m !== line[i])) return 'failed'
    return played.length >= line.length ? 'passed' : 'playing'
  }
  if (game.isCheckmate()) return game.turn() === user ? 'failed' : 'passed'
  if (game.isDraw()) return drill.goal === 'draw' ? 'passed' : 'failed'
  const mine = Math.ceil(game.history().length / 2)
  if (drill.goal === 'win') return drill.moves !== null && mine >= drill.moves ? 'failed' : 'playing'
  return game.turn() === user && mine >= (drill.moves ?? DRAW_MOVES) ? 'limit' : 'playing'
}

export const isFeasible = (goal: Exclude<Goal, 'best'>, userWin: number) =>
  goal === 'win' ? userWin >= 70 : userWin >= 30

const keyOf = (d: DrillInput) => `${d.fen}|${d.goal}`

export function applyDrillAction(list: Drill[], action: DrillAction, newId: () => string): Drill[] | DrillError {
  if (action.action === 'add') {
    const seen = new Set(list.map(keyOf))
    const fresh: Drill[] = []
    for (const d of action.drills) {
      if (seen.has(keyOf(d))) continue
      seen.add(keyOf(d))
      fresh.push({ ...d, id: newId(), hidden: false })
    }
    if (!fresh.length) return 'duplicate'
    return list.length + fresh.length > MAX_DRILLS ? 'full' : [...list, ...fresh]
  }
  const found = list.find((d) => d.id === action.id)
  if (!found) return 'not-found'
  if (action.action === 'remove') return list.filter((d) => d !== found)
  if (action.action === 'update' && list.some((d) => d !== found && keyOf(d) === keyOf(action.drill)))
    return 'duplicate'
  const next =
    action.action === 'hide'
      ? { ...found, hidden: action.hidden }
      : { ...action.drill, id: found.id, hidden: found.hidden }
  return list.map((d) => (d === found ? next : d))
}

export function parseAction(body: unknown): DrillAction | null {
  const b = body as Record<string, unknown> | null
  if (b?.action === 'add') {
    if (!Array.isArray(b.drills) || !b.drills.length || b.drills.length > MAX_IMPORT) return null
    const drills = b.drills.map(parseDrill).flatMap((p) => (p.ok ? [p.drill] : []))
    return drills.length === b.drills.length ? { action: 'add', drills } : null
  }
  if (typeof b?.id !== 'string' || !b.id) return null
  if (b.action === 'remove') return { action: 'remove', id: b.id }
  if (b.action === 'hide' && typeof b.hidden === 'boolean') return { action: 'hide', id: b.id, hidden: b.hidden }
  if (b.action !== 'update') return null
  const parsed = parseDrill(b.drill)
  return parsed.ok ? { action: 'update', id: b.id, drill: parsed.drill } : null
}
