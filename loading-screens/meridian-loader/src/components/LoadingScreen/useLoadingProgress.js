import { useEffect, useRef, useState } from 'react'

// [time, progress] pairs for the simulated load: quick start, a short
// settle in the middle, and a confident finish.
const TIMELINE = [
  [0, 0],
  [0.08, 0],
  [0.3, 31],
  [0.45, 44],
  [0.67, 72],
  [0.82, 84],
  [1, 100],
]

const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n))
const smoothstep = (t) => t * t * (3 - 2 * t)

function sampleTimeline(t) {
  for (let i = 1; i < TIMELINE.length; i += 1) {
    const [t1, p1] = TIMELINE[i]
    if (t <= t1) {
      const [t0, p0] = TIMELINE[i - 1]
      // Blend linear and eased motion so progress never visibly stalls.
      const local = (t - t0) / (t1 - t0)
      const eased = (local + smoothstep(local)) / 2
      return p0 + (p1 - p0) * eased
    }
  }
  return 100
}

/** Writes continuous values to CSS variables, bypassing React re-renders. */
function paint(node, value) {
  const ratio = value / 100
  node.style.setProperty('--progress', ratio.toFixed(5))
  // Width of the sphere at the current fill height (0 at the poles, 1 mid-way).
  node.style.setProperty('--chord', (2 * Math.sqrt(ratio * (1 - ratio))).toFixed(5))
}

/**
 * Animates progress every frame, but only re-renders when the whole-number
 * percentage changes.
 */
export default function useLoadingProgress(ref, { progress, duration }) {
  const [percent, setPercent] = useState(0)
  const valueRef = useRef(0)
  const targetRef = useRef(progress)
  const isControlled = progress !== undefined

  useEffect(() => {
    targetRef.current = progress
  }, [progress])

  useEffect(() => {
    let frame
    let start
    let previous

    const tick = (now) => {
      start ??= now
      const delta = Math.min(now - (previous ?? now), 64)
      previous = now

      let next
      if (isControlled) {
        // Glide toward the real value, independent of frame rate.
        const target = clamp(Number(targetRef.current) || 0)
        next = valueRef.current + (target - valueRef.current) * (1 - Math.exp(-delta / 220))
        if (Math.abs(target - next) < 0.05) next = target
      } else {
        next = sampleTimeline(clamp((now - start) / duration, 0, 1))
      }

      // Progress should never run backwards.
      next = Math.max(valueRef.current, next)
      valueRef.current = next

      if (ref.current) paint(ref.current, next)
      setPercent(Math.floor(next))

      if (next < 100) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [ref, duration, isControlled])

  return percent
}
