export function GamesSkeleton({ label, rows = 6 }: { label: string; rows?: number }) {
  return (
    <div className="gm-wait" role="status">
      <p>
        <span className="gm-ring" aria-hidden="true" />
        {label}
      </p>
      <div className="card gm-list" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="gm-row">
            <div className="skel gm-thumb" />
            <div className="gm-main gm-skel">
              <div className="skel" style={{ width: '60%', height: 16 }} />
              <div className="skel" style={{ width: '40%', height: 12 }} />
            </div>
            <div className="gm-rb">
              <div className="skel" style={{ width: '100%', height: 60, borderRadius: 10 }} />
            </div>
            <div className="skel gm-go" style={{ height: 44, borderRadius: 11 }} />
          </div>
        ))}
      </div>
    </div>
  )
}
