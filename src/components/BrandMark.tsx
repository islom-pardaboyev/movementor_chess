const HEAD =
  'C90 24 78 16 64 14L54 2L52 17C45 20 40 26 37 33L12 58C9 61 9 65 11 68.5L14 74C16 77.5 20 78.5 23.5 77L33 72.5C41 74.5 50 72.5 58 66C60 76 53 82 46 87C40 91 37 95 36 100'

export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`mkx ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <rect className="mk-bg" width="100" height="100" rx="23" />
      <path className="mk-a" d={`M36 100H23A23 23 0 0 1 0 77V23A23 23 0 0 1 23 0H77A23 23 0 0 1 100 23V44${HEAD}Z`} />
      <path className="mk-l" pathLength={1} d={`M100 44${HEAD}`} />
      <path className="mk-e" d="M40 38L55 30.5L57 45L45 47Z" />
    </svg>
  )
}

export function BrandName({ className }: { className?: string }) {
  return <span className={className}>MoveMentor</span>
}
