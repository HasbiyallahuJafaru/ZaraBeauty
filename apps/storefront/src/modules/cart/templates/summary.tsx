"use client"

import { getCheckoutStep } from "@lib/util/checkout-step"
import CartTotals from "@modules/common/components/cart-totals"
import DiscountCode from "@modules/checkout/components/discount-code"
import { ShieldIcon, StoreIcon, TruckIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

const Summary = ({ cart }: SummaryProps) => {
  const step = getCheckoutStep(cart)

  return (
    <div className="flex flex-col gap-5 rounded-lg border border-ink/10 bg-white p-5 small:p-6">
      <h2 className="font-display text-[25px] font-semibold leading-tight text-ink">
        Order summary
      </h2>
      <CartTotals totals={cart} />
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        className="zb-btn-primary w-full"
        data-testid="checkout-button"
      >
        Checkout
      </LocalizedClientLink>
      <DiscountCode cart={cart} />
      {/* COPY: Review before shipping — matches the header announcement bar. */}
      <ul className="flex flex-col gap-2.5 border-t border-ink/10 pt-4 text-[13px] text-ink-500">
        <li className="flex items-center gap-2.5">
          <TruckIcon size={18} className="shrink-0 text-ink" /> Lagos delivery in 1-2 days
        </li>
        <li className="flex items-center gap-2.5">
          <StoreIcon size={18} className="shrink-0 text-ink" /> Free pick-up at the spa
        </li>
        <li className="flex items-center gap-2.5">
          <ShieldIcon size={18} className="shrink-0 text-ink" /> Secure payment with Paystack
        </li>
      </ul>
    </div>
  )
}

export default Summary
