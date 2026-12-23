export const LEGAL_KINDS = ['privacy', 'terms', 'cookies'] as const
export type LegalKind = (typeof LEGAL_KINDS)[number]
