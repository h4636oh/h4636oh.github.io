import { useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { gradientMap, inkMat, shadows, toonify, useInk } from './toon'
import { kick } from './layout'

export const MODELS = Object.fromEntries(['stationery'].map((name) => [name, `/models/${name}.glb`]))
Object.values(MODELS).forEach((url) => useGLTF.preload(url))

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

/** A clickable thing on the desk: copper outline on hover, `poke(id)` on click. */
export function Prop({ id, hot, setHot, poke, enabled, children, groupRef, ...rest }) {
  const own = useRef()
  const ref = groupRef || own
  const ink = useMemo(() => inkMat(), [])
  useInk(ref, ink, enabled && hot === id)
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
        poke(id)
      }}
    >
      {children}
    </group>
  )
}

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
