import { useEffect, useRef } from 'react'
import markSvg from './mark.svg?raw'

const ACCEL = 480 // deg/s² while hovered: ~1.5s to reach peak
const PEAK_SPEED = 720 // deg/s: caps out at 2 turns a second
const DECEL = 240 // deg/s² after leaving: ~3s glide from peak to rest
// One stable object: a fresh { __html } each render makes React rewrite the SVG,
// which would leave the spin loop rotating a detached node.
const MARK_HTML = { __html: markSvg }

/**
 * Renders public/mark.svg as-is (placement baked into the file).
 * Hovering with a mouse spins it up with acceleration; leaving lets it
 * glide down to rest wherever it ends up.
 */
export function Mark({ className }) {
  const ref = useRef(null)

  useEffect(() => {
    const host = ref.current
    if (!host || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let angle = 0
    let speed = 0
    let hovered = false
    let frame = 0
    let last = 0

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      speed = hovered ? Math.min(PEAK_SPEED, speed + ACCEL * dt) : Math.max(0, speed - DECEL * dt)
      angle = (angle + speed * dt) % 360
      const svg = host.querySelector('svg') // re-query in case the node was replaced
      if (svg) svg.style.rotate = `${angle}deg`
      if (hovered || speed > 0) frame = requestAnimationFrame(tick)
      else frame = 0
    }
    const run = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const enter = (event) => {
      if (event.pointerType !== 'mouse') return
      hovered = true
      run()
    }
    const leave = () => {
      hovered = false
    }

    host.addEventListener('pointerenter', enter)
    host.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      host.removeEventListener('pointerenter', enter)
      host.removeEventListener('pointerleave', leave)
      const svg = host.querySelector('svg')
      if (svg) svg.style.rotate = ''
    }
  }, [])

  return (
    <span
      ref={ref}
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={MARK_HTML}
    />
  )
}
