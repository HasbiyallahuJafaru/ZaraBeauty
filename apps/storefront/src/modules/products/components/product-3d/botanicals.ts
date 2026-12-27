import type { ProductModel } from "@lib/content/product-models"
import {
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Quaternion,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
} from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { loadModel } from "./load-model"
import { textured } from "./solid-texture"
import { disposeAll } from "./studio"

/* models/quantize.mjs stores positions in steps of 1/250 mm. */
const MODEL_MM = 0.004

type Part =
  | "aloe"
  | "bean"
  | "blossom"
  | "chamomile"
  | "citrus"
  | "comb"
  | "half"
  | "mint"
  | "neem"
  | "nut"
  | "petal"
  | "rosemary"
  | "sugar"

/*
 * What is laid at the foot of the products. Aloe, neem and honeycomb (for royal
 * jelly) are in the repair soap, as the flyer says. The rest is styling until
 * the client sends the other ingredient lists.
 */
export type Piece = {
  part: Part
  /* Metres from the foot of the product. */
  at: [number, number, number]
  turn: [number, number, number]
  size: number
}

/*
 * A few things by each product, different for every one: a small cluster at the
 * front left and one accent at the front right, clear of where the lid lands.
 */
const BEDS: Record<ProductModel["kind"], Piece[]> = {
  soap: [
    { part: "aloe", at: [-0.04, 0.005, 0.026], turn: [1.5, -1.35, 0], size: 0.72 },
    { part: "aloe", at: [-0.036, 0.005, 0.04], turn: [1.5, -1.0, 0], size: 0.58 },
    { part: "comb", at: [-0.036, 0.0105, 0.056], turn: [0.55, 0.35, 0], size: 0.86 },
    { part: "neem", at: [0.022, 0.003, 0.054], turn: [0.1, -0.35, 0], size: 0.42 },
  ],
  oil: [
    { part: "nut", at: [-0.034, 0.0062, 0.014], turn: [1.5, 0.5, 0], size: 0.72 },
    { part: "nut", at: [-0.05, 0.0062, 0.022], turn: [1.5, 1.6, 0], size: 0.7 },
    { part: "half", at: [-0.03, 0.0072, 0.034], turn: [-0.9, 0.2, 1.2], size: 0.76 },
    { part: "nut", at: [0.029, 0.006, 0.026], turn: [1.5, 1.1, 0], size: 0.66 },
  ],
  scrub: [
    { part: "sugar", at: [-0.05, 0.0065, 0.036], turn: [0, 0.4, 0], size: 1 },
    { part: "sugar", at: [-0.035, 0.0055, 0.05], turn: [0, 1.1, 0], size: 0.85 },
    { part: "bean", at: [-0.066, 0.004, 0.032], turn: [0.1, 0.5, 0], size: 1 },
    { part: "bean", at: [-0.055, 0.004, 0.053], turn: [0, 1.7, 0.1], size: 1 },
    { part: "bean", at: [-0.043, 0.004, 0.062], turn: [0.1, 2.6, 0], size: 0.95 },
    { part: "bean", at: [-0.071, 0.004, 0.047], turn: [0, 2.2, 0], size: 0.95 },
    { part: "bean", at: [-0.023, 0.004, 0.06], turn: [0, 0.9, 0.1], size: 1 },
    { part: "bean", at: [0.03, 0.004, 0.056], turn: [0, 0.6, 0], size: 1 },
    { part: "bean", at: [0.04, 0.004, 0.051], turn: [0.1, 2, 0], size: 0.95 },
  ],
  cream: [
    { part: "blossom", at: [-0.046, 0.013, 0.044], turn: [0.7, 0.1, 0.15], size: 0.76 },
    { part: "blossom", at: [-0.07, 0.01, 0.03], turn: [0.5, 0.9, 0.2], size: 0.6 },
    { part: "petal", at: [-0.024, 0.001, 0.062], turn: [0, 1.1, 0], size: 0.7 },
    { part: "petal", at: [0.034, 0.001, 0.055], turn: [0, 0.7, 0], size: 0.7 },
  ],
  serum: [
    { part: "citrus", at: [-0.036, 0.0145, 0.004], turn: [1.12, 0.35, 0], size: 0.92 },
    { part: "citrus", at: [-0.03, 0.002, 0.026], turn: [0, 0.3, 0], size: 0.86 },
    { part: "mint", at: [-0.046, 0.003, 0.026], turn: [0.1, 1.2, 0], size: 0.8 },
    { part: "mint", at: [0.018, 0.002, 0.021], turn: [0.1, -1.9, 0], size: 0.7 },
  ],
  sunscreen: [
    { part: "rosemary", at: [-0.012, 0.004, 0.018], turn: [0.1, 3.4, 0], size: 0.82 },
    { part: "chamomile", at: [-0.027, 0.01, 0.027], turn: [0.75, 0.1, 0.1], size: 1 },
    { part: "chamomile", at: [-0.045, 0.008, 0.034], turn: [0.55, 0.5, 0.15], size: 0.85 },
    { part: "chamomile", at: [0.025, 0.008, 0.025], turn: [0.6, 0.5, -0.15], size: 0.85 },
  ],
}

const nutMaterial = () =>
  textured(
    new MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
    {
      color: `
        float around = atan(p.x, p.z);
        float groove = noise3(vec3(around * 7.0, p.y * 0.12, 4.0));
        float tone = fbm(p * 0.35);
        diffuseColor.rgb = mix(vec3(0.36, 0.15, 0.05), vec3(0.58, 0.29, 0.11), tone);
        diffuseColor.rgb *= 0.72 + 0.5 * groove;`,
      normal: "normal = bump(normal, -vViewPosition, groove * 0.0003 + tone * 0.0001);",
    },
    {},
    MODEL_MM
  )

const kernelMaterial = () =>
  textured(
    new MeshPhysicalMaterial({ color: "#f3dcb4", roughness: 0.5, clearcoat: 0.2 }),
    {
      color: "float tone = fbm(p * 0.5);\ndiffuseColor.rgb *= 0.88 + 0.2 * tone;",
      normal: "normal = bump(normal, -vViewPosition, tone * 0.0003);",
    },
    {},
    MODEL_MM
  )

const leafMaterial = () =>
  textured(
    new MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.45 }),
    {
      // The leaf lies along -z, 62 mm long.
      color: `
        float side = abs(p.x);
        float rib = 1.0 - smoothstep(0.25, 0.9, side);
        float vein = 1.0 - smoothstep(0.0, 0.16, abs(fract((p.z + side * 0.75) * 0.16) - 0.5));
        float tone = fbm(p * 0.12);
        diffuseColor.rgb = mix(vec3(0.035, 0.15, 0.03), vec3(0.11, 0.3, 0.05), tone);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.52, 0.2), rib * 0.5 + vein * 0.08 * (1.0 - rib));`,
      normal: "normal = bump(normal, -vViewPosition, -rib * 0.0002);",
      // Light comes through the blade.
      glow: "totalEmissiveRadiance += diffuseColor.rgb * 0.12;",
    },
    {},
    MODEL_MM
  )

/* The petal starts at the flower's heart (z = 0) and runs along -z. */
const petalMaterial = () =>
  textured(
    new MeshPhysicalMaterial({
      roughness: 0.55,
      sheen: 0.5,
      sheenRoughness: 0.5,
    }),
    {
      color: `
        float t = -p.z / 27.0;
        float vein = fbm(vec3(p.x * 1.6, 1.0, p.z * 0.12));
        diffuseColor.rgb = mix(vec3(1.0, 0.55, 0.04), vec3(1.0, 0.95, 0.91), smoothstep(0.08, 0.52, t));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.98, 0.62, 0.74), smoothstep(0.72, 1.05, t) * 0.55);
        diffuseColor.rgb *= 0.94 + 0.1 * vein;`,
      normal: "normal = bump(normal, -vViewPosition, vein * 0.0002);",
      // Thin petals glow a little.
      glow: "totalEmissiveRadiance += diffuseColor.rgb * 0.14;",
    },
    {},
    MODEL_MM
  )

/* The yellow heart: hundreds of tiny florets. In millimetres, like the rest. */
const heartMaterial = () =>
  textured(new MeshPhysicalMaterial({ roughness: 0.75 }), {
    color: `
      vec3 q = p * 1.9;
      float floret = noise3(q * 1.4);
      diffuseColor.rgb = mix(vec3(0.86, 0.38, 0.01), vec3(1.0, 0.74, 0.05), smoothstep(0.25, 0.7, floret));`,
    normal: "normal = bump(normal, -vViewPosition, floret * 0.0007);",
  })

/* A slice lying flat: peel, pith, then ten segments full of juice. */
const citrusMaterial = () =>
  textured(
    new MeshPhysicalMaterial({ roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.15 }),
    {
      color: `
        float r = length(p.xz);
        float around = atan(p.z, p.x) / 6.28318 * 10.0;
        float wall = abs(fract(around) - 0.5) * 6.28318 / 10.0 * r;
        float gap = r * 0.314 - wall;
        float pulp = smoothstep(0.25, 0.7, gap) * smoothstep(1.4, 2.2, r) * (1.0 - smoothstep(13.6, 14.2, r));
        float fibre = noise3(vec3(floor(around) * 7.0 + atan(p.z, p.x) * 26.0, r * 0.5, 2.0));
        diffuseColor.rgb = mix(vec3(1.0, 0.93, 0.72), mix(vec3(0.98, 0.62, 0.03), vec3(1.0, 0.8, 0.18), fibre), pulp);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.98, 0.66, 0.02), smoothstep(15.7, 16.1, r));`,
      normal: "normal = bump(normal, -vViewPosition, pulp * (0.4 + fibre) * 0.0004);",
      glow: "totalEmissiveRadiance += diffuseColor.rgb * pulp * 0.16;",
    }
  )

const beanMaterial = () =>
  textured(
    new MeshPhysicalMaterial({ roughness: 0.36, clearcoat: 0.4, clearcoatRoughness: 0.35 }),
    {
      color: `
        float tone = fbm(p * 0.9);
        diffuseColor.rgb = mix(vec3(0.085, 0.032, 0.014), vec3(0.2, 0.085, 0.035), tone);`,
      normal: "normal = bump(normal, -vViewPosition, tone * 0.0003);",
    },
    {},
    MODEL_MM
  )

const sugarMaterial = () =>
  textured(new MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.3 }), {
    color: `
      float grain = noise3(p * 3.2);
      diffuseColor.rgb = mix(vec3(0.5, 0.25, 0.08), vec3(0.86, 0.58, 0.28), grain);`,
    normal: "normal = bump(normal, -vViewPosition, grain * 0.0002);",
  })

const mintMaterial = () =>
  textured(
    new MeshPhysicalMaterial({ roughness: 0.48, clearcoat: 0.2, clearcoatRoughness: 0.4 }),
    {
      // Runs along -z, 33 mm long.
      color: `
        float side = abs(p.x);
        float rib = 1.0 - smoothstep(0.1, 0.55, side);
        float vein = 1.0 - smoothstep(0.0, 0.14, abs(fract((p.z + side * 0.7) * 0.3) - 0.5));
        diffuseColor.rgb = mix(vec3(0.05, 0.22, 0.04), vec3(0.14, 0.4, 0.08), fbm(p * 0.3));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.4, 0.62, 0.25), rib * 0.6 + vein * 0.14 * (1.0 - rib));`,
      normal: "normal = bump(normal, -vViewPosition, -rib * 0.0002);",
      glow: "totalEmissiveRadiance += diffuseColor.rgb * 0.1;",
    },
    {},
    MODEL_MM
  )

const aloeMaterial = () =>
  textured(
    new MeshPhysicalMaterial({ roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
    {
      color: `
        float tone = fbm(p * vec3(0.3, 0.05, 0.3));
        float fleck = smoothstep(0.7, 0.8, noise3(p * vec3(0.9, 0.35, 0.9)));
        diffuseColor.rgb = mix(vec3(0.1, 0.27, 0.13), vec3(0.27, 0.46, 0.2), tone);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.74, 0.5), fleck * 0.5 + smoothstep(55.0, 76.0, p.y) * 0.3);`,
      normal: "normal = bump(normal, -vViewPosition, tone * 0.0003);",
      glow: "totalEmissiveRadiance += diffuseColor.rgb * 0.08;",
    },
    {},
    MODEL_MM
  )

export const loadBotanicals = async () => {
  const shapes = await loadModel("/models/zarah-ingredients.glb")
  const materials = {
    nut: nutMaterial(),
    kernel: kernelMaterial(),
    leaf: leafMaterial(),
    mint: mintMaterial(),
    blossom: petalMaterial(),
    aloe: aloeMaterial(),
    heart: heartMaterial(),
    citrus: citrusMaterial(),
    bean: beanMaterial(),
    sugar: sugarMaterial(),
    ray: new MeshPhysicalMaterial({
      color: "#fffaf4",
      roughness: 0.6,
      emissive: "#fff2e6",
      emissiveIntensity: 0.1,
    }),
    needle: new MeshPhysicalMaterial({
      color: "#4f7440",
      roughness: 0.55,
      sheen: 0.6,
      sheenColor: "#c9dcc0",
    }),
    comb: new MeshPhysicalMaterial({
      color: "#f0ae3c",
      roughness: 0.45,
      clearcoat: 0.3,
      emissive: "#a34a00",
      emissiveIntensity: 0.22,
    }),
    honey: new MeshPhysicalMaterial({
      color: "#d06a00",
      roughness: 0.06,
      clearcoat: 1,
      emissive: "#a84300",
      emissiveIntensity: 0.4,
    }),
    stem: new MeshPhysicalMaterial({ color: "#5d7a35", roughness: 0.6 }),
    twig: new MeshPhysicalMaterial({ color: "#7d6a45", roughness: 0.75 }),
  }
  const solid = (mesh: Mesh) => {
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
  const copy = (name: string, material: Material) => {
    const source = shapes.getObjectByName(name) as Mesh
    const mesh = new Mesh(source.geometry, material)
    mesh.scale.copy(source.scale)
    return solid(mesh)
  }
  /* Many copies of one small shape, drawn together. */
  const scatter = (
    name: string,
    material: Material,
    places: Matrix4[]
  ) => {
    const source = shapes.getObjectByName(name) as Mesh
    const mesh = new InstancedMesh(source.geometry, material, places.length)
    places.forEach((place, i) =>
      mesh.setMatrixAt(i, place.multiply(new Matrix4().makeScale(...source.scale.toArray())))
    )
    return solid(mesh)
  }
  const blossom = () => {
    const flower = new Group()
    for (let i = 0; i < 5; i++) {
      const petal = new Group().add(copy("petal", materials.blossom))
      petal.rotation.y = (i / 5) * Math.PI * 2
      petal.children[0].rotation.set(0.1, 0, 0.14) // Each overlaps the next.
      flower.add(petal)
    }
    return flower
  }

  // A neem twig, 80 mm long, lying along x.
  const twigCurve = new CatmullRomCurve3([
    new Vector3(0, 0, 0),
    new Vector3(0.028, 0.006, 0),
    new Vector3(0.056, 0.007, 0),
    new Vector3(0.08, 0.002, 0),
  ])
  const twigShape = new TubeGeometry(twigCurve, 24, 0.0008, 6)
  const heartShape = new SphereGeometry(0.0042, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)
  heartShape.scale(1, 0.95, 1)
  const stalkShape = new TubeGeometry(
    new CatmullRomCurve3([
      new Vector3(0, 0, 0),
      new Vector3(0.001, -0.009, -0.004),
      new Vector3(0.003, -0.013, -0.018),
    ]),
    12,
    0.0007,
    8
  )
  const sliceShape = new CylinderGeometry(0.017, 0.017, 0.0038, 72)
  const cubeShape = new RoundedBoxGeometry(0.013, 0.013, 0.013, 3, 0.0012)
  const shared: BufferGeometry[] = [twigShape, heartShape, stalkShape, sliceShape, cubeShape]

  const UP = new Vector3(0, 1, 0)
  /* Needles wind around the twig, leaning towards its tip. */
  const rosemary = () => {
    const places: Matrix4[] = []
    const count = 128
    for (let i = 0; i < count; i++) {
      const t = 0.1 + 0.9 * (i / (count - 1))
      const along = twigCurve.getTangent(t)
      const side = new Vector3(0, 0, 1)
      const out = new Vector3().crossVectors(side, along)
      const a = i * 2.39996
      const lean = 0.95 - 0.55 * t ** 6
      const way = side
        .multiplyScalar(Math.cos(a))
        .addScaledVector(out, Math.sin(a))
        .multiplyScalar(Math.sin(lean))
        .addScaledVector(along, Math.cos(lean))
        .normalize()
      const size = (0.92 + 0.14 * Math.sin(i * 7.3)) * (1 - 0.4 * t ** 5)
      places.push(
        new Matrix4().compose(
          twigCurve.getPoint(t),
          new Quaternion().setFromUnitVectors(UP, way),
          new Vector3(size * 1.15, size, size)
        )
      )
    }
    return new Group().add(
      solid(new Mesh(twigShape, materials.twig)),
      scatter("needle", materials.needle, places)
    )
  }
  const chamomile = () => {
    const places = Array.from({ length: 17 }, (_, i) => {
      const a = (i / 17) * Math.PI * 2
      const size = 1 + 0.08 * Math.sin(i * 5.1)
      return new Matrix4()
        .makeRotationY(a)
        .multiply(new Matrix4().makeTranslation(0, 0.0006, -0.0026))
        .multiply(new Matrix4().makeRotationX(0.12 * Math.sin(i * 3.7)))
        .multiply(new Matrix4().makeScale(size * 1.05, size, size))
    })
    return new Group().add(
      solid(new Mesh(heartShape, materials.heart)),
      solid(new Mesh(stalkShape, materials.stem)),
      scatter("ray", materials.ray, places)
    )
  }

  const shape = (part: Part) => {
    if (part === "blossom") return blossom()
    if (part === "rosemary") return rosemary()
    if (part === "chamomile") return chamomile()
    if (part === "petal") return new Group().add(copy("petal", materials.blossom))
    if (part === "aloe") return new Group().add(copy("aloe", materials.aloe))
    if (part === "nut") return new Group().add(copy("nut", materials.nut))
    if (part === "bean") return new Group().add(copy("bean", materials.bean))
    if (part === "mint") return new Group().add(copy("mint", materials.mint))
    if (part === "citrus")
      return new Group().add(solid(new Mesh(sliceShape, materials.citrus)))
    if (part === "sugar")
      return new Group().add(solid(new Mesh(cubeShape, materials.sugar)))
    if (part === "comb")
      return new Group().add(
        copy("comb", materials.comb),
        copy("honey", materials.honey)
      )
    if (part === "half")
      return new Group().add(
        copy("half", materials.nut),
        copy("kernel", materials.kernel)
      )
    const twig = new Group().add(solid(new Mesh(twigShape, materials.stem)))
    for (let i = 0; i < 11; i++) {
      // Leaflets in pairs, with one at the tip.
      const tip = i === 10
      const holder = new Group()
      holder.position.copy(twigCurve.getPoint(tip ? 1 : 0.16 + Math.floor(i / 2) * 0.18))
      holder.rotation.set(
        tip ? 0 : i % 2 ? 0.35 : -0.35,
        tip ? -Math.PI / 2 : (i % 2 ? -1 : 1) * 0.72 - Math.PI / 2,
        0
      )
      const leaflet = copy("leaf", materials.leaf)
      const length = tip ? 0.5 : 0.56 - i * 0.014
      leaflet.scale.multiply(new Vector3(length * 0.62, length, length))
      leaflet.position.z = -0.031 * length
      holder.add(leaflet)
      twig.add(holder)
    }
    return twig
  }
  const make = ({ part, at, turn, size }: Piece) => {
    const group = shape(part)
    group.scale.setScalar(size)
    group.position.set(...at)
    group.rotation.set(...turn)
    return group
  }

  return {
    make,
    /* Tilted first, then turned on the spot. */
    bedFor: (kind: ProductModel["kind"]) =>
      new Group().add(
        ...BEDS[kind].map((piece) => {
          const group = make(piece)
          group.rotation.order = "YXZ"
          group.userData.floor = group.position.y
          return group
        })
      ),
    dispose: () => {
      disposeAll(shapes)
      ;[...shared, ...Object.values(materials)].forEach((item) => item.dispose())
    },
  }
}
