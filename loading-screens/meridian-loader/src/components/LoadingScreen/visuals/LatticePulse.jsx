import './lattice.css'

const SIZE = 11
const MIDDLE = (SIZE - 1) / 2

// Cells ordered from the centre outwards, sweeping by angle within each ring.
const CELLS = Array.from({ length: SIZE * SIZE }, (_, index) => {
  const x = (index % SIZE) - MIDDLE
  const y = Math.floor(index / SIZE) - MIDDLE
  const distance = Math.hypot(x, y)
  return { index, distance, order: Math.round(distance) * 10 + Math.atan2(y, x) }
})

const RANKS = new Map(
  [...CELLS].sort((a, b) => a.order - b.order).map((cell, rank) => [cell.index, rank]),
)

/** A grid of tiles that ripples outward and ignites as progress grows. */
export default function LatticePulse({ percent }) {
  const litCount = Math.round((percent / 100) * CELLS.length)

  return (
    <div className="lattice" style={{ '--size': SIZE }} aria-hidden="true">
      {CELLS.map(({ index, distance }) => (
        <span
          key={index}
          className="lattice-cell"
          style={{ '--wave-delay': `${(distance * 0.19 - 2.4).toFixed(2)}s` }}
        >
          <i data-lit={RANKS.get(index) < litCount} />
        </span>
      ))}
    </div>
  )
}
