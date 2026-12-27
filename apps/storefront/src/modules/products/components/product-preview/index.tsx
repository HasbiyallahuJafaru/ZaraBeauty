import { getProductPrice } from "@lib/util/get-product-price"
import { isVariantInStock } from "@lib/util/inventory"
import { productImageFor, stillOf } from "@lib/content/stock-images"
import { HttpTypes } from "@medusajs/types"
import { LogoMark } from "@modules/common/components/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"
import AskButton from "../ask-button"
import QuickAdd from "../quick-add"
import Rating from "../rating"
import PreviewPrice from "./price"

/* A short label such as "Best seller" or "New", from product metadata `badge`. */
const badgeOf = (product: HttpTypes.StoreProduct) => {
  const value = product.metadata?.badge
  return typeof value === "string" && value.trim() ? value.trim() : null
}

/* "60 capsules" for a one-size product, "2 sizes" when there's a choice. */
const sizeLine = (product: HttpTypes.StoreProduct) => {
  const variants = product.variants ?? []
  if (variants.length > 1) return `${variants.length} sizes`
  const title = variants[0]?.title
  return title && !/^default/i.test(title) ? title : null
}

export default async function ProductPreview({
  product,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({ product })
  const image = productImageFor(product)
  // A product with only our own render shows it open.
  const hoverImage =
    product.images?.[1]?.url ??
    (product.handle && image === stillOf(product.handle)
      ? stillOf(product.handle, "open")
      : undefined)
  const badge = badgeOf(product)
  const size = sizeLine(product)
  const only = product.variants?.length === 1 ? product.variants[0] : undefined
  const href = `/products/${product.handle}`

  return (
    <article
      className="group flex h-full flex-col"
      data-testid="product-wrapper"
    >
      <LocalizedClientLink
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-square overflow-hidden rounded-lg bg-petal-200"
      >
        {image ? (
          <>
            <Image
              src={image}
              alt=""
              fill
              sizes="(max-width: 1024px) 50vw, 400px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            {hoverImage && hoverImage !== image && (
              <Image
                src={hoverImage}
                alt=""
                fill
                sizes="(max-width: 1024px) 50vw, 400px"
                className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:none)]:hidden"
              />
            )}
          </>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-ink-400">
            <LogoMark className="h-12 w-12 opacity-80" />
            <span className="text-[13px] font-medium">
              Photo coming soon
            </span>
          </span>
        )}
        {badge && (
          <span className="absolute left-3 top-3 rounded-md bg-white px-2.5 py-1 text-[12px] font-bold text-ink">
            {badge}
          </span>
        )}
      </LocalizedClientLink>

      <div className="flex flex-1 flex-col gap-1 pt-4">
        <h3 className="font-display text-[20px] font-semibold leading-[1.2] small:text-[22px] text-ink">
          <LocalizedClientLink
            href={href}
            className="hover:text-brand-600 focus-visible:outline-none focus-visible:underline"
            data-testid="product-title"
          >
            {product.title}
          </LocalizedClientLink>
        </h3>
        {size && <p className="text-[14px] text-ink-500">{size}</p>}
        <Rating product={product} />
        <div className="zb-num mt-auto flex items-baseline gap-1.5 pt-2 text-[17px] font-bold">
          {cheapestPrice && (product.variants?.length ?? 0) > 1 && (
            <span className="text-[14px] font-medium text-ink-500">From</span>
          )}
          {cheapestPrice ? (
            <PreviewPrice price={cheapestPrice} />
          ) : (
            <span className="text-[15px] font-medium text-ink-500">
              Price on request
            </span>
          )}
        </div>
        <div className="pt-3">
          {cheapestPrice ? (
            <QuickAdd
              handle={product.handle!}
              title={product.title}
              variantId={only?.id}
              inStock={only ? isVariantInStock(only) : true}
            />
          ) : (
            <AskButton
              title={product.title}
              className="zb-btn-soft h-11 w-full px-2 text-[12px]"
            >
              Ask about it
            </AskButton>
          )}
        </div>
      </div>
    </article>
  )
}
