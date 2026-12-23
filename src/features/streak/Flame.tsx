export function Flame({ size = 24, live = false }: { size?: number; live?: boolean }) {
  return (
    <svg className={`flame${live ? ' live' : ''}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        className="flame-out"
        d="M12 1.5c.8 4.2 6 6.5 6 12.2a6 6 0 0 1-12 0c0-3 1.5-4.7 3-6 .2 2 .9 3.2 1.9 3.4C10.8 7.9 10.4 4.6 12 1.5Z"
      />
      <path className="flame-in" d="M12 12c.4 1.9 2.7 2.6 2.7 4.7a2.7 2.7 0 0 1-5.4 0c0-1.9 1.7-2.8 2.7-4.7Z" />
    </svg>
  )
}
