import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import {
  CanvasTexture,
  CatmullRomCurve3,
  LatheGeometry,
  MathUtils,
  Matrix4,
  MeshToonMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { gradientMap } from './toon'
import { PC, PHONE, PLANT, RADIO, SILL, TOP, kick } from './layout'
import { Inked, Prop, Toon, useSpriteTexture } from './parts.jsx'

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'))
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

/** Seeded so the grain and stripes look the same on every visit. */
function rng(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

const SLAB = { w: 1.44, d: 0.58, t: 0.03, z: 0.01 }
const STEEL = '#2b2b30'

export function Table() {
  const grain = useMemo(
    () =>
      canvasTexture(1024, 256, (ctx) => {
        const r = rng(7)
        ctx.fillStyle = '#d29d6b'
        ctx.fillRect(0, 0, 1024, 256)
        for (let i = 0; i < 70; i++) {
          const y = r() * 256
          ctx.strokeStyle = `rgba(150, 92, 52, ${0.06 + r() * 0.1})`
          ctx.lineWidth = 1 + r() * 2.5
          ctx.beginPath()
          ctx.moveTo(0, y)
          for (let x = 0; x <= 1024; x += 64) ctx.lineTo(x, y + Math.sin(x * 0.006 + i) * 3)
          ctx.stroke()
        }
      }),
    [],
  )
  const leg = 0.032
  const legH = TOP - SLAB.t
  const zs = [SLAB.z - SLAB.d / 2 + 0.05, SLAB.z + SLAB.d / 2 - 0.05]

  return (
    <Inked>
      <RoundedBox
        args={[SLAB.w, SLAB.t, SLAB.d]}
        radius={0.008}
        smoothness={4}
        position={[0, TOP - SLAB.t / 2, SLAB.z]}
        castShadow
        receiveShadow
      >
        <Toon color="#ffffff" map={grain} />
      </RoundedBox>
      {[-1, 1].map((side) => {
        const x = side * (SLAB.w / 2 - 0.07)
        return (
          <group key={side}>
            {zs.map((z) => (
              <mesh key={z} position={[x, legH / 2, z]} castShadow receiveShadow>
                <boxGeometry args={[leg, legH, leg]} />
                <Toon color={STEEL} />
              </mesh>
            ))}
            <mesh position={[x, legH - 0.012, SLAB.z]} castShadow>
              <boxGeometry args={[leg, 0.024, SLAB.d - 0.1]} />
              <Toon color={STEEL} />
            </mesh>
            <mesh position={[x, 0.012, SLAB.z]} castShadow receiveShadow>
              <boxGeometry args={[leg * 1.3, 0.024, SLAB.d - 0.04]} />
              <Toon color={STEEL} />
            </mesh>
          </group>
        )
      })}
      <mesh position={[0, legH - 0.05, zs[0]]} castShadow>
        <boxGeometry args={[SLAB.w - 0.14, 0.03, 0.012]} />
        <Toon color={STEEL} />
      </mesh>
    </Inked>
  )
}

/** A lathed column with V-shaped ribs pushed into it. */
function ribbed(height, radius, ribs, depth) {
  const dome = Math.min(radius * 1.2, height * 0.5)
  const at = (y) => {
    const u = (y - (height - dome)) / dome
    return u <= 0 ? radius : radius * Math.sqrt(Math.max(0, 1 - u * u))
  }
  const pts = []
  for (let i = 0; i <= 32; i++) {
    const y = (i / 32) * height
    pts.push(new Vector2(Math.max(at(y), 0.0002), y))
  }
  const geo = new LatheGeometry(pts, ribs * 6)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    const k = 1 + depth * (Math.abs(Math.cos((Math.atan2(z, x) * ribs) / 2)) - 0.6)
    p.setX(i, x * k)
    p.setZ(i, z * k)
  }
  geo.computeVertexNormals()

  const spines = []
  for (let r = 0; r < ribs; r++) {
    const a = (r / ribs) * Math.PI * 2
    for (let y = 0.012; y < height - 0.004; y += 0.016) {
      const rad = at(y) * (1 + depth * 0.4) + 0.001
      spines.push([Math.cos(a) * rad, y + (r % 2) * 0.008, Math.sin(a) * rad])
    }
  }
  return { geo, spines }
}

function Spines({ points }) {
  const ref = useRef()
  useEffect(() => {
    const m = new Matrix4()
    points.forEach(([x, y, z], i) => ref.current.setMatrixAt(i, m.makeTranslation(x, y, z)))
    ref.current.instanceMatrix.needsUpdate = true
  }, [points])
  return (
    <instancedMesh ref={ref} args={[null, null, points.length]}>
      <sphereGeometry args={[0.0013, 6, 4]} />
      <meshBasicMaterial color="#fbf3df" />
    </instancedMesh>
  )
}

function Flower({ color, ...rest }) {
  return (
    <group {...rest}>
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} rotation={[0, (i / 9) * Math.PI * 2, 0]}>
          <mesh position={[0.011, 0.004, 0]} rotation={[0, 0, 0.55]} scale={[0.012, 0.0028, 0.0058]}>
            <sphereGeometry args={[1, 16, 10]} />
            <Toon color={color} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.006, 0]} scale={[0.0055, 0.004, 0.0055]} userData={{ noInk: true }}>
        <sphereGeometry args={[1, 12, 8]} />
        <Toon color="#ffd25a" />
      </mesh>
    </group>
  )
}

const SOIL = 0.082

export function Cactus({ pokes, ...prop }) {
  const sway = useRef({ a: 0, v: 0 })
  const body = useRef()
  const tall = useMemo(() => ribbed(0.17, 0.026, 12, 0.26), [])
  const round = useMemo(() => ribbed(0.05, 0.02, 12, 0.28), [])
  const pot = useMemo(() => {
    const pts = [
      [0, 0],
      [0.045, 0],
      [0.048, 0.004],
      [0.056, 0.09],
      [0.059, 0.094],
      [0.055, 0.096],
      [0.051, SOIL],
      [0, SOIL],
    ].map(([x, y]) => new Vector2(x, y))
    return new LatheGeometry(pts, 64)
  }, [])
  const pebbles = useMemo(() => {
    const r = rng(3)
    return Array.from({ length: 9 }, () => {
      const a = r() * Math.PI * 2
      const d = 0.03 + r() * 0.016
      return { p: [Math.cos(a) * d, SOIL + 0.002, Math.sin(a) * d], s: 0.004 + r() * 0.003, c: r() > 0.5 ? '#e9e3d6' : '#b9b2a6' }
    })
  }, [])

  useEffect(() => {
    if (!pokes) return
    sway.current.v += 3
    kick(2500)
  }, [pokes])

  useFrame((state, delta) => {
    const s = sway.current
    const dt = Math.min(delta, 0.05)
    s.v += (-60 * s.a - 3 * s.v) * dt
    s.a += s.v * dt
    body.current.rotation.z = s.a * 0.14
    body.current.rotation.x = s.a * 0.05
    const squash = 1 - Math.abs(s.a) * 0.06
    body.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash))
    if (Math.abs(s.v) > 0.01) kick(60)
  })

  const green = '#5d9a5b'
  return (
    <Prop id="plant" {...prop} position={[PLANT.x, TOP, PLANT.z]} scale={1.25} rotation={[0, 0.5, 0]}>
      <mesh geometry={pot} castShadow receiveShadow>
        <Toon color="#efe9e1" />
      </mesh>
      <mesh position={[0, 0.034, 0]} castShadow userData={{ noInk: true }}>
        <cylinderGeometry args={[0.0525, 0.0512, 0.012, 64, 1, true]} />
        <Toon color="#e07a55" />
      </mesh>
      <mesh position={[0, SOIL + 0.0005, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noInk: true }}>
        <circleGeometry args={[0.051, 48]} />
        <Toon color="#5b4030" />
      </mesh>
      {pebbles.map(({ p, s, c }, i) => (
        <mesh key={i} position={p} scale={[s, s * 0.6, s]} userData={{ noInk: true }}>
          <sphereGeometry args={[1, 10, 8]} />
          <Toon color={c} />
        </mesh>
      ))}
      <group ref={body} position={[0, SOIL, 0]}>
        <group position={[-0.018, -0.004, -0.01]}>
          <mesh geometry={tall.geo} castShadow receiveShadow>
            <Toon color={green} />
          </mesh>
          <Spines points={tall.spines} />
          <Flower color="#ff7aa8" position={[0, 0.166, 0]} />
        </group>
        <group position={[0.022, -0.004, 0.014]} rotation={[0.16, 0, -0.24]}>
          <mesh geometry={round.geo} castShadow receiveShadow>
            <Toon color="#6aa865" />
          </mesh>
          <Spines points={round.spines} />
          <Flower color="#fa6e5a" position={[0, 0.046, 0]} scale={0.7} />
        </group>
      </group>
    </Prop>
  )
}

function taperedTail(points, radius) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  const segs = 48
  const radial = 14
  const geo = new TubeGeometry(curve, segs, radius, radial, false)
  const p = geo.attributes.position
  const c = new Vector3()
  const v = new Vector3()
  for (let i = 0; i <= segs; i++) {
    curve.getPointAt(i / segs, c)
    const k = MathUtils.lerp(1, 0.55, i / segs)
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j
      v.fromBufferAttribute(p, idx).sub(c).multiplyScalar(k).add(c)
      p.setXYZ(idx, v.x, v.y, v.z)
    }
  }
  geo.computeVertexNormals()
  return { geo, tip: points[points.length - 1], tipR: radius * 0.55 }
}

const FUR = '#f0a35e'
const CREAM = '#f8dcb8'
/** Sill position: the head peeks out left of the monitor, the rest of her hides behind it. */
const CAT_X = -0.4

function whiskers() {
  const pts = []
  for (const side of [-1, 1]) {
    for (const [dy, spread] of [[0.003, 0.004], [0, 0], [-0.003, -0.005]]) {
      pts.push(side * 0.011, -0.012 + dy * 0.5, 0.034, side * 0.046, -0.01 + dy + spread, 0.026)
    }
  }
  return new Float32Array(pts)
}

export function Cat({ pokes, ...prop }) {
  const breath = useRef()
  const head = useRef()
  const ears = useRef([])
  const tail = useRef()
  const hearts = useRef([])
  const zs = useRef([])
  const wake = useRef(-1)

  const stripes = useMemo(() => {
    const tex = canvasTexture(256, 128, (ctx) => {
      const r = rng(11)
      ctx.fillStyle = FUR
      ctx.fillRect(0, 0, 256, 128)
      ctx.fillStyle = '#cf7a3c'
      for (let x = 0; x < 256; x += 21) {
        const w = 5 + r() * 5
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.bezierCurveTo(x + 8, 40, x - 6, 80, x + 3, 128)
        ctx.lineTo(x + 3 + w, 128)
        ctx.bezierCurveTo(x - 6 + w, 80, x + 8 + w, 40, x + w, 0)
        ctx.fill()
      }
    })
    tex.wrapS = RepeatWrapping
    return tex
  }, [])
  const fur = useMemo(() => new MeshToonMaterial({ gradientMap, color: '#ffffff', map: stripes }), [stripes])
  const whiskerPts = useMemo(() => whiskers(), [])
  const tailGeo = useMemo(
    () =>
      taperedTail(
        [
          [0.02, 0.03, -0.1],
          [0.06, 0.018, -0.06],
          [0.072, 0.013, 0.01],
          [0.056, 0.012, 0.075],
          [0.02, 0.012, 0.11],
          [-0.012, 0.013, 0.118],
        ],
        0.012,
      ),
    [],
  )
  const heart = useSpriteTexture((ctx) => {
    ctx.fillStyle = '#fa6e5a'
    ctx.font = '110px serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('\u2665', 64, 128)
  })
  const zzz = useSpriteTexture((ctx) => {
    ctx.fillStyle = '#3b3436'
    ctx.font = 'italic 600 120px "Fraunces", Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('z', 64, 128)
  })

  useEffect(() => {
    if (!pokes) return
    wake.current = 0
    kick(2600)
  }, [pokes])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const b = 1 + Math.sin(t * 1.7) * 0.018
    breath.current.scale.set(1 + (b - 1) * 0.6, b, 1)
    tail.current.rotation.y = Math.sin(t * 0.7) * 0.03

    let lift = 0
    if (wake.current >= 0) {
      wake.current += Math.min(delta, 0.05)
      const w = wake.current
      lift = Math.sin(Math.PI * Math.min(w / 1.8, 1))
      tail.current.rotation.y += Math.sin(w * 9) * 0.12 * lift
      hearts.current.forEach((sprite, i) => {
        const q = MathUtils.clamp((w - 0.3 - i * 0.2) / 1.3, 0, 1)
        sprite.visible = q > 0 && q < 1
        sprite.position.set(Math.sin(q * 6 + i * 2) * 0.03, 0.12 + q * 0.18, 0.08)
        sprite.material.opacity = Math.sin(Math.PI * q)
      })
      if (w > 2.4) {
        wake.current = -1
        hearts.current.forEach((sprite) => (sprite.visible = false))
      }
    }
    head.current.rotation.set(-lift * 0.45, 0.75 + lift * 0.15, 0.22 * (1 - lift))
    ears.current.forEach((ear, i) => {
      ear.rotation.x = -0.15 + Math.max(0, Math.sin(t * 5 + i)) ** 40 * 0.25 + lift * 0.1
    })
    zs.current.forEach((sprite, i) => {
      const q = (t * 0.22 + i / 3) % 1
      sprite.visible = lift < 0.05
      sprite.position.set(-0.02 - q * 0.05 + Math.sin(q * 7 + i) * 0.008, 0.08 + q * 0.12, 0.09)
      const s = 0.016 + q * 0.018
      sprite.scale.set(s, s * 2, 1)
      sprite.material.opacity = Math.sin(Math.PI * q) * 0.85
    })
  })

  const eye = (side) => (
    <mesh
      position={[side * 0.0135, 0.003, 0.0322]}
      rotation={[0, side * 0.42, Math.PI]}
      userData={{ noInk: true }}
    >
      <torusGeometry args={[0.0062, 0.00115, 8, 20, Math.PI]} />
      <meshBasicMaterial color="#2a2224" />
    </mesh>
  )

  return (
    <Prop id="cat" {...prop} position={[CAT_X, SILL.y, SILL.z + 0.02]} rotation={[0, -Math.PI / 2, 0]} scale={1.15}>
      <group ref={breath}>
        <mesh material={fur} position={[0, 0.038, -0.012]} scale={[0.058, 0.04, 0.086]} castShadow receiveShadow>
          <sphereGeometry args={[1, 40, 28]} />
        </mesh>
        <mesh material={fur} position={[0.014, 0.043, -0.058]} scale={[0.05, 0.044, 0.048]} castShadow>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>
      </group>

      <group ref={tail}>
        <mesh geometry={tailGeo.geo} material={fur} castShadow />
        <mesh position={tailGeo.tip} castShadow>
          <sphereGeometry args={[tailGeo.tipR, 16, 12]} />
          <Toon color="#cf7a3c" />
        </mesh>
      </group>

      <mesh position={[0, 0.03, 0.062]} scale={[0.036, 0.028, 0.026]}>
        <sphereGeometry args={[1, 24, 16]} />
        <Toon color={CREAM} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.018, 0.01, 0.098]} scale={[0.0135, 0.0095, 0.024]} castShadow>
          <sphereGeometry args={[1, 20, 14]} />
          <Toon color={CREAM} />
        </mesh>
      ))}

      <group ref={head} position={[0, 0.048, 0.058]}>
        <group position={[0, -0.004, 0.026]}>
          <mesh material={fur} scale={[1.08, 0.9, 0.95]} castShadow>
            <sphereGeometry args={[0.034, 40, 28]} />
          </mesh>
          <mesh position={[0, -0.012, 0.025]} scale={[1.2, 0.78, 0.85]}>
            <sphereGeometry args={[0.014, 24, 16]} />
            <Toon color={CREAM} />
          </mesh>
          <mesh position={[0, -0.0065, 0.0365]} scale={[1.3, 0.8, 1]} userData={{ noInk: true }}>
            <sphereGeometry args={[0.0035, 12, 8]} />
            <Toon color="#e48a86" />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} material={fur} position={[side * 0.026, -0.012, 0.008]} scale={[0.016, 0.014, 0.016]}>
              <sphereGeometry args={[1, 20, 14]} />
            </mesh>
          ))}
          <lineSegments userData={{ noInk: true }}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[whiskerPts, 3]} />
            </bufferGeometry>
            <lineBasicMaterial color="#fff6ea" />
          </lineSegments>
          {eye(-1)}
          {eye(1)}
          {[-1, 1].map((side, i) => (
            <group key={side} ref={(el) => (ears.current[i] = el)} position={[side * 0.02, 0.022, -0.002]}>
              <group rotation={[0, 0, -side * 0.38]}>
                <mesh position={[0, 0.011, 0]} castShadow>
                  <coneGeometry args={[0.013, 0.024, 20]} />
                  <Toon color={FUR} />
                </mesh>
                <mesh position={[0, 0.009, 0.0045]} userData={{ noInk: true }}>
                  <coneGeometry args={[0.007, 0.015, 16]} />
                  <Toon color="#f2b3a6" />
                </mesh>
              </group>
            </group>
          ))}
        </group>
      </group>

      {[0, 1, 2].map((i) => (
        <sprite key={`h${i}`} ref={(el) => (hearts.current[i] = el)} visible={false} scale={[0.04, 0.08, 1]}>
          <spriteMaterial map={heart} transparent depthWrite={false} />
        </sprite>
      ))}
      {[0, 1, 2].map((i) => (
        <sprite key={`z${i}`} ref={(el) => (zs.current[i] = el)} userData={{ noInk: true }}>
          <spriteMaterial map={zzz} transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </Prop>
  )
}

const NOTES = ['\u266A', '\u266B', '\u266A', '\u266C', '\u266B']
const NOTE_INK = ['#fa6e5a', '#f2b632', '#e0884f', '#ff8f7a', '#f2b632']

const BODY = '#9a968c'
const DECK = '#f0b429'
const DARK = '#2c2b30'
const P = { w: 0.11, h: 0.2, d: 0.05 }

function Screw(props) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} userData={{ noInk: true }} {...props}>
      <cylinderGeometry args={[0.0035, 0.0035, 0.002, 16]} />
      <Toon color={DARK} />
    </mesh>
  )
}

function Reel({ spin, ...rest }) {
  return (
    <group {...rest}>
      <mesh userData={{ noInk: true }}>
        <circleGeometry args={[0.0075, 32]} />
        <Toon color={DARK} />
      </mesh>
      <group ref={spin} position={[0, 0, 0.0004]}>
        <mesh userData={{ noInk: true }}>
          <circleGeometry args={[0.0032, 24]} />
          <Toon color="#f4efe4" />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 3) * Math.PI * 2]} position={[0, 0, 0.0002]} userData={{ noInk: true }}>
            <planeGeometry args={[0.0012, 0.0062]} />
            <Toon color={DARK} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** A chunky toon tape player on the window sill: reels spin, the speaker thumps and notes float out while it plays. */
export function Cassette({ pokes, ...prop }) {
  const cone = useRef()
  const reels = useRef([])
  const notes = useRef([])
  const rings = useRef([])
  const playing = useRef(true)
  const vol = useRef(1)
  const textures = useSpriteTexture((ctx, canvas) => {
    canvas.width = 128 * NOTES.length
    canvas.height = 128
    ctx.font = '96px "Noto Music", "Segoe UI Symbol", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    NOTES.forEach((note, i) => {
      ctx.fillStyle = NOTE_INK[i]
      ctx.fillText(note, 64 + i * 128, 68)
    })
  })
  const frames = useMemo(
    () =>
      NOTES.map((_, i) => {
        const tex = textures.clone()
        tex.repeat.set(1 / NOTES.length, 1)
        tex.offset.set(i / NOTES.length, 0)
        return tex
      }),
    [textures],
  )

  useEffect(() => {
    if (!pokes) return
    playing.current = !playing.current
    kick(1500)
  }, [pokes])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    vol.current += ((playing.current ? 1 : 0) - vol.current) * (1 - Math.exp(-dt * 4))
    const v = vol.current
    const beat = Math.abs(Math.sin(t * Math.PI * 1.8))
    cone.current.scale.setScalar(1 + beat * 0.07 * v)
    cone.current.position.z = beat * 0.002 * v
    reels.current.forEach((reel) => reel && (reel.rotation.z -= dt * 5 * v))
    notes.current.forEach((sprite, i) => {
      const q = (t * 0.24 + i / notes.current.length) % 1
      const side = i % 2 ? 1 : -1
      sprite.position.set(side * (0.015 + q * 0.07) + Math.sin(q * 9 + i) * 0.012, 0.07 + q * 0.26, 0.05 + q * 0.05)
      sprite.material.rotation = Math.sin(q * 6 + i) * 0.35
      const s = 0.04 + Math.sin(Math.PI * q) * 0.014
      sprite.scale.set(s, s, 1)
      sprite.material.opacity = Math.sin(Math.PI * q) * v
    })
    rings.current.forEach((ring, i) => {
      const q = (t * 0.9 + i * 0.5) % 1
      ring.scale.setScalar(0.9 + q * 1.1)
      ring.material.opacity = (1 - q) * 0.55 * v
    })
    if (Math.abs(v - (playing.current ? 1 : 0)) > 0.01) kick(60)
  })

  const front = P.d / 2
  const speakerY = 0.056
  return (
    <Prop id="music" {...prop} position={[RADIO.x, SILL.y, RADIO.z]} rotation={[0, -0.32, 0]}>
      <RoundedBox args={[P.w, P.h, P.d]} radius={0.008} smoothness={4} position={[0, P.h / 2, 0]} castShadow receiveShadow>
        <Toon color={BODY} />
      </RoundedBox>

      <RoundedBox args={[0.088, 0.082, 0.012]} radius={0.004} smoothness={3} position={[0.007, 0.148, front]} castShadow>
        <Toon color={DECK} />
      </RoundedBox>
      <mesh position={[0.011, 0.15, front + 0.0062]} userData={{ noInk: true }}>
        <planeGeometry args={[0.066, 0.046]} />
        <Toon color="#3a3438" />
      </mesh>
      <RoundedBox args={[0.058, 0.036, 0.004]} radius={0.0015} smoothness={2} position={[0.011, 0.15, front + 0.007]}>
        <Toon color="#f7cf5a" />
      </RoundedBox>
      <mesh position={[0.011, 0.15, front + 0.0092]} userData={{ noInk: true }}>
        <planeGeometry args={[0.012, 0.009]} />
        <Toon color="#f4efe4" />
      </mesh>
      {[-1, 1].map((s, i) => (
        <Reel key={s} spin={(el) => (reels.current[i] = el)} position={[0.011 + s * 0.016, 0.151, front + 0.0092]} />
      ))}
      {[0.168, 0.152, 0.136].map((y) => (
        <RoundedBox key={y} args={[0.012, 0.012, 0.008]} radius={0.002} smoothness={2} position={[-0.044, y, front + 0.002]}>
          <Toon color="#46454b" />
        </RoundedBox>
      ))}

      <RoundedBox args={[0.1, 0.09, 0.006]} radius={0.003} smoothness={2} position={[0, speakerY, front + 0.001]} castShadow>
        <Toon color="#7f7b72" />
      </RoundedBox>
      <mesh position={[0, speakerY, front + 0.0045]}>
        <torusGeometry args={[0.031, 0.0042, 14, 48]} />
        <Toon color="#dcd8cf" />
      </mesh>
      <group position={[0, speakerY, front + 0.004]}>
        <group ref={cone}>
          <mesh userData={{ noInk: true }}>
            <circleGeometry args={[0.03, 48]} />
            <Toon color={DARK} />
          </mesh>
          {[-0.0135, -0.0045, 0.0045, 0.0135].map((x, i) => (
            <RoundedBox key={x} args={[0.0065, i % 3 ? 0.04 : 0.03, 0.003]} radius={0.0015} smoothness={2} position={[x, 0, 0.001]}>
              <Toon color="#5b5960" />
            </RoundedBox>
          ))}
        </group>
      </group>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => (
        <Screw key={`${sx}${sy}`} position={[sx * 0.042, speakerY + sy * 0.037, front + 0.0045]} />
      ))}

      <mesh position={[0.028, P.h + 0.006, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.015, 0.013, 32]} />
        <Toon color="#1f1f22" />
      </mesh>
      <group position={[-0.022, P.h + 0.011, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.042, 32]} />
          <Toon color={DARK} />
        </mesh>
        <mesh userData={{ noInk: true }}>
          <cylinderGeometry args={[0.0124, 0.0124, 0.012, 32]} />
          <Toon color="#ece7dc" />
        </mesh>
      </group>
      <mesh position={[-P.w / 2 - 0.001, 0.14, 0]} rotation={[0, Math.PI / 2, Math.PI / 2]}>
        <torusGeometry args={[0.026, 0.0022, 8, 28, Math.PI]} />
        <Toon color="#c9c6bf" />
      </mesh>

      {[0, 1].map((i) => (
        <mesh key={i} ref={(el) => (rings.current[i] = el)} position={[0, speakerY, front + 0.008]} userData={{ noInk: true }}>
          <ringGeometry args={[0.034, 0.037, 48]} />
          <meshBasicMaterial color="#fa6e5a" transparent depthWrite={false} opacity={0} />
        </mesh>
      ))}
      {frames.map((map, i) => (
        <sprite key={i} ref={(el) => (notes.current[i] = el)} userData={{ noInk: true }}>
          <spriteMaterial map={map} transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </Prop>
  )
}

const PH = { w: 0.072, h: 0.15, t: 0.008 }
const SNAKE = { cols: 15, rows: 25, cell: 34, top: 170 }
const BEST_KEY = 'desk-snake-best'
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

function newGame(best) {
  const mid = Math.floor(SNAKE.rows / 2)
  return {
    status: 'ready',
    snake: [[7, mid], [6, mid], [5, mid]],
    dir: 'right',
    next: 'right',
    food: [11, mid - 4],
    score: 0,
    best,
    clock: 0,
  }
}

function placeFood(g) {
  for (;;) {
    const f = [Math.floor(Math.random() * SNAKE.cols), Math.floor(Math.random() * SNAKE.rows)]
    if (!g.snake.some(([x, y]) => x === f[0] && y === f[1])) return f
  }
}

/** One tick of Note Snake. Returns false once the snake bites a wall or itself. */
function stepGame(g) {
  const [dx, dy] = DIRS[g.next]
  g.dir = g.next
  const [hx, hy] = g.snake[0]
  const head = [hx + dx, hy + dy]
  const out = head[0] < 0 || head[1] < 0 || head[0] >= SNAKE.cols || head[1] >= SNAKE.rows
  if (out || g.snake.some(([x, y]) => x === head[0] && y === head[1])) return false
  g.snake.unshift(head)
  if (head[0] === g.food[0] && head[1] === g.food[1]) {
    g.score += 1
    g.food = placeFood(g)
  } else {
    g.snake.pop()
  }
  return true
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

function drawLock(ctx, w, h, best) {
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#ffb38a')
  bg.addColorStop(0.55, '#fa6e5a')
  bg.addColorStop(1, '#4b2f5e')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  const now = new Date()
  ctx.fillStyle = '#fff8ef'
  ctx.textAlign = 'center'
  ctx.font = '500 30px Outfit, system-ui, sans-serif'
  ctx.fillText(now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }), w / 2, 190)
  ctx.font = '600 150px Fraunces, Georgia, serif'
  ctx.fillText(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }), w / 2, 340)
  const card = (y, title, body) => {
    roundRect(ctx, 36, y, w - 72, 120, 28, 'rgba(255, 248, 239, 0.88)')
    ctx.textAlign = 'left'
    ctx.fillStyle = '#3b3436'
    ctx.font = '600 28px Outfit, system-ui, sans-serif'
    ctx.fillText(title, 64, y + 50)
    ctx.font = '26px Outfit, system-ui, sans-serif'
    ctx.fillStyle = '#6b6264'
    ctx.fillText(body, 64, y + 90)
    ctx.textAlign = 'center'
  }
  card(h - 420, '\u266A Now playing', 'Desk tape, side A')
  card(h - 280, 'Note Snake', best ? `Best: ${best} notes. Tap to play` : 'Tap the phone to play')
  roundRect(ctx, w / 2 - 90, h - 40, 180, 10, 5, 'rgba(255, 248, 239, 0.85)')
}

function drawGame(ctx, w, h, g) {
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#2d2433')
  bg.addColorStop(1, '#17131c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  const { cols, rows, cell, top } = SNAKE
  const left = (w - cols * cell) / 2

  ctx.textAlign = 'left'
  ctx.fillStyle = '#fff3e6'
  ctx.font = '600 44px Fraunces, Georgia, serif'
  ctx.fillText('Note Snake', left, 110)
  ctx.textAlign = 'right'
  ctx.font = '500 26px Outfit, system-ui, sans-serif'
  ctx.fillStyle = '#ffb38a'
  ctx.fillText(`${g.score}  \u00b7  best ${g.best}`, w - left, 108)

  roundRect(ctx, left - 6, top - 6, cols * cell + 12, rows * cell + 12, 18, 'rgba(255, 243, 230, 0.05)')
  ctx.fillStyle = 'rgba(255, 243, 230, 0.08)'
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) ctx.fillRect(left + x * cell + cell / 2 - 1.5, top + y * cell + cell / 2 - 1.5, 3, 3)
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const fx = left + g.food[0] * cell + cell / 2
  const fy = top + g.food[1] * cell + cell / 2
  const glow = ctx.createRadialGradient(fx, fy, 2, fx, fy, cell)
  glow.addColorStop(0, 'rgba(242, 182, 50, 0.45)')
  glow.addColorStop(1, 'rgba(242, 182, 50, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(fx - cell, fy - cell, cell * 2, cell * 2)
  ctx.font = '600 46px "Noto Music", "Segoe UI Symbol", serif'
  ctx.fillStyle = '#f7c548'
  ctx.fillText('\u266A', fx, fy + 3)

  g.snake.forEach(([x, y], i) => {
    const k = i / Math.max(g.snake.length - 1, 1)
    const fill = i === 0 ? '#ffd0b5' : `hsl(${8 + k * 26}, 92%, ${66 - k * 14}%)`
    roundRect(ctx, left + x * cell + 3, top + y * cell + 3, cell - 6, cell - 6, 9, fill)
  })
  const [hx, hy] = g.snake[0]
  const [dx, dy] = DIRS[g.dir]
  ctx.fillStyle = '#2d2433'
  for (const s of [-1, 1]) {
    const ex = left + hx * cell + cell / 2 + dx * 6 + -dy * s * 7
    const ey = top + hy * cell + cell / 2 + dy * 6 + dx * s * 7
    ctx.beginPath()
    ctx.arc(ex, ey, 3.5, 0, Math.PI * 2)
    ctx.fill()
  }

  if (g.status !== 'play') {
    roundRect(ctx, 50, h / 2 - 120, w - 100, 210, 30, 'rgba(23, 19, 28, 0.86)')
    ctx.fillStyle = '#fff3e6'
    ctx.font = '600 40px Fraunces, Georgia, serif'
    ctx.fillText(g.status === 'over' ? `${g.score} notes!` : 'Ready?', w / 2, h / 2 - 50)
    ctx.font = '26px Outfit, system-ui, sans-serif'
    ctx.fillStyle = '#ffb38a'
    ctx.fillText('Swipe, or use the arrow keys', w / 2, h / 2 + 5)
    ctx.fillText(g.status === 'over' ? 'Tap to play again' : 'Tap to start', w / 2, h / 2 + 45)
  }
  ctx.textBaseline = 'alphabetic'
  roundRect(ctx, w / 2 - 90, h - 40, 180, 10, 5, 'rgba(255, 243, 230, 0.5)')
}

/** A phone on the desk: a live lock screen that opens into a tiny game of Note Snake. */
export function Phone({ active, control, ...prop }) {
  const live = useRef(active)
  const swipe = useRef(null)
  const { ctx, texture, size } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = Math.round((512 * PH.h) / PH.w)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 8
    return { ctx: canvas.getContext('2d'), texture: tex, size: [canvas.width, canvas.height] }
  }, [])
  const game = useRef(null)
  if (!game.current) game.current = newGame(readBest())

  const draw = () => {
    if (live.current) drawGame(ctx, size[0], size[1], game.current)
    else drawLock(ctx, size[0], size[1], game.current.best)
    texture.needsUpdate = true
    kick(100)
  }

  useLayoutEffect(() => {
    live.current = active
    if (active && game.current.status === 'over') game.current = newGame(game.current.best)
    draw()
  })

  useEffect(() => {
    const id = window.setInterval(() => !live.current && draw(), 20000)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function start() {
    const g = game.current
    if (g.status === 'play') return
    if (g.status === 'over') game.current = newGame(g.best)
    game.current.status = 'play'
    draw()
  }

  function turn(dir) {
    const g = game.current
    const [dx, dy] = DIRS[dir]
    const [cx, cy] = DIRS[g.dir]
    if (g.status !== 'play') start()
    if (dx !== -cx || dy !== -cy) game.current.next = dir
  }

  useEffect(() => {
    control.current = { turn, start }
  })

  useFrame((_, delta) => {
    const g = game.current
    if (!live.current || g.status !== 'play') return
    kick(200)
    g.clock += Math.min(delta, 0.1)
    const every = Math.max(0.075, 0.16 - g.score * 0.004)
    if (g.clock < every) return
    g.clock = 0
    if (!stepGame(g)) {
      g.status = 'over'
      if (g.score > g.best) {
        g.best = g.score
        try {
          localStorage.setItem(BEST_KEY, String(g.best))
        } catch {
          /* storage blocked */
        }
      }
    }
    draw()
  })

  function onDown(event) {
    if (!live.current || !event.uv) return
    event.stopPropagation()
    swipe.current = event.uv.clone()
  }

  function onUp(event) {
    if (!live.current || !swipe.current) return
    event.stopPropagation()
    const from = swipe.current
    swipe.current = null
    const to = event.uv || from
    const dx = to.x - from.x
    const dy = to.y - from.y
    if (Math.hypot(dx, dy) < 0.05) return start()
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 'right' : 'left')
    else turn(dy > 0 ? 'up' : 'down')
  }

  return (
    <Prop id="phone" {...prop} position={[PHONE.x, TOP, PHONE.z]} rotation={[0, PHONE.turn, 0]}>
      <RoundedBox args={[PH.w, PH.t, PH.h]} radius={0.0035} smoothness={4} position={[0, PH.t / 2, 0]} castShadow receiveShadow>
        <Toon color="#25262b" />
      </RoundedBox>
      <mesh
        position={[0, PH.t + 0.0002, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        userData={{ noInk: true }}
        onPointerDown={onDown}
        onPointerUp={onUp}
      >
        <planeGeometry args={[PH.w - 0.005, PH.h - 0.005]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, PH.t + 0.0004, -PH.h / 2 + 0.008]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noInk: true }}>
        <planeGeometry args={[0.016, 0.0045]} />
        <meshBasicMaterial color="#111114" />
      </mesh>
    </Prop>
  )
}

const FAN_R = 0.043

function Fan({ material, spin, ...rest }) {
  return (
    <group {...rest}>
      <mesh material={material}>
        <torusGeometry args={[FAN_R, 0.0032, 10, 64]} />
      </mesh>
      <group ref={spin}>
        <mesh position={[0, 0, 0.002]}>
          <circleGeometry args={[0.012, 32]} />
          <meshToonMaterial gradientMap={gradientMap} color="#2c2f37" />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation={[0, 0, (i / 7) * Math.PI * 2]}>
            <mesh position={[0.025, 0, 0]} rotation={[0.45, 0, 0.3]} scale={[0.017, 0.0085, 1]}>
              <circleGeometry args={[1, 20]} />
              <meshToonMaterial gradientMap={gradientMap} color="#4a4f5c" side={2} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/** A white glass-front tower: three lit intake fans up front, a tempered side panel showing the GPU. */
export function PcTower({ mood }) {
  const spins = useRef([])
  const rgb = useMemo(
    () => new MeshToonMaterial({ gradientMap, color: '#d7e0ff', emissive: '#8fa6ff', emissiveIntensity: 0.6 }),
    [],
  )
  const led = useMemo(
    () => new MeshToonMaterial({ gradientMap, color: '#ffffff', emissive: '#7fd6ff', emissiveIntensity: 0.6 }),
    [],
  )

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    spins.current.forEach((fan) => fan && (fan.rotation.z -= dt * 4.5))
    const n = mood.current.night
    rgb.emissiveIntensity = 0.55 + n * 1.5
    led.emissiveIntensity = 0.5 + n * 1.4
  })

  const { w, h, d } = PC
  const front = d / 2
  const side = -w / 2
  return (
    <Inked position={[PC.x, TOP + 0.008 + h / 2, PC.z]}>
      <RoundedBox args={[w, h, d]} radius={0.01} smoothness={4} castShadow receiveShadow>
        <Toon color="#e9eaee" />
      </RoundedBox>

      <mesh position={[0, -0.006, front + 0.001]} userData={{ noInk: true }}>
        <planeGeometry args={[w - 0.022, h - 0.06]} />
        <Toon color="#181a20" />
      </mesh>
      {[0.1, 0, -0.1].map((y, i) => (
        <Fan
          key={y}
          material={rgb}
          spin={(el) => (spins.current[i] = el)}
          position={[0, y - 0.006, front + 0.002]}
          userData={{ noInk: true }}
        />
      ))}
      <mesh position={[0, -0.006, front + 0.005]} userData={{ noInk: true }}>
        <planeGeometry args={[w - 0.022, h - 0.06]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.07} depthWrite={false} />
      </mesh>
      <mesh position={[w * 0.3, h / 2 - 0.0165, front + 0.001]} userData={{ noInk: true }}>
        <circleGeometry args={[0.0055, 24]} />
        <Toon color="#c9cbd1" />
      </mesh>
      <mesh position={[w * 0.3, h / 2 - 0.0165, front + 0.0015]} material={led} userData={{ noInk: true }}>
        <ringGeometry args={[0.0042, 0.0055, 24]} />
      </mesh>
      <mesh position={[-w * 0.12, h / 2 - 0.0165, front + 0.001]} material={led} userData={{ noInk: true }}>
        <planeGeometry args={[0.05, 0.0018]} />
      </mesh>

      <group position={[side - 0.001, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh userData={{ noInk: true }}>
          <planeGeometry args={[d - 0.028, h - 0.028]} />
          <Toon color="#15171c" />
        </mesh>
        <mesh position={[0.02, 0.06, 0.0005]} userData={{ noInk: true }}>
          <planeGeometry args={[0.17, 0.2]} />
          <Toon color="#22252c" />
        </mesh>
        <mesh position={[0.03, 0.1, 0.002]} material={rgb} userData={{ noInk: true }}>
          <ringGeometry args={[0.022, 0.026, 40]} />
        </mesh>
        {[0.075, 0.086].map((x) => (
          <mesh key={x} position={[x, 0.1, 0.002]} userData={{ noInk: true }}>
            <planeGeometry args={[0.005, 0.06]} />
            <Toon color="#3b3f4a" />
          </mesh>
        ))}
        <mesh position={[0.01, -0.03, 0.004]}>
          <boxGeometry args={[0.2, 0.038, 0.006]} />
          <Toon color="#30333b" />
        </mesh>
        <mesh position={[0.01, -0.051, 0.0075]} material={rgb} userData={{ noInk: true }}>
          <planeGeometry args={[0.19, 0.0035]} />
        </mesh>
        <mesh position={[0, 0, 0.009]} userData={{ noInk: true }}>
          <planeGeometry args={[d - 0.028, h - 0.028]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.06} depthWrite={false} />
        </mesh>
      </group>

      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, -h / 2 - 0.004, s * (d / 2 - 0.03)]}>
          <boxGeometry args={[w - 0.02, 0.008, 0.02]} />
          <Toon color="#3a3b40" />
        </mesh>
      ))}
    </Inked>
  )
}
