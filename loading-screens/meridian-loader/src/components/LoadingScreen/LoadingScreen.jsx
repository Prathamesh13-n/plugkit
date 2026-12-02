import { useEffect, useRef, useState } from 'react'
import MeridianSphere from './MeridianSphere.jsx'
import PercentCounter from './PercentCounter.jsx'
import ProgressBar from './ProgressBar.jsx'
import StatusMessage from './StatusMessage.jsx'
import useLoadingProgress from './useLoadingProgress.js'
import './loading-screen.css'

// Each message appears once progress reaches its `at` value.
const DEFAULT_MESSAGES = [
  { at: 0, text: 'Opening your workspace' },
  { at: 24, text: 'Gathering recent projects' },
  { at: 52, text: 'Arranging type and layout' },
  { at: 78, text: 'Syncing the latest changes' },
  { at: 100, text: 'Ready when you are' },
]

const HOLD_MS = 700 // pause at 100% before leaving
const EXIT_MS = 800 // must match --exit-duration in the CSS

/**
 * @param {object}   props
 * @param {Function} [props.Visual]    Animated centrepiece; receives { percent }.
 * @param {string}   [props.theme]     meridian | tide | lattice | silk
 * @param {boolean}  [props.showCounter] Hide when the visual shows the number.
 * @param {string}   [props.brand]     Wordmark shown at the top.
 * @param {number}   [props.progress]  Real progress, 0-100. Omit to simulate.
 * @param {number}   [props.duration]  Length of the simulated load, in ms.
 * @param {Array}    [props.messages]  [{ at: number, text: string }], ascending.
 * @param {Function} [props.onComplete] Called after the exit transition.
 */
export default function LoadingScreen({
  Visual = MeridianSphere,
  theme = 'meridian',
  showCounter = true,
  brand = 'Meridian',
  progress,
  duration = 6500,
  messages = DEFAULT_MESSAGES,
  onComplete,
}) {
  const rootRef = useRef(null)
  const percent = useLoadingProgress(rootRef, { progress, duration })
  const [isLeaving, setIsLeaving] = useState(false)

  // Held in a ref so a new callback identity never restarts the exit timers.
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const isDone = percent >= 100

  useEffect(() => {
    if (!isDone) return undefined
    const leave = setTimeout(() => setIsLeaving(true), HOLD_MS)
    const finish = setTimeout(() => onCompleteRef.current?.(), HOLD_MS + EXIT_MS)
    return () => {
      clearTimeout(leave)
      clearTimeout(finish)
    }
  }, [isDone])

  const message =
    messages.findLast((item) => percent >= item.at)?.text ?? messages[0]?.text ?? ''

  return (
    <div
      ref={rootRef}
      className="loader fixed inset-0 z-50 overflow-hidden bg-ink text-mist"
      data-theme={theme}
      data-done={isDone}
      data-leaving={isLeaving}
    >
      <div className="loader-backdrop" aria-hidden="true">
        <div className="loader-light" />
        <div className="loader-orbits" />
        <div className="loader-grain" />
      </div>

      <div className="loader-content relative flex h-full flex-col items-center justify-between px-6 pt-[max(1.75rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:px-10">
        <header className="loader-enter text-sm font-light tracking-[0.18em] text-mist/85">
          {brand}
        </header>

        <main className="flex w-full flex-col items-center">
          <div className="loader-enter flex w-full justify-center [--delay:120ms]">
            <Visual percent={percent} />
          </div>

          {showCounter && (
            <div className="loader-enter mt-[clamp(1.25rem,5svh,3.5rem)] [--delay:260ms]">
              <PercentCounter value={percent} />
            </div>
          )}

          <div className="loader-enter mt-[clamp(1rem,3.5svh,2rem)] w-full max-w-72 sm:max-w-80 [--delay:380ms]">
            <ProgressBar value={percent} />
          </div>

          <div className="loader-enter mt-5 w-full [--delay:480ms]">
            <StatusMessage text={message} />
          </div>
        </main>

        {/* Balances the header so the loader sits at the optical centre. */}
        <div className="h-12 shrink-0" aria-hidden="true" />
      </div>
    </div>
  )
}
