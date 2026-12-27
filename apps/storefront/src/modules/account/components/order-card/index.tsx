import { formatDate } from "@lib/util/format-date"
import { convertToLocale } from "@lib/util/money"
import { orderStatusLabel } from "@lib/util/order-status"
import { HttpTypes } from "@medusajs/types"
import LineItemImage from "@modules/common/components/line-item-image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const MAX_IMAGES = 4

const OrderCard = ({ order }: { order: HttpTypes.StoreOrder }) => {
  const items = order.items ?? []
  const pieces = items.reduce((sum, item) => sum + item.quantity, 0)
  const more = items.length - MAX_IMAGES

  return (
    <li
      className="rounded-md border border-ink/10 p-4 small:p-5"
      data-testid="order-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 className="zb-num text-[16px] font-bold text-ink">
            Order #
            <span data-testid="order-display-id">{order.display_id}</span>
          </h2>
          <p className="zb-num text-[14px] text-ink-500">
            <span data-testid="order-created-at">
              {formatDate(order.created_at)}
            </span>
            {" · "}
            {pieces} {pieces === 1 ? "item" : "items"}
          </p>
        </div>
        <span
          className="rounded-sm bg-brand-100 px-2.5 py-1 text-[13px] font-semibold text-ink"
          data-testid="order-status"
        >
          {orderStatusLabel(order)}
        </span>
      </div>

      <ul className="mt-4 flex flex-col gap-3">
        {items.slice(0, MAX_IMAGES).map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3 text-[14px] text-ink"
            data-testid="order-item"
          >
            <LineItemImage item={item} className="h-12 w-12" />
            <span className="min-w-0 truncate" data-testid="item-title">
              {item.product_title ?? item.title}
            </span>
            <span className="zb-num shrink-0 text-ink-500">
              ×<span data-testid="item-quantity">{item.quantity}</span>
            </span>
          </li>
        ))}
        {more > 0 && (
          <li className="text-[14px] text-ink-500">
            and {more} more {more === 1 ? "product" : "products"}
          </li>
        )}
      </ul>

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-ink/10 pt-4">
        <span
          className="zb-num text-[16px] font-extrabold text-ink"
          data-testid="order-amount"
        >
          {convertToLocale({
            amount: order.total,
            currency_code: order.currency_code,
          })}
        </span>
        <LocalizedClientLink
          href={`/account/orders/details/${order.id}`}
          className="zb-btn-ghost zb-btn-sm"
          data-testid="order-details-link"
        >
          View order
          <span className="sr-only"> #{order.display_id}</span>
        </LocalizedClientLink>
      </div>
    </li>
  )
}

export default OrderCard
