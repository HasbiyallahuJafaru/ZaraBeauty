"use client"

import { Table, Text } from "@modules/common/components/ui"
import { updateLineItem } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemImage from "@modules/common/components/line-item-image"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import { useState } from "react"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
}

// shortcut: fixed cap, not real stock; read inventory_quantity once the shop tracks stock.
const MAX_QUANTITY = 10

const Item = ({ item, type = "full", currencyCode }: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const changeQuantity = async (quantity: number) => {
    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity,
    })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  if (type === "preview") {
    return (
      <Table.Row className="w-full" data-testid="product-row">
        <Table.Cell className="!pl-0 p-4 w-20">
          <LineItemImage item={item} className="h-16 w-16" />
        </Table.Cell>
        <Table.Cell className="text-left">
          <Text className="txt-medium-plus text-ui-fg-base" data-testid="product-title">
            {item.product_title}
          </Text>
          <LineItemOptions variant={item.variant} data-testid="product-variant" />
        </Table.Cell>
        <Table.Cell className="!pr-0">
          <span className="flex flex-col items-end h-full justify-center">
            <span className="flex gap-x-1">
              <Text className="text-ui-fg-muted">{item.quantity}x </Text>
              <LineItemUnitPrice item={item} style="tight" currencyCode={currencyCode} />
            </span>
            <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
          </span>
        </Table.Cell>
      </Table.Row>
    )
  }

  const stepClass =
    "flex h-11 w-11 items-center justify-center text-[18px] text-ink transition-colors hover:bg-brand-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:text-ink-400/60 disabled:hover:bg-transparent"

  return (
    <li className="flex gap-4 border-b border-ink/10 py-5 last:border-b-0" data-testid="product-row">
      <LineItemImage item={item} className="h-20 w-20 small:h-24 small:w-24" />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <LocalizedClientLink
              href={`/products/${item.product_handle}`}
              className="text-[15px] font-bold leading-snug text-ink hover:text-brand-600"
              data-testid="product-title"
            >
              {item.product_title}
            </LocalizedClientLink>
            {item.variant?.title && !/^default/i.test(item.variant.title) && (
              <p className="text-[13px] text-ink-500" data-testid="product-variant">
                {item.variant.title}
              </p>
            )}
            {item.quantity > 1 && (
              <div className="zb-num mt-0.5 flex items-baseline gap-1 text-[13px] text-ink-500">
                <LineItemUnitPrice item={item} style="tight" currencyCode={currencyCode} />
                <span>each</span>
              </div>
            )}
          </div>
          <div className="zb-num shrink-0 text-[15px] font-extrabold text-ink">
            <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-4 pt-3">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center overflow-hidden rounded-md border border-ink/15"
              role="group"
              aria-label={`Quantity of ${item.product_title}`}
            >
              <button
                type="button"
                className={stepClass}
                onClick={() => changeQuantity(item.quantity - 1)}
                disabled={updating || item.quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="zb-num w-9 text-center text-[14px] font-bold" data-testid="product-quantity" aria-live="polite">
                {item.quantity}
              </span>
              <button
                type="button"
                className={stepClass}
                onClick={() => changeQuantity(item.quantity + 1)}
                disabled={updating || item.quantity >= MAX_QUANTITY}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            {updating && <Spinner />}
          </div>
          <DeleteButton id={item.id} data-testid="product-delete-button">
            Remove
          </DeleteButton>
        </div>
        <ErrorMessage error={error} data-testid="product-error-message" />
      </div>
    </li>
  )
}

export default Item
