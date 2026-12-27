import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import { ArrowRightIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Stagger, StaggerItem } from "@modules/common/components/motion"
import ProductPreview from "@modules/products/components/product-preview"

/* Six products: two full rows of three. */
export default async function FeaturedProducts({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: { limit: 6 },
  })

  if (!products?.length) {
    return null
  }

  return (
    <section className="bg-white py-16 small:py-24">
      <div className="content-container">
        <div className="mb-8 flex items-end justify-between gap-6 small:mb-10">
          <h2 className="zb-h2">From our shelves</h2>
          <LocalizedClientLink href="/store" className="zb-link shrink-0 pb-1">
            Shop all <ArrowRightIcon size={16} />
          </LocalizedClientLink>
        </div>
        <Stagger className="grid grid-cols-2 gap-x-3 gap-y-10 xsmall:gap-x-5 small:grid-cols-3 small:gap-x-6 small:gap-y-14">
          {products.map((product) => (
            <StaggerItem key={product.id}>
              <ProductPreview product={product} region={region} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
