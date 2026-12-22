import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import {
  Color,
  LatheGeometry,
  MathUtils,
  NoToneMapping,
  PCFShadowMap,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from 'three'
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Download, Eraser, Highlighter, Pencil, Trash2, Undo2 } from 'lucide-react'
import { Armchair, CassetteTape, Cat as CatIcon, Coffee, Gamepad2, Monitor, NotebookPen, Sprout } from 'lucide-react'
import { inkResolution } from './toon'
import { MONITOR, MUG, PAPER, PHONE, PLANT, SILL, TOP, WALL_Z, busy, kick } from './layout'
import { Inked, Prop, Toon, noHit, useSpriteTexture } from './parts.jsx'
import { Cactus, Cassette, Cat, PcTower, Phone, Table } from './objects.jsx'
import { Notepad } from './Notepad.jsx'
import { Chair } from './Chair.jsx'
import { Posters } from './Posters.jsx'
import { Computer } from './Screen.jsx'
import { Lock, Os } from './Os.jsx'
import { useTerminal } from './terminal'

const HALF_FOV = MathUtils.degToRad(16)

const SNAKE_KEYS = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
}

const PAD = [
  ['up', ChevronUp],
  ['left', ChevronLeft],
  ['down', ChevronDown],
  ['right', ChevronRight],
]

const INKS = [
  ['#45454c', 'Graphite'],
  ['#262223', 'Black'],
  ['#fa6e5a', 'Coral'],
  ['#3b5bdb', 'Blue'],
]
const MARKERS = [
  ['#ffd43b', 'Yellow'],
  ['#ff8fab', 'Pink'],
  ['#74c0fc', 'Sky'],
  ['#8ce99a', 'Mint'],
]
const PEN_TOOLS = [
  ['pen', Pencil, 'Pencil', 'P'],
  ['marker', Highlighter, 'Highlighter', 'H'],
  ['eraser', Eraser, 'Eraser', 'E'],
]
const SIZES = ['Fine', 'Medium', 'Bold']

/** [id, accessible label, chip label, icon]. The chips show on touch screens, where there is no hover. */
const HOTSPOTS = [
  ['paper', 'Write a note', 'Note', NotebookPen],
  ['pc', 'Use the computer', 'Computer', Monitor],
  ['phone', 'Play Note Snake on the phone', 'Snake', Gamepad2],
  ['cat', 'Pet the cat', 'Pet cat', CatIcon],
  ['music', 'Play or pause the cassette', 'Music', CassetteTape],
  ['mug', 'Pour the coffee into the cactus', 'Coffee', Coffee],
  ['plant', 'Poke the cactus', 'Cactus', Sprout],
  ['chair', 'Spin the chair', 'Chair', Armchair],
]

export default function Desk({ active = true, dark, lite, navigate, toggleTheme, onReady, onFocus }) {
  const [focus, setFocus] = useState('desk')
  const [hot, setHot] = useState(null)
  const [pokes, setPokes] = useState({})
  const [ink, setInk] = useState(INKS[0][0])
  const [marker, setMarker] = useState(MARKERS[0][0])
  const [tool, setTool] = useState('pen')
  const [size, setSize] = useState(1)
  const [undos, setUndos] = useState(0)
  const [loop, setLoop] = useState('never')
  const notes = useRef({})
  const phone = useRef({})
  const term = useTerminal({ navigate, toggleTheme, back: () => setFocus('desk') })
  const screenEl = useRef(null)
  const [osSize, setOsSize] = useState(null)
  const [unlocked, setUnlocked] = useState(false)

  const poke = (id) => {
    kick(1200)
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(12)
    if (id === 'paper' || id === 'pc' || id === 'phone') return setFocus(id)
    setPokes((p) => ({ ...p, [id]: (p[id] || 0) + 1 }))
  }

  useEffect(() => {
    onFocus?.(focus !== 'desk')
    kick(2000)
    if (focus !== 'desk') setHot(null)
    const onKey = (event) => {
      if (event.key === 'Escape') return setFocus('desk')
      if (focus === 'paper') {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
          event.preventDefault()
          notes.current.undo?.()
          return
        }
        if (event.ctrlKey || event.metaKey || event.altKey) return
        const pick = PEN_TOOLS.find(([, , , key]) => key.toLowerCase() === event.key.toLowerCase())
        if (pick) setTool(pick[0])
        else if (event.key === '[') setSize((n) => Math.max(0, n - 1))
        else if (event.key === ']') setSize((n) => Math.min(SIZES.length - 1, n + 1))
        return
      }
      if (focus !== 'phone') return
      const dir = SNAKE_KEYS[event.key]
      if (dir) {
        event.preventDefault()
        phone.current.turn?.(dir)
      } else if (event.key === ' ' || event.key === 'Enter') {
        if (event.target.closest?.('button')) return
        event.preventDefault()
        phone.current.start?.()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focus, onFocus])

  // Snake on a touch screen: swipe anywhere over the scene to turn, tap to start.
  const swipe = useRef(null)
  const onSwipeStart = (event) => {
    if (focus !== 'phone' || event.target.tagName !== 'CANVAS') return
    swipe.current = { x: event.clientX, y: event.clientY }
  }
  const onSwipeEnd = (event) => {
    const from = swipe.current
    swipe.current = null
    if (!from || focus !== 'phone') return
    const dx = event.clientX - from.x
    const dy = event.clientY - from.y
    if (Math.hypot(dx, dy) < 18) return phone.current.start?.()
    if (Math.abs(dx) > Math.abs(dy)) phone.current.turn?.(dx > 0 ? 'right' : 'left')
    else phone.current.turn?.(dy > 0 ? 'down' : 'up')
  }

  // The desk outlives the Home page: while another page is up it is detached, stops rendering and
  // drops whatever it was zoomed into, so coming back shows the whole desk straight away.
  useEffect(() => {
    if (active) return kick(600)
    setFocus('desk')
    setHot(null)
  }, [active])

  const shared = { focus, hot, setHot: focus === 'desk' ? setHot : () => {}, poke, pokes }

  return (
    <div
      onPointerDown={onSwipeStart}
      onPointerUp={onSwipeEnd}
      onPointerCancel={() => (swipe.current = null)}
      className={`desk${hot ? ' is-hot' : ''}${focus !== 'desk' ? ' is-focused' : ''}${focus === 'paper' ? ' is-writing' : ''}`}
    >
      <Canvas
        className="desk-canvas"
        frameloop={active ? loop : 'never'}
        resize={{ offsetSize: true }}
        shadows={lite ? false : { type: PCFShadowMap }}
        dpr={lite ? [1, 1.5] : [1, 2]}
        camera={{ fov: 32, near: 0.05, far: 30, position: [0.02, 1.42, 2.3] }}
        gl={{ antialias: true, toneMapping: NoToneMapping }}
        onPointerMissed={() => focus === 'desk' && setHot(null)}
      >
        <Suspense fallback={null}>
          <World
            {...shared}
            dark={dark}
            lite={lite}
            unlocked={unlocked}
            pen={{ ink: tool === 'marker' ? marker : ink, tool, size, onHistory: setUndos }}
            notes={notes} phone={phone} />
          <Ready onReady={onReady} onWarm={() => setLoop('demand')} />
          <ScreenTracker el={screenEl} active={active && focus === 'pc'} onSize={setOsSize} />
        </Suspense>
      </Canvas>

      {/* The computer's desktop: real DOM laid over the monitor once the camera has arrived. */}
      <div ref={screenEl} className="pc-screen" aria-hidden={focus !== 'pc'} inert={focus !== 'pc'}>
        {osSize && (
          <div className="os-scale" style={{ transform: `scale(${osSize.scale})`, transformOrigin: '0 0' }}>
            {unlocked ? (
              <Os
                size={osSize}
                dark={dark}
                term={term}
                navigate={navigate}
                toggleTheme={toggleTheme}
                onExit={() => setFocus('desk')}
                onLock={() => setUnlocked(false)}
              />
            ) : (
              <Lock size={osSize} active={active && focus === 'pc'} onUnlock={() => setUnlocked(true)} />
            )}
          </div>
        )}
      </div>

      {focus !== 'desk' && (
        <div className="desk-bar">
          <button type="button" className="button ghost" onClick={() => setFocus('desk')}>
            <ArrowLeft size={18} aria-hidden="true" />
            Back to the desk
          </button>
          {focus === 'paper' && (
            <div className="desk-tools pen-tools" role="toolbar" aria-label="Pencil and paper">
              <div className="tool-group" role="radiogroup" aria-label="Tool">
                {PEN_TOOLS.map(([id, Icon, label, key]) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    className="icon-button tool"
                    aria-checked={tool === id}
                    aria-label={`${label} (${key})`}
                    title={`${label} (${key})`}
                    onClick={() => setTool(id)}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </button>
                ))}
              </div>
              {tool !== 'eraser' && (
                <div className="tool-group" role="radiogroup" aria-label={tool === 'marker' ? 'Highlighter colour' : 'Ink colour'}>
                  {(tool === 'marker' ? MARKERS : INKS).map(([color, name]) => {
                    const on = (tool === 'marker' ? marker : ink) === color
                    return (
                      <button
                        key={color}
                        type="button"
                        role="radio"
                        className="ink-swatch"
                        style={{ '--swatch': color }}
                        aria-checked={on}
                        aria-label={name}
                        title={name}
                        onClick={() => (tool === 'marker' ? setMarker(color) : setInk(color))}
                      />
                    )
                  })}
                </div>
              )}
              <div className="tool-group" role="radiogroup" aria-label="Size">
                {SIZES.map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    role="radio"
                    className="size-dot"
                    style={{ '--dot': `${5 + i * 4}px` }}
                    aria-checked={size === i}
                    aria-label={`${label} size`}
                    title={`${label} ([ / ])`}
                    onClick={() => setSize(i)}
                  />
                ))}
              </div>
              <div className="tool-group">
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Undo (Ctrl+Z)"
                  title="Undo (Ctrl+Z)"
                  disabled={!undos}
                  onClick={() => notes.current.undo?.()}
                >
                  <Undo2 size={18} aria-hidden="true" />
                </button>
                <button type="button" className="icon-button" aria-label="Tear off the sheet" title="Tear off the sheet" onClick={() => notes.current.tear?.()}>
                  <Trash2 size={18} aria-hidden="true" />
                </button>
                <button type="button" className="icon-button" aria-label="Download the note" title="Download as PNG" onClick={() => notes.current.download?.()}>
                  <Download size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
          {focus === 'phone' && (
            <div className="desk-tools" role="group" aria-label="Snake controls">
              {PAD.map(([dir, Icon]) => (
                <button key={dir} type="button" className="icon-button" aria-label={`Turn ${dir}`} onClick={() => phone.current.turn?.(dir)}>
                  <Icon size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {focus === 'desk' && (
        <div className="desk-hotspots" role="group" aria-label="Things on the desk">
          {HOTSPOTS.map(([id, label, chip, Icon]) => (
            <button key={id} type="button" aria-label={label} onClick={() => poke(id)}>
              <Icon size={16} aria-hidden="true" />
              <span>{chip}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * Keeps the DOM desktop glued to the monitor: projects the screen mesh's corners every rendered frame,
 * sizes the overlay to match, and only shows it once the camera has stopped moving.
 */
const CORNERS = [
  [-0.5, 0.5],
  [0.5, -0.5],
]
function ScreenTracker({ el, active, onSize }) {
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const state = useRef({ last: null, still: 0, sent: '' })
  const v = useMemo(() => new Vector3(), [])

  useEffect(() => {
    if (!active) {
      el.current?.classList.remove('is-on')
      state.current.still = 0
    } else kick(1500)
  }, [active, el])

  useFrame(() => {
    const box = el.current
    if (!box || !active) return
    const mesh = scene.getObjectByName('pc-screen')
    if (!mesh) return
    const { width: w, height: h } = mesh.geometry.parameters
    const pts = CORNERS.map(([x, y]) => {
      v.set(x * w, y * h, 0)
      mesh.localToWorld(v).project(camera)
      return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height]
    })
    const rect = { x: pts[0][0], y: pts[0][1], w: pts[1][0] - pts[0][0], h: pts[1][1] - pts[0][1] }
    const s = state.current
    const moved = s.last ? Math.max(...['x', 'y', 'w', 'h'].map((k) => Math.abs(rect[k] - s.last[k]))) : Infinity
    s.still = moved < 0.6 ? s.still + 1 : 0
    s.last = rect
    Object.assign(box.style, { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px` })
    if (s.still < 3) {
      box.classList.remove('is-on')
      kick(200)
      return
    }
    // OS pixels per screen pixel: roomy on a big monitor, but never so small it can't be used on a phone.
    const scale = MathUtils.clamp(rect.w / 1100, 0.5, 1.4)
    const next = `${Math.round(rect.w / scale)}x${Math.round(rect.h / scale)}x${scale.toFixed(3)}`
    if (next !== s.sent) {
      s.sent = next
      onSize({ w: Math.round(rect.w / scale), h: Math.round(rect.h / scale), scale })
    }
    box.classList.add('is-on')
  })
  return null
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

/**
 * Warm the GPU before the first visible frame so the hand-off from the sketch doesn't stutter:
 * shaders compile in the background, textures upload a few per frame, and only then does the
 * render loop start and the scene fade in.
 */
function Ready({ onReady, onWarm }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        await gl.compileAsync(scene, camera)
      } catch {
        /* falls back to compiling on the first frame */
      }
      const textures = new Set()
      scene.traverse((obj) => {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach((m) => m && ['map', 'normalMap', 'gradientMap'].forEach((k) => m[k]?.isTexture && textures.add(m[k])))
      })
      let budget = performance.now() + 6
      for (const tex of textures) {
        if (!alive) return
        gl.initTexture(tex)
        if (performance.now() > budget) {
          await nextFrame()
          budget = performance.now() + 6
        }
      }
      if (!alive) return
      onWarm()
      // Let a few real frames land (shadow maps, first layout) before showing the canvas.
      for (let i = 0; i < 3; i++) await nextFrame()
      if (alive) onReady?.()
    })()
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

function World({ dark, lite, focus, hot, setHot, poke, pokes, pen, notes, phone, unlocked }) {
  const mood = useRef({ night: dark ? 1 : 0, target: dark ? 1 : 0 })
  mood.current.target = dark ? 1 : 0
  const prop = { hot, setHot, poke, enabled: focus === 'desk' }

  useFrame((_, dt) => {
    const m = mood.current
    if (Math.abs(m.night - m.target) < 0.002) m.night = m.target
    else {
      m.night += (m.target - m.night) * (1 - Math.exp(-Math.min(dt, 0.05) * 2.6))
      kick(60)
    }
  })

  return (
    <>
      <Ticker />
      <Rig focus={focus} lite={lite} />
      <Lights mood={mood} lite={lite} />
      <Room mood={mood} />
      <Posters />
      <Table />
      <Chair {...prop} pokes={pokes.chair} />
      <Cactus {...prop} pokes={pokes.plant} />
      <PcTower mood={mood} />
      <Cat {...prop} pokes={pokes.cat} />
      <Mug {...prop} pokes={pokes.mug} onPour={() => poke('plant')} />
      <Cassette {...prop} pokes={pokes.music} />
      <Phone {...prop} active={focus === 'phone'} control={phone} />
      <Notepad {...prop} {...pen} active={focus === 'paper'} notes={notes} />
      <Computer {...prop} active={focus === 'pc'} mood={mood} dark={dark} locked={!unlocked} />
    </>
  )
}

/** Demand-mode heartbeat: ~30fps while idle so steam keeps drifting, full rate while busy. */
function Ticker() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const id = window.setInterval(() => !document.hidden && invalidate(), 33)
    return () => window.clearInterval(id)
  }, [invalidate])
  useFrame((state) => {
    inkResolution.value.set(state.size.width * state.viewport.dpr, state.size.height * state.viewport.dpr)
    if (busy() && !document.hidden) invalidate()
  })
  return null
}

function deskShift(canvasWidth) {
  const vw = window.innerWidth
  if (vw <= 860) return 0
  const center = (0.62 * vw - (vw - canvasWidth)) / canvasWidth
  return MathUtils.clamp(center - 0.5, 0, 0.2)
}

function view(focus, aspect, out, at) {
  if (focus === 'pc') {
    const d = Math.max(0.42, 0.6 / aspect) / (2 * Math.tan(HALF_FOV))
    out.set(MONITOR.x, MONITOR.y, MONITOR.z + d)
    at.set(MONITOR.x, MONITOR.y, MONITOR.z)
  } else if (focus === 'phone') {
    const d = Math.max(0.21, 0.15 / aspect) / (2 * Math.tan(HALF_FOV))
    out.set(PHONE.x, TOP + d, PHONE.z + 0.02)
    at.set(PHONE.x, TOP, PHONE.z)
  } else if (focus === 'paper') {
    const d = Math.max(0.37, 0.3 / aspect) / (2 * Math.tan(HALF_FOV))
    out.set(PAPER.x, TOP + d, PAPER.z + 0.03)
    at.set(PAPER.x, TOP, PAPER.z)
  } else {
    out.set(0.02, 1.42, 2.3)
    at.set(0, 1.08, -0.1)
    // Portrait screens: back away along the same line so the whole desk still fits across.
    const k = MathUtils.clamp(1.3 / aspect, 1, 2.2)
    if (k > 1) out.sub(at).multiplyScalar(k).add(at)
  }
}

/** Pans (not view-offsets, which drei's Html ignores) so the desk sits right of the hero copy. */
function Rig({ focus, lite }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const look = useRef(null)
  const tmp = useMemo(() => ({ pos: new Vector3(), at: new Vector3() }), [])

  useEffect(() => kick(1500), [focus, size])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    const aspect = size.width / size.height
    view(focus, aspect, tmp.pos, tmp.at)
    if (focus === 'desk') {
      const pan = deskShift(size.width) * 2 * tmp.pos.distanceTo(tmp.at) * Math.tan(HALF_FOV) * aspect
      tmp.pos.x -= pan
      tmp.at.x -= pan
      if (!lite) {
        tmp.pos.x += state.pointer.x * 0.07
        tmp.pos.y += state.pointer.y * 0.035
      }
    }
    if (!look.current) {
      look.current = tmp.at.clone()
      camera.position.copy(tmp.pos)
    }
    const k = 1 - Math.exp(-dt * 3.4)
    camera.position.lerp(tmp.pos, k)
    look.current.lerp(tmp.at, k)
    camera.lookAt(look.current)
    if (camera.position.distanceToSquared(tmp.pos) > 1e-7) kick(80)
  })
  return null
}

const DAY = { hemi: new Color('#fff2e2'), ground: new Color('#d9a888') }
const NIGHT = { hemi: new Color('#6d7396'), ground: new Color('#2a2228') }

function Lights({ mood, lite }) {
  const hemi = useRef()
  const sun = useRef()
  const fill = useRef()
  const moon = useRef()

  useFrame(() => {
    const n = mood.current.night
    hemi.current.intensity = MathUtils.lerp(1.05, 0.3, n)
    hemi.current.color.lerpColors(DAY.hemi, NIGHT.hemi, n)
    hemi.current.groundColor.lerpColors(DAY.ground, NIGHT.ground, n)
    sun.current.intensity = MathUtils.lerp(2.8, 0, n)
    fill.current.intensity = MathUtils.lerp(0.55, 0.08, n)
    moon.current.intensity = MathUtils.lerp(0, 0.45, n)
  })

  // The sun sits outside, so the wall shades the room and light only falls in through the window.
  return (
    <>
      <hemisphereLight ref={hemi} />
      <directionalLight
        ref={sun}
        color="#ffd9b0"
        position={[-0.9, 2.9, -2.8]}
        castShadow={!lite}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-1.6}
        shadow-camera-right={1.6}
        shadow-camera-top={1.6}
        shadow-camera-bottom={-1.6}
        shadow-camera-near={0.5}
        shadow-camera-far={7}
      />
      <directionalLight ref={fill} color="#ffe8d6" position={[1.2, 1.8, 2.4]} />
      <directionalLight ref={moon} color="#8ea2ff" position={[0.2, 1.6, -2]} />
    </>
  )
}

const GLASS = { w: 1.2, h: 0.627, y: 1.46, mullion: 0.168 }

function Room({ mood }) {
  const [day, night] = useTexture(['/models/sky-day.webp', '/models/sky-night.webp'])
  day.colorSpace = SRGBColorSpace
  night.colorSpace = SRGBColorSpace
  const nightMat = useRef()

  const wall = useMemo(() => {
    const shape = new Shape()
    shape.moveTo(-2.5, 0).lineTo(2.5, 0).lineTo(2.5, 3).lineTo(-2.5, 3).lineTo(-2.5, 0)
    const hole = new Shape()
    const hw = GLASS.w / 2 + 0.02
    const hh = GLASS.h / 2 + 0.02
    hole.moveTo(-hw, GLASS.y - hh).lineTo(-hw, GLASS.y + hh).lineTo(hw, GLASS.y + hh).lineTo(hw, GLASS.y - hh)
    shape.holes.push(hole)
    return shape
  }, [])

  useFrame(() => {
    nightMat.current.opacity = mood.current.night
  })

  const frame = '#35353a'
  const bar = 0.045
  return (
    <group>
      <mesh position={[0, 0, WALL_Z]} castShadow receiveShadow userData={{ noInk: true }}>
        <shapeGeometry args={[wall]} />
        <Toon color="#f3c3a0" />
      </mesh>
      <mesh position={[-1.7, 1.5, 3]} rotation={[0, Math.PI / 2, 0]} receiveShadow userData={{ noInk: true }}>
        <planeGeometry args={[7, 3]} />
        <Toon color="#efbb98" />
      </mesh>
      <mesh position={[1.7, 1.5, 3]} rotation={[0, -Math.PI / 2, 0]} receiveShadow userData={{ noInk: true }}>
        <planeGeometry args={[7, 3]} />
        <Toon color="#efbb98" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3]} receiveShadow userData={{ noInk: true }}>
        <planeGeometry args={[3.6, 7]} />
        <Toon color="#b98a66" />
      </mesh>

      <group position={[0, GLASS.y, WALL_Z - 0.03]}>
        <mesh userData={{ noInk: true }}>
          <planeGeometry args={[GLASS.w, GLASS.h]} />
          <meshBasicMaterial map={day} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.001]} userData={{ noInk: true }}>
          <planeGeometry args={[GLASS.w, GLASS.h]} />
          <meshBasicMaterial ref={nightMat} map={night} transparent toneMapped={false} />
        </mesh>
      </group>

      <Inked position={[0, GLASS.y, WALL_Z]}>
        {[
          [0, GLASS.h / 2 + bar / 2, GLASS.w + bar * 2, bar],
          [0, -GLASS.h / 2 - bar / 2, GLASS.w + bar * 2, bar],
          [-GLASS.w / 2 - bar / 2, 0, bar, GLASS.h],
          [GLASS.w / 2 + bar / 2, 0, bar, GLASS.h],
          [GLASS.mullion, 0, 0.032, GLASS.h],
        ].map(([x, y, w, h]) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0]} castShadow>
            <boxGeometry args={[w, h, 0.07]} />
            <Toon color={frame} />
          </mesh>
        ))}
      </Inked>
      <Inked>
        <mesh position={[0, SILL.y - 0.012, SILL.z]} castShadow receiveShadow>
          <boxGeometry args={[GLASS.w + 0.2, 0.024, SILL.d]} />
          <Toon color="#3c3b40" />
        </mesh>
      </Inked>
    </group>
  )
}

/** Coffee surface heights inside the mug. */
const COFFEE = { full: 0.074, empty: 0.02 }
/** Pot rim height and soil height above the desk for the (1.25× scaled) cactus pot. */
const POT = { rim: 0.12, soil: 0.082 * 1.25, lipIn: 0.042 }
/** The rim edge the mug tips over, in the cup's own frame (front of the rim). */
const LIP = new Vector3(0, 0.09, 0.043)
/** Watering timeline in seconds: carry over, tip, pour, tip back, carry home. */
const POUR = { carry: 0.9, tip: 0.45, flow: 1.1, back: 0.4, home: 0.85 }
const POUR_TOTAL = POUR.carry + POUR.tip + POUR.flow + POUR.back + POUR.home
const MUG_TURN = -0.4

/** Where the mug goes to water the cactus, worked out in the mug's own (rotated) frame. */
function pourPose() {
  const toMug = new Vector3(MUG.x - PLANT.x, 0, MUG.z - PLANT.z).normalize()
  const lipWorld = new Vector3(PLANT.x, TOP + POT.rim + 0.03, PLANT.z).addScaledVector(toMug, POT.lipIn)
  const lip = lipWorld.sub(new Vector3(MUG.x, TOP, MUG.z)).applyAxisAngle(new Vector3(0, 1, 0), -MUG_TURN)
  const plant = new Vector3(PLANT.x - MUG.x, 0, PLANT.z - MUG.z).applyAxisAngle(new Vector3(0, 1, 0), -MUG_TURN)
  const yaw = Math.atan2(plant.x - lip.x, plant.z - lip.z)
  const base = lip.clone().sub(LIP.clone().applyAxisAngle(new Vector3(0, 1, 0), yaw))
  return { base, yaw }
}

function Mug({ pokes, onPour, ...prop }) {
  const cup = useRef()
  const tilt = useRef()
  const lip = useRef()
  const stream = useRef()
  const coffee = useRef()
  const puffs = useRef([])
  const pour = useRef(-1)
  const poured = useRef(false)
  const level = useRef({ now: COFFEE.full, target: COFFEE.full })
  const pose = useMemo(() => pourPose(), [])
  const tmp = useMemo(() => new Vector3(), [])
  const lathe = useMemo(() => {
    const pts = [
      [0, 0],
      [0.036, 0],
      [0.039, 0.004],
      [0.042, 0.085],
      [0.043, 0.09],
      [0.039, 0.09],
      [0.037, 0.012],
      [0, 0.012],
    ].map(([x, y]) => new Vector2(x, y))
    return new LatheGeometry(pts, 64)
  }, [])
  const steam = useSpriteTexture((ctx) => {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'
    ctx.lineCap = 'round'
    ctx.lineWidth = 9
    ctx.filter = 'blur(3px)'
    ctx.beginPath()
    ctx.moveTo(64, 250)
    ctx.bezierCurveTo(10, 190, 118, 140, 64, 90)
    ctx.bezierCurveTo(20, 50, 90, 30, 70, 6)
    ctx.stroke()
  })

  // A full mug gets carried over and poured into the cactus; poking the empty mug refills it.
  useEffect(() => {
    if (!pokes || pour.current >= 0) return
    const l = level.current
    if (l.target <= COFFEE.empty + 1e-4) {
      l.target = COFFEE.full
      kick(1500)
      return
    }
    pour.current = 0
    poured.current = false
    kick(POUR_TOTAL * 1000 + 300)
  }, [pokes])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    const l = level.current
    let away = 0
    let tip = 0
    if (pour.current >= 0) {
      const p = (pour.current += dt)
      const s = MathUtils.smootherstep
      const t1 = POUR.carry
      const t2 = t1 + POUR.tip
      const t3 = t2 + POUR.flow
      const t4 = t3 + POUR.back
      away = s(p, 0, t1) * (1 - s(p, t4, POUR_TOTAL))
      tip = s(p, t1, t2) * (1 - s(p, t3, t4))
      if (p > t2 && p < t3) l.target = COFFEE.empty
      if (!poured.current && p > t2 + POUR.flow * 0.5) {
        poured.current = true
        onPour?.()
      }
      if (p >= POUR_TOTAL) pour.current = -1
    }

    // Carry along an arc (up, over, down), turning to face the pot on the way.
    const c = cup.current
    c.position.copy(pose.base).multiplyScalar(away)
    c.position.y += Math.sin(Math.PI * Math.min(away, 1)) * 0.05 * (1 - tip)
    c.rotation.y = pose.yaw * away
    tilt.current.rotation.x = tip * 1.95

    if (Math.abs(l.target - l.now) > 1e-4) {
      l.now += (l.target - l.now) * (1 - Math.exp(-dt * (tip > 0 ? 2.2 : 4)))
      kick(60)
    } else l.now = l.target
    coffee.current.position.y = l.now
    coffee.current.visible = l.now > COFFEE.empty + 0.001 && tip < 0.45

    // The stream falls straight from the lip to the soil while the coffee runs out.
    const flowing = tip > 0.6 && l.now > COFFEE.empty + 0.002
    stream.current.visible = flowing
    if (flowing) {
      lip.current.getWorldPosition(tmp)
      stream.current.parent.worldToLocal(tmp)
      const soilY = POT.soil
      const len = Math.max(tmp.y - soilY, 0.001)
      stream.current.position.set(tmp.x, soilY + len / 2, tmp.z)
      const wob = 1 + Math.sin(t * 40) * 0.12
      stream.current.scale.set(wob, len, wob)
    }

    // Steam rides with the cup, hides while pouring, and stops once the mug is empty.
    const fill = MathUtils.clamp((l.now - COFFEE.empty) / (COFFEE.full - COFFEE.empty), 0, 1)
    const strength = (1 - away) * Math.min(1, fill * 3)
    const at = c.position
    puffs.current.forEach((sprite, i) => {
      const q = (t * 0.28 + i / puffs.current.length) % 1
      sprite.position.set(at.x + Math.sin(t * 0.8 + i * 2.1) * 0.012, at.y + 0.1 + q * 0.13, at.z)
      sprite.scale.set(0.045 + q * 0.03, 0.09, 1)
      sprite.material.opacity = Math.sin(Math.PI * q) * 0.42 * strength
    })
  })

  return (
    <Prop id="mug" {...prop} position={[MUG.x, TOP, MUG.z]} rotation={[0, MUG_TURN, 0]}>
      <group ref={cup}>
        <group ref={tilt} position={LIP.toArray()}>
          <object3D ref={lip} />
          <group position={LIP.clone().negate().toArray()}>
            <mesh geometry={lathe} castShadow receiveShadow>
              <Toon color="#ece2d6" side={2} />
            </mesh>
            <mesh ref={coffee} position={[0, COFFEE.full, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noInk: true }}>
              <circleGeometry args={[0.0385, 48]} />
              <Toon color="#4a2c1c" />
            </mesh>
            <mesh position={[0.045, 0.048, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
              <torusGeometry args={[0.022, 0.0065, 20, 40, Math.PI]} />
              <Toon color="#ece2d6" />
            </mesh>
          </group>
        </group>
      </group>
      <mesh ref={stream} visible={false} raycast={noHit} userData={{ noInk: true }}>
        <cylinderGeometry args={[0.0035, 0.0045, 1, 10, 1, true]} />
        <Toon color="#4a2c1c" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <sprite key={i} ref={(el) => (puffs.current[i] = el)} raycast={noHit} userData={{ noInk: true }}>
          <spriteMaterial map={steam} transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </Prop>
  )
}
