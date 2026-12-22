import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { WALL_Z } from './layout'
import { Toon, noHit } from './parts.jsx'

/**
 * Race photos taped to the wall in a column either side of the window, lined up with its height. Photos are from Wikimedia Commons;
 * authors and licences are in public/models/CREDITS.txt.
 */
const PHOTOS = [
  ['f1-redbull', 'RED BULL · RB19'],
  ['f1-ferrari', 'FERRARI · SF-23'],
  ['f1-mclaren', 'McLAREN · MCL60'],
  ['moto-portimao', 'PORTIMÃO · 2021'],
  ['moto-desmosedici', 'DUCATI · DESMOSEDICI'],
  ['moto-jerez', 'JEREZ · 2013'],
]

/** Poster size (3:2) and the column it sits in, starting just clear of the window frame. */
const P = { w: 0.26, h: 0.26 / 1.5, gap: 0.025, inner: 0.68, y: 1.47 }
const TAPE = { w: 0.05, h: 0.016, color: '#f6efd9' }

function slots() {
  const out = []
  const x = P.inner + P.w / 2
  const step = P.h + P.gap
  // Left wall gets the F1 cars, right wall the motorcycles.
  for (const side of [-1, 1]) for (const row of [1, 0, -1]) out.push([side * x, P.y + row * step])
  return out
}

/** The photo with a small caption strip printed along the bottom. */
function printed(image, caption) {
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const h = canvas.height
  const fade = ctx.createLinearGradient(0, h * 0.72, 0, h)
  fade.addColorStop(0, 'rgba(10, 8, 12, 0)')
  fade.addColorStop(1, 'rgba(10, 8, 12, 0.72)')
  ctx.fillStyle = fade
  ctx.fillRect(0, h * 0.72, canvas.width, h * 0.28)
  ctx.font = `600 ${Math.round(h * 0.055)}px "IBM Plex Mono", ui-monospace, monospace`
  ctx.fillStyle = '#fff6ea'
  ctx.textBaseline = 'alphabetic'
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3px'
  ctx.fillText(caption, h * 0.06, h * 0.93)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function Posters() {
  const images = useTexture(PHOTOS.map(([file]) => `/models/posters/${file}.webp`))
  const maps = useMemo(() => images.map((tex, i) => printed(tex.image, PHOTOS[i][1])), [images])
  const at = useMemo(() => slots(), [])

  return at.map(([x, y], i) => (
    <group key={PHOTOS[i][0]} position={[x, y, WALL_Z + 0.002]}>
      <mesh position={[0.003, -0.004, -0.001]} raycast={noHit} userData={{ noInk: true }}>
        <planeGeometry args={[P.w, P.h]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <mesh raycast={noHit} receiveShadow userData={{ noInk: true }}>
        <planeGeometry args={[P.w, P.h]} />
        <Toon color="#ffffff" map={maps[i]} />
      </mesh>
      {[
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1],
      ].map(([sx, sy]) => (
        <mesh
          key={`${sx}${sy}`}
          position={[sx * (P.w / 2 - 0.006), sy * (P.h / 2 - 0.006), 0.001]}
          rotation={[0, 0, sx * sy * -Math.PI / 4]}
          raycast={noHit}
          userData={{ noInk: true }}
        >
          <planeGeometry args={[TAPE.w, TAPE.h]} />
          <Toon color={TAPE.color} transparent opacity={0.62} depthWrite={false} />
        </mesh>
      ))}
    </group>
  ))
}
