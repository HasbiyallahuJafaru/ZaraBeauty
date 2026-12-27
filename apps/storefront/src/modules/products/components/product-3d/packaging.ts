import type { ProductModel } from "@lib/content/product-models"
import {
  BufferAttribute,
  CylinderGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three"
import { createPour, type Pour } from "./pour"
import { drawTube, drawWrap, type LabelTools } from "./labels"
import { textured, type Uniforms } from "./solid-texture"

/* models/quantize.mjs stores positions in steps of 1/250 mm. */
const MODEL_MM = 0.004

/* How a container moves, in metres. `aside` is 0 when the top only lifts. */
type Opening = { lift: number; aside: number; down: number }

export type Packaging = {
  body: Group
  top: Group
  height: number
  bodyRadius: number
  topRadius: number
  /* How far away the camera stands. */
  distance: number
  opening?: Opening
  /* Height of the point a hand holds the top by: see hand.ts. */
  grip?: number
  /* The dropper: its rubber bulb, the serum inside and the serum it lets go. */
  dropper?: { bulb: Mesh; fluid: Mesh; pour: Pour }
  setSize: (size?: string) => void
}

const gloss = (color: string, roughness = 0.13) =>
  new MeshPhysicalMaterial({
    color,
    roughness,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  })

/* Spun metal: very fine rings that stretch the highlights. */
const goldMaterial = () =>
  textured(
    new MeshStandardMaterial({
      color: "#f2b54a",
      metalness: 0.86,
      roughness: 0.3,
      envMapIntensity: 2.3,
    }),
    {
      color: "float spun = noise3(vec3(length(p.xz) * 9.0, p.y * 9.0, 1.0));",
      rough: "roughnessFactor = 0.24 + 0.14 * spun;",
    },
    {},
    MODEL_MM
  )

const pearlMaterial = () =>
  new MeshPhysicalMaterial({
    color: "#e9cfcd",
    metalness: 0.55,
    roughness: 0.34,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.5,
  })

/* The crimped end leans and twists a little, as a used tube
 * does. The shader below undoes this to tell the front from the back. */
const bendTube = (geometry: BufferGeometry) => {
  const { position, normal } = geometry.attributes
  const next = new Float32Array(position.count * 3)
  const facing = new Float32Array(position.count * 3)
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i)
    const t = Math.max((y * MODEL_MM - 40) / 79, 0)
    const twist = 0.2 * t * t
    const c = Math.cos(twist)
    const s = Math.sin(twist)
    const x = position.getX(i)
    const z = position.getZ(i)
    next[i * 3] = x * c + z * s + (2.2 * t * t) / MODEL_MM
    next[i * 3 + 1] = y
    next[i * 3 + 2] = z * c - x * s - (4.5 * t * t) / MODEL_MM
    const nx = normal.getX(i)
    const nz = normal.getZ(i)
    facing[i * 3] = nx * c + nz * s
    facing[i * 3 + 1] = normal.getY(i) + t * 0.1 * nz
    facing[i * 3 + 2] = nz * c - nx * s
  }
  geometry.setAttribute("position", new BufferAttribute(next, 3))
  geometry.setAttribute("normal", new BufferAttribute(facing, 3))
}

/* A second shape for the bulb, pressed between finger and thumb. */
const pinched = ({ geometry }: Mesh) => {
  const { position } = geometry.attributes
  const next = new Float32Array(position.count * 3)
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i)
    const press = Math.exp(-(((y * MODEL_MM - 92.5) / 5) ** 2))
    next[i * 3] = position.getX(i) * (1 - 0.34 * press)
    next[i * 3 + 1] = y
    next[i * 3 + 2] = position.getZ(i) * (1 + 0.1 * press)
  }
  geometry.morphAttributes.position = [new BufferAttribute(next, 3)]
}

/* Whipped contents: light soaks in, so the shadows stay warm. */
const contentsMaterial = (uniforms: Uniforms, color: string, grains: boolean) =>
  textured(
    new MeshPhysicalMaterial({
      color,
      roughness: 0.46,
      clearcoat: grains ? 0.5 : 0.22,
      clearcoatRoughness: 0.34,
    }),
    {
      color: `
        float dip = smoothstep(92.0, 78.5, p.y);
        float grain = ${grains ? "smoothstep(0.6, 0.72, noise3(p * 1.5))" : "0.0"};
        float dark = ${grains ? "step(0.62, noise3(p * 0.7 + 40.0))" : "0.0"};
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.965, 0.9, 0.82), dip * 0.55);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.62, 0.36, 0.17), vec3(0.2, 0.09, 0.04), dark), grain * 0.85);
        diffuseColor.rgb *= 1.0 - uShut * 0.5;`,
      normal: `normal = bump(normal, -vViewPosition, fbm(p * 0.55) * 0.00016 * smoothstep(79.0, 82.0, p.y) + grain * 0.00022);`,
      glow: "totalEmissiveRadiance += diffuseColor.rgb * vec3(0.13, 0.095, 0.075) * (1.0 - uShut);",
    },
    uniforms,
    MODEL_MM
  )

export const buildPackaging = (
  model: ProductModel,
  root: Object3D,
  size: string | undefined,
  tools: LabelTools,
  uniforms: Uniforms
): Packaging => {
  const body = new Group()
  const top = new Group()
  // Turned first, then tipped, like something held.
  top.rotation.order = "ZXY"
  const add = (group: Group, name: string, material: Material) => {
    const mesh = root.getObjectByName(name) as Mesh
    ;(mesh.material as Material).dispose()
    mesh.material = material
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }

  /* Printed vinyl around a cylinder, facing the viewer. */
  const wrap = (radius: number, bottom: number, height: number, degrees: number, front: number) => {
    const arc = (degrees * Math.PI) / 180
    const area: [number, number] = [radius * arc, height]
    const material = new MeshPhysicalMaterial({
      map: drawWrap(area, front, model, size, tools),
      roughness: 0.42,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    })
    const mesh = new Mesh(
      new CylinderGeometry(radius / 1000, radius / 1000, height / 1000, 96, 1, true, -arc / 2, arc),
      material
    )
    mesh.position.y = (bottom + height / 2) / 1000
    mesh.receiveShadow = true
    body.add(mesh)
    return (next?: string) => {
      material.map?.dispose()
      material.map = drawWrap(area, front, model, next, tools)
    }
  }

  if (model.kind === "serum") {
    const glass = gloss("#24100a", 0.07)
    add(body, "bottle", glass)
    add(body, "grooves", glass)
    add(top, "collar", new MeshStandardMaterial({ color: "#121011", roughness: 0.42 }))
    const bulb = add(top, "bulb", new MeshStandardMaterial({ color: "#171415", roughness: 0.55 }))
    pinched(bulb)
    bulb.updateMorphTargets()
    const pipette = gloss("#ffffff", 0.05)
    pipette.transparent = true
    pipette.opacity = 0.28
    add(top, "pipette", pipette).castShadow = false
    const serum = gloss("#e8890c", 0.05)
    serum.emissive.set("#b04a00")
    serum.emissiveIntensity = 0.35
    // Scaled down from its foot as it empties.
    const fluid = new Mesh(new CylinderGeometry(0.0022, 0.0013, 0.03, 24), serum)
    fluid.geometry.translate(0, 0.015, 0)
    fluid.position.y = 0.0135
    top.add(fluid)
    // It ends inside the neck, out of sight.
    const pour = createPour(serum, 65)
    body.add(pour.group)
    return {
      body,
      top,
      height: 0.1044,
      bodyRadius: 0.0165,
      topRadius: 0.0106,
      distance: 0.47,
      opening: { lift: 0.083, aside: 0, down: 0.083 },
      grip: 0.0084,
      dropper: { bulb, fluid, pour },
      setSize: wrap(16.6, 5, 45, 300, 28),
    }
  }

  if (model.kind === "sunscreen") {
    const area: [number, number] = [54, 99]
    const material = textured(
      new MeshPhysicalMaterial({
        map: drawTube(area, model, size, tools),
        roughness: 0.34,
        clearcoat: 0.7,
        clearcoatRoughness: 0.16,
      }),
      {
        // The back is printed on the other half of the picture, and fine
        // ridges are pressed into the end.
        color: `
          float bend = max((p.y - 40.0) / 79.0, 0.0);
          bend *= bend;
          float unbent = (p.z + 4.5 * bend) * cos(0.2 * bend) + (p.x - 2.2 * bend) * sin(0.2 * bend);
          vec3 backPrint = texture2D(map, vec2(1.0 - vMapUv.x, vMapUv.y)).rgb;
          diffuseColor.rgb = mix(diffuseColor.rgb, backPrint, step(unbent, 0.0));`,
        normal:
          "vec3 across = bump(normal, -vViewPosition, p.x * 0.001) - normal;\nnormal = normalize(normal + across * smoothstep(108.8, 109.6, p.y) * cos(p.x * 4.2) * 0.55);",
      },
      {},
      MODEL_MM
    )
    const tube = add(body, "tube", material)
    const { position } = tube.geometry.attributes
    const uv = new Float32Array(position.count * 2)
    for (let i = 0; i < position.count; i++) {
      uv[i * 2] = ((position.getX(i) * MODEL_MM) / area[0] + 0.5) / 2
      uv[i * 2 + 1] = (position.getY(i) * MODEL_MM - 20) / area[1]
    }
    tube.geometry.setAttribute("uv", new BufferAttribute(uv, 2))
    bendTube(tube.geometry)
    add(body, "cap", gloss("#ffffff", 0.24))
    return {
      body,
      top,
      height: 0.119,
      bodyRadius: 0.019,
      topRadius: 0,
      distance: 0.55,
      setSize: (next) => {
        material.map?.dispose()
        material.map = drawTube(area, model, next, tools)
      },
    }
  }

  if (model.kind === "oil") {
    const oil = gloss("#6b2a08", 0.05)
    oil.emissive.set("#5a1e00")
    oil.emissiveIntensity = 0.3
    add(body, "bottle", oil)
    add(body, "grooves", oil)
    add(top, "cap", pearlMaterial())
    return {
      body,
      top,
      height: 0.12,
      bodyRadius: 0.022,
      topRadius: 0.014,
      distance: 0.53,
      grip: 0.0964,
      opening: { lift: 0.034, aside: 0.058, down: -0.0964 },
      setSize: wrap(22.14, 7, 68, 290, 38),
    }
  }

  add(body, "jar", gloss("#060404"))
  const contents = contentsMaterial(
    uniforms,
    // The flyer doesn't show the contents: these colours are our guess.
    { soap: "#fbf0dc", scrub: "#dcb48c", cream: "#fff6f2" }[model.kind],
    model.kind === "scrub"
  )
  add(body, "fill", contents)
  add(body, "whip", contents)
  add(top, "liner", new MeshStandardMaterial({ color: "#f3ebe0", roughness: 0.6 }))
  if (model.kind === "soap") add(top, "lid_ribbed", goldMaterial())
  else
    add(
      top,
      "lid_smooth",
      model.kind === "cream" ? pearlMaterial() : gloss("#151112", 0.3)
    )
  return {
    body,
    top,
    height: 0.099,
    bodyRadius: 0.04,
    topRadius: 0.0412,
    distance: 0.5,
    opening: { lift: 0.05, aside: 0.094, down: -0.0766 },
    setSize: wrap(42.16, 9, 57, 250, 72),
  }
}
