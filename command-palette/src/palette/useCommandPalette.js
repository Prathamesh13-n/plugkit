import { useCallback, useEffect, useState } from 'react'

/** The shortcut key shown to the user: Command on Apple devices, Ctrl elsewhere. */
export const modKey =
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad/i.test(navigator.userAgentData?.platform ?? navigator.platform ?? '')
    ? '⌘'
    : 'Ctrl'

/**
 * Open/closed state, plus Ctrl+K (Command+K on Mac) to toggle.
 * Pass { hotkey: false } to bind the shortcut yourself.
 */
export default function useCommandPalette({ hotkey = true } = {}) {
  const [open, setOpen] = useState(false)
  const onOpen = useCallback(() => setOpen(true), [])
  const onClose = useCallback(() => setOpen(false), [])
  const toggle = useCallback(() => setOpen((value) => !value), [])

  useEffect(() => {
    if (!hotkey) return undefined
    const listener = (event) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [hotkey])

  return { open, onOpen, onClose, toggle }
}
