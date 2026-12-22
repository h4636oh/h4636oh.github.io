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
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Download, Eraser } from 'lucide-react'
import { inkResolution } from './toon'
import { MONITOR, MUG, PAPER, PHONE, SILL, TOP, WALL_Z, busy, kick } from './layout'
import { Inked, Prop, Toon, useSpriteTexture } from './parts.jsx'
import { Cactus, Cassette, Cat, PcTower, Phone, Table } from './objects.jsx'
import { Notepad } from './Notepad.jsx'
import { Computer } from './Screen.jsx'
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

const HOTSPOTS = [
  ['paper', 'Write a note'],
  ['pc', 'Use the computer'],
  ['cat', 'Pet the cat'],
  ['mug', 'Sip the coffee'],
  ['music', 'Play or pause the cassette'],
  ['phone', 'Play Note Snake on the phone'],
  ['plant', 'Poke the cactus'],
]

export default function Desk({ dark, lite, navigate, toggleTheme, onReady, onFocus }) {
  const [focus, setFocus] = useState('desk')
  const [hot, setHot] = useState(null)
  const [pokes, setPokes] = useState({})
  const [ink, setInk] = useState('#262223')
  const notes = useRef({})
  const phone = useRef({})
  const input = useRef(null)
  const term = useTerminal({ navigate, toggleTheme, back: () => setFocus('desk') })
  const focusInput = () => input.current?.focus({ preventScroll: true })

  const poke = (id) => {
    kick(1200)
    if (id === 'paper' || id === 'pc' || id === 'phone') return setFocus(id)
    setPokes((p) => ({ ...p, [id]: (p[id] || 0) + 1 }))
  }

  useEffect(() => {
    onFocus?.(focus !== 'desk')
    kick(2000)
    if (focus !== 'desk') setHot(null)
    if (focus === 'pc') input.current?.focus({ preventScroll: true })
    const onKey = (event) => {
      if (event.key === 'Escape') return setFocus('desk')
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

  const shared = { focus, hot, setHot: focus === 'desk' ? setHot : () => {}, poke, pokes }

  return (
    <div className={`desk${hot ? ' is-hot' : ''}${focus !== 'desk' ? ' is-focused' : ''}${focus === 'paper' ? ' is-writing' : ''}`}>
      <Canvas
        className="desk-canvas"
        frameloop="demand"
        resize={{ offsetSize: true }}
        shadows={lite ? false : { type: PCFShadowMap }}
        dpr={lite ? 1 : [1, 2]}
        camera={{ fov: 32, near: 0.05, far: 30, position: [0.02, 1.42, 2.3] }}
        gl={{ antialias: true, toneMapping: NoToneMapping }}
        onPointerMissed={() => focus === 'desk' && setHot(null)}
      >
        <Suspense fallback={null}>
          <World {...shared} dark={dark} lite={lite} ink={ink} notes={notes} phone={phone} term={term} focusInput={focusInput} />
          <Ready onReady={onReady} />
        </Suspense>
      </Canvas>

      {focus === 'pc' && (
        <form className="pc-form" onSubmit={term.submit}>
          <input
            ref={input}
            className="pc-input"
            value={term.value}
            onChange={(event) => term.setValue(event.target.value)}
            onKeyDown={term.onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            enterKeyHint="send"
            aria-label="Terminal command. Type help to start."
          />
        </form>
      )}

      {focus !== 'desk' && (
        <div className="desk-bar">
          <button type="button" className="button ghost" onClick={() => setFocus('desk')}>
            <ArrowLeft size={18} aria-hidden="true" />
            Back to the desk
          </button>
          {focus === 'paper' && (
            <div className="desk-tools" role="group" aria-label="Pen">
              {['#262223', '#fa6e5a', '#3b5bdb'].map((color) => (
                <button
                  key={color}
                  type="button"
                  className="ink-swatch"
                  style={{ '--swatch': color }}
                  aria-pressed={ink === color}
                  aria-label={`Ink ${color}`}
                  onClick={() => setInk(color)}
                />
              ))}
              <button type="button" className="icon-button" aria-label="Tear off the sheet" onClick={() => notes.current.tear?.()}>
                <Eraser size={18} aria-hidden="true" />
              </button>
              <button type="button" className="icon-button" aria-label="Download the note" onClick={() => notes.current.download?.()}>
                <Download size={18} aria-hidden="true" />
              </button>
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
          {HOTSPOTS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => poke(id)}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Ready({ onReady }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => onReady?.())
    return () => cancelAnimationFrame(id)
  }, [onReady])
  return null
}

function World({ dark, lite, focus, hot, setHot, poke, pokes, ink, notes, phone, term, focusInput }) {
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
      <Table />
      <Cactus {...prop} pokes={pokes.plant} />
      <PcTower mood={mood} />
      <Cat {...prop} pokes={pokes.cat} />
      <Mug {...prop} pokes={pokes.mug} />
      <Cassette {...prop} pokes={pokes.music} />
      <Phone {...prop} active={focus === 'phone'} control={phone} />
      <Notepad {...prop} active={focus === 'paper'} ink={ink} notes={notes} />
      <Computer {...prop} active={focus === 'pc'} mood={mood} term={term} focusInput={focusInput} />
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
    const d = Math.max(0.42, 0.68 / aspect) / (2 * Math.tan(HALF_FOV))
    out.set(MONITOR.x, MONITOR.y, MONITOR.z + d)
    at.set(MONITOR.x, MONITOR.y, MONITOR.z)
  } else if (focus === 'phone') {
    const d = Math.max(0.21, 0.15 / aspect) / (2 * Math.tan(HALF_FOV))
    out.set(PHONE.x, TOP + d, PHONE.z + 0.02)
    at.set(PHONE.x, TOP, PHONE.z)
  } else if (focus === 'paper') {
    const d = Math.max(0.42, 0.34 / aspect) / (2 * Math.tan(HALF_FOV))
    out.set(PAPER.x, TOP + d, PAPER.z + 0.03)
    at.set(PAPER.x, TOP, PAPER.z)
  } else {
    out.set(0.02, 1.42, 2.3)
    at.set(0, 1.08, -0.1)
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
      <mesh position={[-1.7, 1.5, 0.6]} rotation={[0, Math.PI / 2, 0]} receiveShadow userData={{ noInk: true }}>
        <planeGeometry args={[2.2, 3]} />
        <Toon color="#efbb98" />
      </mesh>
      <mesh position={[1.7, 1.5, 0.6]} rotation={[0, -Math.PI / 2, 0]} receiveShadow userData={{ noInk: true }}>
        <planeGeometry args={[2.2, 3]} />
        <Toon color="#efbb98" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.6]} receiveShadow userData={{ noInk: true }}>
        <planeGeometry args={[3.6, 2.2]} />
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

function Mug({ pokes, ...prop }) {
  const cup = useRef()
  const sip = useRef(-1)
  const puffs = useRef([])
  const strength = useRef(1)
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

  useEffect(() => {
    if (!pokes) return
    sip.current = 0
    kick(2000)
  }, [pokes])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (sip.current >= 0) {
      sip.current += Math.min(delta, 0.05)
      const p = MathUtils.clamp(sip.current / 1.4, 0, 1)
      const lift = Math.sin(Math.PI * p)
      cup.current.position.y = lift * 0.06
      cup.current.rotation.x = -lift * 0.5
      strength.current = 1 + lift * 1.5
      if (p >= 1) sip.current = -1
    } else {
      strength.current = 1
    }
    puffs.current.forEach((sprite, i) => {
      const q = (t * 0.28 + i / puffs.current.length) % 1
      sprite.position.set(Math.sin(t * 0.8 + i * 2.1) * 0.012, 0.1 + q * 0.13, 0)
      sprite.scale.set(0.045 + q * 0.03, 0.09, 1)
      sprite.material.opacity = Math.sin(Math.PI * q) * 0.42 * Math.min(strength.current, 1.8)
    })
  })

  return (
    <Prop id="mug" {...prop} position={[MUG.x, TOP, MUG.z]} rotation={[0, -0.4, 0]}>
      <group ref={cup}>
        <mesh geometry={lathe} castShadow receiveShadow>
          <Toon color="#ece2d6" side={2} />
        </mesh>
        <mesh position={[0, 0.074, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noInk: true }}>
          <circleGeometry args={[0.039, 48]} />
          <Toon color="#4a2c1c" />
        </mesh>
        <mesh position={[0.045, 0.048, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <torusGeometry args={[0.022, 0.0065, 20, 40, Math.PI]} />
          <Toon color="#ece2d6" />
        </mesh>
      </group>
      {[0, 1, 2].map((i) => (
        <sprite key={i} ref={(el) => (puffs.current[i] = el)} userData={{ noInk: true }}>
          <spriteMaterial map={steam} transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </Prop>
  )
}
