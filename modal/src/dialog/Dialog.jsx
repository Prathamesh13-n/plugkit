import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { lockScroll } from './scrollLock.js'
import useSheetDrag from './useSheetDrag.js'
import './dialog.css'

export const EXIT_MS = 260 // keep in step with the exit animation in dialog.css

/**
 * The engine behind Modal and Drawer. It wraps the native <dialog> element,
 * which already provides focus trapping, an inert page behind it, Esc to
 * close, and focus returning to the button that opened it.
 *
 * @param {object}  props
 * @param {boolean} props.open
 * @param {Function} props.onClose            Called for Esc, backdrop, close button, swipe.
 * @param {string}  [props.placement]         "center" | "left" | "right" | "bottom"
 * @param {string}  [props.size]              "sm" | "md" | "lg"
 * @param {string}  [props.title]
 * @param {string}  [props.description]
 * @param {string}  [props.label]             Accessible name when there is no title.
 * @param {*}       [props.footer]            Usually buttons.
 * @param {boolean} [props.dismissible]       false = only your own buttons can close it.
 * @param {object|string} [props.initialFocus] A ref, or a selector inside the dialog.
 * @param {string}  [props.theme]             "dark" | "light"
 */
export default function Dialog({
  open,
  onClose,
  placement = 'center',
  size = 'md',
  title,
  description,
  label,
  footer,
  dismissible = true,
  initialFocus,
  theme = 'dark',
  className = '',
  children,
}) {
  const dialogRef = useRef(null)
  const panelRef = useRef(null)
  const pressStartedOnBackdrop = useRef(false)
  const titleId = useId()
  const descriptionId = useId()

  // `mounted` outlives `open` so the exit animation can finish.
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (open) {
      setClosing(false)
      setMounted(true)
      return undefined
    }
    if (!mounted) return undefined

    setClosing(true)
    const timer = setTimeout(() => {
      dialogRef.current?.close() // also returns focus to the opener
      setMounted(false)
      setClosing(false)
    }, EXIT_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!mounted || !dialog) return undefined

    if (!dialog.open) dialog.showModal()
    const unlock = lockScroll()

    const target = typeof initialFocus === 'string' ? dialog.querySelector(initialFocus) : initialFocus?.current
    target?.focus()

    return unlock
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted])

  // A short nudge says "not dismissible" without any extra text.
  const nudge = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    panelRef.current?.animate([{ scale: 1 }, { scale: 1.02 }, { scale: 1 }], { duration: 280, easing: 'ease-out' })
  }

  const requestClose = () => {
    if (dismissible) onClose?.()
    else nudge()
  }

  const drag = useSheetDrag(panelRef, dismissible ? onClose : null)

  if (!mounted) return null

  const hasHeader = Boolean(title || description)
  const canDrag = placement === 'center' || placement === 'bottom'

  return (
    <dialog
      ref={dialogRef}
      className="dlg"
      data-state={closing ? 'closing' : 'open'}
      data-placement={placement}
      data-size={size}
      data-theme={theme}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : label}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault() // we run the exit animation ourselves
        requestClose()
      }}
      onPointerDown={(event) => {
        pressStartedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        // Both the press and the release must happen on the backdrop, so
        // dragging a text selection out of the panel does not close it.
        if (event.target === event.currentTarget && pressStartedOnBackdrop.current) requestClose()
      }}
    >
      <div ref={panelRef} className={`dlg-panel ${className}`.trim()} data-headless={hasHeader ? undefined : 'true'}>
        {canDrag && (
          <div className="dlg-grabber" {...drag} aria-hidden="true">
            <span />
          </div>
        )}

        {hasHeader && (
          <header className="dlg-header">
            {title && <h2 id={titleId} className="dlg-title">{title}</h2>}
            {description && <p id={descriptionId} className="dlg-description">{description}</p>}
          </header>
        )}

        <div className="dlg-body">{children}</div>

        {footer && <footer className="dlg-footer">{footer}</footer>}

        {/* Last in the DOM, so the first Tab stop is the content. */}
        {dismissible && (
          <button type="button" className="dlg-close" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>
    </dialog>
  )
}
