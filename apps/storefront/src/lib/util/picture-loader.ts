/*
 * Picks the ready-made size of our own pictures that suits the screen. The files
 * are made by zarabeauty/render/pictures.py, and WIDTHS there must match
 * `deviceSizes` in next.config.js. Pictures from the admin are used as they are.
 */
const OURS = /^\/(products-3d|pages)\/(.+)\.webp$/
const LARGE = /-wide$|^hero-tube$/

export default function pictureLoader({
  src,
  width,
}: {
  src: string
  width: number
}) {
  const [, folder, name] = OURS.exec(src) ?? []
  if (!name) return src
  return `/${folder}/${name}-${Math.min(width, LARGE.test(name) ? 2560 : 1280)}.webp`
}
