import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Box3, CanvasTexture, Euler, MathUtils, Quaternion, SRGBColorSpace, Vector3 } from 'three'
import { PAPER, TOP, kick } from './layout'
import { MODELS, Prop, Toon, only, useModel } from './parts.jsx'

const W = 800
const H = Math.round((W * PAPER.h) / PAPER.w)
const KEY = 'desk-note'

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
}

export function Notepad({ active, ink, notes, ...prop }) {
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

  const { canvas, ctx, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    drawSheet(ctx)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return { canvas, ctx, texture }
  }, [])

  const supplies = useModel(MODELS.stationery)
  const penModel = useMemo(() => {
    const model = only(supplies, ['pen_blue'])
    model.updateMatrixWorld(true)
    const box = new Box3().setFromObject(model)
    const c = box.getCenter(new Vector3())
    model.position.set(-box.min.x, -c.y, -c.z)
    model.traverse((obj) => {
      obj.raycast = () => {}
    })
    model.userData.radius = (box.max.y - box.min.y) / 2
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
      ctx.drawImage(img, 0, 0, W, H)
      texture.needsUpdate = true
      invalidate()
    }
    img.src = saved
  }, [ctx, texture, invalidate])

  useEffect(() => {
    notes.current = {
      tear() {
        if (tear.current < 0) tear.current = 0
        kick(1200)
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
  }, [notes, canvas])

  function save() {
    try {
      localStorage.setItem(KEY, canvas.toDataURL('image/webp', 0.8))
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

  function onDown(event) {
    if (!live.current || event.button !== 0 || !event.uv) return
    event.stopPropagation()
    event.target.setPointerCapture(event.pointerId)
    toLocal(event)
    const p = toPx(event.uv)
    stroke.current = { last: p, mid: p, width: 4, t: performance.now() }
    ctx.fillStyle = ink
    ctx.beginPath()
    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2)
    ctx.fill()
    texture.needsUpdate = true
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
    const target = event.pointerType === 'pen' && event.pressure > 0 ? 1.5 + event.pressure * 5 : MathUtils.clamp(5.2 - speed * 1.6, 2.2, 5.2)
    s.width += (target - s.width) * 0.35
    const mid = { x: (s.last.x + p.x) / 2, y: (s.last.y + p.y) / 2 }
    ctx.strokeStyle = ink
    ctx.lineWidth = s.width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(s.mid.x, s.mid.y)
    ctx.quadraticCurveTo(s.last.x, s.last.y, mid.x, mid.y)
    ctx.stroke()
    Object.assign(s, { last: p, mid, t: now })
    texture.needsUpdate = true
  }

  function onUp() {
    if (!stroke.current) return
    stroke.current = null
    save()
  }

  useEffect(() => {
    if (!active) stroke.current = null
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
        drawSheet(ctx)
        texture.needsUpdate = true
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
        <primitive object={penModel} />
      </group>
    </Prop>
  )
}
