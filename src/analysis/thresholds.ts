export const THRESHOLDS = {
  excellent: 1,
  good: 2,
  inaccuracy: 5,
  mistake: 20,
} as const

export const BRILLIANT = {
  maxLoss: 1,
  maxWinBefore: 80,
  minWinAfter: 40,
  minSacrifice: 3,
} as const

export const GREAT = {
  minGap: 12,
  maxWinBefore: 85,
} as const

export const TRICKY = { minGap: 8 } as const

export const MISS = { oppLoss: 10, minWinBefore: 50 } as const
