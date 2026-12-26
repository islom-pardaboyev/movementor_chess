const PATHS = {
  prev: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',
  sound: 'M4 10v4h4l5 4V6L8 10ZM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  mute: 'M4 10v4h4l5 4V6L8 10ZM17 9l5 6M22 9l-5 6',
  play: 'M7 4.5v15l13-7.5z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  full: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
  close: 'M6 6l12 12M18 6L6 18',
  copy: 'M9 9h10v10a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1ZM5 15V5a1 1 0 0 1 1-1h9',
  retry: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 12l5 5 9-10',
}

export function Stroke({ name, size = 20 }: { name: keyof typeof PATHS; size?: number }) {
  const filled = name === 'play' || name === 'pause'
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
