/*
 * Tops that are opened as a hand would do it: a twist, a new grip, another
 * twist, a pull that leads with the wrist, small corrections before it goes
 * back in. Each value has its own timing, so nothing starts or stops together.
 */

/* Pairs of seconds and values. */
type Track = [time: number, value: number][]

/*
 * A smooth curve through the keys that never overshoots them. It rests where
 * two keys are equal and flows through the others without stopping.
 */
const curve = (keys: Track) => {
  const slope = keys.map(([t, v], i) => {
    if (!i || i === keys.length - 1) return 0
    const [t0, v0] = keys[i - 1]
    const [t1, v1] = keys[i + 1]
    const before = (v - v0) / (t - t0)
    const after = (v1 - v) / (t1 - t)
    return before * after > 0 ? (2 * before * after) / (before + after) : 0
  })
  return (time: number) => {
    const next = keys.findIndex(([t]) => t > time)
    if (next === 0) return keys[0][1]
    if (next < 0) return keys[keys.length - 1][1]
    const [t0, v0] = keys[next - 1]
    const [t1, v1] = keys[next]
    const h = t1 - t0
    const s = (time - t0) / h
    const r = 1 - s
    return (
      v0 * (1 + 2 * s) * r * r +
      slope[next - 1] * h * s * r * r +
      v1 * s * s * (3 - 2 * s) -
      slope[next] * h * s * s * r
    )
  }
}

/* No hand is ever quite still. */
const tremor = (t: number, seed: number) =>
  Math.sin(t * 2.3 + seed) * 0.5 +
  Math.sin(t * 5.1 + seed * 2.7) * 0.3 +
  Math.sin(t * 11.7 + seed * 5.3) * 0.12

const DEG = Math.PI / 180

export type HandPose = {
  /* Where the held point is, from where it rests. Metres. */
  x: number
  y: number
  z: number
  /* Radians: towards the right, towards the back, and unscrewing. */
  lean: number
  back: number
  twist: number
  /* How the bottle gives way: turned and tipped, in radians. */
  bodyTurn: number
  bodyTip: number
  /* 0 to 1. */
  squeeze: number
  level: number
  /* Camera: added to the aim in metres, and to the lens in degrees. */
  viewX: number
  viewY: number
  lens: number
}

const still: Track = [[0, 0]]

/* Keys are in millimetres and degrees. */
const hand = (keys: Partial<Record<keyof HandPose | "held", Track>>) => {
  const at = Object.fromEntries(
    [
      "x", "y", "z", "lean", "back", "twist", "bodyTurn", "bodyTip",
      "squeeze", "level", "viewX", "viewY", "lens", "held",
    ].map((name) => [name, curve(keys[name as "x"] ?? still)])
  ) as Record<keyof HandPose | "held", (t: number) => number>
  return (t: number): HandPose => {
    const held = at.held(t)
    return {
      x: (at.x(t) + held * tremor(t, 1) * 0.35) / 1000,
      y: (at.y(t) + held * tremor(t, 4) * 0.35) / 1000,
      z: (at.z(t) + held * tremor(t, 7) * 0.3) / 1000,
      lean: (at.lean(t) + held * tremor(t, 2) * 0.8) * DEG,
      back: (at.back(t) + held * tremor(t, 5) * 0.7) * DEG,
      twist: at.twist(t) * DEG,
      bodyTurn: at.bodyTurn(t) * DEG,
      bodyTip: at.bodyTip(t) * DEG,
      squeeze: at.squeeze(t),
      level: at.level(t),
      viewX: at.viewX(t) / 1000,
      viewY: at.viewY(t) / 1000,
      lens: at.lens(t),
    }
  }
}

/* When the serum starts to leave the dropper, and when it is held still. */
export const POUR_AT = 3.95
export const SERUM_HELD = 3.8
export const SERUM_LENGTH = 11.2

/* The held point is the tip of the pipette. */
export const serumHand = hand({
  y: [
    [0.15, 0], [0.62, 1.7], [0.86, 1.7], [1.4, 4.1], [1.55, 4.1],
    [1.85, 3], [2.15, 3], [2.55, 20], [2.95, 66], [3.35, 86], [3.8, 81.5],
    [5.2, 80.4], [6.6, 81.6], [7.7, 80.8], [8.05, 85], [8.5, 80],
    [8.85, 69], [9.05, 66], [9.3, 48], [9.65, 6], [9.8, 4.1], [9.95, 4.1],
    [10.35, 1.8], [10.55, 1.8], [11, 0],
  ],
  x: [
    [2.6, 0], [2.95, 0.9], [3.35, 4.6], [3.8, 0.4], [5, -0.6], [6.4, 0.7],
    [7.7, 0], [8.05, 4], [8.5, 2.6], [8.85, -1.5], [9.08, 0.3], [9.25, 0],
  ],
  z: [
    [2.8, 0], [3.35, 2.4], [3.8, 0.4], [5.6, 0.8], [7.7, 0], [8.05, 2],
    [8.85, 0.6], [9.1, 0],
  ],
  lean: [
    [2.2, 0], [2.55, -1.6], [2.95, -5], [3.4, -21], [3.85, -25], [4.9, -22],
    [5.9, -26], [7.7, -23], [8.05, -27], [8.5, -11], [8.85, -4], [9.1, -2],
    [9.6, 0],
  ],
  back: [
    [2.5, 0], [3.4, 6], [4, 3.5], [5.5, 6], [7.7, 4], [8.6, 1.5], [9.2, 0],
  ],
  twist: [
    [0.15, 0], [0.62, 145], [0.86, 145], [1.4, 340], [2.4, 340], [3.5, 322],
    [7.8, 330], [9.8, 340], [9.95, 340], [10.35, 170], [10.55, 170],
    [11, -7], [11.18, 0],
  ],
  bodyTurn: [
    [0.12, 0], [0.26, 5], [0.62, 1.4], [0.86, 1.4], [1, 4], [1.4, 1.5],
    [2.2, 0.8], [9.95, 0.8], [10.35, -2.2], [10.55, -2.2], [11, -5.5],
    [11.2, 0],
  ],
  bodyTip: [
    [1.5, 0], [1.75, -0.5], [2.15, 0], [2.5, 1.3], [2.9, -0.8], [3.1, 0.3],
    [3.3, 0], [9.1, 0], [9.4, 0.7], [9.62, -0.9], [9.85, 0],
  ],
  // Fills the pipette, then lets it go in uneven squeezes.
  squeeze: [
    [1.5, 0], [1.76, 1], [1.88, 1], [2.25, 0], [3.8, 0], [4.25, 0.45],
    [4.9, 0.75], [5.5, 0.6], [5.85, 0.2], [6.1, 0.2], [6.6, 0.55],
    [6.75, 0.3], [7.05, 0.3], [7.5, 0.7], [7.7, 0.35], [8.2, 0],
  ],
  level: [
    [1.5, 0.4], [1.8, 0.1], [1.92, 0.1], [2.4, 1], [4.3, 0.96], [5.85, 0.5],
    [6.2, 0.5], [6.6, 0.43], [7.1, 0.43], [7.55, 0.34], [10, 0.34],
    [11, 0.4],
  ],
  held: [[2.6, 0], [3.4, 1], [8.3, 1], [9, 0]],
  // Leans in to watch the pour.
  viewY: [[2, 0], [3.5, 48], [4.8, 47], [7.6, 47], [8.9, 45], [9.9, 12], [10.8, 0]],
  viewX: [[2.4, 0], [3.8, 11], [7.8, 11], [9.4, 0]],
  lens: [[2, 0], [3.3, 0], [4.8, -3], [7.4, -3.2], [8.6, 0.4], [9.6, 1], [10.8, 0]],
})

export const OIL_LENGTH = 7.9

/* The held point is the middle of the cap's rim. */
export const oilHand = hand({
  y: [
    [0.15, 0], [0.66, 2.3], [0.9, 2.3], [1.45, 4.9], [1.68, 4.9],
    [2.1, 7.2], [2.25, 7.6], [2.75, 23], [3.25, 31], [3.75, 28],
    [4.7, 29.5], [5.2, 24], [5.55, 18], [5.75, 16], [6, 7.4], [6.15, 7.2],
    [6.65, 4.6], [6.85, 4.6], [7.5, 0],
  ],
  x: [
    [2.45, 0], [2.75, 2], [3.3, 17], [3.85, 21], [4.7, 18.5], [5.2, 4],
    [5.5, -1], [5.72, 0],
  ],
  z: [[2.6, 0], [3.4, 5], [4.7, 4], [5.5, 0]],
  lean: [
    [2.25, 0], [2.7, -4], [3.3, -21], [3.85, -16], [4.7, -20], [5.2, -7],
    [5.55, 1], [5.75, 0],
  ],
  back: [[2.6, 0], [3.4, 7], [4.7, 4], [5.4, 0]],
  twist: [
    [0.15, 0], [0.66, 165], [0.9, 165], [1.45, 350], [1.68, 350],
    [2.1, 515], [3.4, 495], [6.15, 515], [6.65, 330], [6.85, 330],
    [7.5, -8], [7.72, 0],
  ],
  bodyTurn: [
    [0.12, 0], [0.27, 6], [0.66, 1.5], [0.9, 1.5], [1.05, 4], [1.45, 1.5],
    [2.1, 2.2], [2.6, 0.8], [6.15, 0.8], [6.65, -2], [6.85, -2],
    [7.5, -6], [7.8, 0],
  ],
  bodyTip: [
    [2.1, 0], [2.4, 1], [2.75, -0.6], [2.95, 0], [5.7, 0], [5.95, -0.8],
    [6.15, 0],
  ],
  held: [[2.5, 0], [3.3, 1], [5, 1], [5.6, 0]],
  // Close enough to see the thread on the neck.
  viewY: [[1.8, 0], [3.3, 22], [4.8, 22], [6.6, 0]],
  viewX: [[2.2, 0], [3.5, 7], [4.8, 7], [6, 0]],
  lens: [[1.8, 0], [3.4, 1.5], [4.8, 1.5], [6.6, 0]],
})
