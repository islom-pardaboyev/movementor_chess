import type { NavName } from './types.ts'

const SHAPES: Record<NavName, readonly [line: string, fill: string]> = {
  home: [
    'M3.5 10.5 12 3.500l8.500 7V19a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 19zM9.500 20.500V14h5v6.500',
    'M3.5 10.500 12 3.500l8.500 7v10h-17z',
  ],
  games: [
    'M6 3.500h12A2.500 2.500 0 0 1 20.500 6v12a2.500 2.500 0 0 1-2.500 2.500H6A2.500 2.500 0 0 1 3.500 18V6A2.500 2.500 0 0 1 6 3.500zM12 3.500v17M3.500 12h17',
    'M3.500 3.500H12V12H3.500zM12 12h8.500v8.500H12z',
  ],
  train: [
    'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8z',
    'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18z',
  ],
  messages: [
    'M6 4.500h12A2.500 2.500 0 0 1 20.500 7v7a2.500 2.500 0 0 1-2.500 2.500h-6l-4.500 4v-4H6A2.500 2.500 0 0 1 3.500 14V7A2.500 2.500 0 0 1 6 4.500zM8.500 10.500h7',
    'M3.500 4.500h17v12H12l-4.500 4v-4h-4z',
  ],
  wrapped: [
    'M7.500 3h9A1.500 1.500 0 0 1 18 4.500v15a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 19.500v-15A1.500 1.500 0 0 1 7.500 3zM12 8.500l1.100 2.300 2.500.300-1.800 1.700.500 2.500-2.300-1.200-2.300 1.200.500-2.500-1.800-1.700 2.500-.300z',
    'M6 3h12v18H6z',
  ],
}

export function NavIcon({ name }: { name: NavName }) {
  const [line, fill] = SHAPES[name]
  return (
    <svg
      className="sb-i"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path className="sb-duo" d={fill} fill="currentColor" stroke="none" />
      <path d={line} />
    </svg>
  )
}
