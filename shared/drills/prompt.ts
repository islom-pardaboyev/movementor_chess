import { CATEGORIES, GOALS, LEVELS } from './types.ts'

export const PROMPT_EXAMPLE = {
  category: 'pawn',
  goal: 'win',
  level: 'beginner',
  fen: '4k3/8/4K3/8/8/8/4P3/8 w - - 0 1',
  title: { uz: 'Şoh piyoda oldida', en: 'King in front of the pawn', ru: 'Король впереди пешки' },
  hint: { uz: 'Zaxira yurişdan foydalaning.', en: 'Use your spare pawn move.', ru: 'Используйте запасной ход.' },
  moves: null,
}

export const aiPrompt = `Create 10 chess training positions. Reply with a JSON array only, no other text.

Each item looks like this:
${JSON.stringify(PROMPT_EXAMPLE, null, 2)}

Rules:
- category: one of ${CATEGORIES.join(', ')}
- goal: one of ${GOALS.join(', ')} (see "best" below); level: one of ${LEVELS.join(', ')}
- checkmates covers the basic mates against a lone king: queen, rook, two bishops, and bishop + knight. Keep moves null for bishop + knight (it can take over 30 moves). For bishop + knight, start with the attacking king close to the lone king, which is already on the edge; otherwise the engine check rejects it.
- fen: a legal position with exactly one king per side, that is not already over. The side to move is the player; the computer plays the other side.
- The goal must really be achievable with best play.
- title and hint: Uzbek (Latin), English and Russian. hint may be null.
- moves: null, or a limit on the player's moves (win: mate within it; draw: survive that long).
- goal "best" is a tactics puzzle: add "solution", the moves in SAN as [player, reply, player, ...], an odd number of them. Each player move must be the ONLY good move (or mate), checked by an engine. Example: "fen": "5r1k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1", "solution": ["Qg8+", "Rxg8", "Nf7#"]
- Use your own positions and wording, do not copy another site's set.`
