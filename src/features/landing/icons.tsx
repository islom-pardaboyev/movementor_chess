const stroke = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export const Tick = () => (
  <svg className="tick" {...stroke} strokeWidth="3">
    <path className="draw" d="M5 12l5 5 9-10" />
  </svg>
)

export const Line = ({ d, size = 20, width = 2 }: { d: string; size?: number; width?: number }) => (
  <svg width={size} height={size} {...stroke} strokeWidth={width}>
    <path d={d} />
  </svg>
)

export const Solid = ({ d }: { d: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
)
