import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import { HttpTypes } from "@medusajs/types"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const count = cart?.items?.reduce((n, i) => n + i.quantity, 0) ?? 0

  return (
    <div className="bg-petal-50 py-10 small:py-14">
      <div className="content-container" data-testid="cart-container">
        {cart?.items?.length ? (
          <>
            <h1 className="zb-display mb-6 text-[34px] small:text-[44px]">
              Your bag{" "}
              <span className="zb-num text-[16px] font-semibold tracking-normal text-ink-500">
                ({count} {count === 1 ? "item" : "items"})
              </span>
            </h1>
            <div className="grid grid-cols-1 items-start gap-6 small:grid-cols-[1fr_380px] small:gap-8">
              <div className="flex flex-col gap-4">
                {!customer && <SignInPrompt />}
                <ItemsTemplate cart={cart} />
              </div>
              {cart.region && (
                <div className="small:sticky small:top-28">
                  <Summary cart={cart} />
                </div>
              )}
            </div>
          </>
        ) : (
          <EmptyCartMessage />
        )}
      </div>
    </div>
  )
}

export default CartTemplate
