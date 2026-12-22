import { useEffect, useRef, useState } from 'react'
import { paintPixel } from './pixel.jsx'

/**
 * Cat Run: Windoze's offline browser game. A pixel cat hops cacti on an endless desk-top; space, up or a
 * tap jumps, and it speeds up as the score climbs. Drawn at a low fixed resolution and scaled up crisp.
 */
const W = 600
const H = 180
const GROUND = 150
const CAT = { x: 54, size: 48, box: { x: 8, y: 22, w: 34, h: 24 } }
const GRAVITY = 0.0024
const JUMP = 0.62
const SPEED = { start: 0.34, max: 0.85, ramp: 0.000012 }
const BEST_KEY = 'desk-os-cat-run'
const FONT = '"Pixelify Sans", ui-monospace, monospace'

function makeCactus(x) {
  const tall = Math.random() < 0.45
  const n = Math.random() < 0.25 ? 2 : 1
  return { x, w: n * 18 + (n - 1) * 4, h: tall ? 44 : 30, n }
}

function drawCactus(ctx, c) {
  for (let i = 0; i < c.n; i++) {
    const x = Math.round(c.x + i * 22)
    const top = GROUND - c.h
    const fill = (rx, ry, rw, rh) => {
      ctx.fillStyle = '#141414'
      ctx.fillRect(rx - 2, ry - 2, rw + 4, rh + 4)
    }
    const body = (rx, ry, rw, rh) => {
      ctx.fillStyle = '#3ecf8e'
      ctx.fillRect(rx, ry, rw, rh)
      ctx.fillStyle = '#1f9d63'
      ctx.fillRect(rx + rw - 3, ry, 3, rh)
    }
    const arms = [
      [x - 6, top + 12, 6, 4],
      [x - 6, top + 4, 4, 10],
      [x + 18, top + 18, 6, 4],
      [x + 20, top + 8, 4, 12],
    ]
    fill(x + 4, top, 10, c.h)
    arms.forEach((a) => fill(...a))
    body(x + 4, top, 10, c.h)
    arms.forEach((a) => body(...a))
  }
}

export function CatRun() {
  const canvas = useRef(null)
  const game = useRef(null)
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY)) || 0)
  const bestRef = useRef(best)

  function reset() {
    game.current = {
      state: 'ready',
      y: 0,
      vy: 0,
      speed: SPEED.start,
      score: 0,
      t: 0,
      cacti: [makeCactus(W + 80)],
      pebbles: Array.from({ length: 14 }, (_, i) => ({ x: i * 46 + Math.random() * 30, w: 2 + Math.round(Math.random() * 4) })),
      clouds: [
        { x: 120, y: 34 },
        { x: 420, y: 58 },
      ],
    }
  }

  function jump() {
    const g = game.current
    if (g.state === 'ready') g.state = 'run'
    else if (g.state === 'over') {
      if (g.t - g.overAt < 400) return
      reset()
      game.current.state = 'run'
      return
    }
    if (g.y === 0) g.vy = JUMP
  }

  useEffect(() => {
    reset()
    const ctx = canvas.current.getContext('2d')
    ctx.imageSmoothingEnabled = false
    canvas.current.focus({ preventScroll: true })
    let raf = 0
    let last = performance.now()

    function step(now) {
      // Paused (and not drawn) while the computer is off screen or this window is minimised.
      const el = canvas.current
      if (!el.offsetParent || !el.closest('.pc-screen.is-on')) {
        last = now
        raf = requestAnimationFrame(step)
        return
      }
      const dt = Math.min(now - last, 50)
      last = now
      const g = game.current
      g.t += dt
      if (g.state === 'run') {
        g.speed = Math.min(SPEED.max, g.speed + SPEED.ramp * dt)
        g.score += dt * 0.012 * (g.speed / SPEED.start)
        g.vy -= GRAVITY * dt
        g.y = Math.max(0, g.y + g.vy * dt)
        if (g.y === 0) g.vy = 0
        const dx = g.speed * dt
        g.cacti.forEach((c) => (c.x -= dx))
        g.pebbles.forEach((p) => {
          p.x -= dx
          if (p.x < -10) p.x += W + 20
        })
        g.clouds.forEach((c) => {
          c.x -= dx * 0.2
          if (c.x < -60) c.x += W + 120
        })
        g.cacti = g.cacti.filter((c) => c.x + c.w > -20)
        const lastC = g.cacti[g.cacti.length - 1]
        const gap = (220 + Math.random() * 260) * (g.speed / SPEED.start) ** 0.6
        if (!lastC || lastC.x < W - gap) g.cacti.push(makeCactus(W + 20 + Math.random() * 40))

        // Hit test: the cat's body box against each cactus, a little forgiving.
        const cx = CAT.x + CAT.box.x
        const cy = GROUND - CAT.size + CAT.box.y - g.y
        const hit = g.cacti.some((c) => cx < c.x + c.w - 2 && cx + CAT.box.w > c.x + 6 && cy + CAT.box.h > GROUND - c.h + 4)
        if (hit) {
          g.state = 'over'
          g.overAt = g.t
          const score = Math.floor(g.score)
          if (score > bestRef.current) {
            bestRef.current = score
            localStorage.setItem(BEST_KEY, String(score))
            setBest(score)
          }
        }
      }
      draw(ctx, g)
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])

  function draw(ctx, g) {
    ctx.fillStyle = '#fffaf0'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#e9e1cf'
    g.clouds.forEach((c) => {
      ctx.fillRect(Math.round(c.x), c.y, 44, 8)
      ctx.fillRect(Math.round(c.x) + 10, c.y - 6, 22, 6)
    })
    ctx.fillStyle = '#141414'
    ctx.fillRect(0, GROUND, W, 2)
    g.pebbles.forEach((p, i) => ctx.fillRect(Math.round(p.x), GROUND + 6 + (i % 3) * 5, p.w, 2))
    g.cacti.forEach((c) => drawCactus(ctx, c))

    const frame = g.state === 'run' && g.y === 0 && Math.floor(g.t / 110) % 2 ? 'catB' : 'cat'
    paintPixel(ctx, frame, CAT.x, Math.round(GROUND - CAT.size - g.y + 2), CAT.size)

    ctx.fillStyle = '#141414'
    ctx.font = `700 16px ${FONT}`
    ctx.textAlign = 'right'
    ctx.textBaseline = 'top'
    const pad = (n) => String(Math.floor(n)).padStart(5, '0')
    ctx.fillStyle = '#8a877f'
    ctx.fillText(`HI ${pad(bestRef.current)}`, W - 92, 12)
    ctx.fillStyle = '#141414'
    ctx.fillText(pad(g.score), W - 14, 12)

    if (g.state !== 'run') {
      ctx.textAlign = 'center'
      ctx.font = `700 20px ${FONT}`
      ctx.fillText(g.state === 'over' ? 'GAME OVER' : 'CAT RUN', W / 2, 52)
      ctx.font = `14px ${FONT}`
      ctx.fillText(g.state === 'over' ? 'press space or tap to try again' : 'press space or tap to jump', W / 2, 80)
    }
  }

  return (
    <div className="os-game">
      <canvas
        ref={canvas}
        width={W}
        height={H}
        tabIndex={0}
        aria-label="Cat Run. Press space or tap to jump."
        onPointerDown={(event) => {
          event.preventDefault()
          canvas.current.focus({ preventScroll: true })
          jump()
        }}
        onKeyDown={(event) => {
          if (event.key === ' ' || event.key === 'ArrowUp' || event.key === 'w') {
            event.preventDefault()
            if (!event.repeat) jump()
          }
        }}
      />
      <p className="os-dim">
        No internet? Hop the cacti. Best: {best}
      </p>
    </div>
  )
}
