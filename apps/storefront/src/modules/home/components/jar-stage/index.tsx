import { variantSize } from "@lib/util/variant-size"
import { productModels } from "@lib/content/product-models"
import { listProducts } from "@lib/data/products"
import { getProductPrice } from "@lib/util/get-product-price"
import { isVariantInStock } from "@lib/util/inventory"
import { HttpTypes } from "@medusajs/types"
import Stage, { type StageProduct } from "./stage"

/*
 * Zarah Beauty's own products in 3D. Each one can be bought here once the store
 * has a product with the same handle and a price; until then it asks people to
 * get in touch.
 */
export default async function JarStage({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const handles = Object.keys(productModels)
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: { handle: handles, limit: handles.length },
  })

  const items = handles.map((handle): StageProduct => {
    const product = products.find((p) => p.handle === handle)
    const sizes = (product?.variants ?? []).flatMap((variant) => {
      const price = getProductPrice({ product: product!, variantId: variant.id })
        .variantPrice?.calculated_price
      return price
        ? [
            {
              id: variant.id,
              title: variantSize(variant.title) ?? "",
              price,
              inStock: isVariantInStock(variant),
            },
          ]
        : []
    })
    return { handle, model: productModels[handle], sizes }
  })

  return <Stage items={items} />
}
