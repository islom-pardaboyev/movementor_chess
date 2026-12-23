export function AdminSkeleton({ rows = 4, height = 72 }: { rows?: number; height?: number }) {
  return (
    <div className="adm-skel" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skel" style={{ height }} aria-hidden="true" />
      ))}
    </div>
  )
}
