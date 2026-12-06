import { useCallback, useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { ThemeContext } from './context.js'
import './theme.css'

const QUERY = '(prefers-color-scheme: dark)'
const CHOICES = new Set(['light', 'dark', 'system'])
const REVEAL_MS = 650

const subscribeToSystem = (notify) => {
  const query = matchMedia(QUERY)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}
const systemIsDark = () => matchMedia(QUERY).matches

function readSaved(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return CHOICES.has(value) ? value : fallback
  } catch {
    return fallback // storage blocked
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // The choice still applies for this visit.
  }
}

function applyToPage(resolved, attribute) {
  const root = document.documentElement
  if (attribute === 'class') {
    root.classList.remove('light', 'dark')
    root.classList.add(resolved)
  } else {
    root.setAttribute(attribute, resolved)
  }
  root.style.colorScheme = resolved // native controls and scrollbars follow
}

function centreOf(origin) {
  if (origin && typeof origin.getBoundingClientRect === 'function') {
    const box = origin.getBoundingClientRect()
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  }
  if (origin && typeof origin.x === 'number') return origin
  return { x: innerWidth / 2, y: innerHeight / 2 }
}

/**
 * Wrap your app once.
 * @param {object}  props
 * @param {string}  [props.defaultTheme] "system" (default), "light" or "dark".
 * @param {string}  [props.storageKey]   Where the choice is saved.
 * @param {string}  [props.attribute]    "data-theme" (default) or "class".
 * @param {boolean} [props.animate]      Circular reveal when the theme changes.
 */
export default function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'plugkit-theme',
  attribute = 'data-theme',
  animate = true,
}) {
  const [theme, setThemeState] = useState(() => readSaved(storageKey, defaultTheme))
  const systemDark = useSyncExternalStore(subscribeToSystem, systemIsDark, () => false)
  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme

  useLayoutEffect(() => {
    applyToPage(resolvedTheme, attribute)
  }, [resolvedTheme, attribute])

  // Another tab changed the theme: follow it, without an animation.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === storageKey) setThemeState(CHOICES.has(event.newValue) ? event.newValue : defaultTheme)
    }
    addEventListener('storage', onStorage)
    return () => removeEventListener('storage', onStorage)
  }, [storageKey, defaultTheme])

  const setTheme = useCallback(
    (next, { origin } = {}) => {
      if (!CHOICES.has(next) || next === theme) return
      save(storageKey, next)

      const nextResolved = next === 'system' ? (systemDark ? 'dark' : 'light') : next
      const commit = () => {
        flushSync(() => setThemeState(next))
        applyToPage(nextResolved, attribute)
      }

      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!animate || reduced || nextResolved === resolvedTheme) {
        commit() // nothing visible changes, or the person prefers no motion
        return
      }

      const root = document.documentElement

      if (typeof document.startViewTransition !== 'function') {
        // Older browsers: colours cross-fade instead.
        root.setAttribute('data-theme-fade', '')
        commit()
        setTimeout(() => root.removeAttribute('data-theme-fade'), 400)
        return
      }

      const { x, y } = centreOf(origin)
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

      root.setAttribute('data-theme-reveal', '')
      const transition = document.startViewTransition(commit)
      transition.ready
        .then(() =>
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: REVEAL_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
          ),
        )
        .catch(() => {})
      transition.finished.catch(() => {}).finally(() => root.removeAttribute('data-theme-reveal'))
    },
    [theme, systemDark, resolvedTheme, storageKey, attribute, animate],
  )

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggle: (origin) => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark', { origin }),
    }),
    [theme, resolvedTheme, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
