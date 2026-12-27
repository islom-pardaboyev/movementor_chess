import { CHESS_NAME } from '../landing/pending.ts'

const SUFFIXES = ['', '_', '1', '7', '_1', '01', '07', '777', '_uz', '_chess']
const LIMIT = 10

export function candidates(input: string): string[] {
  const words = input.trim().toLowerCase().split(/\s+/)
  if (words.some((w) => !/^[a-z0-9_-]+$/.test(w)) || words.join('').length < 3) return []
  const [a = '', b] = words
  const made = b
    ? [words.join(''), words.join('_'), words.join('-'), b + a, `${b}_${a}`, `${words.join('')}1`, a]
    : SUFFIXES.map((s) => a + s)
  return [...new Set(made.filter((n) => CHESS_NAME.test(n)))].slice(0, LIMIT)
}
