import { useState } from 'react'
import './skeleton.css'

export const DURATION = 1800 // one sweep, in ms. Matches --skeleton-duration.

const unit = (value) => (typeof value === 'number' ? `${value}px` : value)

// Every skeleton starts at the same point of the cycle, wherever and whenever
// it mounts. A negative delay equal to the global time keeps them in step.
function phase() {
  const now =
    typeof document === 'undefined' ? 0 : (document.timeline?.currentTime ?? performance.now())
  return `${-(Number(now) % DURATION)}ms`
}

/**
 * The building block. Size it to match the content it stands in for.
 *
 * @param {object}        props
 * @param {number|string} [props.width]     Number = px. Default: fills the row.
 * @param {number|string} [props.height]    Number = px.
 * @param {string}        [props.shape]     "rect" | "circle" | "pill" | "text"
 * @param {string}        [props.animation] "shimmer" | "pulse" | "none"
 */
export default function Skeleton({
  width,
  height,
  shape = 'rect',
  animation,
  className = '',
  style,
  ...rest
}) {
  const [delay] = useState(phase)

  return (
    <span
      className={`skeleton ${className}`.trim()}
      data-shape={shape}
      data-animation={animation}
      aria-hidden="true"
      style={{ width: unit(width), height: unit(height), '--skeleton-delay': delay, ...style }}
      {...rest}
    />
  )
}
