// Counts open dialogs so scrolling is restored only when the last one closes.
let locks = 0
let saved = null

export function lockScroll() {
  const root = document.documentElement

  if (locks === 0) {
    // Keep the layout from jumping when the scrollbar disappears.
    const scrollbar = window.innerWidth - root.clientWidth
    saved = { overflow: root.style.overflow, paddingRight: root.style.paddingRight }
    root.style.overflow = 'hidden'
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`
  }
  locks += 1

  let released = false
  return () => {
    if (released) return
    released = true
    locks -= 1
    if (locks === 0 && saved) {
      root.style.overflow = saved.overflow
      root.style.paddingRight = saved.paddingRight
      saved = null
    }
  }
}
