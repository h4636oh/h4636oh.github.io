import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Box3, CanvasTexture, SRGBColorSpace, Vector3 } from 'three'
import { gradientMap, inkMat, shadows, toonify, useInk } from './toon'
import { kick } from './layout'

export const MODELS = Object.fromEntries(['stationery'].map((name) => [name, `/models/${name}.glb`]))
Object.values(MODELS).forEach((url) => useGLTF.preload(url))

/** For decorations that must not catch the pointer (lines pick from up to 1 m away; hidden sprites still pick). */
export const noHit = () => {}

/** A 128x256 canvas sprite, drawn once. */
export function useSpriteTexture(draw) {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 256
    draw(canvas.getContext('2d'), canvas)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    return tex
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

export function Toon({ color, ...rest }) {
  return <meshToonMaterial gradientMap={gradientMap} color={color} {...rest} />
}

export function Inked({ children, ...rest }) {
  const ref = useRef()
  const ink = useMemo(() => inkMat(), [])
  useInk(ref, ink)
  return (
    <group ref={ref} {...rest}>
      {children}
    </group>
  )
}

/** A clickable thing on the desk: it bubbles up (springy swell from its base) on hover, `poke(id)` on click. */
export function Prop({ id, hot, setHot, poke, enabled, children, groupRef, ...rest }) {
  const own = useRef()
  const ref = groupRef || own
  const bubble = useRef()
  const spring = useRef({ s: 1, v: 0, pivot: null })
  const ink = useMemo(() => inkMat(), [])
  useInk(ref, ink)
  const on = enabled && hot === id

  useFrame((state, delta) => {
    const sp = spring.current
    const target = on ? BUBBLE.scale + Math.sin(state.clock.elapsedTime * 3) * BUBBLE.float : 1
    if (!on && Math.abs(sp.s - 1) < 1e-4 && Math.abs(sp.v) < 1e-4) return
    if (!sp.pivot) {
      // Swell about the bottom centre of what's inside, so it grows up off the desk instead of drifting.
      const box = new Box3().setFromObject(bubble.current)
      const base = new Vector3((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2)
      sp.pivot = bubble.current.worldToLocal(base)
    }
    const dt = Math.min(delta, 1 / 30)
    sp.v += ((target - sp.s) * BUBBLE.stiffness - sp.v * BUBBLE.damping) * dt
    sp.s += sp.v * dt
    if (!on && Math.abs(sp.s - 1) < 1e-4 && Math.abs(sp.v) < 1e-4) {
      sp.s = 1
      sp.v = 0
    }
    bubble.current.scale.setScalar(sp.s)
    bubble.current.position.copy(sp.pivot).multiplyScalar(1 - sp.s)
    kick(80)
  })

  return (
    <group
      ref={ref}
      {...rest}
      onPointerOver={(event) => {
        if (!enabled) return
        event.stopPropagation()
        setHot(id)
        kick()
      }}
      onPointerOut={() => {
        setHot((current) => (current === id ? null : current))
        kick()
      }}
      onClick={(event) => {
        if (!enabled) return
        event.stopPropagation()
        spring.current.v -= 1.2
        poke(id)
      }}
    >
      <group ref={bubble}>{children}</group>
    </group>
  )
}

/** Hover swell: rest scale, gentle float while held, and an under-damped spring so it pops past and settles. */
const BUBBLE = { scale: 1.07, float: 0.008, stiffness: 320, damping: 13 }

/** Clone a cached glTF with toon materials; `prepare` may tweak the clone. */
export function useModel(url, prepare) {
  const { scene } = useGLTF(url)
  return useMemo(() => {
    const root = scene.clone(true)
    root.traverse((obj) => {
      if (obj.isMesh) obj.material = toonify(obj.material)
    })
    prepare?.(root)
    shadows(root)
    return root
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene])
}

/** Keep only the meshes whose names contain one of `names`. */
export function only(root, names) {
  const out = root.clone(true)
  const drop = []
  out.traverse((obj) => obj.isMesh && !names.some((n) => obj.name.includes(n)) && drop.push(obj))
  drop.forEach((obj) => obj.removeFromParent())
  return out
}
