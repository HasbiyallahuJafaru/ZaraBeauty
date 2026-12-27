import { productModels, productStill } from "./product-models"

/*
 * STAND-INS. Temporary photos (see public/stock/README.md) used only
 * where Zarah Beauty has no photo of its own yet. A product's own images from
 * the admin always win. Delete entries as real photos arrive.
 */

// Both supplied by the shop owner; the left one is AI-generated. Never present them as clients.
export const STOCK_HERO_LEFT = {
  src: "/stock/hero-nigerian-pair.jpg",
  alt: "An older woman in a peach gele and a young woman with long braids laughing together",
}

export const STOCK_HERO_RIGHT = {
  src: "/stock/hero-nigerian-veil.jpg",
  alt: "A smiling Nigerian woman in a sheer embroidered ivory veil",
}

// Keyed by category handle.
export const stockCategoryImages: Record<string, string> = {
  "cleanse-and-scrub": productStill("exfoliating-scrub", "card"),
  "oils-and-creams": productStill("brightening-body-cream", "card"),
  serums: productStill("glow-boost-serum", "card"),
  "sun-care": productStill("daily-sun-care", "card"),
}

/* The render of a product that has a 3D model, shut or open. */
export const stillOf = (handle: string, shape: "card" | "open" = "card") =>
  handle in productModels ? productStill(handle, shape) : undefined

/* Category image: metadata `image` from the admin, else a stand-in. */
export const categoryImageFor = (category: {
  handle: string
  metadata?: Record<string, unknown> | null
}) => {
  const meta = category.metadata?.image
  return typeof meta === "string" && meta
    ? meta
    : stockCategoryImages[category.handle]
}

export const productImageFor = (product: {
  handle?: string | null
  thumbnail?: string | null
  images?: { url?: string | null }[] | null
}) =>
  product.thumbnail ||
  product.images?.[0]?.url ||
  (product.handle ? stillOf(product.handle) : undefined)
