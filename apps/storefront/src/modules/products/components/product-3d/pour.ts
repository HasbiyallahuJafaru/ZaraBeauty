import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  type Material,
} from "three"

/*
 * Serum leaving the dropper, slowed down enough to enjoy: a bead swells, falls
 * and pulls a ribbon behind it, the ribbon thins and snaps, and two last drops
 * form, stretch and let go. Shapes are turned around an upright line; lengths
 * here are in millimetres.
 */

const RINGS = 56
const SIDES = 20
/* Slow motion. */
const GRAVITY = 1500

const clamp = (v: number) => Math.min(Math.max(v, 0), 1)
const ease = (t: number) => {
  const s = clamp(t)
  return s * s * (3 - 2 * s)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/* The larger of two, with the crease between them rounded off. */
const blend = (a: number, b: number, k: number) => {
  const h = clamp(0.5 + (0.5 * (a - b)) / k)
  return mix(b, a, h) + k * h * (1 - h)
}
const round = (r: number, d: number) => Math.sqrt(Math.max(r * r - d * d, 0))

const lathe = (material: Material) => {
  const geometry = new BufferGeometry()
  const count = RINGS * (SIDES + 1)
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3))
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(count * 3), 3))
  const index: number[] = []
  for (let i = 0; i < RINGS - 1; i++)
    for (let j = 0; j < SIDES; j++) {
      const a = i * (SIDES + 1) + j
      const b = a + SIDES + 1
      index.push(a, b, a + 1, b, b + 1, a + 1)
    }
  geometry.setIndex(index)
  const mesh = new Mesh(geometry, material)
  mesh.castShadow = true
  mesh.frustumCulled = false
  mesh.visible = false

  /* `radius` gives the thickness at each depth below the top. */
  const shape = (top: number, length: number, radius: (depth: number) => number) => {
    const { position, normal } = geometry.attributes
    const step = length / 400
    for (let i = 0; i < RINGS; i++) {
      // Closer together at both ends, where the shape is rounder.
      const depth = (length * (1 - Math.cos((i / (RINGS - 1)) * Math.PI))) / 2
      const r = radius(depth)
      const slope =
        (radius(Math.min(depth + step, length)) - radius(Math.max(depth - step, 0))) /
        (Math.min(depth + step, length) - Math.max(depth - step, 0))
      const flat = Math.hypot(1, slope)
      for (let j = 0; j <= SIDES; j++) {
        const a = (j / SIDES) * Math.PI * 2
        const k = i * (SIDES + 1) + j
        position.setXYZ(k, (Math.cos(a) * r) / 1000, (top - depth) / 1000, (-Math.sin(a) * r) / 1000)
        normal.setXYZ(k, Math.cos(a) / flat, slope / flat, -Math.sin(a) / flat)
      }
    }
    position.needsUpdate = normal.needsUpdate = true
    mesh.visible = true
  }
  return { mesh, shape }
}

/* When each drop starts to swell, lets go, and how big it is. */
const DROPS = [
  { from: 2.05, off: 2.72, size: 2.05 },
  { from: 2.85, off: 3.66, size: 2.35 },
]
const FALLS = 0.62
const CUT = 1.72
const SNAP = 1.95

export type Pour = {
  group: Group
  /* Seconds since it began, and where the tip is, in metres. */
  at: (time: number, tip: { x: number; y: number; z: number }) => void
}

export const createPour = (material: Material, end: number): Pour => {
  const group = new Group()
  const hanging = lathe(material)
  const falling = lathe(material)
  group.add(hanging.mesh, falling.mesh)

  /* A bead on a neck that widens where it meets the glass. */
  const hang = (top: number, length: number, size: number, neck: number) =>
    hanging.shape(top, length, (depth) => {
      const centre = length - size
      const bead = round(size, depth - centre)
      if (depth > centre) return bead
      return blend(neck + (1.2 - neck) * Math.exp(-depth / 1.1), bead, 0.5)
    })
  /* A bead with a tail that is pulled in as it falls. */
  const drop = (centre: number, size: number, tail: number) => {
    const length = tail + size
    falling.shape(centre + tail, length, (depth) =>
      depth > tail
        ? round(size, depth - tail)
        : size * Math.pow(Math.sin(((depth / tail) * Math.PI) / 2), mix(0.55, 1.5, clamp(tail / size - 1)))
    )
  }

  return {
    group,
    at: (time, tip) => {
      hanging.mesh.visible = falling.mesh.visible = false
      if (time <= 0) return
      group.position.set(tip.x, 0, tip.z)
      const top = tip.y * 1000 + 0.35
      const gap = top - end

      if (time < FALLS) {
        const size = mix(0.5, 2.2, ease(time / FALLS))
        hang(top, 0.4 + size * 1.9, size, 1.15)
        return
      }
      if (time < SNAP) {
        const s = time - FALLS
        const head = 4.5 + 0.5 * GRAVITY * s * s
        const thick = mix(1.15, 0.85, ease(s / 0.22)) * mix(1, 0.75, ease((time - 1.1) / 0.6))
        const cut = ease((time - CUT) / (SNAP - CUT))
        if (head < gap) return hang(top, head, mix(2.2, 1.6, ease(s / 0.16)), thick)
        // Thinner as it speeds up, with slow swellings that travel down.
        hanging.shape(top, gap, (depth) => {
          const speed = 1 / Math.sqrt(1 + depth / 14)
          const swell = 1 + 0.13 * Math.sin(depth * 0.75 - time * 17) * clamp(depth / 5)
          const waist = 1 - cut * Math.exp(-(((depth - 3.4) / 2.6) ** 2))
          return (thick * speed * swell * mix(1, 0.7, cut) + (1.2 - thick) * Math.exp(-depth / 1.1)) * waist
        })
        return
      }

      // The ribbon's loose end drops away while the rest springs back.
      const since = time - SNAP
      const lower = top - 3.6 - 0.5 * GRAVITY * since * since - 40 * since
      if (lower > end) {
        const length = lower - end
        falling.shape(lower, length, (depth) => 0.4 * Math.sqrt(clamp(depth / 1.2)))
      }
      const left = (size: number, age: number) => {
        const spring = Math.exp(-age * 9) * Math.cos(age * 34)
        hang(top, 0.4 + size * (1.7 + 0.55 * spring), size, 1.1)
      }
      for (const [i, { from, off, size }] of DROPS.entries()) {
        const before = i ? DROPS[i - 1].off : SNAP
        if (time < from) return left(0.95, time - before)
        if (time < off) {
          const grown = mix(0.95, size, ease((time - from) / (off - from - 0.12)))
          // The last moment: it sags and its neck gives way.
          const sag = clamp((time - off + 0.2) / 0.2) ** 2
          return hang(top, 0.4 + grown * 1.7 + sag * 3.6, grown, mix(1.12, 0.1, sag))
        }
        const age = time - off
        const y = top - 0.4 - size * 0.7 - 3.6 - 0.5 * GRAVITY * age * age - 25 * age
        if (y > end) {
          drop(y, size * 0.96, size * mix(2.3, 1.02, ease(age / 0.09)))
          return left(0.95, age)
        }
      }
      // What is left is drawn back into the glass.
      const age = time - DROPS[1].off
      const rest = 0.95 * (1 - ease((age - 0.35) / 0.6))
      if (rest > 0.1) left(rest, age)
    },
  }
}
