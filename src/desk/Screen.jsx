import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, Color, Float32BufferAttribute, Matrix4, Object3D, SphereGeometry, SRGBColorSpace } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { gradientMap } from './toon'
import { KEYBOARD, MONITOR, TOP, kick } from './layout'
import { Prop, Toon } from './parts.jsx'
import { paintPixel } from './pixel.jsx'
import { site } from '../content/site'

const SCREEN = { w: MONITOR.w - 0.03, h: MONITOR.h - 0.03 }
const PX = { w: 1600, h: Math.round((1600 * SCREEN.h) / SCREEN.w) }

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

/** Windoze's wallpapers and icons (Os.jsx), so the idle screen matches the live desktop. */
const WALLS = { grape: '#7b5cff', teal: '#16a596', coral: '#ff7a59', night: '#24204a' }
const ICONS = [
  ['My Files', 'folder'],
  ['Internet Exploder', 'globe'],
  ['Terminal', 'terminal'],
  ['Resume.pdf', 'doc'],
  ['Mail', 'mail'],
  ['Notepad', 'notes'],
  ['Control Panel', 'gear'],
]
const UI_FONT = '"Pixelify Sans", ui-monospace, monospace'

/** A flat box with a 2px ink outline and a hard offset shadow, in OS pixels (u = canvas px per OS px). */
function box(ctx, x, y, w, h, u, fill, shadow = 0) {
  ctx.fillStyle = '#141414'
  if (shadow) ctx.fillRect(x + shadow * u, y + shadow * u, w, h)
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = fill
  ctx.fillRect(x + 2 * u, y + 2 * u, w - 4 * u, h - 4 * u)
}

function wallpaper(ctx, wall, u) {
  ctx.fillStyle = WALLS[wall] || WALLS.grape
  ctx.fillRect(0, 0, PX.w, PX.h)
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  for (let y = 9 * u; y < PX.h; y += 18 * u) {
    for (let x = 9 * u; x < PX.w; x += 18 * u) ctx.fillRect(x - u, y - u, 2 * u, 2 * u)
  }
}

/** Text with Windoze's hard 3px ink shadow. */
function popText(ctx, text, x, y, u, shadow = 3) {
  const fill = ctx.fillStyle
  ctx.fillStyle = '#141414'
  ctx.fillText(text, x + shadow * u, y + shadow * u)
  ctx.fillStyle = fill
  ctx.fillText(text, x, y)
}

/** The lock screen as a still picture, laid out like the live one in Os.jsx (Lock). */
function drawLock(ctx, { wall }) {
  const u = PX.w / 1100
  const H = PX.h / u
  wallpaper(ctx, wall, u)
  const now = new Date()
  const cardH = 236
  const total = 64 + 22 + 22 + cardH
  const top = (H - total) / 2
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = '#ffffff'
  ctx.font = `700 ${64 * u}px ${UI_FONT}`
  popText(ctx, now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), PX.w / 2, top * u, u)
  ctx.font = `${16 * u}px ${UI_FONT}`
  ctx.fillStyle = '#ffffff'
  popText(ctx, now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }), PX.w / 2, (top + 66) * u, u)

  const cw = 340
  const cx = (1100 - cw) / 2
  const cy = top + 64 + 22 + 22
  box(ctx, cx * u, cy * u, cw * u, cardH * u, u, '#fff8ea', 6)
  const fy = cy + 22
  ctx.fillStyle = '#141414'
  ctx.beginPath()
  ctx.arc(553 * u, (fy + 45) * u, 42 * u, 0, Math.PI * 2)
  ctx.arc(550 * u, (fy + 42) * u, 42 * u, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffd23f'
  ctx.beginPath()
  ctx.arc(550 * u, (fy + 42) * u, 40 * u, 0, Math.PI * 2)
  ctx.fill()
  paintPixel(ctx, 'user', (550 - 32) * u, (fy + 10) * u, 64 * u)
  ctx.fillStyle = '#141414'
  ctx.font = `700 ${20 * u}px ${UI_FONT}`
  ctx.fillText(site.givenName, PX.w / 2, (fy + 94) * u)
  const ry = fy + 126
  box(ctx, (cx + 22) * u, ry * u, (cw - 44 - 50) * u, 34 * u, u, '#ffffff')
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.font = `${15 * u}px ${UI_FONT}`
  ctx.fillStyle = '#8a877f'
  ctx.fillText('Password', (cx + 34) * u, (ry + 17) * u)
  box(ctx, (cx + cw - 22 - 42) * u, ry * u, 42 * u, 34 * u, u, '#ffd23f', 3)
  ctx.fillStyle = '#141414'
  ctx.textAlign = 'center'
  ctx.font = `700 ${18 * u}px ${UI_FONT}`
  ctx.fillText('>', (cx + cw - 22 - 21) * u, (ry + 17) * u)
  ctx.font = `${13 * u}px ${UI_FONT}`
  ctx.fillStyle = '#5d5850'
  ctx.fillText('This computer is locked.', PX.w / 2, (ry + 58) * u)

  ctx.font = `700 ${18 * u}px ${UI_FONT}`
  ctx.textBaseline = 'alphabetic'
  const brand = 'Windoze '
  const bw = ctx.measureText(`${brand}98`).width
  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffffff'
  popText(ctx, brand, PX.w / 2 - bw / 2, PX.h - 14 * u, u, 2)
  ctx.fillStyle = '#ffd23f'
  popText(ctx, '98', PX.w / 2 - bw / 2 + ctx.measureText(brand).width, PX.h - 14 * u, u, 2)
}

/** The desktop as a still picture: dotted wallpaper, icon column and taskbar, in Windoze proportions. */
function drawScreen(ctx, { wall }) {
  const u = PX.w / 1100
  wallpaper(ctx, wall, u)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.font = `${13 * u}px ${UI_FONT}`
  const rows = Math.max(1, Math.floor((PX.h - 66 * u) / (86 * u)))
  ICONS.forEach(([label, icon], i) => {
    const cx = 10 * u + 42 * u + Math.floor(i / rows) * 88 * u
    const y = 14 * u + 4 * u + (i % rows) * 86 * u
    ctx.globalAlpha = 0.45
    paintPixel(ctx, icon, cx - 20 * u + 3 * u, y + 3 * u, 40 * u)
    ctx.globalAlpha = 1
    paintPixel(ctx, icon, cx - 20 * u, y, 40 * u)
    ctx.fillStyle = '#141414'
    ctx.fillText(label, cx + 2 * u, y + 47 * u)
    ctx.fillStyle = '#ffffff'
    ctx.fillText(label, cx, y + 45 * u)
  })

  const bar = 40 * u
  const top = PX.h - bar
  ctx.fillStyle = '#141414'
  ctx.fillRect(0, top, PX.w, bar)
  ctx.fillStyle = '#fff8ea'
  ctx.fillRect(0, top + 2 * u, PX.w, bar - 2 * u)
  const inner = bar - 12 * u
  box(ctx, 6 * u, top + 7 * u, 74 * u, inner - 2 * u, u, '#ffd23f', 2)
  paintPixel(ctx, 'star', 14 * u, top + bar / 2 - 8 * u, 18 * u)
  ctx.fillStyle = '#141414'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${14 * u}px ${UI_FONT}`
  ctx.fillText('Start', 37 * u, top + bar / 2 + u)

  const trayW = 120 * u
  box(ctx, PX.w - trayW - 6 * u, top + 7 * u, trayW, inner, u, '#ffffff')
  paintPixel(ctx, 'moon', PX.w - trayW + 4 * u, top + bar / 2 - 8 * u, 18 * u)
  const now = new Date()
  ctx.textAlign = 'right'
  ctx.fillText(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), PX.w - 18 * u, top + bar / 2 + u)
}

export function Computer({ active, mood, dark, locked, ...prop }) {
  const invalidate = useThree((s) => s.invalidate)
  const glow = useRef()
  const screen = useRef()

  const { ctx, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = PX.w
    canvas.height = PX.h
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return { ctx: canvas.getContext('2d'), texture }
  }, [])

  const redraw = useRef(() => {})
  redraw.current = () => {
    const wall = localStorage.getItem('desk-os-wall') || 'grape'
    if (locked) drawLock(ctx, { wall })
    else drawScreen(ctx, { wall })
    texture.needsUpdate = true
    invalidate()
  }
  useLayoutEffect(() => redraw.current(), [dark, active, locked])

  // Repaint for a new wallpaper, once the UI font arrives, and every minute for the clock.
  useEffect(() => {
    const paint = () => redraw.current()
    document.fonts?.load(`700 14px ${UI_FONT}`).then(paint)
    window.addEventListener('desk-os-wall', paint)
    const id = window.setInterval(paint, 60000)
    return () => {
      window.removeEventListener('desk-os-wall', paint)
      window.clearInterval(id)
    }
  }, [])

  useFrame(() => {
    const n = mood.current.night
    glow.current.intensity = 0.15 + n * 0.5
    screen.current.color.setScalar(0.88 + n * 0.12)
  })

  const standH = MONITOR.y - TOP
  const mouse = useMemo(() => mouseGeometry(), [])
  return (
    <Prop id="pc" {...prop}>
      <group position={[MONITOR.x, MONITOR.y, MONITOR.z]}>
        <RoundedBox args={[MONITOR.w, MONITOR.h, 0.024]} radius={0.008} smoothness={4} castShadow receiveShadow>
          <Toon color="#d3d5da" />
        </RoundedBox>
        <mesh name="pc-screen" position={[0, 0, 0.0122]} userData={{ noInk: true }}>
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
