import Skeleton from './Skeleton.jsx'

// Line widths vary slightly so a paragraph does not look like a barcode.
const WIDTHS = [100, 94, 98, 88, 96]

/** A paragraph of text. The last line is shorter, like real text. */
export function SkeletonText({ lines = 3, lastLineWidth = '62%', lineHeight = 12, gap = 10, className = '' }) {
  return (
    <div className={`skeleton-stack ${className}`.trim()} style={{ gap }} aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          shape="text"
          height={lineHeight}
          width={lines > 1 && index === lines - 1 ? lastLineWidth : `${WIDTHS[index % WIDTHS.length]}%`}
        />
      ))}
    </div>
  )
}

export function SkeletonAvatar({ size = 44 }) {
  return <Skeleton shape="circle" width={size} height={size} />
}

// Fixed row heights keep the skeleton the same size as the loaded card.
const Row = ({ height, children }) => (
  <div className="skeleton-row" style={{ height }}>
    {children}
  </div>
)

/** Card with an optional cover image, a title, text lines and a footer. */
export function SkeletonCard({ image = true, lines = 2, className = '' }) {
  return (
    <div className={`skeleton-card ${className}`.trim()} aria-hidden="true">
      {image && <Skeleton className="skeleton-card__image" style={{ aspectRatio: '16 / 10' }} />}
      <div className="skeleton-card__body">
        <Row height={22}><Skeleton shape="text" height={14} width="58%" /></Row>
        {/* One block, so the gap between rows matches a real paragraph. */}
        <div>
          {Array.from({ length: lines }, (_, index) => (
            <Row key={index} height={20}>
              <Skeleton shape="text" height={10} width={index === lines - 1 ? '72%' : '100%'} />
            </Row>
          ))}
        </div>
        <div className="skeleton-card__footer">
          <Skeleton shape="pill" width={84} height={24} />
          <Skeleton shape="text" width={52} height={10} />
        </div>
      </div>
    </div>
  )
}

/** Rows with an avatar, two lines of text and a trailing badge. */
export function SkeletonList({ count = 4, avatar = true, className = '' }) {
  return (
    <div className={`skeleton-list ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="skeleton-list__item">
          {avatar && <Skeleton shape="circle" width={40} height={40} />}
          <div className="skeleton-list__text">
            <Row height={20}><Skeleton shape="text" height={12} width={`${[46, 58, 40, 52][index % 4]}%`} /></Row>
            <Row height={16}><Skeleton shape="text" height={9} width={`${[28, 34, 24, 30][index % 4]}%`} /></Row>
          </div>
          <Skeleton shape="pill" width={56} height={24} />
        </div>
      ))}
    </div>
  )
}

/** A header row followed by body rows. Columns share the width unevenly. */
export function SkeletonTable({ rows = 5, columns = 4, className = '' }) {
  const template = { gridTemplateColumns: `1.6fr ${'1fr '.repeat(columns - 1)}`.trim() }
  return (
    <div className={`skeleton-table ${className}`.trim()} aria-hidden="true">
      <div className="skeleton-table__row skeleton-table__row--head" style={template}>
        {Array.from({ length: columns }, (_, column) => (
          <Skeleton key={column} shape="text" height={9} width={`${[44, 52, 40, 48][column % 4]}%`} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="skeleton-table__row" style={template}>
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton
              key={column}
              shape="text"
              height={11}
              width={`${[70, 55, 62, 48, 66, 58][(row * 3 + column * 2) % 6]}%`}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
