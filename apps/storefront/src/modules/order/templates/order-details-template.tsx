import { HttpTypes } from "@medusajs/types"
import CartTotals from "@modules/common/components/cart-totals"
import { ChevronRightIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import PaymentDetails from "@modules/order/components/payment-details"
import ShippingDetails from "@modules/order/components/shipping-details"

const OrderDetailsTemplate = ({ order }: { order: HttpTypes.StoreOrder }) => (
  <div data-testid="order-details-container">
    <LocalizedClientLink
      href="/account/orders"
      className="inline-flex items-center gap-1 text-[14px] font-semibold text-ink-500 hover:text-ink"
      data-testid="back-to-overview-button"
    >
      <ChevronRightIcon size={16} className="rotate-180" /> All orders
    </LocalizedClientLink>
    <h1 className="zb-display mt-2 text-[32px] leading-tight">
      Order #{order.display_id}
    </h1>

    <div className="mt-5 rounded-md bg-brand-100 p-4 small:p-5">
      <OrderDetails order={order} showStatus />
    </div>

    <section className="mt-8">
      <h2 className="zb-h3">Items</h2>
      <Items order={order} />
    </section>

    <div className="mt-4 grid grid-cols-1 gap-8 border-t border-ink/10 pt-6 medium:grid-cols-2 medium:gap-10">
      <section className="min-w-0">
        <h2 className="zb-h3">Delivery</h2>
        <ShippingDetails order={order} />
      </section>
      <section className="flex min-w-0 flex-col gap-5">
        <h2 className="zb-h3">Summary</h2>
        <CartTotals totals={order} />
        <PaymentDetails order={order} />
        <Help />
      </section>
    </div>
  </div>
)

export default OrderDetailsTemplate
