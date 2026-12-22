import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Box3, CanvasTexture, Euler, MathUtils, Quaternion, SRGBColorSpace, Vector3 } from 'three'
import { PAPER, TOP, kick } from './layout'
import { MODELS, Prop, Toon, only, useModel } from './parts.jsx'
import { PASSWORD } from './secret'

const W = 800
const H = Math.round((W * PAPER.h) / PAPER.w)
const KEY = 'desk-note'
const UNDO_LIMIT = 12

/** Base widths in sheet pixels for the S / M / L sizes of each tool. */
export const TOOLS = {
  pen: { sizes: [2.2, 3.8, 6.5], alpha: 1 },
  marker: { sizes: [16, 26, 40], alpha: 0.38 },
  eraser: { sizes: [18, 34, 60], alpha: 1 },
}

const grains = new Map()

/** A tileable speckle in `color`, so pencil lines come out grainy like graphite on paper. */
function graphite(ctx, color) {
  if (!grains.has(color)) {
    const tile = document.createElement('canvas')
    tile.width = 48
    tile.height = 48
    const t = tile.getContext('2d')
    t.fillStyle = color
    let seed = 11
    for (let y = 0; y < 48; y++) {
      for (let x = 0; x < 48; x++) {
        seed = (seed * 16807) % 2147483647
        t.globalAlpha = 0.5 + (seed / 2147483647) * 0.5
        t.fillRect(x, y, 1, 1)
      }
    }
    grains.set(color, tile)
  }
  return ctx.createPattern(grains.get(color), 'repeat')
}

function layer() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  return { canvas, ctx: canvas.getContext('2d') }
}

function drawSheet(ctx) {
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#fbf6ec'
  ctx.fillRect(0, 0, W, H)
  ctx.lineWidth = 2
  ctx.strokeStyle = '#cdd9ea'
  for (let y = 150; y < H - 30; y += 46) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(250, 110, 90, 0.55)'
  ctx.beginPath()
  ctx.moveTo(92, 0)
  ctx.lineTo(92, H)
  ctx.stroke()
  // The computer's password, scribbled small in the top corner in pencil.
  ctx.save()
  ctx.translate(W - 250, 122)
  ctx.rotate(-0.06)
  ctx.fillStyle = 'rgba(55, 55, 62, 0.92)'
  ctx.font = 'italic 34px Fraunces, Georgia, serif'
  ctx.fillText(`pc: ${PASSWORD}`, 0, 0)
  ctx.lineWidth = 2
  ctx.strokeStyle = 'rgba(69, 69, 76, 0.6)'
  ctx.beginPath()
  ctx.moveTo(-6, 12)
  ctx.quadraticCurveTo(90, 18, 218, 8)
  ctx.stroke()
  ctx.restore()
}

export function Notepad({ active, ink, tool = 'pen', size = 1, onHistory, notes, ...prop }) {
  const invalidate = useThree((s) => s.invalidate)
  const sheet = useRef()
  const pen = useRef()
  const tear = useRef(-1)
  const stroke = useRef(null)
  const penAt = useRef(new Vector3(PAPER.w * 0.36, 0, PAPER.h * 0.1))
  const lift = useRef(0.012)
  const live = useRef(active)
  useLayoutEffect(() => {
    live.current = active
  }, [active])

  const { canvas, ctx, texture, paper, inkLayer, wet } = useMemo(() => {
    const view = layer()
    const paper = layer()
    drawSheet(paper.ctx)
    view.ctx.drawImage(paper.canvas, 0, 0)
    const texture = new CanvasTexture(view.canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return { canvas: view.canvas, ctx: view.ctx, texture, paper, inkLayer: layer(), wet: layer() }
  }, [])
  const history = useRef([])
  // Redraw the sheet once the handwriting font has loaded, so the scribbled password isn't in Georgia.
  useEffect(() => {
    document.fonts?.load('italic 34px Fraunces').then(() => {
      drawSheet(paper.ctx)
      compose()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const report = useRef(onHistory)
  useLayoutEffect(() => {
    report.current = onHistory
  })

  /** Paper, then ink, then the marker stroke in progress (kept apart so its overlaps don't darken). */
  function compose() {
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    ctx.drawImage(paper.canvas, 0, 0)
    ctx.drawImage(inkLayer.canvas, 0, 0)
    if (stroke.current?.tool === 'marker') {
      ctx.globalAlpha = TOOLS.marker.alpha
      ctx.globalCompositeOperation = 'multiply'
      ctx.drawImage(wet.canvas, 0, 0)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }
    texture.needsUpdate = true
    invalidate()
  }

  function snapshot() {
    history.current.push(inkLayer.ctx.getImageData(0, 0, W, H))
    if (history.current.length > UNDO_LIMIT) history.current.shift()
    report.current?.(history.current.length)
  }

  const supplies = useModel(MODELS.stationery)
  const penModel = useMemo(() => {
    const model = only(supplies, ['pencil_new_a'])
    model.updateMatrixWorld(true)
    const box = new Box3().setFromObject(model)
    const c = box.getCenter(new Vector3())
    model.position.set(-box.min.x, -c.y, -c.z)
    model.traverse((obj) => {
      obj.raycast = () => {}
    })
    model.userData.radius = (box.max.y - box.min.y) / 2
    model.userData.length = box.max.x - box.min.x
    return model
  }, [supplies])
  const over = useRef(false)
  const rest = useMemo(
    () => ({
      pos: new Vector3(PAPER.w * 0.3, 0.0044 + penModel.userData.radius, PAPER.h * 0.18),
      quat: new Quaternion().setFromEuler(new Euler(0, 1.85, 0)),
      held: new Quaternion().setFromEuler(new Euler(0, -0.75, 0.95)),
    }),
    [penModel],
  )

  useEffect(() => {
    const saved = localStorage.getItem(KEY)
    if (!saved) return
    const img = new Image()
    img.onload = () => {
      inkLayer.ctx.drawImage(img, 0, 0, W, H)
      compose()
    }
    img.src = saved
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    notes.current = {
      tear() {
        if (tear.current >= 0) return
        snapshot()
        tear.current = 0
        kick(1200)
      },
      undo() {
        const prev = history.current.pop()
        report.current?.(history.current.length)
        if (!prev) return
        inkLayer.ctx.putImageData(prev, 0, 0)
        compose()
        save()
      },
      download() {
        canvas.toBlob((blob) => {
          if (!blob) return
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'desk-note.png'
          a.click()
          window.setTimeout(() => URL.revokeObjectURL(url), 1000)
        }, 'image/png')
      },
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes, canvas])

  function save() {
    try {
      // Only the ink is stored (with alpha); the ruled paper is redrawn on load.
      localStorage.setItem(KEY, inkLayer.canvas.toDataURL('image/png'))
    } catch {
      /* storage full or blocked */
    }
  }

  function toLocal(event) {
    const local = pen.current.parent.worldToLocal(event.point.clone())
    penAt.current.set(local.x, 0, local.z)
  }

  function toPx(uv) {
    return { x: uv.x * W, y: (1 - uv.y) * H }
  }

  /** Ink for one segment of the live stroke: pen and eraser hit the ink layer, the marker the wet layer. */
  function brush(s) {
    const target = s.tool === 'marker' ? wet.ctx : inkLayer.ctx
    target.globalCompositeOperation = s.tool === 'eraser' ? 'destination-out' : 'source-over'
    target.strokeStyle = s.tool === 'eraser' ? '#000' : s.tool === 'pen' ? graphite(target, s.color) : s.color
    target.fillStyle = target.strokeStyle
    target.lineCap = 'round'
    target.lineJoin = 'round'
    return target
  }

  function onDown(event) {
    if (!live.current || event.button !== 0 || !event.uv) return
    event.stopPropagation()
    event.target.setPointerCapture(event.pointerId)
    toLocal(event)
    snapshot()
    const p = toPx(event.uv)
    const base = TOOLS[tool].sizes[size] ?? TOOLS[tool].sizes[1]
    stroke.current = { tool, color: ink, base, last: p, mid: p, width: base, t: performance.now() }
    const c = brush(stroke.current)
    c.beginPath()
    c.arc(p.x, p.y, base / 2, 0, Math.PI * 2)
    c.fill()
    compose()
    kick()
  }

  function onMove(event) {
    if (!live.current || !event.uv) return
    event.stopPropagation()
    over.current = true
    toLocal(event)
    kick()
    const s = stroke.current
    if (!s) return
    const p = toPx(event.uv)
    const now = performance.now()
    const speed = Math.hypot(p.x - s.last.x, p.y - s.last.y) / Math.max(now - s.t, 1)
    let target = s.base
    if (s.tool === 'pen') {
      // A stylus sets the width by pressure; a mouse or finger thins the line as it speeds up.
      target = event.pointerType === 'pen' && event.pressure > 0 ? s.base * (0.35 + event.pressure * 1.1) : s.base * MathUtils.clamp(1.1 - speed * 0.3, 0.5, 1.1)
    }
    s.width += (target - s.width) * 0.35
    const mid = { x: (s.last.x + p.x) / 2, y: (s.last.y + p.y) / 2 }
    const c = brush(s)
    c.lineWidth = s.width
    c.beginPath()
    c.moveTo(s.mid.x, s.mid.y)
    c.quadraticCurveTo(s.last.x, s.last.y, mid.x, mid.y)
    c.stroke()
    Object.assign(s, { last: p, mid, t: now })
    compose()
  }

  function onUp() {
    const s = stroke.current
    if (!s) return
    if (s.tool === 'marker') {
      inkLayer.ctx.globalCompositeOperation = 'multiply'
      inkLayer.ctx.globalAlpha = TOOLS.marker.alpha
      inkLayer.ctx.drawImage(wet.canvas, 0, 0)
      inkLayer.ctx.globalAlpha = 1
      inkLayer.ctx.globalCompositeOperation = 'source-over'
      wet.ctx.clearRect(0, 0, W, H)
    }
    stroke.current = null
    compose()
    save()
  }

  useEffect(() => {
    if (!active) onUp()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const g = sheet.current
    if (tear.current >= 0) {
      tear.current += dt
      const p = MathUtils.clamp(tear.current / 0.7, 0, 1)
      const e = p * p
      g.rotation.x = -e * 1.4
      g.position.y = 0.004 + e * 0.2
      g.position.z = -PAPER.h / 2 - e * 0.15
      g.children[0].material.opacity = 1 - e
      if (p >= 1) {
        tear.current = -1
        inkLayer.ctx.clearRect(0, 0, W, H)
        compose()
        localStorage.removeItem(KEY)
        g.rotation.x = 0
        g.position.set(0, 0.004, -PAPER.h / 2)
        g.children[0].material.opacity = 1
      }
      kick(100)
    }

    const p = pen.current
    const writing = active && stroke.current
    const held = active && (over.current || writing)
    lift.current += ((writing ? 0 : 0.012) - lift.current) * (1 - Math.exp(-dt * 20))
    if (held) {
      const at = penAt.current
      const k = 1 - Math.exp(-dt * 30)
      p.position.x += (at.x - p.position.x) * k
      p.position.z += (at.z - p.position.z) * k
      p.position.y += (0.004 + lift.current - p.position.y) * k
      p.quaternion.slerp(rest.held, 1 - Math.exp(-dt * 18))
    } else {
      const k = 1 - Math.exp(-dt * 12)
      p.position.lerp(rest.pos, k)
      p.quaternion.slerp(rest.quat, k)
    }
    if (!held && p.position.distanceToSquared(rest.pos) > 1e-8) kick(60)
  })

  useLayoutEffect(() => {
    pen.current.position.copy(rest.pos)
    pen.current.quaternion.copy(rest.quat)
  }, [rest])

  return (
    <Prop id="paper" {...prop} position={[PAPER.x, TOP, PAPER.z]} rotation={[0, PAPER.turn, 0]}>
      <RoundedBox args={[PAPER.w, 0.004, PAPER.h]} radius={0.0015} smoothness={2} position={[0, 0.002, 0]} receiveShadow>
        <Toon color="#f2ece1" />
      </RoundedBox>
      <group ref={sheet} position={[0, 0.004, -PAPER.h / 2]}>
        <mesh
          position={[0, 0.0002, PAPER.h / 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
          userData={{ noInk: true }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerOut={() => {
            over.current = false
            kick(800)
          }}
        >
          <planeGeometry args={[PAPER.w, PAPER.h]} />
          <Toon map={texture} transparent />
        </mesh>
      </group>
      <group ref={pen}>
        <group rotation={[0, tool === 'eraser' ? Math.PI : 0, 0]} position={[tool === 'eraser' ? penModel.userData.length : 0, 0, 0]}>
          <primitive object={penModel} />
        </group>
      </group>
    </Prop>
  )
}
