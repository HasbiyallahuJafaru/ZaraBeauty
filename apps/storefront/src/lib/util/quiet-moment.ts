/*
 * Drawing a 3D scene for the first time keeps the browser busy for up to half a
 * second, which shows as a jerk if the page is moving. These two keep such work
 * out of the way.
 */
const STILL = 220

let moved = -Infinity
if (typeof window !== "undefined")
  window.addEventListener("scroll", () => (moved = performance.now()), {
    passive: true,
    capture: true,
  })

/*
 * Milliseconds between two pictures of a 3D scene: about 60 a second, also on
 * 120 Hz screens, and half that while the page scrolls, which leaves the graphics
 * card free to move the page itself.
 */
export const drawEvery = () =>
  performance.now() - moved < 150 ? 30 : 14

/* Resolves once nothing has scrolled for a moment. */
export const whenStill = async () => {
  for (;;) {
    const left = moved + STILL - performance.now()
    if (left <= 0) return
    await new Promise((resolve) => setTimeout(resolve, left))
  }
}

/*
 * The home page's scenes only move while they cross the middle of the window, so
 * two never run at once. For IntersectionObserver's rootMargin.
 */
export const AT_CENTRE = "-50% 0px -49% 0px"

let queue: Promise<unknown> = Promise.resolve()

/* Builds scenes one after another instead of all at once. */
export const inTurn = <T>(build: () => Promise<T>): Promise<T> => {
  const turn = queue.then(build)
  queue = turn.catch(() => {})
  return turn
}
