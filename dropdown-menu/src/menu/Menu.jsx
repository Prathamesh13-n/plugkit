import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './menu.css'

export const EXIT_MS = 140 // keep in step with the exit animation in menu.css

const MenuContext = createContext(null)

function useMenu() {
  const context = useContext(MenuContext)
  if (!context) throw new Error('Menu parts must be used inside <Menu>.')
  return context
}

const ITEMS = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]'
const enabledItems = (list) => [...list.querySelectorAll(ITEMS)].filter((item) => item.getAttribute('aria-disabled') !== 'true')

/**
 * Wrap a <MenuButton> and a <MenuList>.
 * @param {boolean}  [props.open]          Control it from outside.
 * @param {Function} [props.onOpenChange]
 */
export function Menu({ open: controlledOpen, onOpenChange, children }) {
  const [inner, setInner] = useState(false)
  const controlled = controlledOpen !== undefined
  const open = controlled ? controlledOpen : inner

  const triggerRef = useRef(null)
  const focusTarget = useRef('first')
  const listId = useId()
  const triggerId = useId()

  const setOpen = useCallback(
    (next, focus = 'first') => {
      focusTarget.current = focus
      if (!controlled) setInner(next)
      onOpenChange?.(next)
    },
    [controlled, onOpenChange],
  )

  // Focus goes back to the button unless the person clicked somewhere else.
  const close = useCallback(
    (returnFocus = true) => {
      setOpen(false)
      if (returnFocus) triggerRef.current?.focus()
    },
    [setOpen],
  )

  const context = useMemo(
    () => ({ open, setOpen, close, triggerRef, focusTarget, listId, triggerId }),
    [open, setOpen, close, listId, triggerId],
  )

  return <MenuContext.Provider value={context}>{children}</MenuContext.Provider>
}

/** The button that opens the menu. Takes any button props. */
export function MenuButton({ className = '', children, onClick, onKeyDown, ...rest }) {
  const { open, setOpen, triggerRef, listId, triggerId } = useMenu()

  return (
    <button
      {...rest}
      ref={triggerRef}
      id={triggerId}
      type="button"
      className={`menu-button ${className}`.trim()}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? listId : undefined}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) setOpen(!open)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          setOpen(true, 'first')
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          setOpen(true, 'last')
        }
      }}
    >
      {children}
    </button>
  )
}

/**
 * The popup. Rendered at the end of <body>, so nothing can clip it.
 * @param {string} props.label                 Accessible name. Defaults to the button's text.
 * @param {"start"|"end"} [props.align]        Line up with the button's left or right edge.
 * @param {"bottom"|"top"} [props.side]        Preferred side. Flips if there is no room.
 * @param {"dark"|"light"} [props.theme]
 */
export function MenuList({ label, align = 'start', side = 'bottom', theme = 'dark', className = '', children }) {
  const { open, close, triggerRef, focusTarget, listId, triggerId } = useMenu()
  const listRef = useRef(null)
  const typed = useRef({ text: '', timer: 0 })

  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)

  // Mount on open, keep mounted while the exit animation plays.
  useEffect(() => {
    if (open) {
      setClosing(false)
      setMounted(true)
      return undefined
    }
    if (!mounted) return undefined
    setClosing(true)
    const timer = setTimeout(() => {
      setMounted(false)
      setClosing(false)
    }, EXIT_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const place = useCallback(() => {
    const list = listRef.current
    const trigger = triggerRef.current
    if (!list || !trigger) return

    const box = trigger.getBoundingClientRect()
    const margin = 8
    const gap = 6

    list.style.minWidth = `${Math.max(box.width, 176)}px`
    list.style.maxHeight = 'none'
    const width = list.offsetWidth
    const natural = list.offsetHeight

    const below = innerHeight - box.bottom - gap - margin
    const above = box.top - gap - margin
    let placed = side
    if (side === 'bottom' && natural > below && above > below) placed = 'top'
    else if (side === 'top' && natural > above && below > above) placed = 'bottom'

    const room = Math.max(placed === 'bottom' ? below : above, 120)
    const height = Math.min(natural, room)
    const left = Math.min(Math.max(margin, align === 'end' ? box.right - width : box.left), innerWidth - width - margin)

    list.style.maxHeight = `${room}px`
    list.style.left = `${left}px`
    list.style.top = `${placed === 'bottom' ? box.bottom + gap : box.top - gap - height}px`
    list.style.setProperty('--origin-x', `${box.left + box.width / 2 - left}px`)
    list.dataset.side = placed
    list.dataset.placed = 'true'
  }, [align, side, triggerRef])

  // Position before the first paint, then move focus into the menu.
  useLayoutEffect(() => {
    if (!mounted || !open) return
    place()
    const items = enabledItems(listRef.current)
    const target = focusTarget.current === 'last' ? items[items.length - 1] : items[0]
    ;(target ?? listRef.current).focus({ preventScroll: true })
  }, [mounted, open, place, focusTarget])

  // Stay attached to the button, and close on a click anywhere else.
  useEffect(() => {
    if (!mounted || !open) return undefined

    const onPointerDown = (event) => {
      if (listRef.current?.contains(event.target) || triggerRef.current?.contains(event.target)) return
      close(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    addEventListener('resize', place)
    addEventListener('scroll', place, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      removeEventListener('resize', place)
      removeEventListener('scroll', place, true)
    }
  }, [mounted, open, place, close, triggerRef])

  const onKeyDown = (event) => {
    const items = enabledItems(listRef.current)
    const index = items.indexOf(document.activeElement)
    const last = items.length - 1

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        items[index === last ? 0 : index + 1]?.focus()
        return
      case 'ArrowUp':
        event.preventDefault()
        items[index <= 0 ? last : index - 1]?.focus()
        return
      case 'Home':
        event.preventDefault()
        items[0]?.focus()
        return
      case 'End':
        event.preventDefault()
        items[last]?.focus()
        return
      case 'Escape':
        event.preventDefault()
        event.stopPropagation() // do not also close a dialog around it
        close(true)
        return
      case 'Tab':
        event.preventDefault()
        close(true)
        return
      default:
    }

    // Type a few letters to jump to an item.
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== ' ') {
      const buffer = typed.current
      clearTimeout(buffer.timer)
      buffer.text += event.key.toLowerCase()
      buffer.timer = setTimeout(() => { buffer.text = '' }, 600)

      // The same letter again moves on to the next item that starts with it.
      const repeated = buffer.text.split('').every((letter) => letter === buffer.text[0])
      const search = repeated ? buffer.text[0] : buffer.text
      const order = [...items.slice(index + 1), ...items.slice(0, index + 1)]
      const match = order.find((item) => item.textContent.trim().toLowerCase().startsWith(search))
      match?.focus()
    }
  }

  if (!mounted) return null

  return createPortal(
    <div
      ref={listRef}
      id={listId}
      role="menu"
      aria-label={label}
      aria-labelledby={label ? undefined : triggerId}
      aria-orientation="vertical"
      tabIndex={-1}
      className={`menu ${className}`.trim()}
      data-theme={theme}
      data-state={closing ? 'closing' : 'open'}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>,
    document.body,
  )
}

const Check = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

const Dot = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <circle cx="12" cy="12" r="3.5" fill="currentColor" />
  </svg>
)

function Row({ role, checked, disabled, danger, icon, lead, shortcut, closeOnSelect, onSelect, className = '', children }) {
  const { close } = useMenu()

  const run = () => {
    if (disabled) return
    if (closeOnSelect) {
      close(true)
      // After the menu has closed, so the action can open a dialog or move focus.
      setTimeout(() => onSelect?.(), 0)
    } else {
      onSelect?.()
    }
  }

  return (
    <div
      role={role}
      tabIndex={-1}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      data-danger={danger || undefined}
      className={`menu-item ${className}`.trim()}
      onClick={run}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          run()
        }
      }}
      onPointerMove={(event) => {
        // The highlight follows the pointer.
        if (!disabled && document.activeElement !== event.currentTarget) event.currentTarget.focus({ preventScroll: true })
      }}
    >
      {lead !== undefined ? <span className="menu-lead">{checked ? lead : null}</span> : icon && <span className="menu-icon" aria-hidden="true">{icon}</span>}
      <span className="menu-text">{children}</span>
      {shortcut && <span className="menu-shortcut" aria-hidden="true">{shortcut}</span>}
    </div>
  )
}

/**
 * @param {Function} [props.onSelect]
 * @param {boolean}  [props.disabled]
 * @param {boolean}  [props.danger]          Red text, for things like Delete.
 * @param {*}        [props.icon]            Any element, usually a small SVG.
 * @param {string}   [props.shortcut]        Shown on the right. Display only: bind the keys yourself.
 * @param {boolean}  [props.closeOnSelect]   Default true.
 */
export function MenuItem({ closeOnSelect = true, ...props }) {
  return <Row role="menuitem" closeOnSelect={closeOnSelect} {...props} />
}

/** An item that can be ticked. Stays open when chosen, so several can be changed. */
export function MenuCheckboxItem({ checked, onCheckedChange, closeOnSelect = false, ...props }) {
  return (
    <Row
      role="menuitemcheckbox"
      checked={!!checked}
      lead={<Check />}
      closeOnSelect={closeOnSelect}
      onSelect={() => onCheckedChange?.(!checked)}
      {...props}
    />
  )
}

const RadioContext = createContext(null)

/** Groups <MenuRadioItem>s. Only one can be chosen. */
export function MenuRadioGroup({ value, onValueChange, label, children }) {
  const context = useMemo(() => ({ value, onValueChange }), [value, onValueChange])
  return (
    <RadioContext.Provider value={context}>
      <div role="group" aria-label={label}>{children}</div>
    </RadioContext.Provider>
  )
}

export function MenuRadioItem({ value, closeOnSelect = true, ...props }) {
  const group = useContext(RadioContext)
  if (!group) throw new Error('<MenuRadioItem> must be used inside <MenuRadioGroup>.')
  return (
    <Row
      role="menuitemradio"
      checked={group.value === value}
      lead={<Dot />}
      closeOnSelect={closeOnSelect}
      onSelect={() => group.onValueChange?.(value)}
      {...props}
    />
  )
}

export const MenuSeparator = () => <div role="separator" className="menu-separator" />

export const MenuLabel = ({ children }) => (
  <div className="menu-label" aria-hidden="true">{children}</div>
)
