import css from '../../../styles/pieces.css?raw'

export type PieceCode = `${'w' | 'b'}${'p' | 'n' | 'b' | 'r' | 'q' | 'k'}`

export const PIECE = Object.fromEntries(
  [...css.matchAll(/\.pc-([wb][pnbrqk])\s*\{\s*background-image:\s*url\('([^']+)'\)/g)].map((m) => [m[1], m[2]]),
) as Record<PieceCode, string>
