import { useId } from 'react'
import './tide.css'

// One wavelength is 180 units, so sliding by 180 loops seamlessly.
const wave = (height) =>
  `M-360 0 ${`q45 ${-height} 90 0 t90 0 `.repeat(6)}V260 H-360 Z`

const BUBBLES = [
  { x: 62, r: 2.5, delay: 0 },
  { x: 108, r: 1.5, delay: -1.8 },
  { x: 156, r: 3, delay: -3.1 },
  { x: 197, r: 2, delay: -0.9 },
  { x: 244, r: 1.5, delay: -2.4 },
  { x: 296, r: 2.5, delay: -4 },
]

/** The percentage itself, filling with layered moving water. */
export default function TideNumeral({ percent }) {
  const clipId = useId()
  const textProps = { x: 180, y: 160, textAnchor: 'middle', className: 'tide-digits' }

  return (
    <svg className="tide" viewBox="0 0 360 200" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <text {...textProps}>{percent}<tspan className="tide-unit" dx="6">%</tspan></text>
        </clipPath>
      </defs>

      <text {...textProps} className="tide-digits tide-outline">{percent}<tspan className="tide-unit" dx="6">%</tspan></text>

      <g clipPath={`url(#${clipId})`}>
        <rect width="360" height="200" className="tide-empty" />
        <g className="tide-level">
          <path d={wave(22)} className="tide-wave tide-wave--back" />
          <path d={wave(16)} className="tide-wave tide-wave--middle" />
          <path d={wave(11)} className="tide-wave tide-wave--front" />
        </g>
        {BUBBLES.map((b) => (
          <circle
            key={b.x}
            cx={b.x}
            cy="185"
            r={b.r}
            className="tide-bubble"
            style={{ animationDelay: `${b.delay}s` }}
          />
        ))}
      </g>
    </svg>
  )
}
