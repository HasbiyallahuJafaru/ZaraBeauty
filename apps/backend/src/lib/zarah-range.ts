/*
 * Zarah Beauty's own range, from the client's flyer (brand/BRAND.md). Handles
 * match apps/storefront/src/lib/content/product-models.ts, which has the 3D
 * models and pictures.
 *
 * There are no prices or sizes here because the client hasn't given any. Until
 * they are set in the admin, the shop shows "Price on request".
 */
export type RangeProduct = {
  title: string
  handle: string
  category: string
  sku: string
  /* COPY: Review before shipping */
  description: string
  metadata?: Record<string, string>
}

export const RANGE_CATEGORIES = [
  { name: "Cleanse & Scrub", handle: "cleanse-and-scrub" },
  { name: "Oils & Creams", handle: "oils-and-creams" },
  { name: "Serums", handle: "serums" },
  { name: "Sun Care", handle: "sun-care" },
]

export const ZARAH_RANGE: RangeProduct[] = [
  {
    title: "Strong Whitening Repair Soap",
    handle: "strong-whitening-repair-soap",
    category: "Cleanse & Scrub",
    sku: "ZB-SOAP",
    description:
      "A carefully prepared skincare soap made with natural raw materials, essential oils and botanical powders. For face and body.",
    metadata: {
      ingredients:
        "Includes neem, royal jelly, aloe vera, essential oils and botanical powders.",
      how_to_use:
        "Wet skin with warm water. Massage in gentle circles, then rinse. On the body, leave for 5 to 10 minutes before your bath. Rinse well and pat dry.",
    },
  },
  {
    title: "Brightening Body Oil",
    handle: "brightening-body-oil",
    category: "Oils & Creams",
    sku: "ZB-OIL",
    description: "Deeply nourishes and locks in moisture for soft, radiant skin.",
  },
  {
    title: "Exfoliating Scrub",
    handle: "exfoliating-scrub",
    category: "Cleanse & Scrub",
    sku: "ZB-SCRUB",
    description:
      "Lifts away dead skin cells and improves texture for a smoother, brighter-looking finish.",
  },
  {
    title: "Brightening Body Cream",
    handle: "brightening-body-cream",
    category: "Oils & Creams",
    sku: "ZB-CREAM",
    description: "Hydrates and keeps your skin soft and radiant all day.",
  },
  {
    title: "Glow Boost Serum",
    handle: "glow-boost-serum",
    category: "Serums",
    sku: "ZB-SERUM",
    description: "A few drops for a brighter-looking complexion.",
  },
  {
    title: "Daily Sun Care",
    handle: "daily-sun-care",
    category: "Sun Care",
    sku: "ZB-SUN",
    description:
      "Everyday sunscreen that helps protect your skin from UVA and UVB rays.",
  },
]

/* Ready for createProductsWorkflow. */
export const toProductInput = (
  { title, handle, description, metadata, category, sku }: RangeProduct,
  ids: {
    categoryId: (name: string) => string
    shippingProfileId: string
    salesChannelId: string
  }
) => ({
  title,
  handle,
  description,
  metadata,
  status: "published" as const,
  category_ids: [ids.categoryId(category)],
  shipping_profile_id: ids.shippingProfileId,
  sales_channels: [{ id: ids.salesChannelId }],
  // One unnamed size: the shop hides options called "Default".
  options: [{ title: "Size", values: ["Default"] }],
  variants: [{ title: "Default", sku, options: { Size: "Default" }, prices: [] }],
})
