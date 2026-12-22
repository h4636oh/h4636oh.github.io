import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, CatmullRomCurve3, CylinderGeometry, DoubleSide, MathUtils, RepeatWrapping, TubeGeometry, Vector3 } from 'three'
import { CHAIR, kick } from './layout'
import { Prop, Toon } from './parts.jsx'

const FRAME = '#26272c'
const FABRIC = '#34363e'
const CHROME = '#9ea2ab'

/** The backrest bends around the sitter: a slice of a cylinder of this radius, centred in front of it. */
const BACK = {
  w: 0.46,
  h: 0.4,
  r: 0.62,
  corner: 0.07,
  y: 0.72,
  z: 0.25,
  tilt: 0.14,
}

/** Bend a point of the flat backrest (u across, v up) onto the curved surface. */
function bend(u, v) {
  const a = u / BACK.r
  return new Vector3(BACK.r * Math.sin(a), v, BACK.r * Math.cos(a) - BACK.r)
}

function backFrameGeometry() {
  const hw = BACK.w / 2
  const hh = BACK.h / 2
  const c = BACK.corner
  const pts = []
  const corners = [
    [hw - c, hh - c, 0],
    [-hw + c, hh - c, Math.PI / 2],
    [-hw + c, -hh + c, Math.PI],
    [hw - c, -hh + c, (3 * Math.PI) / 2],
  ]
  corners.forEach(([cx, cy, start]) => {
    for (let i = 0; i <= 6; i++) {
      const t = start + (i / 6) * (Math.PI / 2)
      pts.push(bend(cx + Math.cos(t) * c, cy + Math.sin(t) * c))
    }
  })
  return new TubeGeometry(new CatmullRomCurve3(pts, true), 120, 0.012, 8, true)
}

function slice(width, height) {
  const theta = width / BACK.r
  const geo = new CylinderGeometry(BACK.r, BACK.r, height, 32, 1, true, -theta / 2, theta)
  geo.translate(0, 0, -BACK.r)
  return geo
}

function meshTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  ctx.strokeStyle = '#2c2e35'
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(64, 64)
  ctx.moveTo(64, 0)
  ctx.lineTo(0, 64)
  ctx.stroke()
  const tex = new CanvasTexture(canvas)
  tex.wrapS = RepeatWrapping
  tex.wrapT = RepeatWrapping
  tex.repeat.set(16, 14)
  tex.anisotropy = 4
  return tex
}

/** Seconds to roll out (and back), the whole move, and how far back it rolls in metres. */
const SPIN = { out: 0.6, total: 2.6, back: 0.3 }

/** A mesh-back task chair pulled out from the desk; poke it and it spins. */
export function Chair({ pokes, ...prop }) {
  const spin = useRef()
  const roll = useRef()
  const turn = useRef(-1)
  const frame = useMemo(() => backFrameGeometry(), [])
  const panel = useMemo(() => slice(BACK.w - 0.02, BACK.h - 0.02), [])
  const lumbar = useMemo(() => slice(BACK.w - 0.04, 0.055), [])
  const weave = useMemo(() => meshTexture(), [])

  useEffect(() => {
    if (!pokes || turn.current >= 0) return
    turn.current = 0
    kick(SPIN.total * 1000 + 200)
  }, [pokes])

  // Roll back clear of the desk edge, spin once, then tuck back in (spinning in place swings the back through the top).
  useFrame((_, delta) => {
    if (turn.current < 0) return
    const t = (turn.current += Math.min(delta, 0.05))
    const out = MathUtils.smootherstep(t, 0, SPIN.out) * (1 - MathUtils.smootherstep(t, SPIN.total - SPIN.out, SPIN.total))
    roll.current.position.z = out * SPIN.back
    spin.current.rotation.y = MathUtils.smootherstep(t, SPIN.out * 0.8, SPIN.total - SPIN.out * 0.8) * Math.PI * 2
    if (t >= SPIN.total) {
      turn.current = -1
      roll.current.position.z = 0
      spin.current.rotation.y = 0
    }
    kick(60)
  })

  return (
    <Prop id="chair" {...prop} position={[CHAIR.x, 0, CHAIR.z]} rotation={[0, CHAIR.turn, 0]}>
      <group ref={roll}>
        <Base />
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.034, 0.14, 20]} />
          <Toon color={FRAME} />
        </mesh>
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.019, 0.019, 0.16, 16]} />
          <Toon color={CHROME} />
        </mesh>

        <group ref={spin}>
          <RoundedBox args={[0.2, 0.04, 0.22]} radius={0.01} smoothness={2} position={[0, 0.39, 0.01]} castShadow>
            <Toon color={FRAME} />
          </RoundedBox>
          <RoundedBox args={[0.5, 0.07, 0.48]} radius={0.03} smoothness={4} position={[0, 0.445, 0]} castShadow receiveShadow>
            <Toon color={FABRIC} />
          </RoundedBox>

          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.275, 0, 0.03]}>
              <mesh position={[-s * 0.05, 0.41, 0]} castShadow>
                <boxGeometry args={[0.1, 0.022, 0.04]} />
                <Toon color={FRAME} />
              </mesh>
              <mesh position={[0, 0.53, 0]} castShadow>
                <boxGeometry args={[0.028, 0.24, 0.04]} />
                <Toon color={FRAME} />
              </mesh>
              <RoundedBox args={[0.065, 0.026, 0.25]} radius={0.011} smoothness={3} position={[0, 0.66, -0.02]} castShadow>
                <Toon color={FRAME} />
              </RoundedBox>
            </group>
          ))}

          <mesh position={[0, 0.405, 0.17]} castShadow>
            <boxGeometry args={[0.06, 0.03, 0.18]} />
            <Toon color={FRAME} />
          </mesh>
          <mesh position={[0, 0.5, BACK.z - 0.01]} rotation={[BACK.tilt * 0.5, 0, 0]} castShadow>
            <boxGeometry args={[0.055, 0.22, 0.024]} />
            <Toon color={FRAME} />
          </mesh>

          <group position={[0, BACK.y, BACK.z]} rotation={[BACK.tilt, 0, 0]}>
            <mesh geometry={frame} castShadow>
              <Toon color={FRAME} />
            </mesh>
            <mesh geometry={panel} castShadow userData={{ noInk: true }}>
              <Toon color="#ffffff" map={weave} alphaTest={0.4} side={DoubleSide} />
            </mesh>
            <mesh geometry={lumbar} position={[0, -BACK.h * 0.22, 0.004]} castShadow userData={{ noInk: true }}>
              <Toon color={FRAME} side={DoubleSide} />
            </mesh>
          </group>
        </group>
      </group>
    </Prop>
  )
}

/** Five-star base: tapered spokes from a hub, a caster at each tip. */
function Base() {
  const legs = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2 + 0.3), [])
  return (
    <group>
      <mesh position={[0, 0.085, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.05, 0.04, 20]} />
        <Toon color={FRAME} />
      </mesh>
      {legs.map((a) => (
        <group key={a} rotation={[0, a, 0]}>
          <mesh position={[0, 0.075, 0.15]} rotation={[MathUtils.degToRad(-6), 0, 0]} castShadow>
            <boxGeometry args={[0.04, 0.026, 0.28]} />
            <Toon color={FRAME} />
          </mesh>
          <group position={[0, 0.028, 0.285]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.026, 0.026, 0.024, 18]} />
              <Toon color="#1c1d21" />
            </mesh>
            <mesh position={[0, 0.032, 0]}>
              <boxGeometry args={[0.016, 0.024, 0.016]} />
              <Toon color={FRAME} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}
