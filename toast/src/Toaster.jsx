import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { icons } from './icons.jsx'
import { getSnapshot, subscribe, toast } from './store.js'
import './toast.css'

const isTop = (position) => position.startsWith('top')

function ToastItem({ item, defaultDuration }) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  )
  const paused = hovered || focused || hidden

  const duration =
    item.duration ??
    (item.type === 'loading'
      ? Infinity
      : item.type === 'error'
        ? defaultDuration * 1.5
        : defaultDuration)
  const timed = Number.isFinite(duration)

  const remaining = useRef(duration)
  const startedAt = useRef(0)

  useEffect(() => {
    remaining.current = duration
  }, [item.version, duration])

  useEffect(() => {
    if (!timed || paused || item.leaving) return undefined
    startedAt.current = Date.now()
    const timer = setTimeout(() => toast.dismiss(item.id), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current -= Date.now() - startedAt.current
    }
  }, [item.version, item.id, item.leaving, timed, paused])

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const { action } = item

  return (
    <li className="pk-toast-slot" data-leaving={item.leaving || undefined}>
      <div className="pk-toast-clip">
        <div
          className="pk-toast"
          data-type={item.type}
          role={item.type === 'error' ? 'alert' : 'status'}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
          }}
        >
          <span className="pk-toast__icon">{icons[item.type]}</span>
          <div className="pk-toast__body">
            <p className="pk-toast__title">{item.message}</p>
            {item.description && <p className="pk-toast__desc">{item.description}</p>}
            {action && (
              <button
                type="button"
                className="pk-toast__action"
                onClick={() => {
                  action.onClick?.()
                  toast.dismiss(item.id)
                }}
              >
                {action.label}
              </button>
            )}
          </div>
          {item.dismissible && (
            <button
              type="button"
              className="pk-toast__close"
              aria-label="Dismiss notification"
              onClick={() => toast.dismiss(item.id)}
            >
              {icons.close}
            </button>
          )}
          {timed && (
            <span
              key={item.version}
              className="pk-toast__progress"
              style={{
                animationDuration: `${duration}ms`,
                animationPlayState: paused ? 'paused' : 'running',
              }}
            />
          )}
        </div>
      </div>
    </li>
  )
}

export default function Toaster({
  position = 'bottom-right',
  limit = 4,
  duration = 4000,
  theme = 'system',
  className = '',
}) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  useEffect(() => {
    const active = items.filter((item) => !item.leaving)
    const extra = active.length - limit
    if (extra > 0) {
      active
        .filter((item) => item.type !== 'loading')
        .slice(0, extra)
        .forEach((item) => toast.dismiss(item.id))
    }
  }, [items, limit])

  const groups = {}
  for (const item of items) {
    const place = item.position ?? position
    ;(groups[place] ??= []).push(item)
  }

  return Object.entries(groups).map(([place, group]) => (
    <ol
      key={place}
      className={`pk-toaster ${className}`.trim()}
      data-position={place}
      data-theme={theme}
      aria-label="Notifications"
    >
      {(isTop(place) ? [...group].reverse() : group).map((item) => (
        <ToastItem key={item.id} item={item} defaultDuration={duration} />
      ))}
    </ol>
  ))
}
