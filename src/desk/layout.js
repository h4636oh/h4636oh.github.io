/** World units are metres. The desk top sits at TOP and its front edge faces +z. */
export const TOP = 0.83
export const MONITOR = { x: -0.1, z: -0.15, w: 0.56, h: 0.33, y: TOP + 0.245 }
export const KEYBOARD = { x: -0.1, z: 0.09 }
export const PAPER = { x: 0.53, z: 0.13, w: 0.21, h: 0.297, turn: 0.16 }
export const PC = { x: 0.3, z: -0.13, w: 0.17, h: 0.36, d: 0.3 }
export const MUG = { x: -0.44, z: 0.14 }
export const PLANT = { x: -0.58, z: -0.1 }
export const PHONE = { x: 0.29, z: 0.16, turn: 0.3 }
export const WALL_Z = -0.42
/** Pulled out in front of the desk, swung a little toward the paper. */
export const CHAIR = { x: -0.06, z: 0.46, turn: 0.28 }
/** Top of the window sill. */
export const SILL = { y: 1.1015, z: WALL_Z + 0.06, d: 0.16 }
export const RADIO = { x: 0.53, z: SILL.z + 0.005 }

let until = 0

/** Keep rendering at full rate for `ms`; otherwise the desk idles at ~30fps. */
export function kick(ms = 700) {
  until = Math.max(until, performance.now() + ms)
}

export function busy() {
  return performance.now() < until
}
