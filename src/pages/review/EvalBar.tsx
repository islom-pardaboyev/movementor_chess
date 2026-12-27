import { useT } from '../../i18n/index.tsx'

export function EvalBar({ whitePct, flipped, text }: { whitePct: number; flipped: boolean; text: string }) {
  const { t: T } = useT()
  const t = T.review
  const whiteAhead = whitePct >= 50
  return (
    <div className="evalbar" role="img" aria-label={`${t.eval}: ${text}`}>
      <div
        className="evalfill"
        style={{ '--pct': `${whitePct}%`, [flipped ? 'top' : 'bottom']: 0 } as React.CSSProperties}
      />
      <span
        className={`evalnum num ${whiteAhead ? 'on-white' : 'on-black'}`}
        style={whiteAhead !== flipped ? { bottom: 4 } : { top: 4 }}
      >
        {text}
      </span>
    </div>
  )
}
