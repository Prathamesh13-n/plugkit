import { useCallback, useState } from 'react'

const LIMIT = 5

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []
  } catch {
    return [] // storage blocked or corrupted
  }
}

/** Most recently used command ids, kept in localStorage when it is available. */
export default function useRecent(key, enabled) {
  const [ids, setIds] = useState(() => (enabled ? read(key) : []))

  const remember = useCallback(
    (id) => {
      if (!enabled) return
      setIds((current) => {
        const next = [id, ...current.filter((entry) => entry !== id)].slice(0, LIMIT)
        try {
          localStorage.setItem(key, JSON.stringify(next))
        } catch {
          // Keep working in memory when storage is unavailable.
        }
        return next
      })
    },
    [key, enabled],
  )

  return [ids, remember]
}
