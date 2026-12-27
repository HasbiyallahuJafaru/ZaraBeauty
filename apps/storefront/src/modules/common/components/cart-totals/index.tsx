"use client"

import { convertToLocale } from "@lib/util/money"
import React from "react"

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    tax_total?: number | null
    currency_code: string
    item_subtotal?: number | null
    shipping_subtotal?: number | null
    discount_subtotal?: number | null
    shipping_methods?: unknown[] | null
  }
}

const CartTotals: React.FC<CartTotalsProps> = ({ totals }) => {
  const {
    currency_code,
    total,
    tax_total,
    item_subtotal,
    shipping_subtotal,
    discount_subtotal,
    shipping_methods,
  } = totals

  const money = (amount?: number | null) =>
    convertToLocale({ amount: amount ?? 0, currency_code })
  // Pick-up is free, so ₦0 only means "not chosen yet" when no method is set.
  const deliveryChosen = !!shipping_methods?.length

  return (
    <div className="zb-num text-[14px] text-ink">
      <dl className="flex flex-col gap-y-2.5">
        <div className="flex items-center justify-between">
          <dt className="text-ink-500">Subtotal</dt>
          <dd data-testid="cart-subtotal" data-value={item_subtotal || 0}>
            {money(item_subtotal)}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-ink-500">Delivery</dt>
          <dd data-testid="cart-shipping" data-value={shipping_subtotal || 0}>
            {deliveryChosen ? (
              shipping_subtotal ? money(shipping_subtotal) : "Free"
            ) : (
              <span className="text-ink-500">Calculated at checkout</span>
            )}
          </dd>
        </div>
        {!!discount_subtotal && (
          <div className="flex items-center justify-between">
            <dt className="text-ink-500">Discount</dt>
            <dd
              className="font-semibold text-brand-600"
              data-testid="cart-discount"
              data-value={discount_subtotal || 0}
            >
              − {money(discount_subtotal)}
            </dd>
          </div>
        )}
        {!!tax_total && (
          <div className="flex items-center justify-between">
            <dt className="text-ink-500">Taxes</dt>
            <dd data-testid="cart-taxes" data-value={tax_total || 0}>
              {money(tax_total)}
            </dd>
          </div>
        )}
      </dl>
      <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-4">
        <span className="text-[15px] font-bold">Total</span>
        <span
          className="text-[20px] font-extrabold"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {money(total)}
        </span>
      </div>
    </div>
  )
}

export default CartTotals
