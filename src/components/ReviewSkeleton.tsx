import { Header } from './Header.tsx'

export function ReviewSkeleton({ label }: { label: string }) {
  return (
    <div className="page" aria-busy="true">
      <Header />
      <main className="rv rv-game" role="status" aria-label={label}>
        <div className="rv-board">
          <div className="skel" style={{ aspectRatio: '1', borderRadius: 12 }} />
          <div className="skel" style={{ height: 48, borderRadius: 12 }} />
        </div>
        <div className="rv-side">
          {[40, 340, 48, 160, 120].map((h, i) => (
            <div key={i} className="skel" style={{ height: h, borderRadius: 12 }} />
          ))}
        </div>
      </main>
    </div>
  )
}
