import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, Color, Float32BufferAttribute, Matrix4, Object3D, SphereGeometry, SRGBColorSpace } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { gradientMap } from './toon'
import { KEYBOARD, MONITOR, TOP, kick } from './layout'
import { Prop, Toon } from './parts.jsx'
import { APPS } from './terminal'
import { site } from '../content/site'

const SCREEN = { w: MONITOR.w - 0.03, h: MONITOR.h - 0.03 }
const PX = { w: 1600, h: Math.round((1600 * SCREEN.h) / SCREEN.w) }
const FONT = '"IBM Plex Mono", ui-monospace, monospace'
const BAR = 64
const DOCK = 84
const LINE = 40

const ROWS = [
  [['Backquote'], ...'1234567890'.split('').map((d) => [`Digit${d}`]), ['Minus'], ['Equal'], ['Backspace', 2]],
  [['Tab', 1.5], ...'QWERTYUIOP'.split('').map((k) => [`Key${k}`]), ['BracketLeft'], ['BracketRight'], ['Backslash', 1.5]],
  [['CapsLock', 1.75], ...'ASDFGHJKL'.split('').map((k) => [`Key${k}`]), ['Semicolon'], ['Quote'], ['Enter', 2.25]],
  [['ShiftLeft', 2.25], ...'ZXCVBNM'.split('').map((k) => [`Key${k}`]), ['Comma'], ['Period'], ['Slash'], ['ShiftRight', 2.75]],
  [['ControlLeft', 1.5], ['AltLeft', 1.5], ['Space', 9], ['AltRight', 1.5], ['ControlRight', 1.5]],
]
const U = 0.0222

function layoutKeys() {
  const keys = []
  ROWS.forEach((row, r) => {
    let x = -7.5 * U
    row.forEach(([code, w = 1]) => {
      keys.push({ code, x: x + (w * U) / 2, z: (r - 2) * U, w: w * U - 0.0035 })
      x += w * U
    })
  })
  return keys
}

function dockRects(ctx) {
  ctx.font = `28px ${FONT}`
  const pad = 30
  const widths = APPS.map(([label]) => ctx.measureText(label).width + pad * 2)
  const gap = 18
  let x = (PX.w - widths.reduce((a, b) => a + b, 0) - gap * (APPS.length - 1)) / 2
  return APPS.map(([label, href], i) => {
    const rect = { label, href, x, y: PX.h - DOCK + 16, w: widths[i], h: DOCK - 32 }
    x += widths[i] + gap
    return rect
  })
}

function wrap(ctx, text, max) {
  const out = []
  let line = ''
  for (const word of text.split(/(\s+)/)) {
    if (ctx.measureText(line + word).width > max && line.trim()) {
      out.push(line.trimEnd())
      line = word.trimStart()
    } else line += word
  }
  out.push(line)
  return out
}

function drawScreen(ctx, { lines, value, caret, hover }) {
  ctx.fillStyle = '#16181d'
  ctx.fillRect(0, 0, PX.w, PX.h)

  ctx.fillStyle = '#22252c'
  ctx.fillRect(0, 0, PX.w, BAR)
  ;['#ff5f57', '#febc2e', '#28c840'].forEach((color, i) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(36 + i * 30, BAR / 2, 9, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.fillStyle = '#9a968f'
  ctx.font = `26px ${FONT}`
  ctx.textBaseline = 'middle'
  ctx.fillText(`${site.github.split('/').pop()}@desk: ~`, 140, BAR / 2 + 1)

  ctx.font = `30px ${FONT}`
  const max = PX.w - 72
  const rows = []
  lines.forEach((line) => wrap(ctx, line, max).forEach((part, i) => rows.push({ text: part, cmd: i === 0 && line.startsWith('$ ') })))
  const prompt = `$ ${value}`
  const promptRows = wrap(ctx, prompt, max)
  const fit = Math.floor((PX.h - BAR - DOCK - 28) / LINE)
  const shown = rows.slice(Math.max(0, rows.length - (fit - promptRows.length)))
  let y = BAR + 22 + LINE / 2
  shown.forEach((row) => {
    ctx.fillStyle = row.cmd ? '#fa6e5a' : '#e9e2d6'
    ctx.fillText(row.text, 36, y)
    y += LINE
  })
  promptRows.forEach((part, i) => {
    if (i === 0) {
      ctx.fillStyle = '#fa6e5a'
      ctx.fillText('$', 36, y)
      ctx.fillStyle = '#e9e2d6'
      ctx.fillText(part.slice(1), 36 + ctx.measureText('$').width, y)
    } else {
      ctx.fillStyle = '#e9e2d6'
      ctx.fillText(part, 36, y)
    }
    if (i === promptRows.length - 1 && caret) {
      ctx.fillStyle = '#fa6e5a'
      ctx.fillRect(36 + ctx.measureText(part).width + 4, y - 17, 16, 34)
    }
    y += LINE
  })

  ctx.fillStyle = '#1d2026'
  ctx.fillRect(0, PX.h - DOCK, PX.w, DOCK)
  dockRects(ctx).forEach((rect) => {
    ctx.fillStyle = hover === rect.label ? '#fa6e5a' : '#2a2e36'
    ctx.beginPath()
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12)
    ctx.fill()
    ctx.fillStyle = hover === rect.label ? '#16181d' : '#e9e2d6'
    ctx.font = `28px ${FONT}`
    ctx.fillText(rect.label, rect.x + 30, rect.y + rect.h / 2 + 1)
  })
}

export function Computer({ active, mood, term, focusInput, ...prop }) {
  const invalidate = useThree((s) => s.invalidate)
  const glow = useRef()
  const screen = useRef()
  const state = useRef({ caret: true, hover: null })

  const { ctx, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = PX.w
    canvas.height = PX.h
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return { ctx: canvas.getContext('2d'), texture }
  }, [])

  const redraw = () => {
    drawScreen(ctx, { lines: term.lines, value: term.value, caret: active && state.current.caret, hover: state.current.hover })
    texture.needsUpdate = true
    invalidate()
  }
  const redrawRef = useRef(redraw)
  useLayoutEffect(() => {
    redrawRef.current = redraw
    redraw()
  })

  useEffect(() => {
    document.fonts?.load(`30px ${FONT}`).then(() => redrawRef.current())
  }, [])

  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => {
      state.current.caret = !state.current.caret
      redrawRef.current()
    }, 530)
    return () => window.clearInterval(id)
  }, [active])

  useFrame(() => {
    const n = mood.current.night
    glow.current.intensity = 0.15 + n * 0.5
    screen.current.color.setScalar(0.88 + n * 0.12)
  })

  function hit(uv) {
    if (!uv) return null
    const x = uv.x * PX.w
    const y = (1 - uv.y) * PX.h
    return dockRects(ctx).find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) || null
  }

  function onMove(event) {
    if (!active) return
    const label = hit(event.uv)?.label || null
    if (label === state.current.hover) return
    state.current.hover = label
    document.querySelector('.desk')?.classList.toggle('is-hot', !!label)
    redraw()
  }

  function onClick(event) {
    if (!active) return
    event.stopPropagation()
    const app = hit(event.uv)
    if (app) term.openApp(app.href)
    else focusInput()
  }

  const standH = MONITOR.y - TOP
  const mouse = useMemo(() => mouseGeometry(), [])
  return (
    <Prop id="pc" {...prop}>
      <group position={[MONITOR.x, MONITOR.y, MONITOR.z]}>
        <RoundedBox args={[MONITOR.w, MONITOR.h, 0.024]} radius={0.008} smoothness={4} castShadow receiveShadow>
          <Toon color="#d3d5da" />
        </RoundedBox>
        <mesh position={[0, 0, 0.0122]} userData={{ noInk: true }} onPointerMove={onMove} onClick={onClick}>
          <planeGeometry args={[SCREEN.w, SCREEN.h]} />
          <meshBasicMaterial ref={screen} map={texture} toneMapped={false} />
        </mesh>
        <mesh position={[0, -standH / 2, -0.03]} castShadow>
          <boxGeometry args={[0.045, standH, 0.016]} />
          <Toon color="#c4c6cc" />
        </mesh>
        <RoundedBox args={[0.2, 0.012, 0.14]} radius={0.005} smoothness={3} position={[0, -standH + 0.006, -0.02]} castShadow receiveShadow>
          <Toon color="#c4c6cc" />
        </RoundedBox>
        <pointLight ref={glow} position={[0, 0, 0.18]} color="#a9b8ff" distance={0.9} decay={2} />
      </group>

      <RoundedBox args={[0.5, 0.004, 0.22]} radius={0.0018} smoothness={2} position={[KEYBOARD.x + 0.045, TOP + 0.002, KEYBOARD.z]} receiveShadow>
        <Toon color="#6a6d75" />
      </RoundedBox>
      <Keyboard />
      <group position={[KEYBOARD.x + 0.235, TOP + 0.0045, KEYBOARD.z + 0.01]} rotation={[0, -0.1, 0]}>
        <mesh geometry={mouse} castShadow receiveShadow>
          <meshToonMaterial gradientMap={gradientMap} vertexColors />
        </mesh>
        <mesh position={[0, 0.0162, -0.026]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.0062, 0.0062, 0.005, 24]} />
          <meshToonMaterial gradientMap={gradientMap} color="#3a3c42" />
        </mesh>
      </group>
    </Prop>
  )
}

/** A hemisphere pulled into a mouse: humped toward the palm, with a grey base and button seam. */
function mouseGeometry() {
  const geo = new SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2)
  const p = geo.attributes.position
  const colors = []
  const shell = new Color('#f3f3f5')
  const grip = new Color('#5f636c')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const hump = 0.6 + 0.4 * Math.exp(-((z - 0.25) ** 2) / 0.3)
    const waist = 1 - 0.08 * Math.exp(-(z ** 2) / 0.1)
    p.setXYZ(i, x * 0.031 * waist, y * 0.025 * hump, z * 0.058)
    const seam = Math.abs(x) < 0.05 && z < -0.15
    const c = seam || y < 0.3 ? grip : shell
    colors.push(c.r, c.g, c.b)
  }
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}

function Keyboard() {
  const caps = useRef()
  const keys = useMemo(() => layoutKeys(), [])
  const index = useMemo(() => new Map(keys.map((k, i) => [k.code, i])), [keys])
  const down = useRef(new Float32Array(keys.length))
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.25), [])
  const temp = useMemo(() => ({ obj: new Object3D(), m: new Matrix4() }), [])

  function place() {
    keys.forEach((k, i) => {
      temp.obj.position.set(k.x, 0.016 - down.current[i] * 0.004, k.z)
      temp.obj.scale.set(k.w, 0.008, U - 0.0035)
      temp.obj.updateMatrix()
      caps.current.setMatrixAt(i, temp.obj.matrix)
    })
    caps.current.instanceMatrix.needsUpdate = true
  }

  useLayoutEffect(place)

  useEffect(() => {
    const press = (event) => {
      const i = index.get(event.code)
      if (i === undefined) return
      down.current[i] = 1
      kick(300)
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [index])

  useFrame((_, delta) => {
    const d = down.current
    let moving = false
    for (let i = 0; i < d.length; i++) {
      if (d[i] <= 0) continue
      d[i] = Math.max(0, d[i] - Math.min(delta, 0.05) * 7)
      moving = true
    }
    if (moving) place()
  })

  return (
    <group position={[KEYBOARD.x, TOP + 0.0072, KEYBOARD.z]} rotation={[0.04, 0, 0]}>
      <RoundedBox args={[0.36, 0.012, 0.13]} radius={0.004} smoothness={3} position={[0, 0.006, 0]} castShadow receiveShadow>
        <Toon color="#d8d9dd" />
      </RoundedBox>
      <instancedMesh ref={caps} args={[geometry, null, keys.length]} castShadow>
        <Toon color="#f4f4f2" />
      </instancedMesh>
    </group>
  )
}
