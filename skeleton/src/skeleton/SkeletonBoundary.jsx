import './skeleton.css'

/**
 * Shows `fallback` while loading, then fades the content in.
 *
 * @param {object}  props
 * @param {boolean} props.loading
 * @param {*}       props.fallback   Skeleton to show, built from the presets.
 * @param {string}  [props.label]    Announced to screen readers while loading.
 * @param {string}  [props.animation] "shimmer" | "pulse" | "none" for everything inside.
 */
export default function SkeletonBoundary({
  loading,
  fallback,
  label = 'Loading',
  animation,
  className = '',
  children,
}) {
  return (
    <div
      className={className}
      aria-busy={loading || undefined}
      data-skeleton-animation={animation}
    >
      {loading ? (
        <>
          <span role="status" className="skeleton-sr">{label}</span>
          {fallback}
        </>
      ) : (
        <div className="skeleton-reveal">{children}</div>
      )}
    </div>
  )
}
