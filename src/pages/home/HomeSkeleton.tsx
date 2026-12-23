export function LastGameSkeleton({ label }: { label: string }) {
  return (
    <div className="hu-last-body" role="status" aria-label={label}>
      <div className="skel hu-board hu-skel-board" aria-hidden="true" />
      <div className="hu-last-info" aria-hidden="true">
        <div className="skel hu-skel-title" />
        <div className="skel hu-skel-line" />
        <div className="hu-actions">
          <div className="skel hu-skel-btn" />
          <div className="skel hu-skel-btn" />
        </div>
      </div>
    </div>
  )
}
