import './GamesStats.css'

export function GamesStatsSkeleton() {
  return (
    <div className="gm-kpis" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="card gm-kpi">
          <div className="skel" style={{ width: '50%', height: 14 }} />
          <div className="skel" style={{ width: '70%', height: 32, marginTop: 10 }} />
        </div>
      ))}
    </div>
  )
}
