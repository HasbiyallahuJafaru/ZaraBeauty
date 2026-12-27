import { HttpTypes } from "@medusajs/types"

/* First checkout step the customer still has to do. */
export function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  }
  return cart.shipping_methods?.length ? "payment" : "delivery"
}
