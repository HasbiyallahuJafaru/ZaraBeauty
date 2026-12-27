import { sdk } from "@lib/config"
import { getAuthHeaders, getCacheTag, removeCartId, setCartId } from "@lib/data/cookies"
import { getRequestOrigin } from "@lib/util/site"
import { revalidateTag } from "next/cache"
import { NextRequest, NextResponse } from "next/server"

/*
 * Paystack and GlobalPay send the customer back here after their hosted
 * checkout. Completing the cart makes the backend verify the payment with the
 * provider before an order is created, so the query string is never trusted.
 */
export async function GET(req: NextRequest) {
  const origin = getRequestOrigin(req)
  const { searchParams } = req.nextUrl

  const cartId = searchParams.get("cart_id")
  const countryCode = searchParams.get("country_code")?.toLowerCase()
  const prefix = countryCode && /^[a-z]{2}$/.test(countryCode) ? `/${countryCode}` : ""

  const backToCheckout = (error: string) =>
    NextResponse.redirect(`${origin}${prefix}/checkout?step=payment&error=${error}`)

  if (!cartId) {
    return NextResponse.redirect(`${origin}${prefix}/cart`)
  }

  await setCartId(cartId)
  const headers = { ...(await getAuthHeaders()) }

  try {
    const result = await sdk.store.cart.complete(cartId, {}, headers)
    revalidateTag(await getCacheTag("carts"), { expire: 0 })

    if (result.type === "order") {
      revalidateTag(await getCacheTag("orders"), { expire: 0 })
      await removeCartId()
      const orderCountry =
        result.order.shipping_address?.country_code?.toLowerCase() ?? countryCode
      return NextResponse.redirect(
        `${origin}/${orderCountry}/order/${result.order.id}/confirmed`
      )
    }

    // The cart is still a cart: the provider hasn't confirmed the payment.
    return backToCheckout("payment_failed")
  } catch (error) {
    console.error("Completing cart after payment failed", error)
    return backToCheckout("order_failed")
  }
}
