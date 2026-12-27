"use client"

import { Transition } from "@headlessui/react"
import { retrieveCart } from "@lib/data/cart"
import { CART_UPDATED_EVENT } from "@lib/util/cart-events"
import { getCheckoutStep } from "@lib/util/checkout-step"
import { convertToLocale } from "@lib/util/money"
import { variantTitle } from "@lib/util/variant-title"
import { HttpTypes } from "@medusajs/types"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemImage from "@modules/common/components/line-item-image"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { usePathname } from "next/navigation"
import { Fragment, useEffect, useRef, useState } from "react"
import { BagIcon } from "@modules/common/components/icons"

const countItems = (cart?: HttpTypes.StoreCart | null) =>
  cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0

const CartDropdown = ({
  cart: serverCart,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  // Statically rendered pages can't read the cart cookie, so the cart is loaded in the browser.
  const [clientCart, setClientCart] = useState<HttpTypes.StoreCart | null>(null)
  const cartState = serverCart ?? clientCart
  const [activeTimer, setActiveTimer] = useState<NodeJS.Timeout | undefined>(
    undefined
  )
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false)

  const open = () => setCartDropdownOpen(true)
  const close = () => setCartDropdownOpen(false)

  const totalItems = countItems(cartState)

  // Products only; `subtotal` would also count a delivery fee already chosen.
  const subtotal = cartState?.item_subtotal ?? 0
  const itemRef = useRef<number>(totalItems || 0)

  useEffect(() => {
    if (serverCart) {
      return
    }

    let isInitialLoad = true
    const load = () =>
      retrieveCart()
        .then((cart) => {
          if (isInitialLoad) {
            // Don't auto-open the dropdown for items that were already in the cart.
            itemRef.current = countItems(cart)
            isInitialLoad = false
          }
          setClientCart(cart)
        })
        .catch(() => {})

    load()
    window.addEventListener(CART_UPDATED_EVENT, load)
    return () => window.removeEventListener(CART_UPDATED_EVENT, load)
  }, [serverCart])

  const timedOpen = () => {
    open()

    const timer = setTimeout(close, 5000)

    setActiveTimer(timer)
  }

  const openAndCancel = () => {
    if (activeTimer) {
      clearTimeout(activeTimer)
    }

    open()
  }

  // Clean up the timer when the component unmounts
  useEffect(() => {
    return () => {
      if (activeTimer) {
        clearTimeout(activeTimer)
      }
    }
  }, [activeTimer])

  const pathname = usePathname()

  // open cart dropdown when modifying the cart items, but only if we're not on the cart page
  useEffect(() => {
    if (itemRef.current !== totalItems && !pathname.includes("/cart")) {
      timedOpen()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems, itemRef.current])

  const items = [...(cartState?.items ?? [])].sort((a, b) =>
    (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
  )

  return (
    <div
      className="relative z-50 flex h-full items-center"
      onMouseEnter={openAndCancel}
      onMouseLeave={close}
    >
      <LocalizedClientLink
        className="zb-icon-btn"
        href="/cart"
        onClick={close}
        data-testid="nav-cart-link"
        aria-label={`Bag, ${totalItems} ${totalItems === 1 ? "item" : "items"}`}
      >
        <BagIcon size={23} />
        <span
          aria-hidden="true"
          className="zb-num absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-white"
        >
          {totalItems}
        </span>
      </LocalizedClientLink>
      <Transition
        show={cartDropdownOpen}
        as={Fragment}
        enter="transition ease-out duration-200"
        enterFrom="opacity-0 translate-y-1"
        enterTo="opacity-100 translate-y-0"
        leave="transition ease-in duration-150"
        leaveFrom="opacity-100 translate-y-0"
        leaveTo="opacity-0 translate-y-1"
      >
        <div
          className="absolute right-0 top-full hidden w-[400px] overflow-hidden rounded-b-lg border border-ink/10 bg-white text-ink shadow-[0_24px_48px_-24px_rgba(59,38,32,0.35)] small:block"
          data-testid="nav-cart-dropdown"
        >
          {cartState && items.length ? (
            <>
              <div className="flex items-baseline justify-between border-b border-ink/10 px-5 py-4">
                <p className="zb-h3">Your bag</p>
                <span className="zb-num text-[14px] text-ink-500">
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </span>
              </div>
              <ul className="max-h-[348px] overflow-y-auto px-5">
                {items.map((item) => (
                  <li
                    className="flex gap-4 border-b border-ink/10 py-4 last:border-b-0"
                    key={item.id}
                    data-testid="cart-item"
                  >
                    <LineItemImage
                      item={item}
                      onClick={close}
                      className="h-[72px] w-[72px]"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <LocalizedClientLink
                            href={`/products/${item.product_handle}`}
                            onClick={close}
                            className="line-clamp-2 text-[14px] font-bold leading-snug hover:text-brand-600"
                            data-testid="product-link"
                          >
                            {item.product_title}
                          </LocalizedClientLink>
                          {variantTitle(item) && (
                            <p
                              className="truncate text-[13px] text-ink-500"
                              data-testid="cart-item-variant"
                            >
                              {variantTitle(item)}
                            </p>
                          )}
                        </div>
                        <div className="zb-num shrink-0 text-[14px] font-bold">
                          <LineItemPrice
                            item={item}
                            style="tight"
                            currencyCode={cartState.currency_code}
                          />
                        </div>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-1.5">
                        <span
                          className="zb-num text-[13px] text-ink-500"
                          data-testid="cart-item-quantity"
                          data-value={item.quantity}
                        >
                          Qty {item.quantity}
                        </span>
                        <DeleteButton
                          id={item.id}
                          data-testid="cart-item-remove-button"
                        >
                          Remove
                        </DeleteButton>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-ink/10 bg-petal-50 p-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-[15px] font-bold">Subtotal</span>
                  <span
                    className="zb-num text-[18px] font-extrabold"
                    data-testid="cart-subtotal"
                    data-value={subtotal}
                  >
                    {convertToLocale({
                      amount: subtotal,
                      currency_code: cartState.currency_code,
                    })}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] text-ink-500">
                  Delivery is added at checkout.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <LocalizedClientLink
                    href="/cart"
                    onClick={close}
                    className="zb-btn-ghost px-4"
                    data-testid="go-to-cart-button"
                  >
                    View bag
                  </LocalizedClientLink>
                  <LocalizedClientLink
                    href={`/checkout?step=${getCheckoutStep(cartState)}`}
                    onClick={close}
                    className="zb-btn-primary px-4"
                    data-testid="dropdown-checkout-button"
                  >
                    Checkout
                  </LocalizedClientLink>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center px-8 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100">
                <BagIcon size={24} />
              </span>
              <p className="zb-h3 mt-4">Your bag is empty</p>
              <p className="mt-1 text-[14px] text-ink-500">
                Products you add will show up here.
              </p>
              <LocalizedClientLink
                href="/store"
                onClick={close}
                className="zb-btn-primary mt-5"
              >
                Shop all products
              </LocalizedClientLink>
            </div>
          )}
        </div>
      </Transition>
    </div>
  )
}

export default CartDropdown
