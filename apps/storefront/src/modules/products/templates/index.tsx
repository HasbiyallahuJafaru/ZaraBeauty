import React, { Suspense } from "react"

import VariantImageGallery from "@modules/products/components/image-gallery/variant-image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  return (
    <>
      <div
        className="content-container grid gap-y-8 pt-4 pb-14 small:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] small:gap-x-12 small:pt-8 medium:gap-x-16"
        data-testid="product-container"
      >
        <div className="relative min-w-0 small:sticky small:top-28 small:self-start">
          <VariantImageGallery product={product} />
        </div>
        <div className="flex flex-col gap-y-8 small:sticky small:top-28 small:self-start">
          <ProductInfo product={product} />
          <ProductActions product={product} region={region} />
          <ProductTabs product={product} />
        </div>
      </div>
      <div
        className="rounded-t-[28px] bg-petal-100 py-16 small:py-24"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
