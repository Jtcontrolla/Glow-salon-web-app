import Button from './Button'

// Grey placeholder cards shown while services load.
export function ServiceCardSkeletons({ count = 3, compact = false }) {
  return Array.from({ length: count }, (_, i) => (
    <div className={`service-card skeleton ${compact ? 'service-card-compact' : ''}`} key={i} aria-hidden>
      <div className="service-card-img" />
      <div className="service-card-body">
        <span className="skeleton-line w-60" />
        <span className="skeleton-line" />
        <span className="skeleton-line w-80" />
        <span className="skeleton-line w-40" />
      </div>
    </div>
  ))
}

// Friendly box shown when services fail to load.
export function LoadError({ message, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <p>{message}</p>
      {onRetry && <Button type="button" variant="outline" onClick={onRetry}>Try again</Button>}
    </div>
  )
}
