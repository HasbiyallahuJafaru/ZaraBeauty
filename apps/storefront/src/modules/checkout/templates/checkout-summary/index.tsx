import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import { HttpTypes } from "@medusajs/types"

const CheckoutSummary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  return (
    <aside className="flex h-fit flex-col gap-5 rounded-lg border border-ink/10 bg-white p-5 small:sticky small:top-6 small:p-6">
      <h2 className="font-display text-[25px] font-semibold leading-tight text-ink">
        Your order
      </h2>
      <ItemsPreviewTemplate cart={cart} />
      <DiscountCode cart={cart} />
      <CartTotals totals={cart} />
    </aside>
  )
}

export default CheckoutSummary
