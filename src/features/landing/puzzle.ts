export const DRILL_PLY = [30, 32] as const
export const ANSWER = [
  ['b3', 'b8'],
  ['d1', 'd8'],
] as const

const pack = (s: string): string[] => s.match(/../g) ?? []
const moves = (o: Record<string, string>): Record<string, string[]> =>
  Object.fromEntries(Object.entries(o).map(([from, to]) => [from, pack(to)]))

export const LEGAL = [
  moves({
    g5: 'f6e7d8h6h4f4e3d2',
    b3: 'a4b4b5b6b7b8c4d5e6c3d3e3f3g3h3a3',
    a2: 'a3a4',
    c2: 'c3c4',
    f2: 'f3f4',
    g2: 'g3g4',
    h2: 'h3h4',
    c1: 'd2b1',
    d1: 'd2d3d4d5d6d7e1f1g1h1',
  }),
  moves({
    g5: 'f6e7d8h6h4f4e3d2',
    a2: 'a3a4',
    b2: 'b3b4',
    c2: 'c3c4',
    f2: 'f3f4',
    g2: 'g3g4',
    h2: 'h3h4',
    c1: 'd2b1',
    d1: 'd2d3d4d5d6d7d8e1f1g1h1',
  }),
]
