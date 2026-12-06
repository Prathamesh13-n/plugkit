import { useId } from 'react'
import { useTheme } from './context.js'

/** One button that flips between light and dark. The sun folds into the moon. */
export default function ThemeToggle({ className = '' }) {
  const { resolvedTheme, toggle } = useTheme()
  const maskId = useId()
  const next = resolvedTheme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className={`ts-toggle ${className}`.trim()}
      data-state={resolvedTheme}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      onClick={(event) => toggle(event.currentTarget)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <circle className="ts-cut" cx="12" cy="12" r="7" fill="black" />
        </mask>
        <circle className="ts-core" cx="12" cy="12" r="9" fill="currentColor" mask={`url(#${maskId})`} />
        <path
          className="ts-rays"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          d="M12 1.6v2M12 20.4v2M1.6 12h2M20.4 12h2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M4.6 19.4L6 18M18 6l1.4-1.4"
        />
      </svg>
    </button>
  )
}
