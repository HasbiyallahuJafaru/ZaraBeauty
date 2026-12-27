// node --env-file=.env.local save-catalogue.mjs : saves the products, categories and region
// for a shop that runs without a backend (NEXT_PUBLIC_CATALOGUE_ONLY). Run again after changing them.
import { writeFileSync } from "node:fs"

const base = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
const get = async (path) => {
  const res = await fetch(`${base}/store/${path}`, {
    headers: { "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY },
  })
  if (!res.ok) throw new Error(`${path}: ${res.status}`)
  return res.json()
}

const { regions } = await get("regions")
const { product_categories } = await get(
  "product-categories?limit=100&fields=*category_children,*products,*parent_category,%2Bmetadata"
)
const { collections } = await get("collections?limit=100&fields=*products")
const { products } = await get(
  `products?limit=100&region_id=${regions[0].id}&fields=*variants.calculated_price,%2Bvariants.inventory_quantity,*variants.images,*variants.options,%2Bmetadata,%2Btags,*categories`
)
const json = JSON.stringify({ regions, product_categories, collections, products }, null, 2)
if (json.includes("localhost")) console.warn("Some pictures point at this computer and won't load online.")
writeFileSync(new URL("src/lib/content/saved-catalogue.json", import.meta.url), json + "\n")
console.log(products.length, "products,", product_categories.length, "categories,", collections.length, "collections")
