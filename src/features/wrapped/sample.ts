import { WRAPPED_YEAR } from './config.ts'
import type { WrappedData } from './types.ts'

export const SAMPLE: WrappedData = {
  user: 'sardor_64',
  year: WRAPPED_YEAR,
  games: { total: 1042, win: 548, draw: 61, loss: 433, modes: { blitz: 701, rapid: 236, bullet: 105, daily: 0 } },
  hoursPerGame: 8,
  rating: null,
  time: null,
  white: null,
  black: null,
  nemesis: { name: 'knight_rider_77', win: 2, draw: 1, loss: 6 },
  bestWin: null,
  quiet: { kind: 'mates', n: 212 },
  legend: { id: 'tal', value: 41 },
  brilliant: {
    status: 'ready',
    move: {
      gameId: 'sample',
      fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16',
      from: 'b3',
      to: 'b8',
      color: 'w',
      no: 16,
      san: 'Qb8+',
      piece: 'q',
      accept: 'Nxb8',
      reply: 'Rd8#',
      outcome: 'mate',
      mate: 1,
      score: 0,
    },
  },
}
