/**
 * Replaces the sample catalogue in an existing database with Zarah Beauty's
 * own range (src/lib/zarah-range.ts). New databases get it from the seed.
 *
 *   npx medusa exec ./src/scripts/use-zarah-range.ts
 *
 * The samples become drafts and their categories inactive; nothing is deleted.
 * Safe to run again: whatever already exists is left alone.
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import {
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  updateProductCategoriesWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"
import {
  RANGE_CATEGORIES,
  toProductInput,
  ZARAH_RANGE,
} from "../lib/zarah-range"

const SAMPLE_HANDLES = [
  "fuller-body-herbal-capsules",
  "moringa-daily-greens",
  "hibiscus-ginger-wellness-tea",
  "shea-baobab-body-butter",
  "firming-herbal-body-oil",
  "home-spa-ritual-kit",
]
const SAMPLE_CATEGORIES = [
  "body-supplements",
  "teas-&-tonics",
  "teas-and-tonics",
  "body-care",
  "spa-kits",
]

export default async function useZarahRange({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const list = async (entity: string, fields: string[], filters = {}) =>
    (await query.graph({ entity, fields, filters } as never)).data as Record<
      string,
      string
    >[]

  const [channels, profiles, locations] = await Promise.all([
    list("sales_channel", ["id"]),
    list("shipping_profile", ["id"]),
    list("stock_location", ["id"]),
  ])

  // Categories
  let categories = await list("product_category", ["id", "name", "handle"])
  const newCategories = RANGE_CATEGORIES.filter(
    ({ handle }) => !categories.some((c) => c.handle === handle)
  )
  if (newCategories.length) {
    await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: newCategories.map((c) => ({ ...c, is_active: true })),
      },
    })
    categories = await list("product_category", ["id", "name", "handle"])
  }

  // Products
  const existing = await list("product", ["id", "handle"])
  const missing = ZARAH_RANGE.filter(
    ({ handle }) => !existing.some((p) => p.handle === handle)
  )
  if (missing.length) {
    await createProductsWorkflow(container).run({
      input: {
        products: missing.map((product) =>
          toProductInput(product, {
            categoryId: (name) => categories.find((c) => c.name === name)!.id,
            shippingProfileId: profiles[0].id,
            salesChannelId: channels[0].id,
          })
        ),
      },
    })
    const skus = missing.map(({ sku }) => sku)
    const items = await list("inventory_item", ["id", "sku"], { sku: skus })
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: items.map((item) => ({
          location_id: locations[0].id,
          inventory_item_id: item.id,
          stocked_quantity: 100, // Sample stock, as in the seed.
        })),
      },
    })
  }

  // Samples
  const samples = existing.filter((p) => SAMPLE_HANDLES.includes(p.handle))
  if (samples.length) {
    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: samples.map(({ id }) => id) },
        update: { status: "draft" },
      },
    })
  }
  const sampleCategories = categories.filter((c) =>
    SAMPLE_CATEGORIES.includes(c.handle)
  )
  if (sampleCategories.length) {
    await updateProductCategoriesWorkflow(container).run({
      input: {
        selector: { id: sampleCategories.map(({ id }) => id) },
        update: { is_active: false },
      },
    })
  }

  // This process can end before the events reach the search index.
  const all = await list("product", ["id"])
  await container.resolve(Modules.SEARCH).ingest({
    name: "product.updated",
    data: all.map(({ id }) => ({ id })),
  } as never)

  logger.info(
    `Range ready: ${missing.length} added, ${samples.length} samples now drafts.`
  )
}
