import { useRef } from 'react'

const DISTANCE = 0.3 // fraction of the sheet height that counts as "dismissed"
const SPEED = 0.6 // px per ms: a quick flick also dismisses

/**
 * Drag a bottom sheet down by its handle. The panel follows the pointer via
 * the --drag-y variable, then either leaves or springs back.
 */
export default function useSheetDrag(panelRef, onDismiss) {
  const drag = useRef(null)

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { startY: event.clientY, lastY: event.clientY, lastTime: performance.now(), speed: 0, distance: 0 }
    panelRef.current.dataset.dragging = 'true'
  }

  const onPointerMove = (event) => {
    const state = drag.current
    if (!state) return
    const now = performance.now()
    state.speed = (event.clientY - state.lastY) / Math.max(1, now - state.lastTime)
    state.lastY = event.clientY
    state.lastTime = now
    state.distance = Math.max(0, event.clientY - state.startY)
    panelRef.current.style.setProperty('--drag-y', `${state.distance}px`)
  }

  const finish = () => {
    const state = drag.current
    if (!state) return
    drag.current = null

    const panel = panelRef.current
    delete panel.dataset.dragging

    const dismissed = onDismiss && (state.distance > panel.offsetHeight * DISTANCE || state.speed > SPEED)
    // When dismissed, --drag-y stays so the exit animation starts from here.
    if (dismissed) onDismiss()
    else panel.style.setProperty('--drag-y', '0px')
  }

  return { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish }
}
