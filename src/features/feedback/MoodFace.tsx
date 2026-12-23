import type { Mood } from './types.ts'

const MOUTH: Record<Mood, string> = {
  pos: 'M8 14s1.5 2 4 2 4-2 4-2',
  neu: 'M8 15h8',
  neg: 'M16 16s-1.5-2-4-2-4 2-4 2',
}

export function MoodFace({ mood, size = 24 }: { mood: Mood; size?: number }) {
  return (
    <svg
      className={`mood-${mood}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d={MOUTH[mood]} />
      <path d="M9 9.5h.01M15 9.5h.01" strokeWidth="2.6" />
    </svg>
  )
}
