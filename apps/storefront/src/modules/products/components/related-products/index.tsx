import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { HttpTypes } from "@medusajs/types"
import Product from "../product-preview"
import { Stagger, StaggerItem } from "@modules/common/components/motion"

type RelatedProductsProps = {
  product: HttpTypes.StoreProduct
  countryCode: string
}

export default async function RelatedProducts({
  product,
  countryCode,
}: RelatedProductsProps) {
  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  // edit this function to define your related products logic
  const queryParams: HttpTypes.StoreProductListParams = {}
  if (region?.id) {
    queryParams.region_id = region.id
  }
  if (product.collection_id) {
    queryParams.collection_id = [product.collection_id]
  }
  if (product.tags) {
    queryParams.tag_id = product.tags
      .map((t) => t.id)
      .filter(Boolean) as string[]
  }
  queryParams.is_giftcard = false

  const products = await listProducts({
    queryParams,
    countryCode,
  }).then(({ response }) => {
    return response.products.filter(
      (responseProduct) => responseProduct.id !== product.id
    )
  })

  if (!products.length) {
    return null
  }

  return (
    <div className="content-container">
      <h2 className="zb-h2 mb-8">You may also like</h2>

      <Stagger className="grid grid-cols-2 gap-x-3 gap-y-10 xsmall:gap-x-5 small:grid-cols-4 small:gap-x-6">
        {products.slice(0, 4).map((product) => (
          <StaggerItem key={product.id}>
            <Product region={region} product={product} isFeatured />
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  )
}
