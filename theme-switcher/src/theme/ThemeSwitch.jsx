import { useRef } from 'react'
import { useTheme } from './context.js'
import { MoonIcon, SunIcon, SystemIcon } from './icons.jsx'

const OPTIONS = [
  { value: 'light', label: 'Light', Icon: SunIcon },
  { value: 'system', label: 'System', Icon: SystemIcon },
  { value: 'dark', label: 'Dark', Icon: MoonIcon },
]

/**
 * Light, System or Dark, as one control with a sliding thumb.
 * @param {object}  props
 * @param {boolean} [props.showLabels] Show the words next to the icons.
 */
export default function ThemeSwitch({ showLabels = false, className = '' }) {
  const { theme, setTheme } = useTheme()
  const buttons = useRef([])
  const index = OPTIONS.findIndex((option) => option.value === theme)

  // Arrow keys move and select, as radio buttons do.
  const onKeyDown = (event) => {
    const last = OPTIONS.length - 1
    let target
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = index === last ? 0 : index + 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = index <= 0 ? last : index - 1
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = last
    else return
    event.preventDefault()
    buttons.current[target]?.focus()
    setTheme(OPTIONS[target].value, { origin: buttons.current[target] })
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={`ts-switch ${className}`.trim()}
      data-labels={showLabels || undefined}
      style={{ '--index': Math.max(index, 0) }}
    >
      <span className="ts-thumb" aria-hidden="true" />
      {OPTIONS.map(({ value, label, Icon }, position) => (
        <button
          key={value}
          ref={(node) => { buttons.current[position] = node }}
          type="button"
          role="radio"
          aria-checked={position === index}
          aria-label={label}
          title={label}
          tabIndex={position === index ? 0 : -1}
          className="ts-option"
          onClick={(event) => setTheme(value, { origin: event.currentTarget })}
          onKeyDown={onKeyDown}
        >
          <Icon />
          {showLabels && <span>{label}</span>}
        </button>
      ))}
    </div>
  )
}
