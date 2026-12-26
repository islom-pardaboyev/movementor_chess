import { climbed, isQuiet } from './deck.ts'
import type { CardId, WrappedData } from './types.ts'

export const STEMS = ['pad', 'keys', 'bass', 'drums', 'lead'] as const
export type Stem = (typeof STEMS)[number]
export type Mood = Record<Stem, number> & { tone: number }

export const BPM = 112
export const BARS = 8
export const STEPS = 16
export const BEAT = 60 / BPM
export const STEP = BEAT / 4
export const LOOP = BARS * 4 * BEAT

const OPEN = 18000
const mood = (pad: number, keys: number, bass: number, drums: number, lead: number, tone = OPEN): Mood => ({
  pad,
  keys,
  bass,
  drums,
  lead,
  tone,
})

const FULL = mood(0.7, 1, 1, 1, 1)
const HUSH = mood(1, 0, 0, 0, 0, 420)
const SOFT = mood(1, 0.8, 0.5, 0, 0.8, 6000)

const MOODS: Record<CardId, Mood> = {
  intro: mood(1, 1, 0, 0, 0),
  total: mood(0.8, 1, 0.9, 0.9, 0),
  time: mood(1, 0.7, 0.6, 0, 0.5, 1500),
  piece: mood(0.6, 1, 1, 1, 0),
  square: mood(0.8, 1, 0.9, 0.9, 0),
  opening: mood(0.6, 1, 1, 1, 0),
  think: mood(1, 0, 0.5, 0.4, 0, 900),
  comeback: FULL,
  rivals: mood(1, 0, 1, 0.8, 0, 650),
  mates: mood(1, 0.6, 1, 0.9, 1),
  brilliant: FULL,
  rating: FULL,
  style: mood(1, 0.6, 1, 0.9, 1),
  summary: FULL,
}

export function moodOf(id: CardId, d: WrappedData, hushed: boolean): Mood {
  if (id === 'brilliant') return hushed || d.brilliant.status === 'searching' ? HUSH : isQuiet(d) ? SOFT : FULL
  if (id === 'rating' && !climbed(d)) return SOFT
  return MOODS[id]
}

export interface Note {
  at: number
  midi: number
  steps: number
  gain: number
}

export const CHORDS = [
  { root: 41, tones: [57, 60, 64, 67] },
  { root: 43, tones: [59, 62, 64, 67] },
  { root: 40, tones: [55, 59, 62, 67] },
  { root: 45, tones: [57, 60, 64, 67] },
  { root: 41, tones: [57, 60, 64, 69] },
  { root: 43, tones: [59, 62, 67, 71] },
  { root: 48, tones: [60, 64, 67, 71] },
  { root: 43, tones: [60, 62, 65, 67] },
]

const MELODY: [step: number, midi: number, steps: number][][] = [
  [
    [4, 76, 2],
    [6, 79, 2],
    [8, 81, 4],
    [12, 79, 4],
  ],
  [
    [0, 76, 4],
    [4, 74, 2],
    [6, 76, 6],
  ],
  [
    [4, 74, 2],
    [6, 76, 2],
    [8, 79, 4],
    [12, 76, 4],
  ],
  [
    [0, 72, 4],
    [6, 69, 2],
    [8, 72, 6],
  ],
  [
    [4, 76, 2],
    [6, 79, 2],
    [8, 81, 4],
    [12, 84, 4],
  ],
  [
    [0, 83, 4],
    [4, 79, 4],
    [8, 74, 6],
  ],
  [
    [0, 76, 4],
    [6, 79, 2],
    [8, 84, 6],
  ],
  [
    [0, 81, 4],
    [4, 79, 4],
    [8, 74, 4],
    [12, 79, 4],
  ],
]

const STABS: [step: number, steps: number, gain: number][] = [
  [0, 3, 1],
  [3, 2, 0.6],
  [6, 3, 0.85],
  [11, 2, 0.6],
  [14, 2, 0.75],
]
const LINE: [step: number, up: number, steps: number, gain: number][] = [
  [0, 0, 3, 1],
  [3, 0, 2, 0.7],
  [6, 12, 2, 0.8],
  [8, 0, 2, 0.9],
  [11, 7, 2, 0.7],
  [14, 12, 2, 0.75],
]

const bars = Array.from({ length: BARS }, (_, bar) => bar)
const start = (bar: number, step: number) => bar * STEPS + step

export const NOTES: Record<Exclude<Stem, 'drums'>, Note[]> = {
  pad: bars.flatMap((bar) => CHORDS[bar]!.tones.map((midi) => ({ at: start(bar, 0), midi, steps: STEPS, gain: 1 }))),
  keys: bars.flatMap((bar) =>
    STABS.flatMap(([step, steps, gain]) =>
      CHORDS[bar]!.tones.map((midi) => ({ at: start(bar, step), midi: midi + 12, steps, gain })),
    ),
  ),
  bass: bars.flatMap((bar) =>
    LINE.map(([step, up, steps, gain]) => ({ at: start(bar, step), midi: CHORDS[bar]!.root - 12 + up, steps, gain })),
  ),
  lead: bars.flatMap((bar) =>
    MELODY[bar]!.map(([step, midi, steps]) => ({ at: start(bar, step), midi, steps, gain: 1 })),
  ),
}

export type Drum = 'kick' | 'clap' | 'open' | 'closed'
const every = (n: number, from = 0) => Array.from({ length: Math.ceil((STEPS - from) / n) }, (_, i) => from + i * n)

export const DRUMS: { at: number; drum: Drum; gain: number }[] = bars.flatMap((bar) => [
  ...every(4).map((step) => ({ at: start(bar, step), drum: 'kick' as const, gain: 1 })),
  ...every(8, 4).map((step) => ({ at: start(bar, step), drum: 'clap' as const, gain: 1 })),
  ...every(4, 2).map((step) => ({ at: start(bar, step), drum: 'open' as const, gain: 1 })),
  ...every(1).map((step) => ({ at: start(bar, step), drum: 'closed' as const, gain: step % 2 ? 0.45 : 0.8 })),
  ...(bar % 4 === 3 ? [{ at: start(bar, 14), drum: 'kick' as const, gain: 0.8 }] : []),
  ...(bar === BARS - 1 ? [13, 15].map((step) => ({ at: start(bar, step), drum: 'clap' as const, gain: 0.55 })) : []),
])
