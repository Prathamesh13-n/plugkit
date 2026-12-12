import { createContext, useCallback, useContext, useId, useMemo, useRef, useState } from 'react'
import './tabs.css'

const AccordionContext = createContext(null)

const toArray = (value) => (value == null || value === '' ? [] : Array.isArray(value) ? value : [value])
const slug = (value) => String(value).replace(/[^a-zA-Z0-9_-]/g, '_')

const Chevron = () => (
  <svg className="acc-chevron" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
)

/**
 * @param {object}   props
 * @param {"single"|"multiple"} [props.type]  One open item at a time, or any number.
 * @param {string|string[]} [props.value]     Controlled. A string for "single", an array for "multiple".
 * @param {string|string[]} [props.defaultValue]
 * @param {Function} [props.onValueChange]
 * @param {boolean}  [props.collapsible]      "single" only: allow closing the open item. Default true.
 * @param {number}   [props.headingLevel]     2 to 6. Default 3.
 */
export function Accordion({
  type = 'single',
  value,
  defaultValue,
  onValueChange,
  collapsible = true,
  headingLevel = 3,
  className = '',
  children,
}) {
  const baseId = useId()
  const rootRef = useRef(null)
  const [inner, setInner] = useState(() => toArray(defaultValue))
  const controlled = value !== undefined
  const open = controlled ? toArray(value) : inner

  const toggle = useCallback(
    (item) => {
      const isOpen = open.includes(item)
      let next
      if (type === 'multiple') next = isOpen ? open.filter((entry) => entry !== item) : [...open, item]
      else next = isOpen ? (collapsible ? [] : open) : [item]

      if (!controlled) setInner(next)
      onValueChange?.(type === 'multiple' ? next : (next[0] ?? ''))
    },
    [open, type, collapsible, controlled, onValueChange],
  )

  const context = useMemo(() => ({ baseId, open, toggle, headingLevel }), [baseId, open, toggle, headingLevel])

  // Arrow keys move between headings, as in the ARIA accordion pattern.
  const onKeyDown = (event) => {
    if (!event.target.matches?.('[data-acc-trigger]')) return
    const root = rootRef.current
    const items = [...root.querySelectorAll('[data-acc-trigger]:not([disabled])')].filter(
      (button) => button.closest('.acc') === root,
    )
    const index = items.indexOf(event.target)
    if (index === -1) return

    const last = items.length - 1
    let target
    if (event.key === 'ArrowDown') target = index === last ? 0 : index + 1
    else if (event.key === 'ArrowUp') target = index === 0 ? last : index - 1
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = last
    else return

    event.preventDefault()
    items[target].focus()
  }

  return (
    <AccordionContext.Provider value={context}>
      <div ref={rootRef} className={`acc ${className}`.trim()} onKeyDown={onKeyDown}>
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

/** @param {string} props.value  Unique within its accordion. */
export function AccordionItem({ value, title, disabled = false, className = '', children }) {
  const context = useContext(AccordionContext)
  if (!context) throw new Error('<AccordionItem> must be used inside <Accordion>.')
  const { baseId, open, toggle, headingLevel } = context

  const isOpen = open.includes(value)
  const Heading = `h${Math.min(Math.max(headingLevel, 2), 6)}`
  const triggerId = `${baseId}-trigger-${slug(value)}`
  const panelId = `${baseId}-panel-${slug(value)}`

  return (
    <div className={`acc-item ${className}`.trim()} data-state={isOpen ? 'open' : 'closed'}>
      <Heading className="acc-heading">
        <button
          type="button"
          id={triggerId}
          className="acc-trigger"
          data-acc-trigger
          aria-expanded={isOpen}
          aria-controls={panelId}
          disabled={disabled}
          onClick={() => toggle(value)}
        >
          <span>{title}</span>
          <Chevron />
        </button>
      </Heading>

      {/* inert keeps closed content out of the tab order and away from screen readers. */}
      <div id={panelId} role="region" aria-labelledby={triggerId} className="acc-panel" inert={!isOpen}>
        <div className="acc-clip">
          <div className="acc-body">{children}</div>
        </div>
      </div>
    </div>
  )
}
