import type { ProductModel } from "@lib/content/product-models"
import { drawEvery, whenStill } from "@lib/util/quiet-moment"
import {
  CanvasTexture,
  Color,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SpotLight,
  SRGBColorSpace,
  Vector3,
  Vector4,
  WebGLRenderer,
  type Object3D,
} from "three"
import { loadModel } from "./load-model"
import { loadBotanicals } from "./botanicals"
import {
  OIL_LENGTH,
  oilHand,
  POUR_AT,
  SERUM_HELD,
  SERUM_LENGTH,
  serumHand,
  type HandPose,
} from "./hand"
import { loadLabelTools } from "./labels"
import { buildPackaging } from "./packaging"
import { textured, type Uniforms } from "./solid-texture"
import { disposeAll, sharpness, studioEnvironment } from "./studio"

/* Sunlight broken up by leaves, thrown by the lamp like a slide. */
const leafLight = () => {
  const small = document.createElement("canvas")
  small.width = small.height = 160
  const c = small.getContext("2d")!
  c.fillStyle = "#fff"
  c.fillRect(0, 0, 160, 160)
  const frond = (x: number, y: number, angle: number, scale: number) => {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(scale, scale)
    c.fillStyle = "rgba(40,24,14,.8)"
    for (let i = 0; i < 9; i++) {
      for (const side of [-1, 1]) {
        c.save()
        c.translate(i * 8.5, 0)
        c.rotate(side * (0.95 - i * 0.05))
        c.beginPath()
        c.ellipse(17, 0, 18 - i * 0.8, 2.7, 0, 0, Math.PI * 2)
        c.fill()
        c.restore()
      }
    }
    c.fillRect(-20, -0.8, 100, 1.6)
    c.restore()
  }
  frond(4, 26, 0.35, 1)
  frond(158, 20, 2.35, 0.95)
  frond(150, 128, 3.5, 0.8)
  frond(8, 112, -0.3, 0.6)

  // Scaling up from a small canvas softens the edges like a distant leaf.
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 512
  const big = canvas.getContext("2d")!
  big.imageSmoothingQuality = "high"
  big.drawImage(small, 0, 0, 512, 512)
  big.globalAlpha = 0.12
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    const r = i % 2 ? 7 : 3.5
    big.drawImage(small, Math.cos(a) * r, Math.sin(a) * r, 512, 512)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/* Hand-trowelled plaster shelf that curves up into the wall. */
const stoneMaterial = (uniforms: Uniforms) =>
  textured(
    new MeshStandardMaterial({ color: "#f9d3de", roughness: 0.94 }),
    {
      color: `
        float cloud = fbm(p * 0.011);
        float grit = noise3(p * 0.9);
        float trowel = fbm(p * vec3(0.018, 0.05, 0.05) + 20.0);
        diffuseColor.rgb *= 0.86 + 0.14 * cloud + 0.1 * trowel + 0.035 * grit;
        // Soft contact shadow where the product and lid touch the stone.
        float onFloor = smoothstep(9.0, 0.0, p.y);
        float dJar = abs(length(p.xz - uJar.xy) - uJar.z);
        float dLid = max(length(p.xz - uLid.xy) - uLid.z, 0.0);
        float touch = (1.0 - 0.5 * exp(-dJar / 2.4) * uJar.w) * (1.0 - 0.3 * exp(-dJar / 19.0) * uJar.w);
        touch *= (1.0 - 0.6 * exp(-dLid / 2.6) * uLid.w) * (1.0 - 0.28 * exp(-dLid / 14.0) * uLid.w);
        diffuseColor.rgb *= mix(1.0, touch, onFloor);`,
      normal:
        "normal = bump(normal, -vViewPosition, trowel * 0.0016 + grit * 0.00005);",
    },
    uniforms
  )

/* A floor that sweeps up into the wall behind, so no hard corner shows. */
const shelfGeometry = () => {
  const geometry = new PlaneGeometry(2.4, 1, 1, 80)
  const position = geometry.attributes.position
  const front = 0.6
  const back = -0.17
  const radius = 0.05
  const curve = (Math.PI / 2) * radius
  const flat = front - back
  for (let i = 0; i < position.count; i++) {
    // Denser steps around the bend.
    const t = position.getY(i) + 0.5
    const s = t < 0.2 ? (t / 0.2) * flat : t < 0.8 ? flat + ((t - 0.2) / 0.6) * curve : flat + curve + ((t - 0.8) / 0.2) * 1.2
    let y = 0
    let z = front - s
    if (s > flat) {
      const a = Math.min((s - flat) / radius, Math.PI / 2)
      z = back - Math.sin(a) * radius
      y = radius - Math.cos(a) * radius + Math.max(s - flat - curve, 0)
    }
    position.setXYZ(i, position.getX(i), y, z)
  }
  geometry.computeVertexNormals()
  return geometry
}

const ease = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max)

/* From 0 to 1 between two moments, then back between two later ones. */
const visit = (t: number, a: number, b: number, c: number, d: number) =>
  clamp((t - a) / (b - a), 0, 1) - clamp((t - c) / (d - c), 0, 1)

/* One moment of a product's animation. All values rest at 0. */
type Pose = {
  open?: number
  /* Lid held above the jar, in metres, turned and tipped back in radians. */
  hover?: number
  twist?: number
  tip?: number
  /* The whole product, in radians. */
  lean?: number
  turn?: number
  /* A top held in the hand, and seconds since the serum began to pour. */
  hand?: HandPose
  pour?: number
  /* Height of a small jump by what lies beside it, in metres. */
  hop?: (index: number) => number
}

/* What each product does by itself, in seconds. */
const ACTS: Record<ProductModel["kind"], { length: number; at: (t: number) => Pose }> = {
  // Lid off, laid beside the jar, and back on.
  soap: { length: 6.4, at: (t) => ({ open: visit(t, 0, 2.2, 4, 6.2) }) },
  // Unscrewed in three turns, lifted to show the thread, and screwed back.
  oil: { length: OIL_LENGTH, at: (t) => ({ hand: oilHand(t) }) },
  // The lid bobs up and the coffee beans jump.
  scrub: {
    length: 3.6,
    at: (t) => ({
      hover: 0.016 * ease(visit(t, 0, 1, 1.8, 2.8)),
      twist: 0.5 * ease(visit(t, 0, 1.2, 1.8, 3)),
      hop: (i) => {
        const s = (t - 0.5 - (i % 5) * 0.13) / 0.55
        return s > 0 && s < 1 ? 0.013 * 4 * s * (1 - s) : 0
      },
    }),
  },
  // The lid lifts and tips back to show the cream.
  cream: {
    length: 5,
    at: (t) => {
      const up = ease(visit(t, 0, 1.6, 3.1, 4.7))
      return { hover: 0.034 * up, tip: 0.62 * up }
    },
  },
  // Unscrewed, filled, held over the bottle while it pours, and closed.
  serum: {
    length: SERUM_LENGTH,
    at: (t) => ({ hand: serumHand(t), pour: t - POUR_AT }),
  },
  // Leans the way it does at the top of the page, and settles.
  sunscreen: {
    length: 4.4,
    at: (t) => {
      const s = ease(visit(t, 0, 1.4, 2.4, 3.8))
      return { lean: -0.17 * s, turn: -0.3 * s }
    },
  },
}
const REST = 3.5

export type ProductScene = {
  /* Repeats the product's own animation, with a rest in between. */
  play: (on: boolean) => void
  /* Swaps the product on the shelf. */
  show: (model: ProductModel, size?: string) => Promise<void>
  /*
   * 0 is shut, 1 is open. Containers that do not open turn a little instead.
   * Takes over from the animation until it is shut again.
   */
  openTo: (amount: number) => void
  setSize: (size?: string) => void
  turn: (radians: number) => void
  dispose: () => void
}

export const createProductScene = async (
  host: HTMLElement,
  model: ProductModel,
  options: {
    size?: string
    reducedMotion: boolean
    signal: AbortSignal
    /* Moves the product right by this share of the width, to leave room for text. */
    shift?: () => number
    /* The part of the window it must reach to move, as a rootMargin. */
    awake?: string
    /* Starts this much larger, the size of the photo it replaces, then settles. */
    closeUp?: number
  }
): Promise<ProductScene | undefined> => {
  const [root, print, plants] = await Promise.all([
    loadModel(model.src),
    loadLabelTools(host),
    loadBotanicals(),
  ])
  if (options.signal.aborted) {
    disposeAll(root)
    plants.dispose()
    return
  }

  await whenStill()
  const renderer = new WebGLRenderer({ antialias: true })
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const sharp = sharpness(renderer)
  const canvas = renderer.domElement
  // Vertical swipes still scroll the page on phones.
  canvas.style.touchAction = "pan-y"
  host.appendChild(canvas)

  const scene = new Scene()
  scene.background = new Color("#f9d3de")
  const environment = studioEnvironment(renderer)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.62

  const sun = new SpotLight("#fff6f0", 4.5, 0, 0.42, 0.5, 2)
  sun.position.set(-0.62, 0.74, 0.5)
  sun.target.position.set(0.02, 0.03, -0.02)
  sun.castShadow = true
  // Fine enough for petals; phones get a smaller one.
  const shadowSize = innerWidth < 1024 ? 2048 : 4096
  sun.shadow.mapSize.set(shadowSize, shadowSize)
  sun.shadow.camera.near = 0.6
  sun.shadow.camera.far = 1.8
  sun.shadow.radius = 2.5
  sun.shadow.bias = -0.0012
  sun.shadow.normalBias = 0.003
  sun.map = leafLight()
  scene.add(sun, sun.target)

  const shut = { value: 1 }
  const uJar = { value: new Vector4(0, 0, 0, 1) }
  const uLid = { value: new Vector4(0, 0, 0, 0) }
  const shelf = new Mesh(shelfGeometry(), stoneMaterial({ uJar, uLid }))
  shelf.receiveShadow = true
  scene.add(shelf)

  const tools = {
    ...print,
    anisotropy: renderer.capabilities.getMaxAnisotropy(),
  }
  const build = (next: ProductModel, from: Object3D, size?: string) =>
    buildPackaging(next, from, size, tools, { uShut: shut })
  let pack = build(model, root, options.size)
  disposeAll(root) // Parts this product does not use.

  const table = new Group()
  let bed = plants.bedFor(model.kind)
  table.add(pack.body, pack.top, bed)
  scene.add(table)

  const camera = new PerspectiveCamera(24, 1, 0.05, 4)
  const target = { x: 0, y: 0 }
  const grasp = new Vector3()

  // The table turns and the light stays put, as it would in a studio.
  let yaw = -0.12
  let tilt = 0.3
  let yawSpeed = 0
  let tiltSpeed = 0
  let turnLeft = 0
  let touched = options.reducedMotion
  let swayTime = 0
  const aside = { x: 0, z: 0 } // Where the lid lands.
  let spin = 0
  let pan = 0
  let progress = 0
  let goal = 0
  let frame = 0
  let visible = true
  let last = performance.now()
  let dirty = true
  let drawn = 0
  let playing = false
  let actTime = -0.6
  let zoom = 1
  let near = options.reducedMotion ? 0 : (options.closeUp ?? 1) - 1

  /* The lid lands on the right, a touch forward, clear of the flowers. */
  const aim = () => {
    const reach = pack.opening?.aside ?? 0
    aside.x = Math.cos(-0.28) * reach
    aside.z = Math.sin(-0.28) * reach
  }

  const pose = () => {
    // The dropper opens by hand even when a button asks for it.
    const byHand = model.kind === "serum" && progress > 0
    const act: Pose = byHand
      ? { hand: serumHand(progress * SERUM_HELD) }
      : playing && !progress
        ? ACTS[model.kind].at(Math.max(actTime, 0))
        : {}
    const { opening, top, body, height, dropper, grip = 0 } = pack
    const { hover = 0, twist = 0, tip = 0, lean = 0, turn = 0 } = act
    const open = byHand ? 0 : progress || act.open || 0
    const up = ease(clamp(open / 0.4, 0, 1))
    const over = ease(clamp((open - 0.25) / 0.5, 0, 1))
    const down = ease(clamp((open - 0.55) / 0.45, 0, 1))
    target.x = 0
    target.y = height * 0.46 + hover * 0.4
    camera.fov = 24 + hover * 70
    spin = turn
    // The lid tips about its own middle, not about the foot of the jar.
    const middle = height * 0.88
    top.position.set(0, hover + middle * (1 - Math.cos(tip)), middle * Math.sin(tip))
    top.rotation.set(-tip, twist, 0)
    body.rotation.set(0, 0, lean)
    body.position.y = Math.abs(Math.sin(lean)) * pack.bodyRadius
    pan = 0
    const { hand } = act
    if (hand) {
      // Held by one point: the rest swings around it.
      top.rotation.set(hand.back, hand.twist, hand.lean)
      grasp.set(0, grip, 0).applyEuler(top.rotation)
      top.position.set(hand.x - grasp.x, grip + hand.y - grasp.y, hand.z - grasp.z)
      body.rotation.set(0, hand.bodyTurn, hand.bodyTip)
      body.position.y = Math.abs(Math.sin(hand.bodyTip)) * pack.bodyRadius
      target.y += hand.viewY
      pan = hand.viewX
      camera.fov += hand.lens
    } else if (!opening) {
      spin -= 0.42 * ease(progress)
    } else if (open) {
      const { lift, aside: reach } = opening
      top.position.set(
        aside.x * over,
        lift * up + (opening.down - lift) * down,
        aside.z * over
      )
      top.rotation.y = 1.1 * up
      if (reach) {
        target.x = reach * 0.47 * over
        camera.fov += 7.5 * over // Makes room for the lid.
      } else {
        target.y += lift * 0.5 * up
        camera.fov += 8.5 * up
      }
    }
    if (dropper) {
      const { bulb, fluid, pour } = dropper
      bulb.morphTargetInfluences![0] = hand?.squeeze ?? 0
      fluid.scale.y = Math.max(hand?.level ?? 0.4, 0.05)
      pour.at(act.pour ?? 0, {
        x: hand?.x ?? 0,
        y: grip + (hand?.y ?? 0),
        z: hand?.z ?? 0,
      })
    }
    bed.children.forEach((piece, i) => {
      piece.position.y = piece.userData.floor + (act.hop?.(i) ?? 0)
    })
    shut.value = 1 - Math.max(up, Math.min(hover / 0.03, 1))
    camera.updateProjectionMatrix()
  }

  const place = () => {
    // Turning happens about the middle of what is on the table.
    const { opening, top, bodyRadius, topRadius, distance } = pack
    const angle = yaw + spin
    table.rotation.y = angle
    const { x, y, z } = top.position
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    const topX = x * c + z * s
    const topZ = z * c - x * s
    // Keep the pair centred as it turns.
    const pair = target.x ? 0.47 : 0
    table.position.set(target.x - topX * pair, 0, -topZ * pair)
    uJar.value.set(
      table.position.x * 1000,
      table.position.z * 1000,
      bodyRadius * 1000,
      1
    )
    const landed = opening?.aside && progress > 0.5
    uLid.value.set(
      (table.position.x + topX) * 1000,
      (table.position.z + topZ) * 1000,
      topRadius * 1000,
      landed ? Math.exp(-(y - opening.down) / 0.008) : 0
    )

    camera.position.set(
      target.x + pan,
      target.y + Math.sin(tilt) * distance,
      Math.cos(tilt) * distance
    )
    camera.lookAt(target.x + pan, target.y, 0)
  }
  aim()
  pose()
  place()

  let pointer: { id: number; x: number; y: number } | undefined
  const onDown = (e: PointerEvent) => {
    if (pointer || e.button) return
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }
    canvas.setPointerCapture(e.pointerId)
    touched = true
    yawSpeed = tiltSpeed = turnLeft = 0
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pointer?.id) return
    const scale = 4.2 / Math.max(host.clientWidth, 1)
    const dx = (e.clientX - pointer.x) * scale
    const dy = (e.clientY - pointer.y) * scale * 0.6
    pointer.x = e.clientX
    pointer.y = e.clientY
    yaw += dx
    tilt = clamp(tilt + dy, 0.06, 1.15)
    yawSpeed = dx * 60
    tiltSpeed = dy * 60
    dirty = true
  }
  const onUp = (e: PointerEvent) => {
    if (e.pointerId === pointer?.id) pointer = undefined
  }
  canvas.addEventListener("pointerdown", onDown)
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("pointerup", onUp)
  canvas.addEventListener("pointercancel", onUp)

  const draw = () => {
    dirty = false
    place()
    renderer.render(scene, camera)
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    if (progress !== goal) {
      const step = options.reducedMotion
        ? 1
        : dt / (model.kind === "serum" ? SERUM_HELD * 0.85 : 1.6)
      progress += clamp(goal - progress, -step, step)
      pose()
      dirty = true
    }
    if (turnLeft) {
      const step = options.reducedMotion
        ? turnLeft
        : Math.sign(turnLeft) * Math.min(Math.abs(turnLeft), dt * 2.4)
      turnLeft -= step
      yaw += step
      dirty = true
    }
    if (!pointer && Math.abs(yawSpeed) + Math.abs(tiltSpeed) > 0.01) {
      yaw += yawSpeed * dt
      tilt = clamp(tilt + tiltSpeed * dt, 0.06, 1.15)
      const drag = Math.exp(-dt * 5)
      yawSpeed *= drag
      tiltSpeed *= drag
      dirty = true
    }
    if (!touched) {
      // One slow sway that never turns the label away, then rest to save battery.
      swayTime += dt
      touched = swayTime > (Math.PI * 2) / 0.45
      yaw = -0.12 + Math.sin(swayTime * 0.45) * 0.38
      dirty = true
    }
    if (playing && !progress && !goal) {
      const { length } = ACTS[model.kind]
      actTime += dt
      if (actTime > length + REST) actTime = 0
      if (actTime > 0 && actTime < length + 0.1) {
        pose()
        dirty = true
      }
    }
    if (near) {
      near = near < 0.001 ? 0 : near * Math.exp(-dt * 2.2)
      camera.zoom = zoom * (1 + near)
      camera.updateProjectionMatrix()
      dirty = true
    }
    if (!dirty) return
    if (sharp.tooSlow(dt)) fit()
    else if (now - drawn >= drawEvery()) {
      drawn = now
      draw()
    }
  }

  const fit = () => {
    const { clientWidth: w, clientHeight: h } = host
    if (!w || !h) return
    sharp.fit(w, h)
    const shift = options.shift?.() ?? 0
    // Step back when the jar and lid would not fit side by side. Beside text
    // they also need room for the lid to swing across.
    const needed = h * (shift ? 0.92 : 0.78)
    zoom = Math.min(1, (w * (1 - 2 * shift)) / needed)
    camera.zoom = zoom * (1 + near)
    camera.setViewOffset(w, h, -shift * w, 0, w, h)
    // Draw now: resizing clears the canvas.
    draw()
  }
  const resize = new ResizeObserver(fit)

  const seen = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible && frame) return
    visible = entry.isIntersecting
    cancelAnimationFrame(frame)
    frame = 0
    if (visible) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }, { rootMargin: options.awake ?? "-1px" })

  const dropBed = () =>
    bed.traverse((object) => {
      if (object instanceof InstancedMesh) object.dispose()
    })

  let wanted = 0
  const productScene: ProductScene = {
    show: async (next, size) => {
      const turn = ++wanted
      const root = await loadModel(next.src)
      if (options.signal.aborted || turn !== wanted) return disposeAll(root)
      const built = build(next, root, size)
      const nextBed = plants.bedFor(next.kind)
      const group = new Group().add(built.body, built.top, nextBed)
      disposeAll(root) // Parts this product does not use.
      await renderer.compileAsync(group, camera, scene)
      if (options.signal.aborted || turn !== wanted) {
        disposeAll(built.body)
        disposeAll(built.top)
        return
      }
      // The flowers share their shapes, so they are only taken off.
      disposeAll(pack.body)
      disposeAll(pack.top)
      dropBed()
      table.clear()
      model = next
      actTime = -1
      pack = built
      bed = nextBed
      table.add(built.body, built.top, bed)
      // Arrives with a short turn, label ending to the front.
      yaw = -0.12
      yawSpeed = tiltSpeed = turnLeft = 0
      aim()
      if (!options.reducedMotion) {
        yaw -= 0.9
        turnLeft = 0.9
      }
      touched = true
      pose()
      dirty = true
    },
    play: (on) => {
      playing = on && !options.reducedMotion
      if (playing) return
      actTime = 0
      pose()
      dirty = true
    },
    openTo: (amount) => {
      if (amount === goal) return
      goal = amount
      touched = true
    },
    setSize: (size) => {
      pack.setSize(size)
      dirty = true
    },
    turn: (radians) => {
      touched = true
      turnLeft += radians
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      dropBed()
      table.remove(bed)
      disposeAll(scene)
      plants.dispose()
      sun.map?.dispose()
      sun.dispose()
      environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }

  // Preparing the materials takes seconds on a first visit. Doing it in the
  // background keeps the page scrolling until the first picture is drawn.
  await renderer.compileAsync(scene, camera)
  await whenStill()
  if (options.signal.aborted) {
    productScene.dispose()
    return
  }
  fit() // The first picture is ready before anything fades in.
  resize.observe(host)
  seen.observe(host)
  return productScene
}
