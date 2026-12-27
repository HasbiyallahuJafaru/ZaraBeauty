import { productModels } from "@lib/content/product-models"
import { AT_CENTRE, drawEvery, whenStill } from "@lib/util/quiet-moment"
import {
  loadBotanicals,
  type Piece,
} from "@modules/products/components/product-3d/botanicals"
import { loadLabelTools } from "@modules/products/components/product-3d/labels"
import { loadModel } from "@modules/products/components/product-3d/load-model"
import { buildPackaging } from "@modules/products/components/product-3d/packaging"
import {
  disposeAll,
  sharpness,
  studioEnvironment,
} from "@modules/products/components/product-3d/studio"
import {
  Group,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SpotLight,
  WebGLRenderer,
} from "three"

/*
 * The page draws the coloured walls and floor; this scene is transparent and
 * adds the tube, its bed of herbs and the shadows they throw. The wall meets the
 * floor at --floor in globals.css: change the camera, WALL or both together.
 */
const LOOK_AT = 0.058
const DISTANCE = 0.36
const TILT = 0.09
const WALL = -0.09
/* The tube leans towards the right-hand edge. */
const LEAN = -0.4
const TUBE_SIZE = 0.76

/* Only loose petals float: `drift` is how far they rise over the scroll. */
type HeroPiece = Piece & { drift?: number }

const PIECES: HeroPiece[] = [
  // Rosemary, reaching out from behind the tube
  { part: "rosemary", at: [-0.016, 0.006, -0.012], turn: [0.3, 0.2, 2.75], size: 0.86 },
  { part: "rosemary", at: [-0.01, 0.004, 0.014], turn: [0.3, 0.45, 3.05], size: 0.7 },
  { part: "rosemary", at: [0.022, 0.008, -0.016], turn: [0.3, -0.1, 0.5], size: 0.84 },
  { part: "rosemary", at: [0.022, 0.004, 0.012], turn: [0.3, -0.35, 0.08], size: 0.72 },
  // Chamomile, around the foot
  { part: "chamomile", at: [-0.02, 0.013, 0.02], turn: [1.05, 0.1, 0.15], size: 1.12 },
  { part: "chamomile", at: [-0.043, 0.012, 0.012], turn: [0.95, 0.2, 0.35], size: 0.98 },
  { part: "chamomile", at: [-0.004, 0.0095, 0.034], turn: [0.9, 0.3, 0.05], size: 0.9 },
  { part: "chamomile", at: [0.02, 0.012, 0.027], turn: [1, 0.3, -0.2], size: 1.04 },
  { part: "chamomile", at: [0.043, 0.011, 0.014], turn: [0.95, 0.4, -0.35], size: 0.92 },
  { part: "chamomile", at: [-0.026, 0.028, -0.008], turn: [0.95, 0, 0.3], size: 0.84 },
  // In the air
  { part: "chamomile", at: [-0.052, 0.05, 0.016], turn: [1, 0.4, 0.6], size: 0.56, drift: 0.07 },
  { part: "chamomile", at: [0.058, 0.044, 0.02], turn: [0.9, -0.5, -0.6], size: 0.5, drift: 0.085 },
]

/* Loose petals that fall through the whole picture, one after another. */
const PETALS = Array.from({ length: 9 }, (_, i) => ({
  x: [-0.075, 0.05, -0.02, 0.09, -0.11, 0.02, -0.05, 0.12, 0.065][i],
  z: [0.05, -0.04, 0.07, 0.03, -0.03, -0.05, 0.02, -0.02, 0.06][i],
  size: [0.62, 0.5, 0.42, 0.56, 0.5, 0.6, 0.46, 0.52, 0.4][i],
  lasts: [11, 14, 9.5, 12.5, 15, 13, 10.5, 14.5, 9][i],
  from: i / 9,
}))
const PETALS_FROM = 0.27

export type HeroScene = {
  /* 0 at the top of the page, 1 once the hero has scrolled away. */
  scrollTo: (progress: number) => void
  /* Turns the scene a little: -1 is left, 1 is right. */
  lookTo: (x: number) => void
  dispose: () => void
}

export const createHeroScene = async (
  host: HTMLElement,
  options: {
    reducedMotion: boolean
    signal: AbortSignal
    /*
     * Where the tube stands, as a share of the width, and how far the picture
     * reaches above the part the camera was set up for, in pixels.
     */
    place: () => { centre: number; above: number }
  }
): Promise<HeroScene | undefined> => {
  const model = productModels["daily-sun-care"]
  const [tubeFile, plants, print] = await Promise.all([
    loadModel(model.src),
    loadBotanicals(),
    loadLabelTools(host),
  ])
  if (options.signal.aborted) {
    disposeAll(tubeFile)
    plants.dispose()
    return
  }

  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setClearAlpha(0)
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const sharp = sharpness(renderer)
  const canvas = renderer.domElement
  canvas.style.pointerEvents = "none"
  host.appendChild(canvas)

  // Cinema light: one hard key from the upper left, two rims from behind that
  // cut the tube out of the wall, and a little fill.
  const scene = new Scene()
  const environment = studioEnvironment(renderer)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.62

  const key = new SpotLight("#fff6ee", 5.4, 0, 0.3, 0.6, 2)
  key.position.set(-0.55, 0.62, 0.62)
  key.target.position.set(0, 0.05, 0)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.near = 0.5
  key.shadow.camera.far = 1.6
  key.shadow.radius = 4
  key.shadow.bias = -0.0009
  key.shadow.normalBias = 0.0026
  const rimRight = new SpotLight("#ffe3ea", 5, 0, 0.35, 0.7, 2)
  rimRight.position.set(0.5, 0.28, -0.42)
  rimRight.target.position.set(0, 0.06, 0)
  const rimLeft = new SpotLight("#ff4f93", 3.4, 0, 0.35, 0.7, 2)
  rimLeft.position.set(-0.5, 0.12, -0.36)
  rimLeft.target.position.set(0, 0.06, 0)
  scene.add(key, key.target, rimRight, rimRight.target, rimLeft, rimLeft.target)

  // Invisible wall and floor that only show the shadow.
  const shade = () => new ShadowMaterial({ color: "#6a0030", opacity: 0.36 })
  const wall = new Mesh(new PlaneGeometry(2, 1), shade())
  wall.position.set(0, 0.5, WALL)
  const floor = new Mesh(new PlaneGeometry(2, 0.6), shade())
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, 0, WALL + 0.3)
  wall.receiveShadow = floor.receiveShadow = true
  scene.add(wall, floor)

  const pack = buildPackaging(
    model,
    tubeFile,
    undefined,
    {
      ...print,
      anisotropy: renderer.capabilities.getMaxAnisotropy(),
    },
    {}
  )
  // Turned about its own axis, then leaned, with the edge of its cap down.
  const spin = new Group().add(pack.body)
  const tube = new Group().add(spin)
  tube.scale.setScalar(TUBE_SIZE)
  tube.position.y = Math.sin(-LEAN) * 0.019 * TUBE_SIZE
  scene.add(tube)

  const pieces = PIECES.map((spec, i) => {
    const group = plants.make(spec)
    scene.add(group)
    return { ...spec, group, phase: i * 1.7 }
  })
  const petals = options.reducedMotion
    ? []
    : PETALS.map((spec) => {
        const group = plants.make({ part: "petal", at: [0, 0, 0], turn: [0, 0, 0], size: spec.size })
        scene.add(group)
        return { ...spec, group }
      })
  const floaters = pieces.filter(({ drift }) => drift)

  const camera = new PerspectiveCamera(24, 1, 0.05, 3)
  camera.position.set(0, LOOK_AT + Math.sin(TILT) * DISTANCE, Math.cos(TILT) * DISTANCE)
  camera.lookAt(0, LOOK_AT, 0)

  let goal = 0
  let scroll = 0
  let time = 0
  const look = { x: 0, goalX: 0 }
  let last = 0
  let drawn = 0
  let frame = 0

  const draw = () => {
    const wave = options.reducedMotion ? 0 : 1
    // Scrolling turns the tube and stands it up a little.
    tube.rotation.z = LEAN + scroll * 0.16 + Math.sin(time * 0.6) * 0.018 * wave - look.x * 0.05
    spin.rotation.y = 0.08 - scroll * 0.6 + Math.sin(time * 0.45) * 0.14 * wave + look.x * 0.28
    for (const { group, at, turn, drift = 0, phase } of floaters) {
      group.position.set(
        at[0] * (1 + scroll * 0.35),
        at[1] + scroll * drift + Math.sin(time * 0.8 + phase) * 0.0025 * wave,
        at[2]
      )
      group.rotation.set(
        turn[0] + scroll * drift * 14 + Math.sin(time * 0.5 + phase) * 0.16 * wave,
        turn[1] + scroll * drift * 18,
        turn[2] + Math.cos(time * 0.4 + phase) * 0.14 * wave
      )
    }
    for (const { group, x, z, lasts, from } of petals) {
      const t = (time / lasts + from) % 1
      const sway = time * 1.1 + from * 40
      group.position.set(
        x + Math.sin(sway) * 0.016 + t * 0.02,
        PETALS_FROM * (1 - t) + scroll * 0.05,
        z
      )
      // Rocks from side to side as it falls, as petals do.
      group.rotation.set(0.6 + Math.sin(sway * 1.3) * 0.7, sway * 0.5, Math.cos(sway) * 0.8)
    }
    // The key light follows, so the highlights slide over the tube.
    key.position.x = -0.55 + look.x * 0.16
    camera.position.x = look.x * 0.012
    renderer.render(scene, camera)
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    time += dt
    // Follows the scroll with a little weight.
    scroll += (goal - scroll) * (1 - Math.exp(-dt * 9))
    const ease = 1 - Math.exp(-dt * 3)
    look.x += (look.goalX - look.x) * ease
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
    const { centre, above } = options.place()
    const full = h - above
    camera.aspect = w / full
    camera.setViewOffset(w, full, (0.5 - centre) * w, -above, w, h)
    draw() // Resizing clears the canvas.
  }
  const resize = new ResizeObserver(fit)
  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    frame = 0
    if (!entry.isIntersecting || options.reducedMotion) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }, { rootMargin: AT_CENTRE })

  const heroScene: HeroScene = {
    lookTo: (x) => {
      look.goalX = Math.min(Math.max(x, -1), 1)
    },
    scrollTo: (progress) => {
      goal = progress
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      disposeAll(scene)
      disposeAll(tubeFile)
      plants.dispose()
      key.dispose()
      environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }

  // Prepared in the background, so the page keeps scrolling meanwhile.
  await renderer.compileAsync(scene, camera)
  await whenStill()
  if (options.signal.aborted) {
    heroScene.dispose()
    return
  }
  fit() // The first picture is ready before anything fades in.
  resize.observe(host)
  seen.observe(host)
  return heroScene
}
