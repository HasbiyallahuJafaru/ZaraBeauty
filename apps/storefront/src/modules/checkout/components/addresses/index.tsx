"use client"
import { setAddresses } from "@lib/data/cart"
import useToggleState from "@lib/hooks/use-toggle-state"
import compareAddresses from "@lib/util/compare-addresses"
import { HttpTypes } from "@medusajs/types"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState } from "react"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import StepHeader, { stepCardClass } from "../step-header"
import { SubmitButton } from "../submit-button"

const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "address"

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address")
  }

  const [message, formAction] = useActionState(setAddresses, null)

  return (
    <section className={stepCardClass}>
      <StepHeader
        number={1}
        title="Your details"
        isOpen={isOpen}
        isDone={!!cart?.shipping_address?.address_1}
        onEdit={handleEdit}
        data-testid="edit-address-button"
      />
      {isOpen ? (
        <form action={formAction} className="mt-6">
          <div>
            <ShippingAddress
              customer={customer}
              checked={sameAsBilling}
              onChange={toggleSameAsBilling}
              cart={cart}
            />

            {!sameAsBilling && (
              <div>
                <h3 className="pb-4 pt-6 text-[16px] font-bold text-ink">
                  Billing address
                </h3>

                <BillingAddress cart={cart} />
              </div>
            )}
            <SubmitButton
              size="large"
              className="mt-6 w-full"
              data-testid="submit-address-button"
            >
              Continue to delivery
            </SubmitButton>
            <ErrorMessage error={message} data-testid="address-error-message" />
          </div>
        </form>
      ) : (
        cart?.shipping_address?.address_1 && (
          <div className="mt-4 grid gap-5 text-[14px] leading-relaxed text-ink-500 xsmall:grid-cols-2 small:pl-11">
            <Summary
              title="Deliver to"
              address={cart.shipping_address}
              data-testid="shipping-address-summary"
            />
            <div data-testid="shipping-contact-summary">
              <h3 className="font-bold text-ink">Contact</h3>
              <p>{cart.shipping_address.phone}</p>
              <p className="break-words">{cart.email}</p>
            </div>
            {!sameAsBilling && cart.billing_address && (
              <Summary
                title="Bill to"
                address={cart.billing_address}
                data-testid="billing-address-summary"
              />
            )}
          </div>
        )
      )}
    </section>
  )
}

const Summary = ({
  title,
  address,
  "data-testid": dataTestId,
}: {
  title: string
  address: HttpTypes.StoreCartAddress
  "data-testid"?: string
}) => (
  <div data-testid={dataTestId}>
    <h3 className="font-bold text-ink">{title}</h3>
    <p>
      {address.first_name} {address.last_name}
    </p>
    <p>{address.address_1}</p>
    <p>
      {[address.city, address.province, address.postal_code]
        .filter(Boolean)
        .join(", ")}
    </p>
  </div>
)

export default Addresses
