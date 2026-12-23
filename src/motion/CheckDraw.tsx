export function CheckDraw({ size }: { size: number }) {
  return (
    <svg
      className="draw-check"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10.5" pathLength="1" transform="rotate(-90 12 12)" />
      <path d="M7.5 12.5l3 3 6-6.5" pathLength="1" />
    </svg>
  )
}
