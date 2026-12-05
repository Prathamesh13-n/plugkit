import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Kbd from './Kbd.jsx'
import { rank, split } from './search.js'
import { lockScroll } from './scrollLock.js'
import useRecent from './useRecent.js'
import './palette.css'

export const EXIT_MS = 200 // keep in step with the exit animation in palette.css

const Chevron = ({ direction = 'right' }) => (
  <svg className="cmd-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={direction === 'right' ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} />
  </svg>
)

function Highlighted({ text, ranges }) {
  return split(text, ranges).map((part, index) =>
    part.match ? <mark key={index}>{part.text}</mark> : part.text,
  )
}

/**
 * @typedef {object} Command
 * @property {string}  id            Unique.
 * @property {string}  title
 * @property {string}  [subtitle]
 * @property {string}  [section]     Heading the command is listed under.
 * @property {string[]} [keywords]   Extra words that find it.
 * @property {*}       [icon]        Any element, usually a small SVG.
 * @property {string[]} [shortcut]   Keys to display. Display only: bind them yourself.
 * @property {Function} [onSelect]   Runs after the palette has closed.
 * @property {Command[]} [children]  Opens a second page of commands.
 * @property {boolean} [disabled]
 *
 * @param {object}    props
 * @param {boolean}   props.open
 * @param {Function}  props.onClose
 * @param {Command[]} props.commands
 * @param {string}    [props.placeholder]
 * @param {string}    [props.initialQuery]  Text typed in when it opens.
 * @param {boolean}   [props.recent]        Show recently used commands first.
 * @param {string}    [props.storageKey]
 * @param {string}    [props.theme]         "dark" | "light"
 * @param {string}    [props.label]         Accessible name.
 */
export default function CommandPalette({
  open,
  onClose,
  commands,
  placeholder = 'Search commands',
  initialQuery = '',
  recent = true,
  storageKey = 'plugkit-palette-recent',
  theme = 'dark',
  label = 'Command palette',
}) {
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const scrollRef = useRef(null)
  const highlightRef = useRef(null)
  const pending = useRef(null)
  const pressStartedOnBackdrop = useRef(false)
  const listId = useId()

  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)
  const [query, setQuery] = useState(initialQuery)
  const [pages, setPages] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [recentIds, remember] = useRecent(storageKey, recent)

  // Mount on open, keep mounted while the exit animation plays.
  useEffect(() => {
    if (open) {
      setQuery(initialQuery)
      setPages([])
      setActiveId(null)
      setClosing(false)
      setMounted(true)
      return undefined
    }
    if (!mounted) return undefined

    setClosing(true)
    const timer = setTimeout(() => {
      dialogRef.current?.close() // returns focus to whatever opened the palette
      setMounted(false)
      setClosing(false)
      // The chosen action runs now, so it can open a dialog or move focus.
      const action = pending.current
      pending.current = null
      action?.()
    }, EXIT_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!mounted || !dialog) return undefined
    if (!dialog.open) dialog.showModal()
    const unlock = lockScroll()
    inputRef.current?.focus()
    return unlock
  }, [mounted])

  const current = pages.length ? pages[pages.length - 1].commands : commands

  // Group the results. Items never repeat, so ids stay unique.
  const { groups, flat } = useMemo(() => {
    const ranked = rank(current, query)
    const showRecent = recent && pages.length === 0 && !query.trim()

    const recentItems = showRecent
      ? recentIds
          .map((id) => commands.find((command) => command.id === id))
          .filter((command) => command && !command.disabled && !command.children)
          .slice(0, 4)
          .map((command) => ({ command, ranges: [] }))
      : []
    const skip = new Set(recentItems.map((item) => item.command.id))

    const result = []
    if (recentItems.length) result.push({ name: 'Recent', items: recentItems })

    const byName = new Map()
    for (const item of ranked) {
      if (skip.has(item.command.id)) continue
      const name = item.command.section ?? ''
      if (!byName.has(name)) {
        const group = { name, items: [] }
        byName.set(name, group)
        result.push(group)
      }
      byName.get(name).items.push(item)
    }

    const items = result.flatMap((group) => group.items)
    items.forEach((item) => { item.id = `${listId}-${item.command.id}` })
    return { groups: result, flat: items }
  }, [current, query, pages.length, recent, recentIds, commands, listId])

  const firstEnabled = flat.findIndex((item) => !item.command.disabled)
  const found = flat.findIndex((item) => item.id === activeId)
  const activeIndex = found === -1 ? firstEnabled : found
  const activeItem = flat[activeIndex]

  const move = (step) => {
    if (flat.every((item) => item.command.disabled)) return
    let index = activeIndex
    do {
      index = (index + step + flat.length) % flat.length
    } while (flat[index].command.disabled)
    setActiveId(flat[index].id)
  }

  // One highlight glides between rows instead of each row snapping.
  useLayoutEffect(() => {
    const highlight = highlightRef.current
    const scroller = scrollRef.current
    if (!mounted || !highlight || !scroller) return

    const row = activeItem && scroller.querySelector('[role="option"][data-active="true"]')
    if (!row) {
      highlight.dataset.visible = 'false'
      return
    }
    highlight.style.setProperty('--y', `${row.offsetTop}px`)
    highlight.style.setProperty('--h', `${row.offsetHeight}px`)
    highlight.dataset.visible = 'true'
    row.scrollIntoView({ block: 'nearest' })
    // The first placement jumps into position; later ones glide.
    if (!highlight.dataset.animate) requestAnimationFrame(() => { highlight.dataset.animate = 'true' })
  }, [mounted, activeItem, flat])

  const goBack = () => {
    setPages((stack) => stack.slice(0, -1))
    setQuery('')
    setActiveId(null)
    inputRef.current?.focus()
  }

  const run = (item) => {
    const command = item?.command
    if (!command || command.disabled) return

    if (command.children?.length) {
      setPages((stack) => [...stack, { title: command.title, commands: command.children }])
      setQuery('')
      setActiveId(null)
      inputRef.current?.focus()
      return
    }

    remember(command.id)
    pending.current = command.onSelect ?? null
    onClose?.()
  }

  const onKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return // typing with an input method
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        move(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        move(-1)
        break
      case 'Enter':
        event.preventDefault()
        run(activeItem)
        break
      case 'Backspace':
        if (query === '' && pages.length) {
          event.preventDefault()
          goBack()
        }
        break
      case 'Tab':
        event.preventDefault() // focus stays in the search box
        break
      default:
    }
  }

  if (!mounted) return null

  const hasQuery = query.trim() !== ''
  const announcement = flat.length === 0 ? 'No results' : `${flat.length} result${flat.length === 1 ? '' : 's'}`

  return (
    <dialog
      ref={dialogRef}
      className="cmd"
      data-state={closing ? 'closing' : 'open'}
      data-theme={theme}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault()
        onClose?.()
      }}
      onPointerDown={(event) => {
        pressStartedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && pressStartedOnBackdrop.current) onClose?.()
      }}
    >
      <div className="cmd-panel">
        <div className="cmd-search">
          <svg className="cmd-search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>

          {pages.length > 0 && (
            <button type="button" className="cmd-crumb" onClick={goBack} aria-label={`${pages[pages.length - 1].title}. Back to all commands`}>
              <Chevron direction="left" />
              {pages[pages.length - 1].title}
            </button>
          )}

          <input
            ref={inputRef}
            className="cmd-input"
            type="text"
            role="combobox"
            aria-label={placeholder}
            aria-expanded="true"
            aria-controls={flat.length ? listId : undefined}
            aria-activedescendant={activeItem?.id}
            aria-autocomplete="list"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={pages.length ? 'Type to filter' : placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveId(null)
            }}
            onKeyDown={onKeyDown}
          />

          <Kbd>Esc</Kbd>
        </div>

        <div ref={scrollRef} className="cmd-results">
          <span ref={highlightRef} className="cmd-highlight" data-visible="false" aria-hidden="true" />

          {flat.length > 0 ? (
            <div id={listId} role="listbox" aria-label="Results">
              {groups.map((group) => (
                <div key={group.name || 'all'} role="group" aria-label={group.name || undefined}>
                  {group.name && <div className="cmd-group" aria-hidden="true">{group.name}</div>}

                  {group.items.map((item) => {
                    const { command } = item
                    const isActive = item === activeItem
                    return (
                      <div
                        key={item.id}
                        id={item.id}
                        role="option"
                        className="cmd-option"
                        aria-selected={isActive}
                        aria-disabled={command.disabled || undefined}
                        data-active={isActive}
                        onPointerMove={() => {
                          if (!command.disabled && !isActive) setActiveId(item.id)
                        }}
                        onClick={() => run(item)}
                      >
                        {command.icon && <span className="cmd-icon" aria-hidden="true">{command.icon}</span>}

                        <span className="cmd-text">
                          <span className="cmd-title"><Highlighted text={command.title} ranges={item.ranges} /></span>
                          {command.subtitle && <span className="cmd-subtitle">{command.subtitle}</span>}
                        </span>

                        {command.shortcut && (
                          <span className="cmd-keys" aria-hidden="true">
                            {command.shortcut.map((key) => <Kbd key={key}>{key}</Kbd>)}
                          </span>
                        )}
                        {command.children && <Chevron />}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className="cmd-empty">
              <p className="cmd-empty-title">{hasQuery ? `No results for “${query.trim()}”` : 'Nothing to show'}</p>
              <p className="cmd-empty-hint">Check the spelling, or try a shorter word.</p>
            </div>
          )}
        </div>

        <footer className="cmd-footer" aria-hidden="true">
          <span><Kbd>↑</Kbd><Kbd>↓</Kbd> to move</span>
          <span><Kbd>Enter</Kbd> to select</span>
          {pages.length > 0 && <span><Kbd>Backspace</Kbd> to go back</span>}
        </footer>

        <span role="status" className="cmd-sr">{announcement}</span>
      </div>
    </dialog>
  )
}
