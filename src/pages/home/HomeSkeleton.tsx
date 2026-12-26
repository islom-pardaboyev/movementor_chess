export function HeroSkeleton({ label }: { label: string }) {
  return (
    <div className="card hu-hero" role="status" aria-label={label}>
      <div className="hu-hero-top" aria-hidden="true">
        <div className="skel hu-skel-board" />
        <div className="hu-hero-side">
          <div className="skel hu-skel-title" />
          <div className="skel hu-skel-line" />
          <div className="skel hu-skel-btn" />
        </div>
      </div>
    </div>
  )
}
