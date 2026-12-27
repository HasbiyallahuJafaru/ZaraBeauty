import { variantTitle } from "@lib/util/variant-title"
import { HttpTypes } from "@medusajs/types"
import LineItemImage from "@modules/common/components/line-item-image"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"

type ItemProps = {
  item: HttpTypes.StoreOrderLineItem
  currencyCode: string
}

const Item = ({ item, currencyCode }: ItemProps) => {
  const variant = variantTitle(item)

  return (
    <li
      className="flex items-center gap-4 border-b border-ink/10 py-4 last:border-b-0"
      data-testid="product-row"
    >
      <LineItemImage item={item} className="h-16 w-16" />
      <div className="min-w-0 flex-1">
        <p
          className="text-[15px] font-bold leading-snug text-ink"
          data-testid="product-name"
        >
          {item.product_title ?? item.title}
        </p>
        {variant && (
          <p
            className="text-[13px] text-ink-500"
            data-testid="product-variant"
          >
            {variant}
          </p>
        )}
        <div className="zb-num mt-0.5 flex items-baseline gap-1 text-[13px] text-ink-500">
          <span>
            Qty <span data-testid="product-quantity">{item.quantity}</span>
          </span>
          {item.quantity > 1 && (
            <>
              <span aria-hidden="true">·</span>
              <LineItemUnitPrice
                item={item}
                style="tight"
                currencyCode={currencyCode}
              />
              <span>each</span>
            </>
          )}
        </div>
      </div>
      <div className="zb-num shrink-0 text-[15px] font-extrabold text-ink">
        <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
      </div>
    </li>
  )
}

export default Item
