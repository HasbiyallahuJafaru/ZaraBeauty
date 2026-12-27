import { HttpTypes } from "@medusajs/types"
import CartTotals from "@modules/common/components/cart-totals"
import { CheckIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import PaymentDetails from "@modules/order/components/payment-details"
import ShippingDetails from "@modules/order/components/shipping-details"

const cardClass = "rounded-lg border border-ink/10 bg-white p-5 small:p-7"

export default function OrderCompletedTemplate({
  order,
}: {
  order: HttpTypes.StoreOrder
}) {
  const firstName = order.shipping_address?.first_name

  return (
    <div className="bg-petal-50 py-8 small:py-12">
      <div
        className="content-container grid grid-cols-1 items-start gap-5 small:grid-cols-[minmax(0,1fr)_380px] small:gap-6"
        data-testid="order-complete-container"
      >
        <header className="rounded-lg bg-brand-200 p-5 small:col-span-2 small:p-9">
          <div className="flex flex-col gap-4 small:flex-row small:items-center small:gap-6">
            <span
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-ink"
            >
              <CheckIcon size={26} />
            </span>
            <div>
              <h1 className="zb-display text-[42px] leading-[1.05] small:text-[56px]">
                Thank you{firstName ? `, ${firstName}` : ""}
              </h1>
              <p className="mt-2 text-[16px] text-ink-700">
                Your order is in. Keep the order number below for your records.
              </p>
            </div>
          </div>
          <div className="mt-6 border-t border-ink/15 pt-5 [&_dt]:text-ink-700">
            <OrderDetails order={order} />
          </div>
        </header>

        <div className="flex min-w-0 flex-col gap-5 small:gap-6">
          <section className={cardClass}>
            <h2 className="zb-h3">What you ordered</h2>
            <div className="mt-1">
              <Items order={order} />
            </div>
          </section>
          <section className={cardClass}>
            <h2 className="zb-h3">Delivery</h2>
            <ShippingDetails order={order} />
          </section>
        </div>

        <aside className={`${cardClass} flex flex-col gap-5`}>
          <h2 className="zb-h3">Order summary</h2>
          <CartTotals totals={order} />
          <PaymentDetails order={order} />
          <Help />
          <LocalizedClientLink href="/store" className="zb-btn-primary w-full">
            Continue shopping
          </LocalizedClientLink>
        </aside>
      </div>
    </div>
  )
}
