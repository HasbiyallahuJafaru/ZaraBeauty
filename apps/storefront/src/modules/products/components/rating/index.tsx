import { StarIcon } from "@modules/common/components/icons"
import { HttpTypes } from "@medusajs/types"

/*
 * Star rating from product metadata (`rating`, `review_count`), set in the
 * admin or by a reviews integration. Renders nothing until real data exists,
 * so the shop never shows invented ratings.
 */
export const readRating = (product: HttpTypes.StoreProduct) => {
  const rating = Number(product.metadata?.rating)
  const count = Number(product.metadata?.review_count)
  if (!Number.isFinite(rating) || rating <= 0 || !Number.isFinite(count) || count <= 0) {
    return null
  }
  return { rating: Math.min(rating, 5), count }
}

export default function Rating({
  product,
  size = 14,
}: {
  product: HttpTypes.StoreProduct
  size?: number
}) {
  const data = readRating(product)
  if (!data) return null

  return (
    <div className="flex items-center gap-1.5 text-[12px] text-ink-500">
      <span className="flex text-brand-500" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <StarIcon key={i} size={size} filled={data.rating >= i - 0.25} />
        ))}
      </span>
      <span className="zb-num">({data.count.toLocaleString("en-NG")})</span>
      <span className="sr-only">
        Rated {data.rating.toFixed(1)} out of 5 from {data.count} reviews
      </span>
    </div>
  )
}
