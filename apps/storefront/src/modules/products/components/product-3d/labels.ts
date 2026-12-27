import type { ProductModel } from "@lib/content/product-models"
import { CanvasTexture, SRGBColorSpace } from "three"

type C = CanvasRenderingContext2D

const PINK = "#DA0452"
/* The same pink, lifted, for patterns printed tone on tone. */
const TONE = "#E62A69"
const SOFT = "#F7A9C4"
const WHITE = "#FFFFFF"
const INK = "#1A1216"
/* Print sharpness, in canvas pixels per millimetre. */
const DPMM = 22

export type LabelTools = {
  logo: HTMLImageElement
  /* Names and small print. */
  display: string
  text: string
  anisotropy: number
}

/* The logo and fonts, loaded: a canvas can't wait for them by itself. */
export const loadLabelTools = async (
  host: HTMLElement
): Promise<Omit<LabelTools, "anisotropy">> => {
  const logo = new Image(1490, 890)
  logo.src = "/brand/zarah-beauty-logo-white.svg"
  const style = getComputedStyle(host)
  const display = style.getPropertyValue("--font-display") || "sans-serif"
  const text = style.fontFamily
  await Promise.all([
    logo.decode(),
    document.fonts.load(`700 20px ${display}`),
    document.fonts.load(`400 20px ${text}`),
    document.fonts.load(`600 20px ${text}`),
  ])
  return { logo, display, text }
}

const canvasFor = (width: number, height: number) => {
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(width * DPMM)
  canvas.height = Math.round(height * DPMM)
  const c = canvas.getContext("2d")!
  c.scale(DPMM, DPMM)
  c.lineJoin = "round"
  c.textAlign = "center"
  return c
}

const toTexture = (c: C, anisotropy: number) => {
  const texture = new CanvasTexture(c.canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = anisotropy
  return texture
}

/* One line of capitals, shrunk if it would be wider than `max`. */
const line = (
  c: C,
  words: string,
  x: number,
  y: number,
  size: number,
  max: number,
  font: string,
  spacing = 0
) => {
  const set = (s: number) => {
    c.font = `700 ${s}px ${font}`
    c.letterSpacing = `${spacing * s}px`
  }
  set(size)
  const width = c.measureText(words).width
  if (width > max) set((size * max) / width)
  c.fillText(words, x, y)
  c.letterSpacing = "0px"
}

/* Wrapped small print. Returns where the next line would start. */
const paragraph = (
  c: C,
  words: string,
  x: number,
  y: number,
  size: number,
  max: number,
  font: string,
  weight = 400
) => {
  c.font = `${weight} ${size}px ${font}`
  let row = ""
  for (const word of words.split(" ")) {
    const next = row ? `${row} ${word}` : word
    if (row && c.measureText(next).width > max) {
      c.fillText(row, x, y)
      y += size * 1.38
      row = word
    } else row = next
  }
  c.fillText(row, x, y)
  return y + size * 1.38
}

/* White rising from the foot of the label in a wave, with a soft pink edge. */
const wave = (c: C, w: number, h: number, left: number, right: number, swell: number) => {
  const crest = (lift: number) => {
    c.beginPath()
    c.moveTo(-w / 2, left - lift)
    c.bezierCurveTo(-w * 0.2, left - swell - lift * 1.6, w * 0.14, right + swell - lift * 0.4, w / 2, right - lift)
    c.lineTo(w / 2, h)
    c.lineTo(-w / 2, h)
    c.fill()
  }
  c.fillStyle = SOFT
  crest(swell * 0.22)
  c.fillStyle = WHITE
  crest(0)
}

/* The same on a wrap: white climbs both sides, so the small print sits on it. */
const drape = (c: C, w: number, h: number, half: number, low: number) => {
  c.beginPath()
  c.moveTo(-w / 2, -1)
  c.lineTo(-half * 1.1, -1)
  c.bezierCurveTo(-half * 1.02, h * low * 0.9, -half * 0.6, h * low * 1.1, 0, h * low)
  c.bezierCurveTo(half * 0.62, h * low * 0.89, half * 0.98, h * low * 0.62, half * 1.1, -1)
  c.lineTo(w / 2, -1)
  c.lineTo(w / 2, h)
  c.lineTo(-w / 2, h)
  c.closePath()
  c.strokeStyle = SOFT
  c.lineWidth = h * 0.045
  c.stroke()
  c.fillStyle = WHITE
  c.fill()
}

/* Sunbeams from (0, y) outwards. */
const beams = (c: C, y: number, inner: number, outer: number) => {
  const half = 0.055
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2
    const reach = i % 2 ? outer * 0.8 : outer
    c.beginPath()
    c.moveTo(Math.cos(a) * inner, y + Math.sin(a) * inner)
    c.lineTo(Math.cos(a - half) * reach, y + Math.sin(a - half) * reach)
    c.lineTo(Math.cos(a + half) * reach, y + Math.sin(a + half) * reach)
    c.fill()
  }
}

/* Two broad ribbons in a lifted pink, after the swoosh on the flyer's labels. */
const ribbons = (c: C, half: number, h: number) => {
  c.strokeStyle = TONE
  for (const [offset, width] of [[0, 0.1], [0.2, 0.035]]) {
    c.lineWidth = h * width
    c.beginPath()
    c.moveTo(-half * 1.3, h * (0.42 + offset))
    c.bezierCurveTo(-half * 0.5, h * (0.5 + offset), half * 0.3, h * (0.28 + offset), half * 1.2, h * (-0.1 + offset))
    c.stroke()
  }
}

/*
 * Wrap for the jars and bottles. `front` is the width seen from straight ahead;
 * the rest of the label carries the description at both sides.
 */
export const drawWrap = (
  [w, h]: [number, number],
  front: number,
  model: ProductModel,
  size: string | undefined,
  tools: LabelTools
) => {
  const { label, lead, details } = model
  const { display, text, logo } = tools
  const wide = front > h
  const half = front / 2
  const c = canvasFor(w, h)
  c.fillStyle = PINK
  c.fillRect(0, 0, w, h)
  c.translate(w / 2, 0)
  ribbons(c, half, h)
  drape(c, w, h, half, wide ? 0.5 : 0.52)

  const logoWidth = wide ? front * 0.46 : front * 0.74
  const logoHeight = logoWidth * (890 / 1490)
  c.drawImage(logo, -logoWidth / 2, h * (wide ? 0.055 : 0.07), logoWidth, logoHeight)

  c.fillStyle = PINK
  const nameWidth = front * (wide ? 0.88 : 0.84)
  c.font = `700 10px ${display}`
  const widest = Math.max(...label.map((name) => c.measureText(name).width)) / 10
  const nameSize = Math.min(wide ? h * 0.2 : front * 0.3, nameWidth / widest)
  const nameTop = h * (wide ? 0.675 : 0.645)
  label.forEach((name, i) =>
    line(c, name, 0, nameTop + i * nameSize * 0.88, nameSize, nameWidth, display)
  )
  const under = nameTop + (label.length - 1) * nameSize * 0.88
  const small = wide ? h * 0.05 : front * 0.072
  c.fillStyle = INK
  if (wide) {
    c.font = `600 ${small}px ${text}`
    c.fillText(lead, 0, under + small * 1.75)
  } else paragraph(c, lead, 0, under + small * 1.9, small, front * 0.84, text, 600)
  if (size) {
    c.fillStyle = PINK
    c.font = `600 ${small}px ${text}`
    c.fillText(size, 0, h - small * 0.8)
  }

  const room = (w - front) / 2 - half * 0.16
  details.slice(0, 2).forEach(({ title, text: words }, i) => {
    const column = room * 0.86
    const body = Math.min(h * 0.048, column * 0.082)
    const from = i ? half * 1.2 : -half * 1.2 - column
    c.textAlign = "left"
    c.fillStyle = PINK
    line(c, title.toUpperCase(), from, h * 0.2, body * 2.1, column, display)
    c.fillRect(from, h * 0.235, column * 0.2, 0.35)
    c.fillStyle = INK
    paragraph(c, words, from, h * 0.24 + body * 2.2, body, column, text)
  })
  return toTexture(c, tools.anisotropy)
}

/*
 * Sunscreen tube: front on the left half of the canvas, back on the right half.
 * Pink with sunbeams above, white below, a pink foot and a white crimped end.
 */
export const drawTube = (
  [w, h]: [number, number],
  { label, lead, details }: ProductModel,
  size: string | undefined,
  tools: LabelTools
) => {
  const { display, text, logo } = tools
  const c = canvasFor(w * 2, h)
  const face = (x: number, left: number, right: number, print: () => void) => {
    c.save()
    c.beginPath()
    c.rect(x - w / 2, 0, w, h)
    c.clip()
    c.translate(x, 0)
    c.fillStyle = PINK
    c.fillRect(-w / 2, 0, w, h)
    c.fillStyle = TONE
    beams(c, 25, 14.5, 66)
    wave(c, w, h, left, right, 9)
    // A pink foot, so the white body stands apart from the white cap.
    c.fillStyle = PINK
    c.fillRect(-w / 2, 94, w, 5)
    print()
    c.fillStyle = WHITE
    c.fillRect(-w / 2, 0, w, 9.6)
    c.fillStyle = SOFT
    c.fillRect(-w / 2, 9.6, w, 0.7)
    c.restore()
  }

  face(w / 2, 71, 61, () => {
    c.strokeStyle = WHITE
    c.lineWidth = 0.55
    c.beginPath()
    c.arc(0, 25, 13, 0, 7)
    c.stroke()
    c.drawImage(tools.logo, -10.2, 18.6, 20.4, 12.2)
    // The name breaks over two lines so it can be big.
    c.fillStyle = WHITE
    label.forEach((name, i) => line(c, name, 0, 50.5 + i * 11.8, 14.2, 34, display))
    c.fillStyle = PINK
    line(c, lead.toUpperCase(), 0, 76.6, 4.5, 31, display, 0.03)
    c.fillStyle = INK
    const next = paragraph(c, details[0].text, 0, 81, 2.4, 29, text, 500)
    if (size) {
      c.fillStyle = PINK
      c.font = `600 2.3px ${text}`
      c.fillText(size, 0, next + 1.2)
    }
  })
  face(w * 1.5, 61, 71, () => {
    c.drawImage(logo, -9, 14, 18, 10.8)
    c.fillStyle = WHITE
    let y = 33
    for (const { title, text: words } of details) {
      line(c, title.toUpperCase(), 0, y, 4.6, 34, display, 0.02)
      y = paragraph(c, words, 0, y + 4, 2.4, 32, text) + 4
    }
    c.fillStyle = PINK
    line(c, "ZARAH BEAUTY", 0, 86, 4.4, 26, display, 0.04)
  })
  return toTexture(c, tools.anisotropy)
}
