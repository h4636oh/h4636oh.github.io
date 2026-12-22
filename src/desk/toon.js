import { useLayoutEffect } from 'react'
import {
  BackSide,
  Color,
  DataTexture,
  Mesh,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  ShaderMaterial,
  Vector2,
} from 'three'

export const INK = '#262223'
export const COPPER = '#fa6e5a'

const tones = new Uint8Array([70, 140, 200, 255])
export const gradientMap = new DataTexture(tones, tones.length, 1, RedFormat)
gradientMap.minFilter = NearestFilter
gradientMap.magFilter = NearestFilter
gradientMap.generateMipmaps = false
gradientMap.needsUpdate = true

export function toonMat(props) {
  return new MeshToonMaterial({ gradientMap, ...props })
}

/** Swap a glTF PBR material for toon shading, keeping its colour and normal maps. */
export function toonify(material, overrides = {}) {
  const next = toonMat({
    name: material.name,
    color: material.color,
    map: material.map,
    normalMap: material.normalMap,
    normalScale: material.normalScale,
    transparent: material.transparent,
    alphaTest: material.alphaTest || (material.transparent ? 0.5 : 0),
    side: material.side,
    ...overrides,
  })
  if (next.alphaTest) next.transparent = false
  return next
}

/** Screen-space ink line width is shared by every outline material. */
export const inkResolution = { value: new Vector2(1, 1) }

export function inkMat(width = 1.6) {
  return new ShaderMaterial({
    side: BackSide,
    uniforms: {
      color: { value: new Color(INK) },
      width: { value: width },
      res: inkResolution,
    },
    vertexShader: /* glsl */ `
      uniform float width;
      uniform vec2 res;
      void main() {
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vec2 dir = (projectionMatrix * vec4(n, 0.0)).xy;
        dir = length(dir) > 1e-5 ? normalize(dir) : vec2(0.0);
        clip.xy += dir * width * clip.w * 2.0 / res;
        gl_Position = clip;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      void main() {
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  })
}

/** Adds back-face hulls to every mesh under `ref` and tints them copper while `hot`. */
export function useInk(ref, material, hot = false) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const hulls = []
    root.traverse((obj) => {
      if (!obj.isMesh || obj.isInstancedMesh || obj.userData.hull) return
      for (let o = obj; o && o !== root; o = o.parent) if (o.userData.noInk) return
      const hull = new Mesh(obj.geometry, material)
      hull.userData.hull = true
      hull.raycast = () => {}
      obj.add(hull)
      hulls.push(hull)
    })
    return () => hulls.forEach((hull) => hull.removeFromParent())
  }, [ref, material])

  useLayoutEffect(() => {
    material.uniforms.color.value.set(hot ? COPPER : INK)
    material.uniforms.width.value = hot ? 2.6 : 1.6
  }, [material, hot])
}

export function shadows(root, cast = true) {
  root.traverse((obj) => {
    if (!obj.isMesh) return
    obj.castShadow = cast
    obj.receiveShadow = true
  })
}
