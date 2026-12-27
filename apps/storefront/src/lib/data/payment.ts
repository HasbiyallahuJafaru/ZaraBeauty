"use server"

import { sdk } from "@lib/config"
import { isHostedPayment } from "@lib/constants"
import { getSiteOrigin } from "@lib/util/site"
import { HttpTypes } from "@medusajs/types"
import { revalidateTag } from "next/cache"
import { getAuthHeaders, getCacheOptions, getCacheTag } from "./cookies"
import { retrieveCart } from "./cart"

export const listCartPaymentMethods = async (regionId: string) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("payment_providers")),
    revalidate: 60,
  }

  return sdk.client
    .fetch<HttpTypes.StorePaymentProviderListResponse>(
      `/store/payment-providers`,
      {
        method: "GET",
        query: { region_id: regionId },
        headers,
        next,
      }
    )
    .then(({ payment_providers }) =>
      payment_providers.sort((a, b) => {
        return a.id > b.id ? 1 : -1
      })
    )
    .catch(() => {
      return null
    })
}

/**
 * Starts a fresh hosted-checkout payment for the current cart and returns the
 * Paystack or GlobalPay page to send the customer to. It runs at "Place order"
 * so the amount always matches the final cart total. Problems come back as
 * `error`, because Next.js hides thrown server messages in production.
 */
export async function startHostedPayment(
  providerId: string,
  countryCode: string
): Promise<{ redirectUrl: string } | { error: string }> {
  if (!isHostedPayment(providerId)) {
    return { error: "Choose a payment method." }
  }

  const cart = await retrieveCart()

  if (!cart) {
    return { error: "Your bag has expired. Please add your items again." }
  }
  if (!cart.email) {
    return { error: "Add your email address before paying." }
  }

  const origin = await getSiteOrigin()
  const params = new URLSearchParams({
    cart_id: cart.id,
    country_code: countryCode,
  })
  const address = cart.billing_address ?? cart.shipping_address

  const headers = { ...(await getAuthHeaders()) }

  const response = await sdk.store.payment
    .initiatePaymentSession(
      cart,
      {
        provider_id: providerId,
        data: {
          email: cart.email,
          callback_url: `${origin}/api/payment-return?${params}`,
          customer: {
            first_name: address?.first_name ?? undefined,
            last_name: address?.last_name ?? undefined,
            phone: address?.phone ?? undefined,
            address: [address?.address_1, address?.city, address?.province]
              .filter(Boolean)
              .join(", "),
          },
        },
      },
      {},
      headers
    )
    .catch((error) => {
      console.error("Starting payment failed", error)
      return null
    })

  revalidateTag(await getCacheTag("carts"), { expire: 0 })

  const session = response?.payment_collection?.payment_sessions?.find(
    (s) => s.provider_id === providerId && s.status === "pending"
  )
  const redirectUrl = session?.data?.redirect_url

  if (typeof redirectUrl !== "string") {
    return {
      error:
        "We couldn't open the payment page, so you haven't been charged. Please try again in a moment.",
    }
  }

  return { redirectUrl }
}
