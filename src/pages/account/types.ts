export type AccountTab = 'profile' | 'preferences' | 'chess' | 'security' | 'keyboard'

export type ChessNote = { kind: 'saved'; name: string } | { kind: 'failed'; text: string }

export type Leaving = 'out' | 'deleted' | null
