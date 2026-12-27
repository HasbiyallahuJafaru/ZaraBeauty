import {
  BackSide,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  type Material,
  type Object3D,
  type WebGLRenderer,
} from "three"

export const disposeAll = (root: Object3D) =>
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    const materials: Material[] = [object.material].flat()
    materials.forEach((material) => {
      const { map } = material as MeshBasicMaterial
      map?.dispose()
      material.dispose()
    })
  })

/*
 * What the packaging reflects: a pale pink room with a tall window on the left, a thin
 * strip on the right and dark cards at the sides, which draw the edges of gloss and metal.
 */
export const studioEnvironment = (renderer: WebGLRenderer) => {
  const room = new Scene()
  const add = (
    color: string,
    strength: number,
    [w, h]: [number, number],
    [x, y, z]: [number, number, number]
  ) => {
    const material = new MeshBasicMaterial({ color, side: DoubleSide })
    material.color.multiplyScalar(strength)
    const panel = new Mesh(new PlaneGeometry(w, h), material)
    panel.position.set(x, y, z)
    panel.lookAt(0, 0, 0)
    room.add(panel)
  }
  room.add(
    new Mesh(
      new SphereGeometry(20, 24, 16),
      new MeshBasicMaterial({ color: "#b39da2", side: BackSide })
    )
  )
  // Window, split by a glazing bar.
  add("#fffaf5", 13, [2.1, 6], [-8.2, 4.2, 4.2])
  add("#fffaf5", 13, [2.1, 6], [-6.8, 4.2, 6.2])
  add("#fff0ee", 5, [0.9, 8], [8.5, 3, 3.5])
  add("#fffafa", 3.2, [9, 5], [0, 10, 1])
  add("#2a1c21", 1, [2.4, 10], [-9.5, 1, -1.5])
  add("#2a1c21", 1, [2.4, 10], [9.5, 1, -1])
  add("#dcb4c0", 1, [30, 30], [0, -4, 0])
  const generator = new PMREMGenerator(renderer)
  const target = generator.fromScene(room, 0.008)
  generator.dispose()
  disposeAll(room)
  return target
}

/*
 * Draws with more pixels than the screen has, so labels and edges stay crisp,
 * and gives some back if this device can't keep up. What one scene learns, the
 * next one starts with.
 */
let quality = 1
export const sharpness = (renderer: WebGLRenderer) => {
  // Asking for shader errors makes the browser wait for the graphics card.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production"
  let slow = 0
  let running = 0
  return {
    fit: (w: number, h: number) => {
      const wanted = Math.min(Math.max(window.devicePixelRatio * 1.25, 1.5), 2.5)
      const affordable = Math.sqrt(4_000_000 / (w * h))
      const ratio = Math.min(wanted, affordable) * quality
      renderer.setPixelRatio(Math.max(ratio, 1))
      renderer.setSize(w, h)
    },
    /* Call on every drawn frame. True when the size was just lowered. */
    tooSlow: (seconds: number) => {
      // A page is always busy at first: that says nothing about the device.
      running += seconds
      if (running < 2) return false
      slow = Math.max(slow + (seconds > 0.026 ? 1 : -1), 0)
      if (slow < 45 || quality < 0.5) return false
      slow = 0
      quality *= 0.7
      return true
    },
  }
}
