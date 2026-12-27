import { HttpTypes } from "@medusajs/types"
import { BagIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import OrderCard from "../order-card"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  if (orders.length) {
    return (
      <ul className="flex flex-col gap-4">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </ul>
    )
  }

  return (
    <div
      className="flex flex-col items-center rounded-md border border-dashed border-ink/20 px-6 py-12 text-center"
      data-testid="no-orders-container"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-ink">
        <BagIcon size={24} />
      </span>
      <h2 className="zb-h3 mt-4">No orders yet</h2>
      <p className="mt-1 text-[15px] text-ink-500">
        When you place an order, you can follow it here.
      </p>
      <LocalizedClientLink
        href="/store"
        className="zb-btn-primary mt-5"
        data-testid="continue-shopping-button"
      >
        Shop all products
      </LocalizedClientLink>
    </div>
  )
}

export default OrderOverview
