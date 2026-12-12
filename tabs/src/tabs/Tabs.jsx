import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import './tabs.css'

const TabsContext = createContext(null)

function useTabs() {
  const context = useContext(TabsContext)
  if (!context) throw new Error('Tab components must be used inside <Tabs>.')
  return context
}

const slug = (value) => String(value).replace(/[^a-zA-Z0-9_-]/g, '_')

/**
 * @param {object}   props
 * @param {string}   [props.value]          Controlled value.
 * @param {string}   [props.defaultValue]   Starting tab. Defaults to the first enabled tab.
 * @param {Function} [props.onValueChange]
 * @param {"horizontal"|"vertical"} [props.orientation]
 * @param {"auto"|"manual"} [props.activation]  "auto" opens a tab as soon as an arrow key reaches it.
 *                                              "manual" waits for Enter or Space.
 * @param {boolean}  [props.keepMounted]    Keep hidden panels in the page, so their state survives.
 */
export function Tabs({
  value,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  activation = 'auto',
  keepMounted = false,
  className = '',
  children,
}) {
  const baseId = useId()
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner

  const select = useCallback(
    (next) => {
      if (!controlled) setInner(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange],
  )

  const context = useMemo(
    () => ({ baseId, value: current, select, orientation, activation, keepMounted }),
    [baseId, current, select, orientation, activation, keepMounted],
  )

  return (
    <TabsContext.Provider value={context}>
      <div className={`tabs ${className}`.trim()} data-orientation={orientation}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

/**
 * @param {object} props
 * @param {string} props.label        Accessible name for the group of tabs.
 * @param {"line"|"pill"} [props.variant]
 */
export function TabList({ label, variant = 'line', className = '', children }) {
  const { value, select, orientation, activation } = useTabs()
  const listRef = useRef(null)
  const indicatorRef = useRef(null)

  const place = useCallback(() => {
    const list = listRef.current
    const indicator = indicatorRef.current
    if (!list || !indicator) return
    const active = list.querySelector('[role="tab"][aria-selected="true"]')
    if (!active) {
      indicator.dataset.visible = 'false'
      return
    }
    indicator.style.setProperty('--x', `${active.offsetLeft}px`)
    indicator.style.setProperty('--y', `${active.offsetTop}px`)
    indicator.style.setProperty('--w', `${active.offsetWidth}px`)
    indicator.style.setProperty('--h', `${active.offsetHeight}px`)
    indicator.dataset.visible = 'true'
    // The first placement jumps into position; later ones glide.
    if (!indicator.dataset.ready) requestAnimationFrame(() => { indicator.dataset.ready = 'true' })

    // Keep the active tab in view when the list scrolls.
    const { offsetLeft: left, offsetWidth: width, offsetTop: top, offsetHeight: height } = active
    if (left < list.scrollLeft) list.scrollLeft = left
    else if (left + width > list.scrollLeft + list.clientWidth) list.scrollLeft = left + width - list.clientWidth
    if (top < list.scrollTop) list.scrollTop = top
    else if (top + height > list.scrollTop + list.clientHeight) list.scrollTop = top + height - list.clientHeight
  }, [])

  useLayoutEffect(place, [place, value, orientation, variant, children])

  // Re-measure when tabs change size: a font loads, the window resizes.
  useEffect(() => {
    const list = listRef.current
    const observer = new ResizeObserver(place)
    observer.observe(list)
    list.querySelectorAll('[role="tab"]').forEach((tab) => observer.observe(tab))
    document.fonts?.ready.then(place)
    return () => observer.disconnect()
  }, [place])

  // No defaultValue: open the first enabled tab.
  useEffect(() => {
    if (value !== undefined) return
    const first = listRef.current.querySelector('[role="tab"]:not([disabled])')
    if (first) select(first.dataset.value)
  }, [value, select])

  const onKeyDown = (event) => {
    const horizontal = orientation === 'horizontal'
    const items = [...listRef.current.querySelectorAll('[role="tab"]:not([disabled])')]
    const index = items.indexOf(event.target.closest('[role="tab"]'))
    if (index === -1) return

    const last = items.length - 1
    let target
    if (event.key === (horizontal ? 'ArrowRight' : 'ArrowDown')) target = index === last ? 0 : index + 1
    else if (event.key === (horizontal ? 'ArrowLeft' : 'ArrowUp')) target = index === 0 ? last : index - 1
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = last
    else return

    event.preventDefault()
    items[target].focus()
    if (activation === 'auto') select(items[target].dataset.value)
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      className={`tabs-list ${className}`.trim()}
      data-variant={variant}
      onKeyDown={onKeyDown}
    >
      <span ref={indicatorRef} className="tabs-indicator" data-visible="false" aria-hidden="true" />
      {children}
    </div>
  )
}

/** @param {string} props.value  A string, matching a <TabPanel value>. */
export function Tab({ value, disabled = false, className = '', children }) {
  const { baseId, value: current, select } = useTabs()
  const selected = current === value
  return (
    <button
      type="button"
      role="tab"
      id={`${baseId}-tab-${slug(value)}`}
      aria-selected={selected}
      aria-controls={`${baseId}-panel-${slug(value)}`}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      data-value={value}
      className={`tabs-tab ${className}`.trim()}
      onClick={() => select(value)}
    >
      {children}
    </button>
  )
}

export function TabPanel({ value, className = '', children }) {
  const { baseId, value: current, keepMounted } = useTabs()
  const selected = current === value
  if (!selected && !keepMounted) return null
  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${slug(value)}`}
      aria-labelledby={`${baseId}-tab-${slug(value)}`}
      hidden={!selected}
      tabIndex={0}
      className={`tabs-panel ${className}`.trim()}
    >
      {children}
    </div>
  )
}
