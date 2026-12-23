import { Chess } from 'chess.js'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { positionKey } from '../src/analysis/position-key.ts'

const dir = process.argv[2]
if (!dir) throw new Error('usage: node scripts/build-openings.mjs <dir>')

const positions = new Set()
const names = new Map()
for (const file of ['a', 'b', 'c', 'd', 'e']) {
  const rows = readFileSync(join(dir, `${file}.tsv`), 'utf8')
    .trim()
    .split('\n')
    .slice(1)
  for (const row of rows) {
    const [, name, pgn] = row.split('\t')
    const c = new Chess()
    for (const san of pgn.split(' ').filter((t) => !/^\d+\.$/.test(t))) {
      c.move(san)
      positions.add(positionKey(c.fen()))
    }
    names.set(positionKey(c.fen()), name.trim())
  }
}

writeFileSync(
  new URL('../src/analysis/openings.data.ts', import.meta.url),
  `// Avtomatik yaratilgan (scripts/build-openings.mjs), qölda tahrirlamang. Manba: lichess-org/chess-openings (CC0).
export const POSITIONS = ${JSON.stringify([...positions].join(' '))}

export const NAMES = ${JSON.stringify([...names].map(([k, n]) => `${k}\t${n}`).join('\n'))}
`,
)
console.log(`${names.size} openings, ${positions.size} positions`)
