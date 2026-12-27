import { BagIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const EmptyCartMessage = () => {
  return (
    <div
      className="mx-auto flex max-w-md flex-col items-center py-16 text-center small:py-24"
      data-testid="empty-cart-message"
    >
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white text-ink shadow-soft">
        <BagIcon size={28} />
      </span>
      <h1 className="zb-display text-[34px] small:text-[38px]">Your bag is empty</h1>
      <p className="mt-2 text-[15px] text-ink-500">
        Browse our soap, oil, creams, serum and sun care to get started.
      </p>
      <LocalizedClientLink href="/store" className="zb-btn-primary mt-7">
        Shop all products
      </LocalizedClientLink>
    </div>
  )
}

export default EmptyCartMessage
