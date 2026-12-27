import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Rating from "@modules/products/components/rating"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  const category = product.categories?.[0]

  return (
    <div id="product-info" className="zb-rise flex flex-col gap-y-4">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px] text-ink-500">
        <LocalizedClientLink href="/store" className="hover:text-ink transition-colors">
          Shop
        </LocalizedClientLink>
        {category && (
          <>
            <span aria-hidden="true">/</span>
            <LocalizedClientLink
              href={`/categories/${category.handle}`}
              className="font-semibold text-ink hover:text-brand-600 transition-colors"
            >
              {category.name}
            </LocalizedClientLink>
          </>
        )}
        {product.collection && (
          <>
            <span aria-hidden="true">/</span>
            <LocalizedClientLink
              href={`/collections/${product.collection.handle}`}
              className="hover:text-ink transition-colors"
            >
              {product.collection.title}
            </LocalizedClientLink>
          </>
        )}
      </nav>
      <h1
        className="zb-display text-[44px] leading-[1.05] small:text-[64px]"
        data-testid="product-title"
      >
        {product.title}
      </h1>
      <Rating product={product} size={16} />
      {product.description && (
        <p
          className="max-w-[56ch] whitespace-pre-line text-[16px] leading-relaxed text-ink-500"
          data-testid="product-description"
        >
          {product.description}
        </p>
      )}
    </div>
  )
}

export default ProductInfo
