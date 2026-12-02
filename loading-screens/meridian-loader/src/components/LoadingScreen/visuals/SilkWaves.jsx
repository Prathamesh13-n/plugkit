import { useEffect, useRef } from 'react'

const LINES = 28
const STEP = 6 // horizontal distance between points, in CSS pixels

function draw(context, width, height, time, progress, colors) {
  context.clearRect(0, 0, width, height)
  context.globalCompositeOperation = 'lighter'

  const gradient = context.createLinearGradient(0, 0, width, 0)
  gradient.addColorStop(0, 'transparent')
  gradient.addColorStop(0.25, colors.cool)
  gradient.addColorStop(0.7, colors.warm)
  gradient.addColorStop(1, 'transparent')
  context.strokeStyle = gradient
  context.lineWidth = 1

  // The waves are turbulent at first and settle into calm as loading ends.
  const energy = 1 - progress * 0.82

  for (let line = 0; line < LINES; line += 1) {
    const offset = line / (LINES - 1)
    context.globalAlpha = 0.18 + Math.sin(offset * Math.PI) * 0.5
    context.beginPath()

    for (let x = 0; x <= width + STEP; x += STEP) {
      const u = x / width
      const envelope = Math.sin(Math.min(u, 1) * Math.PI) ** 1.6
      const swell =
        Math.sin(u * 7 + time * 1.5 + offset * 2.6) * 0.55 +
        Math.sin(u * 13 - time * 1.1 + offset * 5.2) * 0.28 +
        Math.sin(u * 4 + time * 0.6 - offset * 3.4) * 0.3
      const spread = (offset - 0.5) * height * 0.3 * Math.cos(u * 5 - time * 0.8)
      const y = height / 2 + envelope * (swell * energy * height * 0.34 + spread * energy)

      if (x === 0) context.moveTo(x, y)
      else context.lineTo(x, y)
    }
    context.stroke()
  }
}

/** Flowing ribbons of light, drawn on a canvas. */
export default function SilkWaves({ percent }) {
  const canvasRef = useRef(null)
  const percentRef = useRef(percent)
  const redrawRef = useRef(null)

  useEffect(() => {
    percentRef.current = percent
    redrawRef.current?.()
  }, [percent])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const styles = getComputedStyle(canvas)
    const colors = {
      cool: styles.getPropertyValue('--color-glass').trim(),
      warm: styles.getPropertyValue('--color-brass').trim(),
    }

    let width = 0
    let height = 0
    let frame
    let eased = percentRef.current / 100

    const render = (time) => draw(context, width, height, time, eased, colors)

    const resize = () => {
      // Capped pixel ratio keeps fill cost reasonable on dense screens.
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      render(0)
    }

    const tick = (now) => {
      eased += (percentRef.current / 100 - eased) * 0.08
      render(now / 1000)
      frame = requestAnimationFrame(tick)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    if (motion.matches) {
      redrawRef.current = () => {
        eased = percentRef.current / 100
        render(0)
      }
    } else {
      frame = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      redrawRef.current = null
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="silk h-[clamp(8rem,34svh,18rem)] w-[min(100vw,56rem)] shrink-0"
      aria-hidden="true"
    />
  )
}
