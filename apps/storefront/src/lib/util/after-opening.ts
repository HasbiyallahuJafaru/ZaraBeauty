/*
 * Runs heavy work once the opening has finished drawing the logo (OpeningCover),
 * so building a 3D scene can't make it stutter. Later pages have no opening, so
 * there it waits `pause` milliseconds, to let the page settle.
 */
export const afterOpening = (run: () => void, pause: number) => {
  const drawn = "drawn" in document.documentElement.dataset
  const timer = drawn ? window.setTimeout(run, pause) : undefined
  if (!drawn) window.addEventListener("zb-drawn", run, { once: true })
  return () => {
    window.clearTimeout(timer)
    window.removeEventListener("zb-drawn", run)
  }
}
